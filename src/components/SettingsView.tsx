import React from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Globe,
  Palette,
  Sliders,
  Trash2,
  Sun,
  Moon,
  Monitor,
  Check,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext';
import type { Language, ThemeMode, UserSettings } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onResetAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAll,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { themeMode, setThemeMode } = useTheme();
  const { showNotification } = useNotification();

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    const title = lang === 'ru' ? 'Язык изменён' : 'Language Updated';
    const msg =
      lang === 'ru'
        ? 'Интерфейс переключён на русский язык.'
        : 'Interface switched to English.';
    showNotification('success', title, msg);
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    showNotification(
      'info',
      t.notifications.themeChangedTitle,
      t.notifications.themeChangedMsg
    );
  };

  const themeOptions: {
    mode: ThemeMode;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      mode: 'dark',
      label: t.theme.dark,
      desc: t.settings.themeSection.darkDesc,
      icon: <Moon className="w-5 h-5" />,
    },
    {
      mode: 'light',
      label: t.theme.light,
      desc: t.settings.themeSection.lightDesc,
      icon: <Sun className="w-5 h-5" />,
    },
    {
      mode: 'system',
      label: t.theme.system,
      desc: t.settings.themeSection.systemDesc,
      icon: <Monitor className="w-5 h-5" />,
    },
  ];

  const toggleSetting = (key: keyof UserSettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bs-panel p-5"
      >
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brawl-purple text-white border-2 border-slate-950 shadow-[0_3px_0_#090d16]">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl tracking-wide text-slate-900 dark:text-white">
              {t.settings.title}
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t.settings.subtitle}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Language Selector */}
      <section className="bs-panel p-5">
        <div className="flex items-center gap-2.5 mb-1">
          <Globe className="w-5 h-5 text-brawl-blue" />
          <h2 className="font-display text-lg text-slate-900 dark:text-white">
            {t.settings.languageSection.title}
          </h2>
        </div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mb-4">
          {t.settings.languageSection.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { code: 'ru' as Language, label: t.settings.languageSection.ruLabel, flag: 'RU' },
              { code: 'en' as Language, label: t.settings.languageSection.enLabel, flag: 'EN' },
            ] as const
          ).map((item) => {
            const active = language === item.code;
            return (
              <motion.button
                key={item.code}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleLanguageChange(item.code)}
                className={`flex items-center justify-between p-4 rounded-xl border-[2.5px] border-slate-950 text-left transition-all ${
                  active
                    ? 'bg-brawl-yellow text-slate-950 shadow-[0_4px_0_#090d16]'
                    : 'bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-slate-950 text-white font-display text-xs flex items-center justify-center">
                    {item.flag}
                  </span>
                  <span className="font-heading font-bold text-sm">{item.label}</span>
                </div>
                {active && (
                  <span className="w-6 h-6 rounded-full bg-slate-950 text-brawl-yellow flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Theme Selector */}
      <section className="bs-panel p-5">
        <div className="flex items-center gap-2.5 mb-1">
          <Palette className="w-5 h-5 text-brawl-purple" />
          <h2 className="font-display text-lg text-slate-900 dark:text-white">
            {t.settings.themeSection.title}
          </h2>
        </div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mb-4">
          {t.settings.themeSection.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themeOptions.map((opt) => {
            const active = themeMode === opt.mode;
            return (
              <motion.button
                key={opt.mode}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleThemeChange(opt.mode)}
                className={`flex flex-col justify-between p-4 rounded-xl border-[2.5px] border-slate-950 text-left transition-all ${
                  active
                    ? 'bg-brawl-yellow text-slate-950 shadow-[0_4px_0_#090d16]'
                    : 'bg-sky-50 text-slate-900 dark:bg-navy-800 dark:text-white shadow-[0_3px_0_#090d16]'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <div
                    className={`p-2 rounded-lg border-2 border-slate-950 ${
                      active
                        ? 'bg-slate-950 text-brawl-yellow'
                        : 'bg-white text-slate-900 dark:bg-navy-900 dark:text-white'
                    }`}
                  >
                    {opt.icon}
                  </div>
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-slate-950 text-brawl-yellow flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-heading font-bold text-sm">{opt.label}</p>
                  <p
                    className={`text-xs font-semibold mt-0.5 ${
                      active
                        ? 'text-slate-800'
                        : 'text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {opt.desc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Draft Preferences */}
      <section className="bs-panel p-5">
        <div className="flex items-center gap-2.5 mb-1">
          <Sliders className="w-5 h-5 text-emerald-500" />
          <h2 className="font-display text-lg text-slate-900 dark:text-white">
            {t.settings.draftSection.title}
          </h2>
        </div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mb-4">
          {t.settings.draftSection.description}
        </p>

        <div className="space-y-3">
          {(
            [
              {
                key: 'showRecommendationScores' as const,
                label: t.settings.draftSection.showScores,
                desc: t.settings.draftSection.showScoresDesc,
              },
              {
                key: 'autoAdvanceDraft' as const,
                label: t.settings.draftSection.autoAdvance,
                desc: t.settings.draftSection.autoAdvanceDesc,
              },
              {
                key: 'compactBrawlerGrid' as const,
                label: t.settings.draftSection.compactGrid,
                desc: t.settings.draftSection.compactGridDesc,
              },
            ] as const
          ).map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 p-3.5 rounded-xl border-[2.5px] border-slate-950 bg-sky-50 dark:bg-navy-800"
              >
                <div>
                  <p className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                    {item.label}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => toggleSetting(item.key)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-slate-950 transition-colors duration-200 ${
                    enabled
                      ? 'bg-brawl-green'
                      : 'bg-slate-300 dark:bg-navy-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 mt-0.5 transform rounded-full bg-white border border-slate-950 shadow transition duration-200 ${
                      enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Management */}
      <section className="bs-panel p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg text-slate-900 dark:text-white">
              {t.settings.dataSection.title}
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mt-0.5">
              {t.settings.dataSection.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAll}
            className="bs-btn px-4 py-2.5 text-xs bg-rose-500 text-white hover:bg-rose-400 shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.dataSection.resetButton}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
