import { BRAWLERS, BRAWLER_MAP } from '../data/brawlers';
import { GAME_MAPS } from '../data/maps';
import type {
  Brawler,
  BrawlerRecommendation,
  DraftAnalysis,
  DraftPhase,
  DraftSlot,
  DraftState,
  GameMap,
  RecommendationReason,
  TeamMetrics,
  TeamSide,
} from '../types';

/**
 * Standard Ranked Draft sequence:
 * 6 Bans (alternating) followed by 6 Picks (1-2-2-1 snake order)
 */
export function getDraftSequence(firstPick: TeamSide): DraftSlot[] {
  const first: TeamSide = firstPick;
  const second: TeamSide = firstPick === 'ally' ? 'enemy' : 'ally';

  return [
    // Ban phase (0..5)
    { team: first, action: 'ban', index: 0 },
    { team: second, action: 'ban', index: 0 },
    { team: first, action: 'ban', index: 1 },
    { team: second, action: 'ban', index: 1 },
    { team: first, action: 'ban', index: 2 },
    { team: second, action: 'ban', index: 2 },
    // Pick phase (6..11) — 1-2-2-1 snake
    { team: first, action: 'pick', index: 0 },
    { team: second, action: 'pick', index: 0 },
    { team: second, action: 'pick', index: 1 },
    { team: first, action: 'pick', index: 1 },
    { team: first, action: 'pick', index: 2 },
    { team: second, action: 'pick', index: 2 },
  ];
}

export function getCurrentSlot(state: DraftState): DraftSlot | null {
  if (!state.mapId) return null;
  const sequence = getDraftSequence(state.firstPick);
  if (state.activeStepIndex < 0 || state.activeStepIndex >= sequence.length) {
    return null;
  }
  return sequence[state.activeStepIndex];
}

export function getCurrentPhase(state: DraftState): DraftPhase {
  if (!state.mapId) return 'mapSelect';
  const allFilled =
    state.allyBans.every(Boolean) &&
    state.enemyBans.every(Boolean) &&
    state.allyPicks.every(Boolean) &&
    state.enemyPicks.every(Boolean);
  if (allFilled || state.activeStepIndex >= 12) return 'complete';
  if (state.activeStepIndex < 6) return 'ban';
  return 'pick';
}

export function findNextEmptyStep(state: DraftState, fromIndex = 0): number {
  const sequence = getDraftSequence(state.firstPick);
  for (let i = fromIndex; i < sequence.length; i++) {
    const slot = sequence[i];
    const list =
      slot.team === 'ally'
        ? slot.action === 'ban'
          ? state.allyBans
          : state.allyPicks
        : slot.action === 'ban'
          ? state.enemyBans
          : state.enemyPicks;
    if (!list[slot.index]) return i;
  }
  for (let i = 0; i < fromIndex; i++) {
    const slot = sequence[i];
    const list =
      slot.team === 'ally'
        ? slot.action === 'ban'
          ? state.allyBans
          : state.allyPicks
        : slot.action === 'ban'
          ? state.enemyBans
          : state.enemyPicks;
    if (!list[slot.index]) return i;
  }
  return sequence.length;
}

export function getMapById(mapId: string | null): GameMap | undefined {
  if (!mapId) return undefined;
  return GAME_MAPS.find((m) => m.id === mapId);
}

export function getUnavailableIds(state: DraftState): {
  banned: Set<string>;
  picked: Set<string>;
} {
  const banned = new Set<string>();
  const picked = new Set<string>();

  state.allyBans.forEach((id) => id && banned.add(id));
  state.enemyBans.forEach((id) => id && banned.add(id));
  state.allyPicks.forEach((id) => id && picked.add(id));
  state.enemyPicks.forEach((id) => id && picked.add(id));

  return { banned, picked };
}

