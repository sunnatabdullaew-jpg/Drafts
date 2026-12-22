import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import { BRAWLERS } from '../data/brawlers';
import { GAME_MODES } from '../data/maps';
import { useLanguage } from '../context/LanguageContext';
import { BrawlerAvatar } from './BrawlerAvatar';
import type { BrawlerRole, GameModeId, TierRank } from '../types';

const TIERS: TierRank[] = ['S', 'A', 'B', 'C'];
const ROLES: BrawlerRole[] = [
  'damageDealer',
  'tank',
  'assassin',
  'support',
  'marksman',
  'controller',
  'artillery',
];

const TIER_HEADER_STYLES: Record<TierRank, string> = {
  S: 'from-brawl-yellow via-amber-400 to-orange-500 text-slate-950',
  A: 'from-purple-500 to-fuchsia-600 text-white',
  B: 'from-blue-500 to-indigo-600 text-white',
  C: 'from-slate-500 to-slate-600 text-white',
};

export const TierListView: React.FC = () => {
  const { t } = useLanguage();
  const [modeFilter, setModeFilter] = useState<GameModeId | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<BrawlerRole | 'all'>('all');

  const grouped = useMemo(() => {
    const result: Record<TierRank, typeof BRAWLERS> = { S: [], A: [], B: [], C: [] };

    const filtered = BRAWLERS.filter((b) => {
      if (roleFilter !== 'all' && b.role !== roleFilter) return false;
      if (modeFilter !== 'all' && b.modeAffinity[modeFilter] < 7) return false;
      return true;
    });

    for (const b of filtered) {
      let effectiveTier = b.tier;
      if (modeFilter !== 'all') {
        const aff = b.modeAffinity[modeFilter];
        if (aff === 10) effectiveTier = 'S';
        else if (aff >= 8) effectiveTier = 'A';
        else effectiveTier = 'B';
      }
      result[effectiveTier].push(b);
    }

    return result;
  }, [modeFilter, roleFilter]);

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bs-panel p-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-brawl-yellow text-slate-950 border-2 border-slate-950 shadow-[0_3px_0_#090d16]">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl tracking-wide text-slate-900 dark:text-white">
                {t.tierList.title}
              </h1>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                {t.tierList.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-[280px]">
            <div>
              <label className="block text-xs font-heading font-bold uppercase text-slate-500 dark:text-slate-300 mb-1">
                {t.tierList.filterByMode}
              </label>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as GameModeId | 'all')}
                className="w-full rounded-xl border-[2.5px] border-slate-950 px-3 py-2 text-sm font-bold bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16] outline-none"
              >
                <option value="all">{t.tierList.allModes}</option>
                {GAME_MODES.map((m) => (
                  <option key={m} value={m}>
                    {t.modes[m]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase text-slate-500 dark:text-slate-300 mb-1">
                {t.tierList.filterByRole}
              </label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as BrawlerRole | 'all')}
                className="w-full rounded-xl border-[2.5px] border-slate-950 px-3 py-2 text-sm font-bold bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16] outline-none"
              >
                <option value="all">{t.tierList.allRoles}</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {t.roles[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Tier Rows */}
      <div className="space-y-4">
        {TIERS.map((tier, idx) => {
          const list = grouped[tier];
          return (
            <motion.section
              key={tier}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="bs-panel overflow-hidden"
            >
              <div
                className={`px-5 py-3 border-b-[3px] border-slate-950 bg-gradient-to-r ${TIER_HEADER_STYLES[tier]} flex flex-wrap items-center justify-between gap-2`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-display text-xl tracking-wide">
                    {t.tiers[tier]}
                  </span>
                  <span className="text-xs font-bold opacity-90 hidden sm:inline">
                    — {t.tierList.tierDescriptions[tier]}
                  </span>
                </div>
                <span className="text-xs font-heading font-bold px-2.5 py-0.5 rounded-lg bg-slate-950/20 border border-slate-950/30">
                  {list.length} {t.tierList.brawlersCount}
                </span>
              </div>

              <div className="p-4">
                {list.length === 0 ? (
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-300 py-2">
                    {t.draft.noBrawlersFound}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {list.map((b) => (
                      <motion.div
                        key={b.id}
                        whileHover={{ scale: 1.04, y: -2 }}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-sky-50 dark:bg-navy-800"
                      >
                        <BrawlerAvatar brawler={b} size="sm" />
                        <div className="min-w-0">
                          <p className="font-heading font-bold text-xs text-slate-900 dark:text-white truncate">
                            {b.name}
                          </p>
                          <p className="text-[10px] font-bold text-slate-500 dark:text-slate-300 truncate">
                            {t.roles[b.role]}
                          </p>
                          <p className="text-[10px] font-extrabold text-emerald-600 dark:text-brawl-green tabular-nums">
                            {t.tierList.winRateShort}: {b.winRate}%
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
};
