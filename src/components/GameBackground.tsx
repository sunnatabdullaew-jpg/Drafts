import React from 'react';
import { motion } from 'framer-motion';

export type BackgroundVariant =
  | 'lobby'
  | 'ban'
  | 'pick'
  | 'analysis'
  | 'tierList'
  | 'statistics'
  | 'settings';

interface GameBackgroundProps {
  variant: BackgroundVariant;
}

const VARIANT_GRADIENTS: Record<BackgroundVariant, { dark: string; light: string }> = {
  lobby: {
    dark: 'from-[#0c1445] via-[#1b1464] to-[#0a0d24]',
    light: 'from-[#5bc0ff] via-[#83d2ff] to-[#c9b6ff]',
  },
  ban: {
    dark: 'from-[#280b3b] via-[#3c0f38] to-[#111336]',
    light: 'from-[#ff96c5] via-[#ffb4a2] to-[#a0c4ff]',
  },
  pick: {
    dark: 'from-[#0b235c] via-[#26126b] to-[#0d143a]',
    light: 'from-[#4cc9f0] via-[#72b5ff] to-[#b892ff]',
  },
  analysis: {
    dark: 'from-[#0f264f] via-[#2c1259] to-[#0b1336]',
    light: 'from-[#70d6ff] via-[#ffd670] to-[#c8b6ff]',
  },
  tierList: {
    dark: 'from-[#1a1047] via-[#2f1160] to-[#0c1236]',
    light: 'from-[#72efdd] via-[#80bfff] to-[#cdb4db]',
  },
  statistics: {
    dark: 'from-[#092047] via-[#17255a] to-[#0a0e29]',
    light: 'from-[#64dfdf] via-[#74c0fc] to-[#b197fc]',
  },
  settings: {
    dark: 'from-[#131842] via-[#221957] to-[#0b0e26]',
    light: 'from-[#a0c4ff] via-[#bdb2ff] to-[#ffc6ff]',
  },
};

const FLOATING_STARS = [
  { x: '8%', y: '14%', size: 22, delay: 0, dur: 6 },
  { x: '86%', y: '18%', size: 28, delay: 1.2, dur: 7 },
  { x: '18%', y: '72%', size: 18, delay: 0.6, dur: 5.5 },
  { x: '76%', y: '68%', size: 24, delay: 1.8, dur: 6.5 },
  { x: '50%', y: '12%', size: 16, delay: 0.9, dur: 5 },
  { x: '92%', y: '48%', size: 20, delay: 2.1, dur: 7.5 },
  { x: '5%', y: '45%', size: 16, delay: 1.5, dur: 6 },
];

const StarShape: React.FC<{ size: number; className?: string }> = ({
  size,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 1.5l3.09 6.26L22 8.77l-5 4.87 1.18 6.88L12 17.27l-6.18 3.25L7 13.64 2 8.77l6.91-1.01L12 1.5z" />
  </svg>
);

export const GameBackground: React.FC<GameBackgroundProps> = ({ variant }) => {
  const grad = VARIANT_GRADIENTS[variant];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Light mode base gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${grad.light} dark:opacity-0 opacity-100 transition-opacity duration-500`}
      />
      {/* Dark mode base gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${grad.dark} opacity-0 dark:opacity-100 transition-opacity duration-500`}
      />

      {/* Subtle diagonal Brawl Stars comic stripes */}
      <div className="absolute inset-0 bs-stripes opacity-40 dark:opacity-25" />

      {/* Animated Energy Orbs / Cartoon Explosions */}
      <motion.div
        animate={{
          scale: [1, 1.14, 1],
          opacity: [0.35, 0.55, 0.35],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 -left-24 w-96 h-96 rounded-full blur-3xl bg-brawl-cyan/40 dark:bg-brawl-blue/25"
      />
      <motion.div
        animate={{
          scale: [1, 1.18, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl bg-brawl-purple/35 dark:bg-brawl-purple/30"
      />

      {/* Cartoon Clouds (especially lively in Light mode, subtle in Dark mode) */}
      <motion.div
        animate={{ x: [-20, 25, -20] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:block absolute top-24 left-[6%] w-40 h-12 rounded-full bg-white/35 dark:bg-white/5 blur-[1px]"
      />
      <motion.div
        animate={{ x: [20, -25, 20] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:block absolute top-40 right-[8%] w-52 h-14 rounded-full bg-white/30 dark:bg-white/5 blur-[1px]"
      />

      {/* Floating Brawl Stars */}
      {FLOATING_STARS.map((star, idx) => (
        <motion.div
          key={idx}
          style={{ left: star.x, top: star.y }}
          animate={{
            y: [-10, 12, -10],
            rotate: [0, 18, -12, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: star.dur,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: star.delay,
          }}
          className={`absolute text-brawl-yellow drop-shadow-[0_2px_0_rgba(9,13,22,0.55)] opacity-75 dark:opacity-55 ${
            idx > 4 ? 'hidden md:block' : ''
          }`}
        >
          <StarShape size={star.size} />
        </motion.div>
      ))}
    </div>
  );
};
