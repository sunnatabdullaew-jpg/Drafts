import React, { useState } from 'react';
import type { Brawler, BrawlerRarity } from '../types';

interface BrawlerAvatarProps {
  brawler: Brawler;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  dimmed?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'w-9 h-9 text-xs rounded-xl',
  md: 'w-12 h-12 text-sm rounded-xl',
  lg: 'w-16 h-16 text-base rounded-2xl',
  xl: 'w-20 h-20 text-lg rounded-2xl',
};

export const RARITY_BG: Record<BrawlerRarity, string> = {
  starting: 'from-sky-400 to-blue-600',
  rare: 'from-emerald-400 to-green-600',
  superRare: 'from-blue-400 to-indigo-600',
  epic: 'from-purple-400 to-fuchsia-600',
  mythic: 'from-rose-500 to-red-700',
  legendary: 'from-amber-300 via-yellow-400 to-orange-500',
};

export const BrawlerAvatar: React.FC<BrawlerAvatarProps> = ({
  brawler,
  size = 'md',
  dimmed = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const initials = brawler.name
    .split(/[\s&-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const portraitUrl = `https://cdn.brawlify.com/brawlers/borderless/${brawler.apiId}.png`;

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center font-display text-white border-[2.5px] border-slate-950 shadow-[0_2px_0_#090d16] select-none overflow-hidden bg-gradient-to-br ${
        RARITY_BG[brawler.rarity]
      } ${SIZE_CLASSES[size]} ${dimmed ? 'opacity-45 grayscale' : ''} ${className}`}
    >
      {!imgError ? (
        <img
          src={portraitUrl}
          alt={brawler.name}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top scale-105"
        />
      ) : (
        <span className="tracking-tight bs-text-stroke-sm">{initials}</span>
      )}
    </div>
  );
};
