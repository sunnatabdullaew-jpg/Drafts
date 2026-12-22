import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import { GameBackground, type BackgroundVariant } from './components/GameBackground';
import { Header } from './components/Header';
import { DraftView } from './components/DraftView';
import { TierListView } from './components/TierListView';
import { StatisticsView } from './components/StatisticsView';
import { SettingsView } from './components/SettingsView';
import { getCurrentPhase } from './utils/draftEngine';
import type { DraftState, NavTab, UserSettings } from './types';

const SETTINGS_STORAGE_KEY = 'bs-draft-settings';

const DEFAULT_SETTINGS: UserSettings = {
  showRecommendationScores: true,
  autoAdvanceDraft: true,
  compactBrawlerGrid: false,
};

const INITIAL_DRAFT_STATE: DraftState = {
  mapId: 'hardRockMine',
  firstPick: 'ally',
  allyBans: [null, null, null],
  enemyBans: [null, null, null],
  allyPicks: [null, null, null],
  enemyPicks: [null, null, null],
  activeStepIndex: 0,
  history: [],
};

function loadInitialSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('draft');
  const [settings, setSettings] = useState<UserSettings>(loadInitialSettings);
  const [draftState, setDraftState] = useState<DraftState>(INITIAL_DRAFT_STATE);

  const { setLanguage, t } = useLanguage();
  const { setThemeMode } = useTheme();
  const { showNotification } = useNotification();

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const handleResetAll = () => {
    setSettings(DEFAULT_SETTINGS);
    setDraftState(INITIAL_DRAFT_STATE);
    setLanguage('ru');
    setThemeMode('system');
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showNotification(
      'success',
      t.notifications.settingsResetTitle,
      t.notifications.settingsResetMsg
    );
  };

  const bgVariant: BackgroundVariant = (() => {
    if (activeTab === 'tierList') return 'tierList';
    if (activeTab === 'statistics') return 'statistics';
    if (activeTab === 'settings') return 'settings';
    const phase = getCurrentPhase(draftState);
    if (phase === 'mapSelect') return 'lobby';
    if (phase === 'ban') return 'ban';
    if (phase === 'pick') return 'pick';
    return 'analysis';
  })();

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900 dark:text-white theme-transition">
      <GameBackground variant={bgVariant} />
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 pb-24 md:pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'draft' && (
              <DraftView
                settings={settings}
                draftState={draftState}
                setDraftState={setDraftState}
              />
            )}
            {activeTab === 'tierList' && <TierListView />}
            {activeTab === 'statistics' && <StatisticsView />}
            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={setSettings}
                onResetAll={handleResetAll}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <NotificationProvider>
          <AppShell />
        </NotificationProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
