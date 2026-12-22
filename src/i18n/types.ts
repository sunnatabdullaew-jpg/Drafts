import type {
  BrawlerRarity,
  BrawlerRole,
  DraftPhase,
  GameModeId,
  MapTrait,
  TierRank,
} from '../types';

export interface Translations {
  app: {
    title: string;
    subtitle: string;
    rankedSeason: string;
  };
  nav: {
    draft: string;
    tierList: string;
    statistics: string;
    settings: string;
  };
  theme: {
    toggleTooltip: string;
    switchToLight: string;
    switchToDark: string;
    dark: string;
    light: string;
    system: string;
  };
  phases: Record<DraftPhase, { label: string; description: string }>;
  modes: Record<GameModeId, string>;
  maps: Record<string, string>;
  mapTraits: Record<MapTrait, string>;
  roles: Record<BrawlerRole, string>;
  rarities: Record<BrawlerRarity, string>;
  tiers: Record<TierRank, string>;
  draft: {
    selectMode: string;
    selectMap: string;
    allModes: string;
    mapTraitsLabel: string;
    favoredRolesLabel: string;
    firstPick: string;
    allyFirst: string;
    enemyFirst: string;
    allyTeam: string;
    enemyTeam: string;
    bans: string;
    picks: string;
    banSlot: string;
    pickSlot: string;
    activeTurn: string;
    allyTurnBan: string;
    enemyTurnBan: string;
    allyTurnPick: string;
    enemyTurnPick: string;
    draftFinished: string;
    undo: string;
    reset: string;
    simulateEnemy: string;
    searchBrawler: string;
    allRoles: string;
    brawlerPool: string;
    availableCount: string;
    noBrawlersFound: string;
    bannedBadge: string;
    pickedBadge: string;
    clickToRemove: string;
    selectMapPrompt: string;
    recommendations: {
      title: string;
      subtitleBan: string;
      subtitlePick: string;
      emptyMap: string;
      complete: string;
      scoreLabel: string;
      reasons: {
        mapMeta: string;
        countersEnemy: string;
        synergyAlly: string;
        fillsRole: string;
        highWinRate: string;
        banPriority: string;
      };
    };
    analysis: {
      title: string;
      winProbability: string;
      allyChance: string;
      enemyChance: string;
      teamComparison: string;
      metrics: {
        offense: string;
        defense: string;
        control: string;
        mobility: string;
        range: string;
      };
      strengths: string;
      weaknesses: string;
      keyMatchups: string;
      tacticalTips: string;
      noDataYet: string;
      advantageAlly: string;
      advantageEnemy: string;
      strengthItems: Record<string, string>;
      weaknessItems: Record<string, string>;
      tipItems: Record<string, string>;
    };
  };
  tierList: {
    title: string;
    subtitle: string;
    filterByMode: string;
    filterByRole: string;
    allModes: string;
    allRoles: string;
    brawlersCount: string;
    winRateShort: string;
    tierDescriptions: Record<TierRank, string>;
  };
  statistics: {
    title: string;
    subtitle: string;
    overview: {
      totalBrawlers: string;
      avgWinRate: string;
      topPick: string;
      topBan: string;
    };
    table: {
      brawler: string;
      role: string;
      tier: string;
      winRate: string;
      pickRate: string;
      banRate: string;
      bestModes: string;
    };
    sortBy: string;
    topSynergies: string;
    synergyPair: string;
    synergyDesc: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageSection: {
      title: string;
      description: string;
      label: string;
      ruLabel: string;
      enLabel: string;
    };
    themeSection: {
      title: string;
      description: string;
      darkDesc: string;
      lightDesc: string;
      systemDesc: string;
    };
    draftSection: {
      title: string;
      description: string;
      showScores: string;
      showScoresDesc: string;
      autoAdvance: string;
      autoAdvanceDesc: string;
      compactGrid: string;
      compactGridDesc: string;
    };
    dataSection: {
      title: string;
      description: string;
      resetButton: string;
    };
  };
  notifications: {
    languageChangedTitle: string;
    languageChangedMsg: string;
    themeChangedTitle: string;
    themeChangedMsg: string;
    draftResetTitle: string;
    draftResetMsg: string;
    settingsResetTitle: string;
    settingsResetMsg: string;
    mapSelectedTitle: string;
    draftCompleteTitle: string;
    draftCompleteMsg: string;
  };
  errors: {
    noMapTitle: string;
    noMapMsg: string;
    alreadyBannedTitle: string;
    alreadyBannedMsg: string;
    alreadyPickedTitle: string;
    alreadyPickedMsg: string;
    draftCompleteTitle: string;
    draftCompleteMsg: string;
    nothingToUndoTitle: string;
    nothingToUndoMsg: string;
  };
  tooltips: {
    undo: string;
    reset: string;
    simulateEnemy: string;
    firstPick: string;
    brawlerCard: string;
    removeSlot: string;
    winRate: string;
    pickRate: string;
    banRate: string;
  };
}
