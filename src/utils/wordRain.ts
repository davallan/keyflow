import { LESSONS } from '../data/lessons';

export type RainDifficulty = 'calm' | 'standard' | 'storm';
export type RainWordKind = 'normal' | 'freeze' | 'zap';
export type LessonLevelOption = number | 'all';

export interface RainWord {
  id: number;
  text: string;
  x: number; // percentage 8..88
  y: number; // percentage 0..100
  speed: number; // % per second
  kind: RainWordKind;
}

export interface WaveConfig {
  wave: number;
  spawnIntervalMs: number;
  baseSpeed: number;
  maxActiveWords: number;
}

const DIFFICULTY_MULTIPLIER: Record<RainDifficulty, { speed: number; spawn: number; score: number }> = {
  calm: { speed: 0.72, spawn: 1.25, score: 1 },
  standard: { speed: 1, spawn: 1, score: 1.25 },
  storm: { speed: 1.32, spawn: 0.78, score: 1.6 },
};

const TIER_1_WORDS = [
  'ask', 'all', 'sad', 'lad', 'fad', 'fall', 'call', 'wall', 'hall', 'tall',
  'fast', 'last', 'past', 'cast', 'task', 'desk', 'disk', 'dusk', 'jump', 'lamp',
  'hand', 'land', 'sand', 'wind', 'rain', 'drop', 'mist', 'cold', 'warm', 'glow',
  'flow', 'key', 'type', 'word', 'play', 'dash', 'rush', 'leaf', 'tree', 'star',
  'moon', 'blue', 'gold', 'mint', 'soft', 'bold', 'calm', 'pace', 'note', 'home',
];

const TIER_2_WORDS = [
  'spark', 'cloud', 'storm', 'drift', 'flash', 'glide', 'focus', 'tempo', 'rhythm',
  'sprint', 'bright', 'silver', 'ripple', 'stream', 'breeze', 'forest', 'sunset',
  'canvas', 'beacon', 'portal', 'launch', 'rocket', 'planet', 'orbit', 'signal',
  'coding', 'script', 'string', 'method', 'return', 'switch', 'branch', 'commit',
  'steady', 'memory', 'finger', 'motion', 'fluent', 'phrase', 'letter', 'double',
];

const TIER_3_WORDS = [
  'cascade', 'horizon', 'keyboard', 'velocity', 'precision', 'lightning', 'monsoon',
  'downpour', 'umbrella', 'midnight', 'starlight', 'workshop', 'framework', 'terminal',
  'function', 'variable', 'database', 'protocol', 'endpoint', 'callback', 'spectrum',
  'momentum', 'marathon', 'accuracy', 'reflexes', 'symphony', 'serenity', 'triumph',
  'overcast', 'whirlwind', 'raindrop', 'shortcut', 'practice', 'progress', 'champion',
];

/**
 * Compute wave parameters scaled by wave number and difficulty.
 */
export function getWaveConfig(wave: number, difficulty: RainDifficulty): WaveConfig {
  const mod = DIFFICULTY_MULTIPLIER[difficulty];
  const clampedWave = Math.max(1, wave);
  const baseSpeed = (8.5 + (clampedWave - 1) * 1.45) * mod.speed;
  const spawnIntervalMs = Math.max(
    650,
    Math.round((2150 - (clampedWave - 1) * 145) * mod.spawn)
  );
  const maxActiveWords = Math.min(10, 4 + Math.floor((clampedWave - 1) / 2));

  return {
    wave: clampedWave,
    spawnIntervalMs,
    baseSpeed,
    maxActiveWords,
  };
}

/**
 * Build a word pool tailored to a specific lesson index by combining:
 * 1. Tokens from the selected lesson's own prompts (prioritized),
 * 2. Tokens from earlier lessons up to `lessonIndex`, and
 * 3. General words whose characters are all unlocked by `LESSONS[0..lessonIndex]`.
 */
