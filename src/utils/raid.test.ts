import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import {
  MAX_RAID_BOSSES,
  RAID_BOSSES,
  buildLearnerProfile,
  buildRaidGauntlet,
  calculateBossChargeDurationMs,
  calculateTurnDamage,
  extractShortChunksFromLesson,
  formatLearnedKeysSummary,
  getBossIndexForPhase,
  getComboGrade,
  getLearnedKeySet,
  getTopTroubleKeys,
  isPromptAllowedByKeys,
  isWordCompletedAtCursor,
  pickRaidTurnPrompt,
  type ProgressMap,
} from './raid';

describe('raid utilities', () => {
  it('builds a sensible learner profile for a brand-new user', () => {
    const profile = buildLearnerProfile({}, 0);
    expect(profile.levelInfo.level).toBe(1);
    expect(profile.playerMaxHp).toBe(100);
    expect(profile.highestCompletedLessonIndex).toBe(-1);
    expect(profile.recommendedPhase).toBe('Home Row');
    expect(profile.recommendedBossIndex).toBe(0);
    expect(profile.averageBestWpm).toBe(22);
    expect(profile.frontierLessons.map((l) => l.id)).toEqual([LESSONS[0].id]);
    expect(profile.weakKeys).toEqual(['f', 'j']);
  });

  it('identifies frontier lessons (< 3 stars + next lesson) and caps player HP at 160', () => {
    const progress: ProgressMap = {
      [LESSONS[0].id]: { bestWpm: 40, stars: 3 },
      [LESSONS[1].id]: { bestWpm: 28, stars: 2 },
      [LESSONS[2].id]: { bestWpm: 35, stars: 3 },
      [LESSONS[3].id]: { bestWpm: 35, stars: 3 },
      [LESSONS[4].id]: { bestWpm: 35, stars: 3 },
      [LESSONS[5].id]: { bestWpm: 35, stars: 3 },
      [LESSONS[6].id]: { bestWpm: 35, stars: 3 },
      [LESSONS[7].id]: { bestWpm: 32, stars: 1 },
    };
    const profile = buildLearnerProfile(progress, 2000);
    // Lv.14 -> 100 + 130 = 230 -> capped at 160
    expect(profile.playerMaxHp).toBe(160);
    expect(profile.highestCompletedLessonIndex).toBe(7);
    expect(profile.recommendedPhase).toBe('Top Row');
    expect(profile.recommendedBossIndex).toBe(1);
    expect(profile.averageBestWpm).toBe(34);

    const frontierIds = profile.frontierLessons.map((l) => l.id);
    expect(frontierIds).not.toContain(LESSONS[0].id);
    expect(frontierIds).toContain(LESSONS[1].id);
    expect(frontierIds).toContain(LESSONS[7].id);
    expect(frontierIds).toContain(LESSONS[8].id);
    expect(profile.weakKeys).toContain('d');
    expect(profile.weakKeys).toContain('e');
  });

  it('extracts concise chunks and picks shield prompts without immediate repeats', () => {
    const lesson = LESSONS[12]; // Top: W & O
    const chunks = extractShortChunksFromLesson(lesson);
    expect(chunks.length).toBeGreaterThan(0);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(28);
    }

    const profile = buildLearnerProfile(
      { [lesson.id]: { bestWpm: 24, stars: 1 } },
      150
    );
    const boss = RAID_BOSSES[1]; // Top Row

    const normalTurn = pickRaidTurnPrompt({
      boss,
      profile,
      turnNumber: 0,
      rng: () => 0,
    });
    expect(normalTurn.isShield).toBe(false);
    expect(boss.prompts).toContain(normalTurn.text);

    const shieldTurn = pickRaidTurnPrompt({
      boss,
      profile,
      turnNumber: 1,
      rng: () => 0,
    });
    expect(shieldTurn.isShield).toBe(true);
    expect(shieldTurn.shieldLabel).toBeTruthy();
    expect(shieldTurn.text.length).toBeGreaterThan(0);

    const nextNormalTurn = pickRaidTurnPrompt({
      boss,
      profile,
      turnNumber: 2,
      previousText: normalTurn.text,
      rng: () => 0,
    });
    expect(nextNormalTurn.isShield).toBe(false);
    expect(nextNormalTurn.text).not.toBe(normalTurn.text);
  });

  it('scales boss charge duration with WPM and clamps within safe bounds', () => {
    const slow = calculateBossChargeDurationMs(22, 14);
    const fast = calculateBossChargeDurationMs(22, 70);
    expect(slow).toBeGreaterThan(fast);
    expect(slow).toBeLessThanOrEqual(22000);
    expect(fast).toBeGreaterThanOrEqual(7000);
  });

  it('calculates turn damage multipliers for accuracy, shield breaks, and overdrive', () => {
    const normal = calculateTurnDamage({
      promptLength: 20,
      turnMistakes: 1,
      isShieldBreak: false,
      isOverdrive: false,
    });
    expect(normal).toEqual({ damage: 27, isCrit: false, label: 'HIT' });

    const shieldPerfect = calculateTurnDamage({
      promptLength: 20,
      turnMistakes: 0,
      isShieldBreak: true,
      isOverdrive: false,
    });
    // 27 * 1.25 * 1.5 = 50.625 -> 51
    expect(shieldPerfect).toEqual({
      damage: 51,
      isCrit: true,
      label: 'SHIELD BREAK!',
    });

    const overdrive = calculateTurnDamage({
      promptLength: 20,
      turnMistakes: 0,
      isShieldBreak: true,
      isOverdrive: true,
    });
    // 27 * 1.25 * 1.5 * 1.75 = 88.59 -> 89
    expect(overdrive).toEqual({
      damage: 89,
      isCrit: true,
      label: 'OVERDRIVE!',
    });
  });

  it('returns top trouble keys sorted descending by mistake count', () => {
    const top = getTopTroubleKeys({ a: 2, ';': 5, w: 5, x: 1, z: 0 }, 3);
    expect(top).toEqual([
      { key: ';', count: 5 },
      { key: 'w', count: 5 },
      { key: 'a', count: 2 },
    ]);
  });

  it('computes arcade combo grades from streak length', () => {
    expect(getComboGrade(0)).toBe('C');
    expect(getComboGrade(5)).toBe('B');
    expect(getComboGrade(10)).toBe('A');
    expect(getComboGrade(16)).toBe('S');
    expect(getComboGrade(25)).toBe('SS');
    expect(getComboGrade(35)).toBe('MAX');
  });

  it('speeds up boss charge duration during Overclock and applies Counter Parry multiplier', () => {
    const normalCharge = calculateBossChargeDurationMs(22, 30, false);
    const overclockCharge = calculateBossChargeDurationMs(22, 30, true);
    expect(overclockCharge).toBeLessThan(normalCharge);
    expect(calculateBossChargeDurationMs(10, 85, true)).toBeGreaterThanOrEqual(6000);

    const parryStrike = calculateTurnDamage({
      promptLength: 20,
      turnMistakes: 0,
      isShieldBreak: false,
      isOverdrive: false,
      isCounterParry: true,
    });
    // 27 * 1.25 * 1.35 = 45.56 -> 46
    expect(parryStrike).toEqual({
      damage: 46,
      isCrit: true,
      label: 'COUNTER PARRY!',
    });
  });

  it('builds progressive learned key sets and validates prompts strictly', () => {
    const lesson1Keys = getLearnedKeySet(0);
    expect(Array.from(lesson1Keys).sort()).toEqual([' ', 'f', 'j']);
    expect(isPromptAllowedByKeys('fjf jfj', lesson1Keys)).toBe(true);
    expect(isPromptAllowedByKeys('ask dad', lesson1Keys)).toBe(false);

    const lesson8Keys = getLearnedKeySet(7);
    expect(lesson8Keys.has('e')).toBe(true);
    expect(lesson8Keys.has('i')).toBe(true);
    expect(lesson8Keys.has('q')).toBe(false);
    expect(lesson8Keys.has('A')).toBe(false);

    const shiftKeys = getLearnedKeySet(20);
    expect(shiftKeys.has('A')).toBe(true);
    expect(shiftKeys.has('Z')).toBe(true);
    expect(shiftKeys.has('1')).toBe(false);
    expect(shiftKeys.has('%')).toBe(false);

    expect(formatLearnedKeysSummary(0, lesson1Keys)).toBe('F, J');
    expect(getBossIndexForPhase('Bottom Row')).toBe(2);
  });

  it('strictly constrains normal and shield prompts across all 26 lessons', () => {
    const profile = buildLearnerProfile({}, 0);

    for (let i = 0; i < LESSONS.length; i++) {
      const targetLesson = LESSONS[i];
      const allowedKeys = getLearnedKeySet(i);
      const boss = RAID_BOSSES[getBossIndexForPhase(targetLesson.phase)];

      const normalTurn = pickRaidTurnPrompt({
        boss,
        profile,
        turnNumber: 0,
        targetLesson,
        maxLearnedLessonIndex: i,
        rng: () => 0.25,
      });
      expect(normalTurn.isShield).toBe(false);
      expect(normalTurn.text.length).toBeGreaterThan(0);
      expect(isPromptAllowedByKeys(normalTurn.text, allowedKeys)).toBe(true);

      const shieldTurn = pickRaidTurnPrompt({
        boss,
        profile,
        turnNumber: 1,
        previousText: normalTurn.text,
        targetLesson,
        maxLearnedLessonIndex: i,
        rng: () => 0.5,
      });
      expect(shieldTurn.isShield).toBe(true);
      expect(shieldTurn.text.length).toBeGreaterThan(0);
      expect(isPromptAllowedByKeys(shieldTurn.text, allowedKeys)).toBe(true);
    }
  });

  it('detects word completion only on the final character of each word', () => {
    const phrase = 'ask dad now';
    // 'ask' -> indices 0, 1, 2
    expect(isWordCompletedAtCursor(phrase, 0)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 1)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 2)).toBe(true);
    // space at 3
    expect(isWordCompletedAtCursor(phrase, 3)).toBe(false);
    // 'dad' -> indices 4, 5, 6
    expect(isWordCompletedAtCursor(phrase, 4)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 5)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 6)).toBe(true);
    // space at 7, 'now' -> 8, 9, 10
    expect(isWordCompletedAtCursor(phrase, 7)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 9)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 10)).toBe(true);
    // out of bounds
    expect(isWordCompletedAtCursor(phrase, -1)).toBe(false);
    expect(isWordCompletedAtCursor(phrase, 11)).toBe(false);
  });

  it('builds a 5-boss gauntlet with distinct bosses and increasing difficulty', () => {
    const gauntlet = buildRaidGauntlet('Home Row');
    expect(gauntlet).toHaveLength(MAX_RAID_BOSSES);
    expect(MAX_RAID_BOSSES).toBe(5);

    const uniqueIds = new Set(gauntlet.map((b) => b.id));
    expect(uniqueIds.size).toBe(5);

    for (let i = 1; i < gauntlet.length; i++) {
      expect(gauntlet[i].maxHp).toBeGreaterThan(gauntlet[i - 1].maxHp);
      expect(gauntlet[i].attackDamage).toBeGreaterThan(gauntlet[i - 1].attackDamage);
    }

    const stage0Charge = calculateBossChargeDurationMs(24, 30, false, 0);
    const stage4Charge = calculateBossChargeDurationMs(24, 30, false, 4);
    expect(stage4Charge).toBeLessThan(stage0Charge);
  });
});
