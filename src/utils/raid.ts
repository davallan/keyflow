import { LESSONS, type Lesson } from '../data/lessons';
import { getLevelInfo, type LevelInfo } from './gamification';

export interface LessonProgressRecord {
  bestWpm: number;
  stars: 1 | 2 | 3;
}

export type ProgressMap = Record<string, LessonProgressRecord>;

export type BossId =
  | 'home-row-slime'
  | 'top-row-wasp'
  | 'bottom-row-golem'
  | 'shift-titan'
  | 'cipher-warden'
  | 'syntax-hydra';

export interface RaidBoss {
  id: BossId;
  storageId: string;
  name: string;
  title: string;
  phase: string;
  subtitle: string;
  maxHp: number;
  attackDamage: number;
  accent: string;
  prompts: string[];
}

export const RAID_BOSSES: RaidBoss[] = [
  {
    id: 'home-row-slime',
    storageId: 'raid:home-row-slime',
    name: 'Glitch Slime',
    title: '1. Glitch Slime',
    phase: 'Home Row',
    subtitle: 'Home Row Guardian — stay anchored on F & J to dissolve its core',
    maxHp: 120,
    attackDamage: 16,
    accent: '#34d399',
    prompts: [
      'glad lad asks dad',
      'a half glass falls',
      'flash a dash; all hall',
      'ask a glad lass; half salad',
      'shall dad dash; a flask',
      'had a half glass; glad',
      'all lads ask; sad salad',
      'lash gash; half a hall',
      'a glad lad had a flask',
      'fall salad; dash half glass',
    ],
  },
  {
    id: 'top-row-wasp',
    storageId: 'raid:top-row-wasp',
    name: 'Top-Row Wasp',
    title: '2. Top-Row Wasp',
    phase: 'Top Row',
    subtitle: 'Top Row Striker — quick upward reaches dodge its stinger',
    maxHp: 150,
    attackDamage: 17,
    accent: '#38bdf8',
    prompts: [
      'quiet owls glide swiftly',
      'true power takes steady skill',
      'red kites rise high daily',
      'two swift flyers dart out',
      'pure focus guides your eyes',
      'solid work grows sharp speed',
      'write clear words without rush',
      'trust your light fluid rhythm',
      'ready fingers tap every key',
      'quiet air settles over woods',
    ],
  },
  {
    id: 'bottom-row-golem',
    storageId: 'raid:bottom-row-golem',
    name: 'Bottom-Row Golem',
    title: '3. Bottom-Row Golem',
    phase: 'Bottom Row',
    subtitle: 'Lower Deck Titan — curl cleanly below home row to crack its armor',
    maxHp: 180,
    attackDamage: 18,
    accent: '#fb923c',
    prompts: [
      'calm focus cracks stone.',
      'seven brave miners move fast.',
      'six zen foxes exit the cave.',
      'clean rhythm builds momentum.',
      'check each character, stay calm.',
      'nine nimble scouts climb back.',
      'exact moves solve the puzzle.',
      'a quick brown fox leaps over.',
      'next stop is fixed, move on.',
      'humble practice makes zero flaws.',
    ],
  },
  {
    id: 'shift-titan',
    storageId: 'raid:shift-titan',
    name: 'Shift Titan',
    title: '4. Shift Titan',
    phase: 'Capitals',
    subtitle: 'Capitals Colossus — pair opposite-hand Shift with crisp dialogue',
    maxHp: 210,
    attackDamage: 19,
    accent: '#a78bfa',
    prompts: [
      'Watch out, KeyBot! Strike now!',
      '"Hold your ground!" Maya shouted.',
      'Alice, Ben, and Nora charged ahead!',
      'Are we ready? Yes, let us go!',
      '"Keep your eyes up!" Coach Lin called.',
      'Monday in Paris, Friday in New York.',
      "Don't blink! Every capital counts!",
      '"Nice shot, Clara!" David cheered.',
      'Elena and Frank broke the barrier!',
      "It's clean rhythm that wins battles!",
    ],
  },
  {
    id: 'cipher-warden',
    storageId: 'raid:cipher-warden',
    name: 'Cipher Warden',
    title: '5. Cipher Warden',
    phase: 'Numbers',
    subtitle: 'Number Row Sentinel — lock onto digits, times, and coordinates',
    maxHp: 230,
    attackDamage: 20,
    accent: '#facc15',
    prompts: [
      'Sector 402 opens at 08:30!',
      'Shield code: 719, 825, and 340.',
      'Gate 19 locks in 15 seconds!',
      'Flight 742 cleared 3,800 meters.',
      'Bay 204 holds 16 power cells.',
      'Timer set: 06:45 on October 28.',
      'Scan pages 104 to 158 now!',
      'Squad 5 defeated 90 drones.',
      'Vault 89 requires key 3710.',
      'From 2019 to 2026, 4,500 wins.',
    ],
  },
  {
    id: 'syntax-hydra',
    storageId: 'raid:syntax-hydra',
    name: 'Syntax Hydra',
    title: '6. Syntax Hydra',
    phase: 'Symbols',
    subtitle: 'Final Boss — master mixed notation, brackets, and symbols',
    maxHp: 260,
    attackDamage: 22,
    accent: '#fb7185',
    prompts: [
      'Patch #408: 100% shield bypass!',
      'Run (Ctrl+C & Ctrl+V) at 95%!',
      'Cost: $45.00 + $5.50 = $50.50!',
      'Ping dev@keyflow.io (port #8080).',
      'Task 24/24: 99.2% test coverage!',
      'Step 1: focus. Step 2: (strike!).',
      'Check #1, #2 & #3 before 5:00!',
      '2 + 2 = 4 & 100% = pure flow!',
      'Item #12-4: 50% off ($12.50).',
      'Sprint 14 (May 1 - 14): 100% done!',
    ],
  },
];

