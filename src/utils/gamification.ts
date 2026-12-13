export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-finish', title: 'First Steps', description: 'Complete your first lesson or passage' },
  { id: 'sharp-shooter', title: 'Sharp Shooter', description: 'Finish with 98%+ accuracy' },
  { id: 'hot-streak', title: 'Hot Streak', description: 'Reach a 25+ character streak' },
  { id: 'speed-demon', title: 'Speed Demon', description: 'Reach 45+ WPM' },
  { id: 'marathoner', title: 'Marathoner', description: 'Complete a Long-Form passage' },
  { id: 'boss-slayer', title: 'Boss Slayer', description: 'Defeat your first Raid Boss' },
  { id: 'shield-breaker', title: 'Shield Breaker', description: 'Defeat a Raid Boss with 95%+ accuracy' },
];

const RANKS = [
  'Home Row Rookie',
  'Keycap Cadet',
  'Rhythm Runner',
  'Touch Tactician',
  'Flow Master',
  'Keyboard Virtuoso',
];

export interface LevelInfo {
  level: number;
  rank: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, totalXp);
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const rank = RANKS[Math.min(level - 1, RANKS.length - 1)];
  return {
    level,
    rank,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.round((currentLevelXp / xpPerLevel) * 100),
  };
}

export function calculateEarnedXp(params: {
  correctChars: number;
  accuracy: number;
  stars: 1 | 2 | 3;
  isLongform: boolean;
  isRaid?: boolean;
  raidVictory?: boolean;
}): number {
  const base = Math.max(10, Math.round(params.correctChars / 5));
  const accuracyBonus = params.accuracy >= 95 ? 15 : params.accuracy >= 88 ? 8 : 0;
  const starBonus = params.stars * 10;
  const modeBonus = params.isRaid
    ? params.raidVictory
      ? 20
      : 5
    : params.isLongform
      ? 15
      : 0;
  return base + accuracyBonus + starBonus + modeBonus;
}

export function getNewlyUnlockedAchievements(params: {
  existingIds: string[];
  accuracy: number;
  bestStreak: number;
  wpm: number;
  isLongform: boolean;
  raidVictory?: boolean;
}): AchievementDef[] {
  const owned = new Set(params.existingIds);
  const checks: { id: string; met: boolean }[] = [
    { id: 'first-finish', met: true },
    { id: 'sharp-shooter', met: params.accuracy >= 98 },
    { id: 'hot-streak', met: params.bestStreak >= 25 },
    { id: 'speed-demon', met: params.wpm >= 45 },
    { id: 'marathoner', met: params.isLongform },
    { id: 'boss-slayer', met: params.raidVictory === true },
    { id: 'shield-breaker', met: params.raidVictory === true && params.accuracy >= 95 },
  ];

  const unlocked: AchievementDef[] = [];
  for (const check of checks) {
    if (check.met && !owned.has(check.id)) {
      const def = ACHIEVEMENTS.find((a) => a.id === check.id);
      if (def) unlocked.push(def);
    }
  }
  return unlocked;
}
