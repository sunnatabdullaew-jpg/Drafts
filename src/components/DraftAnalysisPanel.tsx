import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Swords,
  Lightbulb,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { DraftAnalysis, TeamMetrics } from '../types';

interface DraftAnalysisPanelProps {
  analysis: DraftAnalysis;
  hasAnyPicks: boolean;
}

const METRIC_KEYS: (keyof TeamMetrics)[] = [
  'offense',
  'defense',
  'control',
  'mobility',
  'range',
];

export const DraftAnalysisPanel: React.FC<DraftAnalysisPanelProps> = ({
  analysis,
  hasAnyPicks,
}) => {
  const { t } = useLanguage();

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bs-panel p-5"
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div className="p-2 rounded-xl bg-brawl-yellow text-slate-950 border-2 border-slate-950 shadow-[0_2px_0_#090d16]">
          <TrendingUp className="w-5 h-5" />
        </div>
        <h2 className="font-display text-lg tracking-wide text-slate-900 dark:text-white">
          {t.draft.analysis.title}
        </h2>
      </div>

      {!hasAnyPicks ? (
        <div className="rounded-xl border-2 border-dashed p-6 text-center text-sm font-bold border-slate-300 text-slate-500 dark:border-navy-700 dark:text-slate-300">
          {t.draft.analysis.noDataYet}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Win Probability */}
          <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-sky-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
            <div className="flex items-center justify-between text-xs font-heading font-bold mb-2">
              <span className="text-blue-600 dark:text-brawl-cyan">
                {t.draft.analysis.allyChance}: {analysis.allyWinProbability}%
              </span>
              <span className="text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                {t.draft.analysis.winProbability}
              </span>
              <span className="text-rose-600 dark:text-rose-400">
                {t.draft.analysis.enemyChance}: {analysis.enemyWinProbability}%
              </span>
            </div>
            <div className="h-4 w-full rounded-full overflow-hidden flex border-2 border-slate-950 bg-slate-200 dark:bg-navy-700">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-brawl-cyan transition-all duration-500"
                style={{ width: `${analysis.allyWinProbability}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-red-600 transition-all duration-500"
                style={{ width: `${analysis.enemyWinProbability}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Team Comparison */}
            <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-sky-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
              <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3.5">
                {t.draft.analysis.teamComparison}
              </h3>
              <div className="space-y-3">
                {METRIC_KEYS.map((key) => {
                  const allyVal = analysis.allyMetrics[key];
                  const enemyVal = analysis.enemyMetrics[key];
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-blue-600 dark:text-brawl-cyan tabular-nums">
                          {allyVal}
                        </span>
                        <span className="text-slate-700 dark:text-slate-200">
                          {t.draft.analysis.metrics[key]}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400 tabular-nums">
                          {enemyVal}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 h-2.5">
                        <div className="bg-slate-200 dark:bg-navy-700 rounded-l-full overflow-hidden flex justify-end border border-slate-950">
                          <div
                            className="h-full bg-blue-500 transition-all duration-500"
                            style={{ width: `${allyVal}%` }}
                          />
                        </div>
                        <div className="bg-slate-200 dark:bg-navy-700 rounded-r-full overflow-hidden border border-slate-950">
                          <div
                            className="h-full bg-rose-500 transition-all duration-500"
                            style={{ width: `${enemyVal}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="space-y-4">
              {analysis.strengthKeys.length > 0 && (
                <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-emerald-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
                  <h3 className="flex items-center gap-2 font-heading font-bold text-sm text-emerald-700 dark:text-brawl-green mb-2">
                    <ShieldCheck className="w-4 h-4" />
                    {t.draft.analysis.strengths}
                  </h3>
                  <ul className="space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {analysis.strengthKeys.map((k) => (
                      <li key={k} className="flex items-start gap-2">
                        <span className="mt-1 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950 shrink-0" />
                        <span>{t.draft.analysis.strengthItems[k]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.weaknessKeys.length > 0 && (
                <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-amber-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
                  <h3 className="flex items-center gap-2 font-heading font-bold text-sm text-amber-700 dark:text-brawl-yellow mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    {t.draft.analysis.weaknesses}
                  </h3>
                  <ul className="space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {analysis.weaknessKeys.map((k) => (
                      <li key={k} className="flex items-start gap-2">
                        <span className="mt-1 w-2 h-2 rounded-full bg-amber-500 border border-slate-950 shrink-0" />
                        <span>{t.draft.analysis.weaknessItems[k]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Key Matchups & Tactical Tips */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {analysis.keyMatchups.length > 0 && (
              <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-sky-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
                <h3 className="flex items-center gap-2 font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">
                  <Swords className="w-4 h-4 text-brawl-purple dark:text-brawl-yellow" />
                  {t.draft.analysis.keyMatchups}
                </h3>
                <div className="space-y-2">
                  {analysis.keyMatchups.map((m, idx) => (
                    <div
                      key={`${m.allyName}-${m.enemyName}-${idx}`}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-white dark:bg-navy-800 border-2 border-slate-950"
                    >
                      <span className="font-bold text-slate-900 dark:text-white">
                        {m.allyName} <span className="text-slate-400 mx-1">VS</span>{' '}
                        {m.enemyName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-heading font-bold border border-slate-950 ${
                          m.advantage === 'ally'
                            ? 'bg-brawl-green text-slate-950'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {m.advantage === 'ally'
                          ? t.draft.analysis.advantageAlly
                          : t.draft.analysis.advantageEnemy}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analysis.tipKeys.length > 0 && (
              <div className="rounded-xl border-[2.5px] border-slate-950 p-4 bg-sky-50 dark:bg-navy-850 shadow-[0_3px_0_#090d16]">
                <h3 className="flex items-center gap-2 font-heading font-bold text-sm text-blue-700 dark:text-brawl-cyan mb-2.5">
                  <Lightbulb className="w-4 h-4" />
                  {t.draft.analysis.tacticalTips}
                </h3>
                <ul className="space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {analysis.tipKeys.map((k) => (
                    <li key={k} className="flex items-start gap-2">
                      <span className="mt-1 w-2 h-2 rounded-full bg-brawl-blue border border-slate-950 shrink-0" />
                      <span>{t.draft.analysis.tipItems[k]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.section>
  );
};
