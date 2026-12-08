import { describe, expect, it } from 'vitest';
import {
  calculateEarnedXp,
  getLevelInfo,
  getNewlyUnlockedAchievements,
} from './gamification';

describe('gamification utilities', () => {
  it('computes level, rank, and progress percentage from total XP', () => {
    expect(getLevelInfo(0)).toEqual({
      level: 1,
      rank: 'Home Row Rookie',
      currentLevelXp: 0,
      nextLevelXp: 150,
      progressPercent: 0,
    });

    expect(getLevelInfo(225)).toEqual({
      level: 2,
      rank: 'Keycap Cadet',
      currentLevelXp: 75,
      nextLevelXp: 150,
      progressPercent: 50,
    });
  });

  it('awards XP based on chars, accuracy, stars, and mode', () => {
    const lessonXp = calculateEarnedXp({
      correctChars: 100,
      accuracy: 96,
      stars: 3,
      isLongform: false,
    });
    // 20 base + 15 acc + 30 stars = 65
    expect(lessonXp).toBe(65);

    const longformXp = calculateEarnedXp({
      correctChars: 100,
      accuracy: 96,
      stars: 3,
      isLongform: true,
    });
    expect(longformXp).toBe(80);
  });

  it('unlocks only newly earned achievements', () => {
    const unlocked = getNewlyUnlockedAchievements({
      existingIds: ['first-finish'],
      accuracy: 99,
      bestStreak: 30,
      wpm: 48,
      isLongform: true,
    });

    expect(unlocked.map((a) => a.id)).toEqual([
      'sharp-shooter',
      'hot-streak',
      'speed-demon',
      'marathoner',
    ]);
  });
});
