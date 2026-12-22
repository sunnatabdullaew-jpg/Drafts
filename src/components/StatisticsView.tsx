import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, ArrowUpDown, Users, Trophy, Flame, Ban } from 'lucide-react';
import { BRAWLERS, BRAWLER_MAP } from '../data/brawlers';
import { GAME_MODES } from '../data/maps';
import { useLanguage } from '../context/LanguageContext';
import { BrawlerAvatar } from './BrawlerAvatar';
import { Tooltip } from './Tooltip';
import type { GameModeId } from '../types';

type SortKey = 'winRate' | 'pickRate' | 'banRate';

export const StatisticsView: React.FC = () => {
  const { t } = useLanguage();
  const [sortKey, setSortKey] = useState<SortKey>('winRate');
  const [sortDesc, setSortDesc] = useState(true);

  const overview = useMemo(() => {
    const total = BRAWLERS.length;
    const avgWin =
      BRAWLERS.reduce((sum, b) => sum + b.winRate, 0) / Math.max(1, total);
    const topPick = [...BRAWLERS].sort((a, b) => b.pickRate - a.pickRate)[0];
    const topBan = [...BRAWLERS].sort((a, b) => b.banRate - a.banRate)[0];

    return {
      total,
      avgWin: avgWin.toFixed(1),
      topPick,
      topBan,
    };
  }, []);

  const sortedBrawlers = useMemo(() => {
    return [...BRAWLERS].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDesc ? -diff : diff;
    });
  }, [sortKey, sortDesc]);

  const topSynergies = useMemo(() => {
    const pairs: { a: string; b: string; score: number }[] = [];
    const seen = new Set<string>();
    for (const brawler of BRAWLERS) {
      for (const synId of brawler.synergies) {
        const key = [brawler.id, synId].sort().join(':');
        if (seen.has(key)) continue;
        seen.add(key);
        const partner = BRAWLER_MAP.get(synId);
        if (partner) {
          pairs.push({
            a: brawler.id,
            b: partner.id,
            score: Math.round((brawler.winRate + partner.winRate) / 2 + 4.2),
          });
        }
      }
    }
    return pairs.sort((x, y) => y.score - x.score).slice(0, 6);
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const getBestModes = (aff: Record<GameModeId, number>): GameModeId[] => {
    return [...GAME_MODES]
      .sort((a, b) => aff[b] - aff[a])
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      {/* Title & Overview */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bs-panel p-5"
      >
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brawl-blue text-white border-2 border-slate-950 shadow-[0_3px_0_#090d16]">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl tracking-wide text-slate-900 dark:text-white">
              {t.statistics.title}
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t.statistics.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="p-4 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-sky-50 dark:bg-navy-800">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-heading font-bold">
              <Users className="w-4 h-4 text-brawl-purple dark:text-brawl-yellow" />
              <span>{t.statistics.overview.totalBrawlers}</span>
            </div>
            <p className="mt-2 font-display text-3xl text-slate-900 dark:text-white tabular-nums">
              {overview.total}
            </p>
          </div>

          <div className="p-4 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-emerald-50 dark:bg-navy-800">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-heading font-bold">
              <Trophy className="w-4 h-4 text-emerald-500" />
              <span>{t.statistics.overview.avgWinRate}</span>
            </div>
            <p className="mt-2 font-display text-3xl text-emerald-600 dark:text-brawl-green tabular-nums">
              {overview.avgWin}%
            </p>
          </div>

          <div className="p-4 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-amber-50 dark:bg-navy-800">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-heading font-bold">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>{t.statistics.overview.topPick}</span>
            </div>
            <p className="mt-2 font-display text-xl text-slate-900 dark:text-white truncate">
              {overview.topPick.name}{' '}
              <span className="text-xs font-heading font-bold text-blue-600 dark:text-brawl-cyan">
                ({overview.topPick.pickRate}%)
              </span>
            </p>
          </div>

          <div className="p-4 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-rose-50 dark:bg-navy-800">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-heading font-bold">
              <Ban className="w-4 h-4 text-rose-500" />
              <span>{t.statistics.overview.topBan}</span>
            </div>
            <p className="mt-2 font-display text-xl text-slate-900 dark:text-white truncate">
              {overview.topBan.name}{' '}
              <span className="text-xs font-heading font-bold text-rose-600 dark:text-rose-400">
                ({overview.topBan.banRate}%)
              </span>
            </p>
          </div>
        </div>
      </motion.section>

      {/* Top Synergies */}
      <section className="bs-panel p-5">
        <h2 className="font-display text-lg tracking-wide text-slate-900 dark:text-white">
          {t.statistics.topSynergies}
        </h2>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mb-4">
          {t.statistics.synergyDesc}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {topSynergies.map((pair) => {
            const bA = BRAWLER_MAP.get(pair.a);
            const bB = BRAWLER_MAP.get(pair.b);
            if (!bA || !bB) return null;
            return (
              <motion.div
                key={`${pair.a}-${pair.b}`}
                whileHover={{ scale: 1.02 }}
                className="flex items-center justify-between p-3 rounded-xl border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] bg-sky-50 dark:bg-navy-800"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-2">
                    <BrawlerAvatar brawler={bA} size="sm" />
                    <BrawlerAvatar brawler={bB} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading font-bold text-xs text-slate-900 dark:text-white truncate">
                      {bA.name} + {bB.name}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-300">
                      {t.roles[bA.role]} • {t.roles[bB.role]}
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg text-xs font-display bg-brawl-green text-slate-950 border-2 border-slate-950 tabular-nums">
                  {pair.score}%
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Full Table */}
      <section className="bs-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-[3px] border-slate-950 text-xs font-heading uppercase tracking-wider bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <th className="py-3 px-4 font-bold">{t.statistics.table.brawler}</th>
                <th className="py-3 px-4 font-bold">{t.statistics.table.role}</th>
                <th className="py-3 px-4 font-bold">{t.statistics.table.tier}</th>
                <th className="py-3 px-4 font-bold">
                  <Tooltip content={t.tooltips.winRate}>
                    <button
                      type="button"
                      onClick={() => handleSort('winRate')}
                      className="inline-flex items-center gap-1 hover:text-brawl-yellow"
                    >
                      <span>{t.statistics.table.winRate}</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </th>
                <th className="py-3 px-4 font-bold">
                  <Tooltip content={t.tooltips.pickRate}>
                    <button
                      type="button"
                      onClick={() => handleSort('pickRate')}
                      className="inline-flex items-center gap-1 hover:text-brawl-yellow"
                    >
                      <span>{t.statistics.table.pickRate}</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </th>
                <th className="py-3 px-4 font-bold">
                  <Tooltip content={t.tooltips.banRate}>
                    <button
                      type="button"
                      onClick={() => handleSort('banRate')}
                      className="inline-flex items-center gap-1 hover:text-brawl-yellow"
                    >
                      <span>{t.statistics.table.banRate}</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </th>
                <th className="py-3 px-4 font-bold hidden md:table-cell">
                  {t.statistics.table.bestModes}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-200 dark:divide-navy-800 text-sm">
              {sortedBrawlers.map((b) => (
                <tr
                  key={b.id}
                  className="bg-white hover:bg-sky-50 dark:bg-navy-900 dark:hover:bg-navy-800 transition-colors"
                >
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <BrawlerAvatar brawler={b} size="sm" />
                      <span className="font-heading font-bold text-slate-900 dark:text-white">
                        {b.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t.roles[b.role]}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="px-2 py-0.5 rounded-md text-xs font-display border-2 border-slate-950 bg-brawl-yellow text-slate-950">
                      {b.tier}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-extrabold text-emerald-600 dark:text-brawl-green tabular-nums">
                    {b.winRate}%
                  </td>
                  <td className="py-2.5 px-4 font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {b.pickRate}%
                  </td>
                  <td className="py-2.5 px-4 font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    {b.banRate}%
                  </td>
                  <td className="py-2.5 px-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {getBestModes(b.modeAffinity).map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-lg text-[11px] font-bold border border-slate-950 bg-sky-200 text-slate-950 dark:bg-brawl-blue/30 dark:text-sky-200"
                        >
                          {t.modes[m]}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
