import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Undo2,
  RotateCcw,
  Sparkles,
  Bot,
  Search,
  Ban,
  ArrowLeftRight,
  X,
  Timer,
  Swords,
} from 'lucide-react';
import { BRAWLERS, BRAWLER_MAP } from '../data/brawlers';
import { GAME_MAPS, GAME_MODES } from '../data/maps';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';
import {
  analyzeDraft,
  findNextEmptyStep,
  getCurrentPhase,
  getCurrentSlot,
  getDraftSequence,
  getMapById,
  getRecommendations,
  getUnavailableIds,
} from '../utils/draftEngine';
import { BrawlerAvatar } from './BrawlerAvatar';
import { BrawlerCard } from './BrawlerCard';
import { Tooltip } from './Tooltip';
import { DraftAnalysisPanel } from './DraftAnalysisPanel';
import type {
  Brawler,
  BrawlerRole,
  DraftState,
  GameModeId,
  RecommendationReason,
  SlotAction,
  TeamSide,
  UserSettings,
} from '../types';

interface DraftViewProps {
  settings: UserSettings;
  draftState: DraftState;
  setDraftState: React.Dispatch<React.SetStateAction<DraftState>>;
}

const ROLES: BrawlerRole[] = [
  'damageDealer',
  'tank',
  'assassin',
  'support',
  'marksman',
  'controller',
  'artillery',
];

const TURN_DURATION = 25;