export interface LearnerProfile {
  levelInfo: LevelInfo;
  playerMaxHp: number;
  highestCompletedLessonIndex: number;
  recommendedPhase: string;
  recommendedBossIndex: number;
  averageBestWpm: number;
  frontierLessons: Lesson[];
  weakKeys: string[];
}

export function buildLearnerProfile(progress: ProgressMap, xp: number): LearnerProfile {
  const levelInfo = getLevelInfo(xp);
  const playerMaxHp = Math.min(160, 100 + (levelInfo.level - 1) * 10);

  let highestCompletedLessonIndex = -1;
  let wpmSum = 0;
  let wpmCount = 0;

  for (let i = 0; i < LESSONS.length; i++) {
    const rec = progress[LESSONS[i].id];
    if (rec) {
      highestCompletedLessonIndex = i;
      if (rec.bestWpm > 0) {
        wpmSum += rec.bestWpm;
        wpmCount += 1;
      }
    }
  }

  const nextLessonIndex = Math.min(LESSONS.length - 1, highestCompletedLessonIndex + 1);
  const recommendedPhase = LESSONS[nextLessonIndex].phase;
  const matchedBossIndex = RAID_BOSSES.findIndex((b) => b.phase === recommendedPhase);
  const recommendedBossIndex = matchedBossIndex >= 0 ? matchedBossIndex : 0;
  const averageBestWpm = wpmCount > 0 ? Math.round(wpmSum / wpmCount) : 22;

  const frontierLessons: Lesson[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i <= nextLessonIndex; i++) {
    const lesson = LESSONS[i];
    const rec = progress[lesson.id];
    if ((!rec || rec.stars < 3) && !seenIds.has(lesson.id)) {
      seenIds.add(lesson.id);
      frontierLessons.push(lesson);
    }
  }

  const weakKeys: string[] = [];
  const seenKeys = new Set<string>();
  for (const lesson of frontierLessons) {
    for (const key of lesson.focusKeys) {
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        weakKeys.push(key);
        if (weakKeys.length >= 10) break;
      }
    }
    if (weakKeys.length >= 10) break;
  }

  return {
    levelInfo,
    playerMaxHp,
    highestCompletedLessonIndex,
    recommendedPhase,
    recommendedBossIndex,
    averageBestWpm,
    frontierLessons,
    weakKeys,
  };
}

export interface RaidTurnPrompt {
  text: string;
  isShield: boolean;
  shieldLabel: string | null;
  focusKeys: string[];
}

export function extractShortChunksFromLesson(lesson: Lesson): string[] {
  const chunks: string[] = [];

  for (const prompt of lesson.prompts) {
    const semicolonParts = prompt
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean);

    for (const part of semicolonParts) {
      if (part.length >= 10 && part.length <= 28) {
        chunks.push(part);
        continue;
      }
      if (part.length > 28) {
        const words = part.split(/\s+/).filter(Boolean);
        let current = '';
        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word;
          if (candidate.length <= 28) {
            current = candidate;
          } else {
            if (current.length >= 10) chunks.push(current);
            current = word;
          }
        }
        if (current.length >= 10) chunks.push(current);
      }
    }
  }

  if (chunks.length === 0) {
    return lesson.prompts
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => (p.length > 28 ? p.slice(0, 28).trim() : p));
  }

  return Array.from(new Set(chunks));
}