export function buildLessonWordPool(lessonIndex: number): string[] {
  const clampedIdx = Math.max(0, Math.min(LESSONS.length - 1, lessonIndex));
  const unlockedKeys = new Set<string>();
  let shiftUnlocked = false;

  for (let i = 0; i <= clampedIdx; i++) {
    for (const key of LESSONS[i].focusKeys) {
      if (key === 'Shift') {
        shiftUnlocked = true;
      } else {
        unlockedKeys.add(key);
      }
    }
  }

  const isTokenAllowed = (token: string): boolean => {
    if (!token || token.length > 14) return false;
    for (const ch of token) {
      const lower = ch.toLowerCase();
      if (ch !== lower && !shiftUnlocked) return false;
      if (!unlockedKeys.has(lower) && !unlockedKeys.has(ch)) return false;
    }
    return true;
  };

  const pool = new Set<string>();

  // Include tokens from the selected lesson's prompts that use learned keys
  for (const prompt of LESSONS[clampedIdx].prompts) {
    for (const raw of prompt.split(/\s+/)) {
      const token = raw.trim();
      if (token.length >= 2 && isTokenAllowed(token)) {
        pool.add(token);
      }
    }
  }

  // Include compatible tokens from earlier lessons and general word tiers
  for (let i = 0; i < clampedIdx; i++) {
    for (const prompt of LESSONS[i].prompts) {
      for (const raw of prompt.split(/\s+/)) {
        const token = raw.trim();
        if (token.length >= 2 && isTokenAllowed(token)) {
          pool.add(token);
        }
      }
    }
  }

  for (const word of [...TIER_1_WORDS, ...TIER_2_WORDS, ...TIER_3_WORDS]) {
    if (isTokenAllowed(word)) {
      pool.add(word);
    }
  }

  if (pool.size === 0) {
    for (const prompt of LESSONS[clampedIdx].prompts) {
      for (const raw of prompt.split(/\s+/)) {
        const token = raw.trim();
        if (token.length >= 2) {
          pool.add(token);
        }
      }
    }
  }

  return Array.from(pool);
}

/**
 * Pick a word appropriate for the current wave and optional lesson level,
 * avoiding duplicate leading characters when possible so auto-locking stays fair.
 */
export function pickWordForWave(
  wave: number,
  activeWords: RainWord[],
  randomFn: () => number = Math.random,
  lessonLevel: LessonLevelOption = 'all'
): string {
  const pool =
    lessonLevel !== 'all'
      ? buildLessonWordPool(lessonLevel)
      : wave <= 2
        ? TIER_1_WORDS
        : wave <= 5
          ? [...TIER_1_WORDS, ...TIER_2_WORDS]
          : [...TIER_2_WORDS, ...TIER_3_WORDS];

  const activeSet = new Set(activeWords.map((w) => w.text));
  const activeFirstChars = new Set(activeWords.map((w) => w.text[0]));

  const distinctStart = pool.filter(
    (w) => !activeSet.has(w) && !activeFirstChars.has(w[0])
  );
  const nonDuplicate = pool.filter((w) => !activeSet.has(w));
  const candidates =
    distinctStart.length > 0
      ? distinctStart
      : nonDuplicate.length > 0
        ? nonDuplicate
        : pool;

  const idx = Math.floor(randomFn() * candidates.length);
  return candidates[Math.min(idx, candidates.length - 1)];
}

/**
 * Find the lowest (highest `y`) active word whose first character matches `char`.
 */
export function findTargetWord(words: RainWord[], char: string): RainWord | null {
  if (!char || char.length !== 1) return null;
  let best: RainWord | null = null;
  for (const word of words) {
    if (word.text[0] === char) {
      if (!best || word.y > best.y) {
        best = word;
      }
    }
  }
  return best;
}

/**
 * Calculate score multiplier from the current character streak.
 */
export function getStreakMultiplier(streak: number): number {
  if (streak >= 40) return 4;
  if (streak >= 25) return 3;
  if (streak >= 12) return 2;
  if (streak >= 5) return 1.5;
  return 1;
}

/**
 * Calculate points earned for clearing a single word.
 */
export function calculateWordScore(
  wordText: string,
  streak: number,
  difficulty: RainDifficulty
): number {
  const base = wordText.length * 15;
  const multiplier = getStreakMultiplier(streak);
  const diffScale = DIFFICULTY_MULTIPLIER[difficulty].score;
  return Math.round(base * multiplier * diffScale);
}

/**
 * Calculate XP earned at the end of a Word Rain run.
 */
export function calculateRainXp(wordsCleared: number, wave: number, accuracy: number): number {
  if (wordsCleared <= 0) return 0;
  const base = wordsCleared * 4 + (wave - 1) * 10;
  const accuracyBonus = accuracy >= 95 ? 1.25 : accuracy >= 85 ? 1.1 : 1;
  return Math.round(base * accuracyBonus);
}
