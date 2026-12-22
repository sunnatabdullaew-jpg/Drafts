export type Language = 'ru' | 'en';

export type ThemeMode = 'dark' | 'light' | 'system';

export type ResolvedTheme = 'dark' | 'light';

export type NavTab = 'draft' | 'tierList' | 'statistics' | 'settings';

export type GameModeId =
  | 'brawlBall'
  | 'gemGrab'
  | 'knockout'
  | 'bounty'
  | 'hotZone'
  | 'heist';

export type BrawlerRole =
  | 'damageDealer'
  | 'tank'
  | 'assassin'
  | 'support'
  | 'marksman'
  | 'controller'
  | 'artillery';

export type BrawlerRarity =
  | 'starting'
  | 'rare'
  | 'superRare'
  | 'epic'
  | 'mythic'
  | 'legendary';

export type TierRank = 'S' | 'A' | 'B' | 'C';

export type MapTrait = 'bushy' | 'open' | 'walls' | 'lanes' | 'closeRange';

export type DraftPhase = 'mapSelect' | 'ban' | 'pick' | 'complete';

export type TeamSide = 'ally' | 'enemy';

export type SlotAction = 'ban' | 'pick';

export interface GameMap {
  id: string;
  mode: GameModeId;
  traits: MapTrait[];
  favoredRoles: BrawlerRole[];
}

export interface Brawler {
  id: string;
  apiId: number;
  /** Official Brawl Stars name — kept unchanged across languages */
  name: string;
  role: BrawlerRole;
  rarity: BrawlerRarity;
  tier: TierRank;
  winRate: number;
  pickRate: number;
  banRate: number;
  color: string;
  modeAffinity: Record<GameModeId, number>; // 1-10
  traitAffinity: Partial<Record<MapTrait, number>>; // 0-3 bonus
  counters: string[]; // brawler IDs this brawler counters
  counteredBy: string[]; // brawler IDs that counter this brawler
  synergies: string[]; // brawler IDs with strong synergy
  stats: {
    offense: number; // 1-10
    defense: number; // 1-10
    control: number; // 1-10
    mobility: number; // 1-10
    range: number; // 1-10
  };
}

export interface DraftSlot {
  team: TeamSide;
  action: SlotAction;
  index: number; // 0-2
}

export interface DraftState {
  mapId: string | null;
  firstPick: TeamSide;
  allyBans: (string | null)[];
  enemyBans: (string | null)[];
  allyPicks: (string | null)[];
  enemyPicks: (string | null)[];
  activeStepIndex: number; // 0..11 (0-5 bans, 6-11 picks)
  history: DraftHistoryEntry[];
}

export interface DraftHistoryEntry {
  team: TeamSide;
  action: SlotAction;
  index: number;
  brawlerId: string;
  previousStepIndex: number;
}

export type RecommendationReasonType =
  | 'mapMeta'
  | 'countersEnemy'
  | 'synergyAlly'
  | 'fillsRole'
  | 'highWinRate'
  | 'banPriority';

export interface RecommendationReason {
  type: RecommendationReasonType;
  targetBrawler?: string;
}

export interface BrawlerRecommendation {
  brawler: Brawler;
  score: number; // 0-100
  reasons: RecommendationReason[];
}

export interface TeamMetrics {
  offense: number;
  defense: number;
  control: number;
  mobility: number;
  range: number;
}

export interface DraftAnalysis {
  allyWinProbability: number; // 0-100
  enemyWinProbability: number; // 0-100
  allyMetrics: TeamMetrics;
  enemyMetrics: TeamMetrics;
  strengthKeys: string[];
  weaknessKeys: string[];
  tipKeys: string[];
  keyMatchups: {
    allyName: string;
    enemyName: string;
    advantage: TeamSide;
  }[];
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
}

export interface UserSettings {
  showRecommendationScores: boolean;
  autoAdvanceDraft: boolean;
  compactBrawlerGrid: boolean;
}