function pickNonRepeating(
  items: string[],
  previousText: string | undefined,
  rng: () => number
): string {
  const candidates =
    previousText && items.length > 1 ? items.filter((item) => item !== previousText) : items;
  const idx = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  return candidates[idx] ?? items[0] ?? '';
}

export const MAX_RAID_BOSSES = 5;
export const RAID_STAGE_HEAL = 20;

export function getBossIndexForPhase(phase: string): number {
  const idx = RAID_BOSSES.findIndex((b) => b.phase === phase);
  return idx >= 0 ? idx : 0;
}

export function scaleBossForStage(boss: RaidBoss, stageIndex: number): RaidBoss {
  const scaledHp = Math.round(95 + stageIndex * 35 + (boss.maxHp - 120) * 0.15);
  const scaledDamage = 14 + stageIndex * 3;
  return {
    ...boss,
    maxHp: Math.max(85, scaledHp),
    attackDamage: scaledDamage,
  };
}

export function buildRaidGauntlet(
  startingPhase: string,
  count = MAX_RAID_BOSSES
): RaidBoss[] {
  const startIdx = getBossIndexForPhase(startingPhase);
  const total = Math.max(1, Math.min(count, RAID_BOSSES.length));
  const gauntlet: RaidBoss[] = [];
  for (let i = 0; i < total; i++) {
    const rawBoss = RAID_BOSSES[(startIdx + i) % RAID_BOSSES.length];
    gauntlet.push(scaleBossForStage(rawBoss, i));
  }
  return gauntlet;
}

export function getLearnedKeySet(maxLessonIndex: number): Set<string> {
  const keys = new Set<string>([' ']);
  const endIdx = Math.max(0, Math.min(maxLessonIndex, LESSONS.length - 1));
  let shiftUnlocked = false;

  for (let i = 0; i <= endIdx; i++) {
    for (const rawKey of LESSONS[i].focusKeys) {
      if (rawKey === 'Shift') {
        shiftUnlocked = true;
      } else if (rawKey.length === 1) {
        keys.add(rawKey);
      }
    }
  }

  if (shiftUnlocked) {
    for (const ch of Array.from(keys)) {
      if (ch >= 'a' && ch <= 'z') {
        keys.add(ch.toUpperCase());
      }
    }
  }

  return keys;
}

export function isPromptAllowedByKeys(
  text: string,
  allowedKeys: ReadonlySet<string>
): boolean {
  if (!text.trim()) return false;
  for (const ch of text) {
    if (!allowedKeys.has(ch)) return false;
  }
  return true;
}

export function formatLearnedKeysSummary(
  maxLessonIndex: number,
  allowedKeys: ReadonlySet<string>
): string {
  const clamped = Math.max(0, Math.min(maxLessonIndex, LESSONS.length - 1));
  if (clamped === 0) return 'F, J';
  if (clamped <= 6) return `Home Row (Lesson ${clamped + 1})`;
  if (clamped <= 14) return `Home + Top (Lesson ${clamped + 1})`;
  if (clamped <= 19) return `Full Alphabet (Lesson ${clamped + 1})`;
  if (clamped <= 21) return `Capitals & Dialogue (${allowedKeys.size - 1} keys)`;
  if (clamped <= 23) return `Numbers (${allowedKeys.size - 1} keys)`;
  return `All Keys (${allowedKeys.size - 1} keys)`;
}

