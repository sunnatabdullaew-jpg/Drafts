import React from 'react';
import { motion } from 'framer-motion';
import {
  Swords,
  Shield,
  Zap,
  Heart,
  Crosshair,
  Radio,
  Bomb,
  Ban,
  Check,
} from 'lucide-react';
import { BrawlerAvatar, RARITY_BG } from './BrawlerAvatar';
import { useLanguage } from '../context/LanguageContext';
import type { Brawler, BrawlerRole, TierRank } from '../types';

interface BrawlerCardProps {
  brawler: Brawler;
  isBanned: boolean;
  isPicked: boolean;
  compact?: boolean;
  onSelect: (brawler: Brawler) => void;
}

const ROLE_ICON: Record<BrawlerRole, React.ReactNode> = {
  damageDealer: <Swords className="w-3 h-3" />,
  tank: <Shield className="w-3 h-3" />,
  assassin: <Zap className="w-3 h-3" />,
  support: <Heart className="w-3 h-3" />,
  marksman: <Crosshair className="w-3 h-3" />,
  controller: <Radio className="w-3 h-3" />,
  artillery: <Bomb className="w-3 h-3" />,
};

const TIER_PILL: Record<TierRank, string> = {
  S: 'bg-brawl-yellow text-slate-950',
  A: 'bg-brawl-purple text-white',
  B: 'bg-brawl-blue text-white',
  C: 'bg-slate-500 text-white',
};

export const BrawlerCard: React.FC<BrawlerCardProps> = ({
  brawler,
  isBanned,
  isPicked,
  compact = false,
  onSelect,
}) => {
  const { t } = useLanguage();
  const unavailable = isBanned || isPicked;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(brawler)}
      whileHover={unavailable ? undefined : { scale: 1.05, y: -3 }}
      whileTap={unavailable ? undefined : { scale: 0.96, y: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      title={t.tooltips.brawlerCard}
      className={`group relative flex flex-col items-center rounded-2xl border-[3px] border-slate-950 overflow-hidden text-center transition-shadow ${
        compact ? 'p-1.5' : 'p-2.5'
      } ${
        unavailable
          ? 'opacity-55 bg-slate-200 dark:bg-navy-850 shadow-none cursor-not-allowed'
          : 'bg-white dark:bg-navy-800 shadow-[0_4px_0_#090d16] hover:shadow-[0_6px_0_#090d16,0_0_16px_rgba(255,208,0,0.45)] cursor-pointer'
      }`}
    >
      {/* Top Rarity Strip */}
      <div
        className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${
          RARITY_BG[brawler.rarity]
        }`}
      />

      {/* Tier Badge */}
      <span
        className={`absolute top-2.5 right-1.5 z-10 px-1.5 py-0.2 rounded-md text-[10px] font-display border-[1.5px] border-slate-950 shadow-[0_1px_0_#090d16] ${
          TIER_PILL[brawler.tier]
        }`}
      >
        {brawler.tier}
      </span>

      {/* Class Icon */}
      <span
        title={t.roles[brawler.role]}
        className="absolute top-2.5 left-1.5 z-10 p-1 rounded-md bg-slate-900/80 text-white border border-slate-950"
      >
        {ROLE_ICON[brawler.role]}
      </span>

      {/* Artwork */}
      <div className="mt-2 transition-transform duration-200 group-hover:scale-105">
        <BrawlerAvatar
          brawler={brawler}
          size={compact ? 'md' : 'lg'}
          dimmed={unavailable}
        />
      </div>

      {/* Name & Role */}
      <span className="mt-1.5 font-heading font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate max-w-full leading-tight">
        {brawler.name}
      </span>
      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 truncate max-w-full">
        {t.roles[brawler.role]}
      </span>

      {/* Banned / Picked Overlay */}
      {isBanned && (
        <div className="absolute inset-0 bg-rose-950/55 flex flex-col items-center justify-center gap-0.5">
          <div className="p-1.5 rounded-full bg-rose-600 text-white border-2 border-slate-950 shadow">
            <Ban className="w-4 h-4" />
          </div>
          <span className="font-display text-xs tracking-wider text-white bs-text-stroke-sm">
            {t.draft.bannedBadge}
          </span>
        </div>
      )}

      {isPicked && (
        <div className="absolute inset-0 bg-blue-950/55 flex flex-col items-center justify-center gap-0.5">
          <div className="p-1.5 rounded-full bg-brawl-blue text-white border-2 border-slate-950 shadow">
            <Check className="w-4 h-4" />
          </div>
          <span className="font-display text-xs tracking-wider text-white bs-text-stroke-sm">
            {t.draft.pickedBadge}
          </span>
        </div>
      )}
    </motion.button>
  );
};
