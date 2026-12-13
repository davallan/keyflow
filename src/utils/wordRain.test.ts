import { describe, expect, it } from 'vitest';
import {
  buildLessonWordPool,
  calculateRainXp,
  calculateWordScore,
  findTargetWord,
  getStreakMultiplier,
  getWaveConfig,
  pickWordForWave,
  type RainWord,
} from './wordRain';

describe('wordRain utilities', () => {
  it('scales wave speed and spawn interval with wave and difficulty', () => {
    const calmWave1 = getWaveConfig(1, 'calm');
    const stdWave1 = getWaveConfig(1, 'standard');
    const stdWave5 = getWaveConfig(5, 'standard');
    const stormWave5 = getWaveConfig(5, 'storm');

    expect(calmWave1.baseSpeed).toBeLessThan(stdWave1.baseSpeed);
    expect(stdWave5.baseSpeed).toBeGreaterThan(stdWave1.baseSpeed);
    expect(stdWave5.spawnIntervalMs).toBeLessThan(stdWave1.spawnIntervalMs);
    expect(stormWave5.baseSpeed).toBeGreaterThan(stdWave5.baseSpeed);
  });

  it('targets the lowest active word matching the typed starting letter', () => {
    const words: RainWord[] = [
      { id: 1, text: 'rain', x: 20, y: 25, speed: 10, kind: 'normal' },
      { id: 2, text: 'rush', x: 55, y: 72, speed: 10, kind: 'normal' },
      { id: 3, text: 'star', x: 40, y: 80, speed: 10, kind: 'normal' },
    ];

    expect(findTargetWord(words, 'r')?.id).toBe(2);
    expect(findTargetWord(words, 's')?.id).toBe(3);
    expect(findTargetWord(words, 'z')).toBeNull();
  });

  it('prefers words with distinct starting letters from active words', () => {
    const active: RainWord[] = [
      { id: 1, text: 'ask', x: 20, y: 10, speed: 10, kind: 'normal' },
      { id: 2, text: 'fall', x: 50, y: 20, speed: 10, kind: 'normal' },
    ];

    const picked = pickWordForWave(1, active, () => 0);
    expect(['a', 'f']).not.toContain(picked[0]);
  });

  it('computes streak multipliers and word scores', () => {
    expect(getStreakMultiplier(0)).toBe(1);
    expect(getStreakMultiplier(6)).toBe(1.5);
    expect(getStreakMultiplier(15)).toBe(2);
    expect(getStreakMultiplier(30)).toBe(3);
    expect(getStreakMultiplier(45)).toBe(4);

    const low = calculateWordScore('rain', 0, 'calm');
    const high = calculateWordScore('rain', 30, 'storm');
    expect(high).toBeGreaterThan(low);
  });

  it('awards XP proportional to words cleared, wave, and accuracy', () => {
    expect(calculateRainXp(0, 1, 100)).toBe(0);
    const standard = calculateRainXp(10, 2, 80);
    const accurate = calculateRainXp(10, 2, 98);
    expect(accurate).toBeGreaterThan(standard);
  });

  it('restricts words to unlocked keys for early lesson levels', () => {
    // Lesson 0: only f and j
    const lesson0Pool = buildLessonWordPool(0);
    expect(lesson0Pool.length).toBeGreaterThan(0);
    for (const token of lesson0Pool) {
      expect(token).toMatch(/^[fj]+$/);
    }

    const picked = pickWordForWave(1, [], () => 0, 0);
    expect(picked).toMatch(/^[fj]+$/);

    // Lesson 4 (Home Row Words): only a, s, d, f, j, k, l, ;
    const lesson4Pool = buildLessonWordPool(4);
    expect(lesson4Pool).toContain('ask');
    expect(lesson4Pool).toContain('fall');
    expect(lesson4Pool).not.toContain('cascade');
  });
});