const CURATED_RAID_WORDS: string[] = [
  // Home row drills & words
  'ff', 'jj', 'fjf', 'jfj', 'dd', 'kk', 'dfk', 'jkd', 'fdk', 'kdf',
  'ss', 'll', 'sld', 'kjf', 'aa', 'ask', 'dad', 'lad', 'sad', 'all',
  'fall', 'salad', 'flask', 'glad', 'half', 'glass', 'dash', 'flash', 'hall', 'shall',
  // Top row additions
  'die', 'lie', 'side', 'like', 'file', 'slide', 'hide', 'safe', 'hike', 'leaf',
  'fur', 'rug', 'sure', 'rule', 'user', 'true', 'dusk', 'rush', 'four', 'dark',
  'try', 'yet', 'stay', 'they', 'style', 'early', 'light', 'yard', 'steady', 'daily',
  'word', 'work', 'slow', 'flow', 'wool', 'grow', 'wood', 'two', 'owls', 'low',
  'quip', 'quiet', 'power', 'paper', 'equip', 'apple', 'pure', 'speed', 'crisp',
  // Bottom row additions
  'van', 'ban', 'man', 'name', 'vine', 'bone', 'move', 'mind', 'brave', 'seven',
  'calm', 'clear', 'clean', 'nice', 'voice', 'focus', 'pace', 'skill', 'check',
  'box', 'mix', 'zero', 'zone', 'extra', 'puzzle', 'six', 'zen', 'exit', 'next',
  'quick', 'brown', 'fox', 'jumps', 'over', 'lazy', 'dog', 'calm.', 'done.', 'next.',
  // Capitals & dialogue
  'Alice', 'Ben', 'Clara', 'David', 'Elena', 'Frank', 'Grace', 'Henry', 'Paris', 'York',
  'New', 'Monday', 'Friday', 'KeyBot', 'Strike', 'Ready', 'Focus', 'Power', 'Flow',
  'Wait!', 'Ready?', 'Yes!', 'Look!', 'Go!', 'Nice!', "It's", "Don't", '"Yes!"', '"Go!"',
  // Numbers
  '10', '29', '38', '47', '56', '65', '74', '83', '92', '01',
  '123', '456', '789', '204', '742', '2026', '15', '90', 'Room', 'Gate',
  // Symbols
  '50%', '95%', '100%', '#12', '#408', 'step-1', 'high-speed', 'note:', '(100%)', '(ready)',
  '2+2=4', '$45.00', '$5.50', '24/24', 'dev@keyflow.io', '&',
];

function wordMatchesFocus(word: string, focusKeys: string[]): boolean {
  if (focusKeys.length === 0) return true;
  for (const fk of focusKeys) {
    if (fk === 'Shift') {
      if (/[A-Z]/.test(word)) return true;
    } else if (word.includes(fk)) {
      return true;
    }
  }
  return false;
}

function buildFallbackDrills(
  allowedKeys: ReadonlySet<string>,
  focusKeys: string[]
): string[] {
  const usable = Array.from(allowedKeys).filter((k) => k !== ' ');
  const priority = focusKeys.filter((k) => k !== 'Shift' && allowedKeys.has(k));
  const pool = priority.length > 0 ? priority : usable;
  const a = pool[0] ?? usable[0] ?? 'f';
  const b = pool[1] ?? usable[1] ?? a;
  const c = usable.find((k) => k !== a && k !== b) ?? a;

  const candidates = [
    `${a}${a}${a} ${b}${b}${b} ${a}${b}${a} ${b}${a}${b}`,
    `${a}${b} ${b}${a} ${a}${c} ${c}${b} ${a}${b}${c}`,
    `${a}${a} ${b}${b} ${a}${b}${b} ${b}${a}${a}`,
  ];
  return candidates.filter((p) => isPromptAllowedByKeys(p, allowedKeys));
}

function composeConstrainedPhrases(
  sourceLessons: Lesson[],
  focusKeys: string[],
  allowedKeys: ReadonlySet<string>
): string[] {
  const wordSet = new Set<string>();

  for (const lesson of sourceLessons) {
    for (const prompt of lesson.prompts) {
      for (const token of prompt.split(/\s+/)) {
        const trimmed = token.trim();
        if (trimmed && isPromptAllowedByKeys(trimmed, allowedKeys)) {
          wordSet.add(trimmed);
        }
      }
    }
  }

  for (const word of CURATED_RAID_WORDS) {
    if (isPromptAllowedByKeys(word, allowedKeys)) {
      wordSet.add(word);
    }
  }

  const allWords = Array.from(wordSet);
  const focusWords = allWords.filter((w) => wordMatchesFocus(w, focusKeys));
  const orderedWords = [
    ...focusWords,
    ...allWords.filter((w) => !focusWords.includes(w)),
  ];

  const phrases: string[] = [];
  if (orderedWords.length > 0) {
    const maxStarts = Math.min(18, orderedWords.length);
    for (let start = 0; start < maxStarts; start++) {
      let line = orderedWords[start];
      let offset = 1;
      while (line.length < 13 && offset < orderedWords.length && offset <= 5) {
        const nextWord = orderedWords[(start + offset) % orderedWords.length];
        const candidate = `${line} ${nextWord}`;
        if (candidate.length <= 26) {
          line = candidate;
        }
        offset += 1;
      }
      if (line.length >= 10 && line.length <= 28 && isPromptAllowedByKeys(line, allowedKeys)) {
        phrases.push(line);
      }
    }
  }

  if (phrases.length === 0) {
    return buildFallbackDrills(allowedKeys, focusKeys);
  }

  return Array.from(new Set(phrases));
}

