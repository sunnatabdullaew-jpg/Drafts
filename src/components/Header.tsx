import React from 'react';
import { motion } from 'framer-motion';
import {
  Swords,
  Award,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Shield,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';
import { Tooltip } from './Tooltip';
import type { NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { language, t } = useLanguage();
  const { showNotification } = useNotification();

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'draft', label: t.nav.draft, icon: <Swords className="w-4 h-4" /> },
    { id: 'tierList', label: t.nav.tierList, icon: <Award className="w-4 h-4" /> },
    { id: 'statistics', label: t.nav.statistics, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  const handleToggleTheme = () => {
    toggleTheme();
    showNotification('info', t.notifications.themeChangedTitle, t.notifications.themeChangedMsg);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b-[3px] border-slate-950 shadow-[0_4px_0_rgba(9,13,22,0.5)] theme-transition bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-navy-900 dark:via-[#1e1b5e] dark:to-navy-900">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onTabChange('draft')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brawl-yellow to-amber-500 border-[2.5px] border-slate-950 shadow-[0_3px_0_#090d16] flex items-center justify-center text-slate-950">
              <Shield className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl sm:text-2xl tracking-wide text-white bs-text-stroke-sm">
                  {t.app.title}
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-heading font-bold bg-brawl-yellow text-slate-950 border-2 border-slate-950 shadow-[0_2px_0_#090d16]">
                  {t.app.rankedSeason}
                </span>
              </div>
              <p className="text-[11px] font-bold text-sky-100/90 dark:text-slate-300 hidden sm:block leading-none mt-0.5">
                {t.app.subtitle}
              </p>
            </div>
          </motion.button>

          {/* Desktop Game Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`bs-btn px-3.5 py-2 text-sm ${
                    isActive
                      ? 'bg-gradient-to-b from-brawl-yellow to-amber-400 text-slate-950'
                      : 'bg-white/90 text-slate-900 hover:bg-white dark:bg-navy-800 dark:text-white dark:hover:bg-navy-700'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onTabChange('settings')}
              className="bs-btn px-2.5 py-1.5 text-xs uppercase bg-white/90 text-slate-950 hover:bg-white dark:bg-navy-800 dark:text-white dark:hover:bg-navy-700"
              title={t.nav.settings}
            >
              {language}
            </button>

            <Tooltip
              content={
                resolvedTheme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark
              }
              position="bottom"
            >
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={t.theme.toggleTooltip}
                className="bs-btn p-2 bg-brawl-yellow text-slate-950 hover:bg-amber-300 dark:bg-navy-800 dark:text-brawl-yellow dark:hover:bg-navy-700"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Game Dock */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t-[3px] border-slate-950 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-navy-900 dark:via-[#1e1b5e] dark:to-navy-900 shadow-[0_-4px_0_rgba(9,13,22,0.4)]">
        <div className="grid grid-cols-4 h-16 px-1.5 py-1.5 gap-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 text-[11px] font-heading font-bold transition-all ${
                  isActive
                    ? 'bg-brawl-yellow text-slate-950 border-slate-950 shadow-[0_2px_0_#090d16]'
                    : 'bg-white/15 text-white border-transparent hover:bg-white/25'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