export const DraftView: React.FC<DraftViewProps> = ({
  settings,
  draftState,
  setDraftState,
}) => {
  const { t } = useLanguage();
  const { showNotification } = useNotification();

  const [selectedMode, setSelectedMode] = useState<GameModeId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<BrawlerRole | 'all'>('all');
  const [timeLeft, setTimeLeft] = useState(TURN_DURATION);

  const currentMap = getMapById(draftState.mapId);
  const currentPhase = getCurrentPhase(draftState);
  const currentSlot = getCurrentSlot(draftState);
  const { banned, picked } = useMemo(
    () => getUnavailableIds(draftState),
    [draftState]
  );

  // Reset countdown timer whenever active step or map changes
  useEffect(() => {
    setTimeLeft(TURN_DURATION);
  }, [draftState.activeStepIndex, draftState.mapId]);

  // Countdown tick during active ban/pick phases
  useEffect(() => {
    if (!draftState.mapId || currentPhase === 'complete') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : TURN_DURATION));
    }, 1000);
    return () => clearInterval(timer);
  }, [draftState.mapId, currentPhase]);

  const filteredMaps = useMemo(() => {
    if (selectedMode === 'all') return GAME_MAPS;
    return GAME_MAPS.filter((m) => m.mode === selectedMode);
  }, [selectedMode]);

  const filteredBrawlers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BRAWLERS.filter((b) => {
      if (roleFilter !== 'all' && b.role !== roleFilter) return false;
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [searchQuery, roleFilter]);

  const recommendations = useMemo(
    () => getRecommendations(draftState, 6),
    [draftState]
  );

  const analysis = useMemo(() => analyzeDraft(draftState), [draftState]);
  const hasAnyPicks =
    draftState.allyPicks.some(Boolean) || draftState.enemyPicks.some(Boolean);

  const formatReason = (reason: RecommendationReason): string => {
    const template = t.draft.recommendations.reasons[reason.type];
    if (reason.targetBrawler) {
      return template.replace('{target}', reason.targetBrawler);
    }
    return template;
  };

  const handleSelectMap = (mapId: string) => {
    const map = getMapById(mapId);
    setDraftState((prev) => ({
      ...prev,
      mapId,
    }));
    if (map) {
      showNotification(
        'info',
        t.notifications.mapSelectedTitle,
        `${t.modes[map.mode]} • ${t.maps[map.id]}`
      );
    }
  };

  const handleSelectBrawler = (brawler: Brawler) => {
    if (!draftState.mapId) {
      showNotification('error', t.errors.noMapTitle, t.errors.noMapMsg);
      return;
    }
    if (banned.has(brawler.id)) {
      showNotification(
        'error',
        t.errors.alreadyBannedTitle,
        t.errors.alreadyBannedMsg.replace('{name}', brawler.name)
      );
      return;
    }
    if (picked.has(brawler.id)) {
      showNotification(
        'error',
        t.errors.alreadyPickedTitle,
        t.errors.alreadyPickedMsg.replace('{name}', brawler.name)
      );
      return;
    }
    if (!currentSlot) {
      showNotification(
        'warning',
        t.errors.draftCompleteTitle,
        t.errors.draftCompleteMsg
      );
      return;
    }

    setDraftState((prev) => {
      const next = {
        ...prev,
        allyBans: [...prev.allyBans],
        enemyBans: [...prev.enemyBans],
        allyPicks: [...prev.allyPicks],
        enemyPicks: [...prev.enemyPicks],
        history: [
          ...prev.history,
          {
            team: currentSlot.team,
            action: currentSlot.action,
            index: currentSlot.index,
            brawlerId: brawler.id,
            previousStepIndex: prev.activeStepIndex,
          },
        ],
      };

      if (currentSlot.team === 'ally') {
        if (currentSlot.action === 'ban') next.allyBans[currentSlot.index] = brawler.id;
        else next.allyPicks[currentSlot.index] = brawler.id;
      } else {
        if (currentSlot.action === 'ban') next.enemyBans[currentSlot.index] = brawler.id;
        else next.enemyPicks[currentSlot.index] = brawler.id;
      }

      if (settings.autoAdvanceDraft) {
        next.activeStepIndex = findNextEmptyStep(next, prev.activeStepIndex + 1);
      }

      const nextPhase = getCurrentPhase(next);
      if (nextPhase === 'complete') {
        showNotification(
          'success',
          t.notifications.draftCompleteTitle,
          t.notifications.draftCompleteMsg
        );
      }

      return next;
    });
  };

  const handleClearSlot = (team: TeamSide, action: SlotAction, index: number) => {
    const sequence = getDraftSequence(draftState.firstPick);
    const stepIdx = sequence.findIndex(
      (s) => s.team === team && s.action === action && s.index === index
    );

    setDraftState((prev) => {
      const next = {
        ...prev,
        allyBans: [...prev.allyBans],
        enemyBans: [...prev.enemyBans],
        allyPicks: [...prev.allyPicks],
        enemyPicks: [...prev.enemyPicks],
        activeStepIndex: stepIdx >= 0 ? stepIdx : prev.activeStepIndex,
      };
      if (team === 'ally') {
        if (action === 'ban') next.allyBans[index] = null;
        else next.allyPicks[index] = null;
      } else {
        if (action === 'ban') next.enemyBans[index] = null;
        else next.enemyPicks[index] = null;
      }
      return next;
    });
  };

  const handleUndo = () => {
    if (draftState.history.length === 0) {
      showNotification('warning', t.errors.nothingToUndoTitle, t.errors.nothingToUndoMsg);
      return;
    }

    setDraftState((prev) => {
      const last = prev.history[prev.history.length - 1];
      const next = {
        ...prev,
        allyBans: [...prev.allyBans],
        enemyBans: [...prev.enemyBans],
        allyPicks: [...prev.allyPicks],
        enemyPicks: [...prev.enemyPicks],
        history: prev.history.slice(0, -1),
        activeStepIndex: last.previousStepIndex,
      };
      if (last.team === 'ally') {
        if (last.action === 'ban') next.allyBans[last.index] = null;
        else next.allyPicks[last.index] = null;
      } else {
        if (last.action === 'ban') next.enemyBans[last.index] = null;
        else next.enemyPicks[last.index] = null;
      }
      return next;
    });
  };

  const handleReset = () => {
    setDraftState((prev) => ({
      ...prev,
      allyBans: [null, null, null],
      enemyBans: [null, null, null],
      allyPicks: [null, null, null],
      enemyPicks: [null, null, null],
      activeStepIndex: 0,
      history: [],
    }));
    showNotification('info', t.notifications.draftResetTitle, t.notifications.draftResetMsg);
  };

  const handleToggleFirstPick = () => {
    setDraftState((prev) => ({
      ...prev,
      firstPick: prev.firstPick === 'ally' ? 'enemy' : 'ally',
    }));
  };

  const handleSimulateEnemy = () => {
    if (!draftState.mapId) {
      showNotification('error', t.errors.noMapTitle, t.errors.noMapMsg);
      return;
    }
    if (!currentSlot) {
      showNotification(
        'warning',
        t.errors.draftCompleteTitle,
        t.errors.draftCompleteMsg
      );
      return;
    }
    const topRec = recommendations[0];
    if (topRec) {
      handleSelectBrawler(topRec.brawler);
    }
  };

  const activeTurnLabel = (() => {
    if (!currentSlot) return t.draft.draftFinished;
    if (currentSlot.team === 'ally') {
      return currentSlot.action === 'ban' ? t.draft.allyTurnBan : t.draft.allyTurnPick;
    }
    return currentSlot.action === 'ban' ? t.draft.enemyTurnBan : t.draft.enemyTurnPick;
  })();

  const renderTeamPanel = (side: TeamSide) => {
    const isAlly = side === 'ally';
    const bans = isAlly ? draftState.allyBans : draftState.enemyBans;
    const picks = isAlly ? draftState.allyPicks : draftState.enemyPicks;

    return (
      <motion.div
        initial={{ opacity: 0, x: isAlly ? -20 : 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
        className="bs-panel overflow-hidden"
      >
        {/* Team Header */}
        <div
          className={`px-4 py-3 border-b-[3px] border-slate-950 flex items-center justify-between ${
            isAlly
              ? 'bg-gradient-to-r from-blue-500 to-blue-700'
              : 'bg-gradient-to-r from-rose-500 to-red-700'
          }`}
        >
          <h3 className="font-display text-base sm:text-lg tracking-wide text-white bs-text-stroke-sm">
            {isAlly ? t.draft.allyTeam : t.draft.enemyTeam}
          </h3>
          {draftState.firstPick === side && (
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-heading font-bold bg-brawl-yellow text-slate-950 border-2 border-slate-950 shadow-[0_2px_0_#090d16]">
              {t.draft.firstPick}
            </span>
          )}
        </div>

        <div className="p-3.5 space-y-4">
          {/* Bans */}
          <div>
            <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-2">
              {t.draft.bans}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {bans.map((bId, idx) => {
                const brawler = bId ? BRAWLER_MAP.get(bId) : undefined;
                const isActive =
                  currentSlot?.team === side &&
                  currentSlot?.action === 'ban' &&
                  currentSlot?.index === idx;

                return (
                  <motion.button
                    key={`ban-${side}-${idx}`}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (brawler) handleClearSlot(side, 'ban', idx);
                    }}
                    title={brawler ? t.tooltips.removeSlot : undefined}
                    className={`relative h-16 rounded-xl border-[2.5px] flex flex-col items-center justify-center gap-0.5 px-1 transition-all ${
                      isActive
                        ? 'border-brawl-yellow ring-4 ring-brawl-yellow/40 bg-amber-100/80 dark:bg-amber-500/20 animate-pulse'
                        : brawler
                          ? 'border-slate-950 bg-rose-50 dark:bg-navy-800 shadow-[0_3px_0_#090d16]'
                          : 'border-dashed border-slate-400 dark:border-navy-700 bg-slate-100/70 dark:bg-navy-850/60'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {brawler ? (
                        <motion.div
                          key={brawler.id}
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          className="flex flex-col items-center w-full"
                        >
                          <BrawlerAvatar brawler={brawler} size="sm" dimmed />
                          <span className="text-[10px] font-heading font-bold truncate max-w-full text-slate-800 dark:text-slate-200 line-through mt-0.5">
                            {brawler.name}
                          </span>
                          <span className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white border border-slate-950">
                            <Ban className="w-2.5 h-2.5" />
                          </span>
                        </motion.div>
                      ) : (
                        <span className="text-[11px] font-heading font-bold text-slate-400 dark:text-slate-400">
                          {t.draft.banSlot} {idx + 1}
                        </span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Picks */}
          <div>
            <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-2">
              {t.draft.picks}
            </p>
            <div className="space-y-2.5">
              {picks.map((bId, idx) => {
                const brawler = bId ? BRAWLER_MAP.get(bId) : undefined;
                const isActive =
                  currentSlot?.team === side &&
                  currentSlot?.action === 'pick' &&
                  currentSlot?.index === idx;

                return (
                  <motion.button
                    key={`pick-${side}-${idx}`}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      if (brawler) handleClearSlot(side, 'pick', idx);
                    }}
                    title={brawler ? t.tooltips.removeSlot : undefined}
                    className={`w-full h-16 rounded-xl border-[2.5px] px-3 flex items-center justify-between transition-all ${
                      isActive
                        ? 'border-brawl-yellow ring-4 ring-brawl-yellow/40 bg-amber-100/80 dark:bg-amber-500/20'
                        : brawler
                          ? 'border-slate-950 bg-white dark:bg-navy-800 shadow-[0_3px_0_#090d16] hover:border-rose-500'
                          : 'border-dashed border-slate-400 dark:border-navy-700 bg-slate-100/70 dark:bg-navy-850/60'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {brawler ? (
                        <motion.div
                          key={brawler.id}
                          initial={{ scale: 0.7, opacity: 0, x: isAlly ? -10 : 10 }}
                          animate={{ scale: 1, opacity: 1, x: 0 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          className="flex items-center justify-between w-full gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <BrawlerAvatar brawler={brawler} size="md" />
                            <div className="text-left min-w-0">
                              <p className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate">
                                {brawler.name}
                              </p>
                              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
                                {t.roles[brawler.role]}
                              </p>
                            </div>
                          </div>
                          <X className="w-4 h-4 text-slate-400 hover:text-rose-500 shrink-0" />
                        </motion.div>
                      ) : (
                        <span className="text-xs font-heading font-bold text-slate-400 dark:text-slate-400">
                          {t.draft.pickSlot} {idx + 1}
                        </span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Arena Header: Map Selection, VS Phase Banner & Countdown Timer */}
      <motion.section
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bs-panel p-4 sm:p-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Mode & Map Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t.draft.selectMode}
              </label>
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value as GameModeId | 'all')}
                className="w-full rounded-xl border-[2.5px] border-slate-950 px-3 py-2 text-sm font-bold bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16] outline-none focus:ring-2 focus:ring-brawl-yellow"
              >
                <option value="all">{t.draft.allModes}</option>
                {GAME_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {t.modes[mode]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t.draft.selectMap}
              </label>
              <select
                value={draftState.mapId ?? ''}
                onChange={(e) => e.target.value && handleSelectMap(e.target.value)}
                className="w-full rounded-xl border-[2.5px] border-slate-950 px-3 py-2 text-sm font-bold bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16] outline-none focus:ring-2 focus:ring-brawl-yellow"
              >
                <option value="" disabled>
                  — {t.draft.selectMap} —
                </option>
                {filteredMaps.map((m) => (
                  <option key={m.id} value={m.id}>
                    {t.maps[m.id]} ({t.modes[m.mode]})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Phase + VS + Countdown */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border-[2.5px] border-slate-950 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_3px_0_#090d16]">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-7 h-7 rounded-lg bg-brawl-yellow text-slate-950 border-2 border-slate-950 flex items-center justify-center font-display text-xs"
              >
                VS
              </motion.div>
              <div className="leading-tight">
                <p className="font-display text-sm tracking-wide bs-text-stroke-sm">
                  {t.phases[currentPhase].label}
                </p>
                <p className="text-[11px] font-bold text-amber-200">{activeTurnLabel}</p>
              </div>
              {currentPhase !== 'complete' && draftState.mapId && (
                <div
                  className={`ml-1 flex items-center gap-1 px-2 py-1 rounded-lg border-2 border-slate-950 font-display text-xs tabular-nums ${
                    timeLeft <= 6
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-slate-950/50 text-brawl-yellow'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{timeLeft}s</span>
                </div>
              )}
            </div>

            <Tooltip content={t.tooltips.firstPick}>
              <button
                type="button"
                onClick={handleToggleFirstPick}
                className="bs-btn px-3 py-2 text-xs bg-white text-slate-900 hover:bg-sky-50 dark:bg-navy-800 dark:text-white dark:hover:bg-navy-700"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-brawl-blue" />
                <span>
                  {draftState.firstPick === 'ally' ? t.draft.allyFirst : t.draft.enemyFirst}
                </span>
              </button>
            </Tooltip>

            <Tooltip content={t.tooltips.simulateEnemy}>
              <button
                type="button"
                onClick={handleSimulateEnemy}
                className="bs-btn px-3 py-2 text-xs bg-gradient-to-b from-brawl-yellow to-amber-400 text-slate-950 hover:brightness-105"
              >
                <Bot className="w-4 h-4" />
                <span>{t.draft.simulateEnemy}</span>
              </button>
            </Tooltip>

            <Tooltip content={t.tooltips.undo}>
              <button
                type="button"
                onClick={handleUndo}
                className="bs-btn px-3 py-2 text-xs bg-white text-slate-900 hover:bg-sky-50 dark:bg-navy-800 dark:text-white dark:hover:bg-navy-700"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.draft.undo}</span>
              </button>
            </Tooltip>

            <Tooltip content={t.tooltips.reset}>
              <button
                type="button"
                onClick={handleReset}
                className="bs-btn px-3 py-2 text-xs bg-rose-500 text-white hover:bg-rose-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.draft.reset}</span>
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Map Traits Bar */}
        {currentMap ? (
          <div className="mt-4 pt-3 border-t-2 border-slate-200 dark:border-navy-700 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 font-heading font-bold text-slate-800 dark:text-white">
              <MapPin className="w-4 h-4 text-brawl-purple dark:text-brawl-yellow" />
              <span>
                {t.modes[currentMap.mode]} — {t.maps[currentMap.id]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {currentMap.traits.map((trait) => (
                <span
                  key={trait}
                  className="px-2.5 py-0.5 rounded-lg font-bold border-2 border-slate-950 bg-sky-200 text-slate-950 dark:bg-brawl-blue/30 dark:text-sky-200"
                >
                  {t.mapTraits[trait]}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {currentMap.favoredRoles.map((role) => (
                <span
                  key={role}
                  className="px-2.5 py-0.5 rounded-lg font-bold border-2 border-slate-950 bg-purple-200 text-slate-950 dark:bg-brawl-purple/40 dark:text-purple-200"
                >
                  {t.roles[role]}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-rose-600 dark:text-brawl-yellow font-bold">
            {t.draft.selectMapPrompt}
          </p>
        )}
      </motion.section>

      {/* Main Arena Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Blue Team */}
        <div className="lg:col-span-3 order-1">{renderTeamPanel('ally')}</div>

        {/* Center: Recommendations & Brawler Pool */}
        <div className="lg:col-span-6 order-3 lg:order-2 space-y-5">
          {/* Recommendations */}
          <section className="bs-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-brawl-yellow text-slate-950 border-2 border-slate-950">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="font-display text-base tracking-wide text-slate-900 dark:text-white">
                  {t.draft.recommendations.title}
                </h2>
              </div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
                {currentSlot?.action === 'ban'
                  ? t.draft.recommendations.subtitleBan
                  : t.draft.recommendations.subtitlePick}
              </span>
            </div>

            {!draftState.mapId ? (
              <p className="text-xs font-bold text-slate-500 dark:text-slate-300 py-2">
                {t.draft.recommendations.emptyMap}
              </p>
            ) : currentPhase === 'complete' ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-brawl-green py-2">
                <Swords className="w-4 h-4" />
                <span>{t.draft.recommendations.complete}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recommendations.map((rec) => (
                  <motion.button
                    key={rec.brawler.id}
                    type="button"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSelectBrawler(rec.brawler)}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] text-left bg-sky-50 hover:bg-amber-50 dark:bg-navy-800 dark:hover:bg-navy-700 transition-colors"
                  >
                    <BrawlerAvatar brawler={rec.brawler} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate">
                          {rec.brawler.name}
                        </span>
                        {settings.showRecommendationScores && (
                          <span className="px-1.5 py-0.5 rounded-md text-[11px] font-display bg-brawl-yellow text-slate-950 border border-slate-950 tabular-nums">
                            {rec.score}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rec.reasons.map((r, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white text-slate-700 border border-slate-300 dark:bg-navy-900 dark:text-slate-200 dark:border-navy-700"
                          >
                            {formatReason(r)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </section>

          {/* Collectible Brawler Pool */}
          <section className="bs-panel p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base tracking-wide text-slate-900 dark:text-white">
                  {t.draft.brawlerPool}
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-lg border-2 border-slate-950 bg-brawl-cyan/30 text-slate-900 dark:bg-brawl-blue/30 dark:text-white font-bold">
                  {t.draft.availableCount}:{' '}
                  {BRAWLERS.length - banned.size - picked.size}
                </span>
              </div>

              <div className="relative flex-1 sm:max-w-[220px]">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.draft.searchBrawler}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border-[2.5px] border-slate-950 text-xs font-bold bg-sky-50 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-brawl-yellow outline-none dark:bg-navy-800 dark:text-white"
                />
              </div>
            </div>

            {/* Role Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-heading font-bold border-2 border-slate-950 transition-all ${
                  roleFilter === 'all'
                    ? 'bg-brawl-yellow text-slate-950 shadow-[0_2px_0_#090d16]'
                    : 'bg-white text-slate-700 hover:bg-sky-50 dark:bg-navy-800 dark:text-slate-200'
                }`}
              >
                {t.draft.allRoles}
              </button>
              {ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-heading font-bold border-2 border-slate-950 transition-all ${
                    roleFilter === role
                      ? 'bg-brawl-yellow text-slate-950 shadow-[0_2px_0_#090d16]'
                      : 'bg-white text-slate-700 hover:bg-sky-50 dark:bg-navy-800 dark:text-slate-200'
                  }`}
                >
                  {t.roles[role]}
                </button>
              ))}
            </div>

            {/* Collectible Cards Grid */}
            {filteredBrawlers.length === 0 ? (
              <p className="text-center text-xs font-bold text-slate-500 dark:text-slate-300 py-8">
                {t.draft.noBrawlersFound}
              </p>
            ) : (
              <div
                className={`grid gap-2.5 max-h-[420px] overflow-y-auto pr-1 pt-1 pb-2 ${
                  settings.compactBrawlerGrid
                    ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5'
                    : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
                }`}
              >
                {filteredBrawlers.map((brawler) => (
                  <BrawlerCard
                    key={brawler.id}
                    brawler={brawler}
                    isBanned={banned.has(brawler.id)}
                    isPicked={picked.has(brawler.id)}
                    compact={settings.compactBrawlerGrid}
                    onSelect={handleSelectBrawler}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Red Team */}
        <div className="lg:col-span-3 order-2 lg:order-3">
          {renderTeamPanel('enemy')}
        </div>
      </div>

      {/* Final Team Analysis */}
      <DraftAnalysisPanel analysis={analysis} hasAnyPicks={hasAnyPicks} />
    </div>
  );
};