export function pickRaidTurnPrompt(params: {
  boss: RaidBoss;
  profile: LearnerProfile;
  turnNumber: number;
  previousText?: string;
  rng?: () => number;
  maxLearnedLessonIndex?: number;
  targetLesson?: Lesson | null;
}): RaidTurnPrompt {
  const rng = params.rng ?? Math.random;
  const targetIdx = params.targetLesson
    ? LESSONS.findIndex((l) => l.id === params.targetLesson?.id)
    : -1;
  const effectiveMaxIndex =
    targetIdx >= 0
      ? targetIdx
      : params.maxLearnedLessonIndex !== undefined
        ? Math.max(0, Math.min(params.maxLearnedLessonIndex, LESSONS.length - 1))
        : Math.max(0, params.profile.highestCompletedLessonIndex);

  const allowedKeys = getLearnedKeySet(effectiveMaxIndex);
  const learnedLessons = LESSONS.slice(0, effectiveMaxIndex + 1);

  const phaseFrontier = params.profile.frontierLessons.filter((l) => {
    const idx = LESSONS.findIndex((item) => item.id === l.id);
    return idx >= 0 && idx <= effectiveMaxIndex && l.phase === params.boss.phase;
  });
  const eligibleFrontier =
    phaseFrontier.length > 0
      ? phaseFrontier
      : params.profile.frontierLessons.filter((l) => {
          const idx = LESSONS.findIndex((item) => item.id === l.id);
          return idx >= 0 && idx <= effectiveMaxIndex;
        });

  const isShieldTurn =
    params.turnNumber > 0 &&
    (params.targetLesson
      ? params.turnNumber % 2 === 1
      : eligibleFrontier.length > 0
        ? params.turnNumber % 2 === 1
        : params.turnNumber % 3 === 1);

  if (isShieldTurn) {
    const phaseLessons = learnedLessons.filter((l) => l.phase === params.boss.phase);
    const pool = params.targetLesson
      ? [params.targetLesson]
      : eligibleFrontier.length > 0
        ? eligibleFrontier
        : phaseLessons.length > 0
          ? phaseLessons
          : learnedLessons;

    if (pool.length > 0) {
      const lessonIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
      const chosenLesson = pool[lessonIdx];
      const rawChunks = extractShortChunksFromLesson(chosenLesson).filter((chunk) =>
        isPromptAllowedByKeys(chunk, allowedKeys)
      );
      const chunks =
        rawChunks.length >= 2
          ? rawChunks
          : Array.from(
              new Set([
                ...rawChunks,
                ...composeConstrainedPhrases(
                  [chosenLesson, ...learnedLessons],
                  chosenLesson.focusKeys,
                  allowedKeys
                ),
              ])
            );
      const text = pickNonRepeating(chunks, params.previousText, rng);
      return {
        text,
        isShield: true,
        shieldLabel: chosenLesson.title.replace(/^\d+\.\s*/, ''),
        focusKeys: chosenLesson.focusKeys,
      };
    }
  }

  const allowedBossPrompts = params.boss.prompts.filter((p) =>
    isPromptAllowedByKeys(p, allowedKeys)
  );

  if (params.targetLesson) {
    const lessonChunks = extractShortChunksFromLesson(params.targetLesson).filter((chunk) =>
      isPromptAllowedByKeys(chunk, allowedKeys)
    );
    const generated = composeConstrainedPhrases(
      [params.targetLesson, ...learnedLessons],
      params.targetLesson.focusKeys,
      allowedKeys
    );
    const matchingBossPrompts = allowedBossPrompts.filter((p) =>
      wordMatchesFocus(p, params.targetLesson?.focusKeys ?? [])
    );
    const targetPool = Array.from(
      new Set([...lessonChunks, ...generated, ...matchingBossPrompts])
    );
    const finalPool =
      targetPool.length > 0
        ? targetPool
        : buildFallbackDrills(allowedKeys, params.targetLesson.focusKeys);
    return {
      text: pickNonRepeating(finalPool, params.previousText, rng),
      isShield: false,
      shieldLabel: null,
      focusKeys: [],
    };
  }

  if (allowedBossPrompts.length > 0) {
    return {
      text: pickNonRepeating(allowedBossPrompts, params.previousText, rng),
      isShield: false,
      shieldLabel: null,
      focusKeys: [],
    };
  }

  const learnedChunks = learnedLessons
    .flatMap((l) => extractShortChunksFromLesson(l))
    .filter((chunk) => isPromptAllowedByKeys(chunk, allowedKeys));
  const activeLesson = LESSONS[effectiveMaxIndex];
  const fallbackPool = Array.from(
    new Set([
      ...learnedChunks,
      ...composeConstrainedPhrases(learnedLessons, activeLesson.focusKeys, allowedKeys),
    ])
  );
  const safePool =
    fallbackPool.length > 0
      ? fallbackPool
      : buildFallbackDrills(allowedKeys, activeLesson.focusKeys);

  return {
    text: pickNonRepeating(safePool, params.previousText, rng),
    isShield: false,
    shieldLabel: null,
    focusKeys: [],
  };
}

