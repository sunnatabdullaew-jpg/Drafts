import type { GameMap, GameModeId } from '../types';

export const GAME_MODES: GameModeId[] = [
  'brawlBall',
  'gemGrab',
  'knockout',
  'bounty',
  'hotZone',
  'heist',
];

export const GAME_MAPS: GameMap[] = [
  // Brawl Ball
  {
    id: 'backyardBowl',
    mode: 'brawlBall',
    traits: ['open', 'lanes'],
    favoredRoles: ['marksman', 'controller', 'damageDealer'],
  },
  {
    id: 'centerStage',
    mode: 'brawlBall',
    traits: ['bushy', 'closeRange', 'walls'],
    favoredRoles: ['tank', 'assassin', 'damageDealer'],
  },
  {
    id: 'pinballDreams',
    mode: 'brawlBall',
    traits: ['walls', 'lanes'],
    favoredRoles: ['controller', 'artillery', 'tank'],
  },
  {
    id: 'tripleDribble',
    mode: 'brawlBall',
    traits: ['walls', 'closeRange'],
    favoredRoles: ['artillery', 'tank', 'damageDealer'],
  },

  // Gem Grab
  {
    id: 'hardRockMine',
    mode: 'gemGrab',
    traits: ['bushy', 'lanes', 'walls'],
    favoredRoles: ['controller', 'assassin', 'damageDealer'],
  },
  {
    id: 'doubleSwoosh',
    mode: 'gemGrab',
    traits: ['bushy', 'closeRange'],
    favoredRoles: ['assassin', 'tank', 'support'],
  },
  {
    id: 'undermine',
    mode: 'gemGrab',
    traits: ['bushy', 'lanes'],
    favoredRoles: ['controller', 'damageDealer', 'marksman'],
  },
  {
    id: 'gemFort',
    mode: 'gemGrab',
    traits: ['walls', 'lanes'],
    favoredRoles: ['artillery', 'controller', 'support'],
  },

  // Knockout
  {
    id: 'outInTheOpen',
    mode: 'knockout',
    traits: ['open', 'lanes'],
    favoredRoles: ['marksman', 'assassin', 'support'],
  },
  {
    id: 'bellesRock',
    mode: 'knockout',
    traits: ['walls', 'open'],
    favoredRoles: ['artillery', 'marksman', 'assassin'],
  },
  {
    id: 'goldarmGulch',
    mode: 'knockout',
    traits: ['walls', 'lanes'],
    favoredRoles: ['marksman', 'artillery', 'controller'],
  },
  {
    id: 'flaringPhoenix',
    mode: 'knockout',
    traits: ['bushy', 'walls'],
    favoredRoles: ['assassin', 'marksman', 'support'],
  },

  // Bounty
  {
    id: 'shootingStar',
    mode: 'bounty',
    traits: ['open'],
    favoredRoles: ['marksman', 'assassin'],
  },
  {
    id: 'canalGrande',
    mode: 'bounty',
    traits: ['bushy', 'walls', 'closeRange'],
    favoredRoles: ['artillery', 'assassin', 'tank'],
  },
  {
    id: 'hideout',
    mode: 'bounty',
    traits: ['open', 'lanes'],
    favoredRoles: ['marksman', 'controller', 'support'],
  },

  // Hot Zone
  {
    id: 'duelingBeetles',
    mode: 'hotZone',
    traits: ['walls', 'closeRange'],
    favoredRoles: ['controller', 'artillery', 'tank'],
  },
  {
    id: 'ringOfFire',
    mode: 'hotZone',
    traits: ['open', 'lanes'],
    favoredRoles: ['controller', 'marksman', 'support'],
  },
  {
    id: 'openBusiness',
    mode: 'hotZone',
    traits: ['walls', 'lanes'],
    favoredRoles: ['controller', 'damageDealer', 'support'],
  },

  // Heist
  {
    id: 'safeZone',
    mode: 'heist',
    traits: ['open', 'lanes'],
    favoredRoles: ['marksman', 'damageDealer', 'controller'],
  },
  {
    id: 'kaboomCanyon',
    mode: 'heist',
    traits: ['open', 'bushy'],
    favoredRoles: ['marksman', 'damageDealer', 'assassin'],
  },
  {
    id: 'bridgeTooFar',
    mode: 'heist',
    traits: ['open', 'lanes'],
    favoredRoles: ['marksman', 'damageDealer'],
  },
  {
    id: 'hotPotato',
    mode: 'heist',
    traits: ['walls', 'bushy', 'closeRange'],
    favoredRoles: ['damageDealer', 'tank', 'artillery'],
  },
];