export function getRecommendations(
  state: DraftState,
  limit = 6
): BrawlerRecommendation[] {
  const map = getMapById(state.mapId);
  const slot = getCurrentSlot(state);
  if (!map || !slot) return [];

  const { banned, picked } = getUnavailableIds(state);
  const available = BRAWLERS.filter((b) => !banned.has(b.id) && !picked.has(b.id));

  const teamPicks =
    slot.team === 'ally'
      ? (state.allyPicks.filter(Boolean) as string[])
      : (state.enemyPicks.filter(Boolean) as string[]);
  const oppPicks =
    slot.team === 'ally'
      ? (state.enemyPicks.filter(Boolean) as string[])
      : (state.allyPicks.filter(Boolean) as string[]);

  const existingRoles = new Set(
    teamPicks.map((id) => BRAWLER_MAP.get(id)?.role).filter(Boolean)
  );

  const scored: BrawlerRecommendation[] = available.map((brawler) => {
    let rawScore = 0;
    const reasons: RecommendationReason[] = [];

    // 1. Mode & Map trait affinity (up to ~42 pts)
    const modeScore = brawler.modeAffinity[map.mode] * 3.4;
    rawScore += modeScore;

    let traitBonus = 0;
    for (const trait of map.traits) {
      traitBonus += brawler.traitAffinity[trait] ?? 0;
    }
    rawScore += traitBonus * 2.2;

    if (brawler.modeAffinity[map.mode] >= 9 || traitBonus >= 4) {
      reasons.push({ type: 'mapMeta' });
    }

    if (slot.action === 'ban') {
      // Ban phase prioritizes banRate, winRate, and map dominance
      rawScore += brawler.banRate * 0.9 + (brawler.winRate - 48) * 2.0;
      if (brawler.banRate >= 18 || brawler.tier === 'S') {
        reasons.push({ type: 'banPriority' });
      }
      if (brawler.winRate >= 53) {
        reasons.push({ type: 'highWinRate' });
      }
    } else {
      // Pick phase: counters, synergies, role balance, winRate
      rawScore += (brawler.winRate - 48) * 2.2;

      for (const oppId of oppPicks) {
        if (brawler.counters.includes(oppId)) {
          rawScore += 14;
          const opp = BRAWLER_MAP.get(oppId);
          if (opp) {
            reasons.push({ type: 'countersEnemy', targetBrawler: opp.name });
          }
        }
        if (brawler.counteredBy.includes(oppId)) {
          rawScore -= 12;
        }
      }

      for (const allyId of teamPicks) {
        if (brawler.synergies.includes(allyId)) {
          rawScore += 11;
          const ally = BRAWLER_MAP.get(allyId);
          if (ally) {
            reasons.push({ type: 'synergyAlly', targetBrawler: ally.name });
          }
        }
      }

      if (map.favoredRoles.includes(brawler.role) && !existingRoles.has(brawler.role)) {
        rawScore += 8;
        reasons.push({ type: 'fillsRole' });
      }

      if (brawler.winRate >= 53 && reasons.length < 2) {
        reasons.push({ type: 'highWinRate' });
      }
    }

    const normalizedScore = Math.max(40, Math.min(99, Math.round(rawScore)));
    return {
      brawler,
      score: normalizedScore,
      reasons: reasons.slice(0, 3),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

function computeTeamMetrics(brawlers: Brawler[]): TeamMetrics {
  if (brawlers.length === 0) {
    return { offense: 0, defense: 0, control: 0, mobility: 0, range: 0 };
  }
  const sum = brawlers.reduce(
    (acc, b) => ({
      offense: acc.offense + b.stats.offense,
      defense: acc.defense + b.stats.defense,
      control: acc.control + b.stats.control,
      mobility: acc.mobility + b.stats.mobility,
      range: acc.range + b.stats.range,
    }),
    { offense: 0, defense: 0, control: 0, mobility: 0, range: 0 }
  );
  const count = brawlers.length;
  return {
    offense: Math.round((sum.offense / count) * 10),
    defense: Math.round((sum.defense / count) * 10),
    control: Math.round((sum.control / count) * 10),
    mobility: Math.round((sum.mobility / count) * 10),
    range: Math.round((sum.range / count) * 10),
  };
}

export function analyzeDraft(state: DraftState): DraftAnalysis {
  const map = getMapById(state.mapId);
  const allyBrawlers = state.allyPicks
    .map((id) => (id ? BRAWLER_MAP.get(id) : undefined))
    .filter((b): b is Brawler => Boolean(b));
  const enemyBrawlers = state.enemyPicks
    .map((id) => (id ? BRAWLER_MAP.get(id) : undefined))
    .filter((b): b is Brawler => Boolean(b));

  const allyMetrics = computeTeamMetrics(allyBrawlers);
  const enemyMetrics = computeTeamMetrics(enemyBrawlers);

  let allyRating = 0;
  let enemyRating = 0;

  for (const b of allyBrawlers) {
    allyRating += (b.winRate - 50) * 1.5;
    if (map) {
      allyRating += (b.modeAffinity[map.mode] - 6) * 1.8;
    }
  }
  for (const b of enemyBrawlers) {
    enemyRating += (b.winRate - 50) * 1.5;
    if (map) {
      enemyRating += (b.modeAffinity[map.mode] - 6) * 1.8;
    }
  }

  // Synergies
  for (let i = 0; i < allyBrawlers.length; i++) {
    for (let j = i + 1; j < allyBrawlers.length; j++) {
      if (allyBrawlers[i].synergies.includes(allyBrawlers[j].id)) allyRating += 3;
    }
  }
  for (let i = 0; i < enemyBrawlers.length; i++) {
    for (let j = i + 1; j < enemyBrawlers.length; j++) {
      if (enemyBrawlers[i].synergies.includes(enemyBrawlers[j].id)) enemyRating += 3;
    }
  }

  // Key matchups
  const keyMatchups: DraftAnalysis['keyMatchups'] = [];
  let enemyCounterCount = 0;

  for (const ally of allyBrawlers) {
    for (const enemy of enemyBrawlers) {
      if (ally.counters.includes(enemy.id)) {
        allyRating += 4.5;
        keyMatchups.push({
          allyName: ally.name,
          enemyName: enemy.name,
          advantage: 'ally',
        });
      } else if (enemy.counters.includes(ally.id)) {
        enemyRating += 4.5;
        enemyCounterCount++;
        keyMatchups.push({
          allyName: ally.name,
          enemyName: enemy.name,
          advantage: 'enemy',
        });
      }
    }
  }

  const diff = allyRating - enemyRating;
  const allyWinProbability =
    allyBrawlers.length === 0 && enemyBrawlers.length === 0
      ? 50
      : Math.max(22, Math.min(78, Math.round(50 + diff)));

  const strengthKeys: string[] = [];
  const weaknessKeys: string[] = [];
  const tipKeys: string[] = [];

  if (allyBrawlers.length > 0) {
    if (allyMetrics.offense >= 80) strengthKeys.push('highDamage');
    if (allyMetrics.control >= 75) strengthKeys.push('strongControl');
    if (allyMetrics.defense >= 75) strengthKeys.push('tankyFrontline');
    if (allyMetrics.mobility >= 75) strengthKeys.push('highMobility');
    if (allyMetrics.range >= 80) strengthKeys.push('longRange');
    if (strengthKeys.length === 0) strengthKeys.push('balancedComp');

    if (allyMetrics.offense < 65) weaknessKeys.push('lowDamage');
    if (allyMetrics.control < 60) weaknessKeys.push('lowControl');
    if (allyMetrics.defense < 55) weaknessKeys.push('fragileTeam');
    if (allyMetrics.range < 55) weaknessKeys.push('lowRange');
    if (enemyCounterCount > 0) weaknessKeys.push('counteredByEnemy');

    tipKeys.push('playLanes');
    if (enemyCounterCount > 0) tipKeys.push('focusCounters');
    if (map?.traits.includes('bushy')) tipKeys.push('controlBushes');
    if (allyMetrics.range >= 75) tipKeys.push('pokeFromRange');
    tipKeys.push('saveSupers');
  }

  return {
    allyWinProbability,
    enemyWinProbability: 100 - allyWinProbability,
    allyMetrics,
    enemyMetrics,
    strengthKeys: strengthKeys.slice(0, 3),
    weaknessKeys: weaknessKeys.slice(0, 3),
    tipKeys: tipKeys.slice(0, 3),
    keyMatchups: keyMatchups.slice(0, 4),
  };
}