export const BOSS_WINDUP_THRESHOLD = 80;
export const BOSS_OVERCLOCK_HP_RATIO = 0.4;

export type ComboGrade = 'C' | 'B' | 'A' | 'S' | 'SS' | 'MAX';

export function getComboGrade(streak: number): ComboGrade {
  if (streak >= 35) return 'MAX';
  if (streak >= 25) return 'SS';
  if (streak >= 16) return 'S';
  if (streak >= 10) return 'A';
  if (streak >= 5) return 'B';
  return 'C';
}

export function calculateBossChargeDurationMs(
  promptLength: number,
  averageBestWpm: number,
  isOverclocked = false,
  stageIndex = 0
): number {
  const targetWpm = Math.max(14, Math.min(85, averageBestWpm));
  const expectedSec = Math.max(6, promptLength) / 5 / (targetWpm / 60);
  const stageMult = Math.max(0.58, 1 - stageIndex * 0.08);
  const baseMs = expectedSec * 1750 * (isOverclocked ? 0.85 : 1) * stageMult;
  const baseMin = isOverclocked ? 6000 : 7000;
  const minMs = Math.max(4200, baseMin - stageIndex * 550);
  return Math.round(Math.min(22000, Math.max(minMs, baseMs)));
}

export function calculateTurnDamage(params: {
  promptLength: number;
  turnMistakes: number;
  isShieldBreak: boolean;
  isOverdrive: boolean;
  isCounterParry?: boolean;
}): { damage: number; isCrit: boolean; label: string } {
  const base = Math.max(14, Math.round(params.promptLength * 1.35));
  const accMult =
    params.turnMistakes === 0 ? 1.25 : params.turnMistakes === 1 ? 1.0 : 0.8;
  const shieldMult = params.isShieldBreak ? 1.5 : 1.0;
  const overdriveMult = params.isOverdrive ? 1.75 : 1.0;
  const parryMult = params.isCounterParry ? 1.35 : 1.0;
  const damage = Math.round(base * accMult * shieldMult * overdriveMult * parryMult);

  const label = params.isOverdrive
    ? 'OVERDRIVE!'
    : params.isCounterParry
      ? 'COUNTER PARRY!'
      : params.isShieldBreak
        ? 'SHIELD BREAK!'
        : params.turnMistakes === 0
          ? 'PERFECT HIT!'
          : 'HIT';

  const isCrit =
    params.isOverdrive ||
    params.isCounterParry === true ||
    (params.turnMistakes === 0 && params.isShieldBreak);

  return { damage, isCrit, label };
}

export function isWordCompletedAtCursor(text: string, cursor: number): boolean {
  return (
    cursor >= 0 &&
    cursor < text.length &&
    text[cursor] !== ' ' &&
    (cursor + 1 === text.length || text[cursor + 1] === ' ')
  );
}

export function getTopTroubleKeys(
  missedKeys: Record<string, number>,
  limit = 3
): { key: string; count: number }[] {
  return Object.entries(missedKeys)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}
