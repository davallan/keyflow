import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LESSONS, type Lesson } from '../data/lessons';
import { LaserBot, type LaserBotState } from './LaserBot';
import { Mascot, type MascotPose } from './Mascot';
import { calculateAccuracy, calculateWpm } from '../utils/typing';
import { playLaserSound } from '../utils/laserAudio';
import {
  calculateRainXp,
  calculateWordScore,
  findTargetWord,
  getStreakMultiplier,
  getWaveConfig,
  pickWordForWave,
  type LessonLevelOption,
  type RainDifficulty,
  type RainWord,
  type RainWordKind,
} from '../utils/wordRain';

type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';

interface PopEffect {
  id: number;
  x: number;
  y: number;
  label: string;
  kind: RainWordKind;
}

interface LaserBeam {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: RainWordKind;
}

interface WordRainProps {
  initialLessonIndex?: number;
  maxLessonIndex?: number;
  soundEnabled?: boolean;
  onExit: () => void;
  playSound: (name: 'tap' | 'chime' | 'complete' | 'error', opts?: { pan?: number }) => void;
  onRunComplete?: (xpEarned: number) => void;
}

const BEST_SCORE_KEY = 'keyflow-word-rain-best-v1';
const INITIAL_LIVES = 5;
const WORDS_PER_WAVE = 10;

function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function WordRain({
  initialLessonIndex = 0,
  maxLessonIndex,
  soundEnabled = true,
  onExit,
  playSound,
  onRunComplete,
}: WordRainProps) {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [difficulty, setDifficulty] = useState<RainDifficulty>('standard');
  const [lessonLevel, setLessonLevel] = useState<LessonLevelOption>(initialLessonIndex);
  const [words, setWords] = useState<RainWord[]>([]);
  const [lockedWordId, setLockedWordId] = useState<number | null>(null);
  const [typedIndex, setTypedIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(loadBestScore);
  const [isNewBest, setIsNewBest] = useState(false);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [wordsCleared, setWordsCleared] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [freezeRemainingMs, setFreezeRemainingMs] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [pops, setPops] = useState<PopEffect[]>([]);
  const [lasers, setLasers] = useState<LaserBeam[]>([]);
  const [botState, setBotState] = useState<LaserBotState>('idle');
  const [lastShotAngle, setLastShotAngle] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [mascotPose, setMascotPose] = useState<MascotPose>('idle');

  const nextIdRef = useRef(1);
  const wordsRef = useRef<RainWord[]>([]);
  const lockedIdRef = useRef<number | null>(null);
  const typedIdxRef = useRef(0);
  const livesRef = useRef(INITIAL_LIVES);
  const scoreRef = useRef(0);
  const wordsClearedRef = useRef(0);
  const streakRef = useRef(0);
  const correctCharsRef = useRef(0);
  const totalAttemptsRef = useRef(0);
  const elapsedMsRef = useRef(0);
  const freezeMsRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const difficultyRef = useRef<RainDifficulty>(difficulty);
  const lessonLevelRef = useRef<LessonLevelOption>(lessonLevel);
  const bestScoreRef = useRef(bestScore);
  const mascotTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const botTimerRef = useRef<number | null>(null);

  difficultyRef.current = difficulty;
  lessonLevelRef.current = lessonLevel;
  bestScoreRef.current = bestScore;

  const lessonGroups = useMemo(() => {
    const limit =
      maxLessonIndex !== undefined
        ? Math.max(0, Math.min(LESSONS.length - 1, maxLessonIndex))
        : LESSONS.length - 1;
    const groups: { phase: string; items: { lesson: Lesson; index: number }[] }[] = [];
    for (let i = 0; i <= limit; i++) {
      const item = LESSONS[i];
      let group = groups.find((g) => g.phase === item.phase);
      if (!group) {
        group = { phase: item.phase, items: [] };
        groups.push(group);
      }
      group.items.push({ lesson: item, index: i });
    }
    return groups;
  }, [maxLessonIndex]);

  const allowOpenWords =
    maxLessonIndex === undefined || maxLessonIndex >= LESSONS.length - 1;

  const activeLevelLabel =
    lessonLevel === 'all'
      ? 'All Words (Open)'
      : LESSONS[lessonLevel]?.title ?? 'Lesson 1';

  const wave = Math.floor(wordsCleared / WORDS_PER_WAVE) + 1;
  const multiplier = getStreakMultiplier(streak);
  const wpm = calculateWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(correctChars, totalAttempts);

  const lockedWord = useMemo(
    () => words.find((w) => w.id === lockedWordId) ?? null,
    [words, lockedWordId]
  );

  const aimAngleDeg = useMemo(() => {
    if (lockedWord) {
      return Math.atan2(lockedWord.x - 50, Math.max(8, 91 - lockedWord.y)) * (180 / Math.PI);
    }
    return lastShotAngle;
  }, [lastShotAngle, lockedWord]);

  const effectiveBotState: LaserBotState =
    botState === 'firing' || botState === 'hit'
      ? botState
      : lockedWord
        ? 'aiming'
        : 'idle';

  const fireLaser = useCallback((targetX: number, targetY: number, kind: RainWordKind) => {
    const id = nextIdRef.current++;
    const angle = Math.atan2(targetX - 50, Math.max(8, 91 - targetY)) * (180 / Math.PI);
    setLastShotAngle(angle);
    setBotState('firing');
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
    }
    botTimerRef.current = window.setTimeout(() => {
      setBotState('idle');
    }, 240);

    setLasers((prev) => [...prev, { id, x1: 50, y1: 91, x2: targetX, y2: targetY, kind }]);
    window.setTimeout(() => {
      setLasers((prev) => prev.filter((l) => l.id !== id));
    }, 280);
  }, []);

  const triggerMascot = useCallback((pose: MascotPose, durationMs = 950) => {
    setMascotPose(pose);
    if (mascotTimerRef.current !== null) {
      window.clearTimeout(mascotTimerRef.current);
    }
    mascotTimerRef.current = window.setTimeout(() => {
      setMascotPose('idle');
    }, durationMs);
  }, []);

  const addPop = useCallback((x: number, y: number, label: string, kind: RainWordKind) => {
    const id = nextIdRef.current++;
    setPops((prev) => [...prev, { id, x, y, label, kind }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== id));
    }, 800);
  }, []);

  const endGame = useCallback(() => {
    setPhase('gameover');
    playSound('error');
    const finalAcc = calculateAccuracy(correctCharsRef.current, totalAttemptsRef.current);
    const finalWave = Math.floor(wordsClearedRef.current / WORDS_PER_WAVE) + 1;
    const xp = calculateRainXp(wordsClearedRef.current, finalWave, finalAcc);
    setEarnedXp(xp);
    if (xp > 0) {
      onRunComplete?.(xp);
    }
    if (scoreRef.current > bestScoreRef.current) {
      setBestScore(scoreRef.current);
      setIsNewBest(true);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(scoreRef.current));
      } catch {
        // ignore storage errors
      }
    }
  }, [onRunComplete, playSound]);

  const spawnWord = useCallback(() => {
    const currentWave = Math.floor(wordsClearedRef.current / WORDS_PER_WAVE) + 1;
    const config = getWaveConfig(currentWave, difficultyRef.current);
    if (wordsRef.current.length >= config.maxActiveWords) return;

    const text = pickWordForWave(
      currentWave,
      wordsRef.current,
      Math.random,
      lessonLevelRef.current
    );
    const roll = Math.random();
    const kind: RainWordKind =
      currentWave >= 2 && roll < 0.07
        ? 'freeze'
        : currentWave >= 3 && roll >= 0.07 && roll < 0.13
          ? 'zap'
          : 'normal';

    const newWord: RainWord = {
      id: nextIdRef.current++,
      text,
      x: 10 + Math.random() * 76,
      y: -4,
      speed: config.baseSpeed * (0.9 + Math.random() * 0.25),
      kind,
    };

    wordsRef.current = [...wordsRef.current, newWord];
    setWords(wordsRef.current);
  }, []);

  const startGame = useCallback(() => {
    wordsRef.current = [];
    lockedIdRef.current = null;
    typedIdxRef.current = 0;
    livesRef.current = INITIAL_LIVES;
    scoreRef.current = 0;
    wordsClearedRef.current = 0;
    streakRef.current = 0;
    correctCharsRef.current = 0;
    totalAttemptsRef.current = 0;
    elapsedMsRef.current = 0;
    freezeMsRef.current = 0;
    spawnTimerRef.current = 0;

    setWords([]);
    setLockedWordId(null);
    setTypedIndex(0);
    setLives(INITIAL_LIVES);
    setScore(0);
    setIsNewBest(false);
    setWordsCleared(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectChars(0);
    setTotalAttempts(0);
    setElapsedMs(0);
    setFreezeRemainingMs(0);
    setEarnedXp(0);
    setPops([]);
    setLasers([]);
    setBotState('idle');
    setLastShotAngle(0);
    setMascotPose('idle');
    setPhase('playing');

    // Spawn an immediate starter word so the playfield feels alive right away
    spawnWord();
  }, [spawnWord]);

  // Main animation loop while playing
  useEffect(() => {
    if (phase !== 'playing') return;

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(100, now - lastTime);
      lastTime = now;
      const dtSec = dtMs / 1000;

      elapsedMsRef.current += dtMs;
      setElapsedMs(elapsedMsRef.current);

      if (freezeMsRef.current > 0) {
        freezeMsRef.current = Math.max(0, freezeMsRef.current - dtMs);
        setFreezeRemainingMs(freezeMsRef.current);
      }

      const speedFactor = freezeMsRef.current > 0 ? 0.35 : 1;
      const survivors: RainWord[] = [];
      let missedCount = 0;

      for (const word of wordsRef.current) {
        const nextY = word.y + word.speed * speedFactor * dtSec;
        if (nextY >= 96) {
          missedCount += 1;
          if (lockedIdRef.current === word.id) {
            lockedIdRef.current = null;
            typedIdxRef.current = 0;
            setLockedWordId(null);
            setTypedIndex(0);
          }
        } else {
          survivors.push({ ...word, y: nextY });
        }
      }

      wordsRef.current = survivors;
      setWords(survivors);

      if (missedCount > 0) {
        const nextLives = Math.max(0, livesRef.current - missedCount);
        livesRef.current = nextLives;
        setLives(nextLives);
        streakRef.current = 0;
        setStreak(0);
        playSound('error');
        triggerMascot('tip', 900);
        setBotState('hit');
        if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
        botTimerRef.current = window.setTimeout(() => setBotState('idle'), 360);

        if (nextLives <= 0) {
          endGame();
          return;
        }
      }

      const currentWave = Math.floor(wordsClearedRef.current / WORDS_PER_WAVE) + 1;
      const config = getWaveConfig(currentWave, difficultyRef.current);
      spawnTimerRef.current += dtMs;
      if (spawnTimerRef.current >= config.spawnIntervalMs || wordsRef.current.length === 0) {
        spawnTimerRef.current = 0;
        spawnWord();
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [endGame, phase, playSound, spawnWord, triggerMascot]);

  // Keyboard input handler for Word Rain
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (phase === 'ready' || phase === 'gameover') {
        if (event.key === 'Enter') {
          event.preventDefault();
          startGame();
        }
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        if (phase === 'playing' && lockedIdRef.current !== null) {
          lockedIdRef.current = null;
          typedIdxRef.current = 0;
          setLockedWordId(null);
          setTypedIndex(0);
        } else if (phase === 'playing') {
          setPhase('paused');
        } else if (phase === 'paused') {
          setPhase('playing');
        }
        return;
      }

      if (phase !== 'playing') return;

      if (event.key === 'Backspace') {
        event.preventDefault();
        if (lockedIdRef.current !== null) {
          if (typedIdxRef.current <= 1) {
            lockedIdRef.current = null;
            typedIdxRef.current = 0;
            setLockedWordId(null);
            setTypedIndex(0);
          } else {
            typedIdxRef.current -= 1;
            setTypedIndex(typedIdxRef.current);
          }
        }
        return;
      }

      if (event.key.length !== 1) return;
      event.preventDefault();

      const char = event.key;
      totalAttemptsRef.current += 1;
      setTotalAttempts(totalAttemptsRef.current);

      let target =
        lockedIdRef.current !== null
          ? wordsRef.current.find((w) => w.id === lockedIdRef.current) ?? null
          : null;

      if (!target) {
        target = findTargetWord(wordsRef.current, char);
        if (!target) {
          streakRef.current = 0;
          setStreak(0);
          playSound('error');
          setErrorFlash(true);
          if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
          errorTimerRef.current = window.setTimeout(() => setErrorFlash(false), 260);
          return;
        }
        lockedIdRef.current = target.id;
        typedIdxRef.current = 0;
        setLockedWordId(target.id);
      }

      const expectedChar = target.text[typedIdxRef.current];
      if (char !== expectedChar) {
        streakRef.current = 0;
        setStreak(0);
        playSound('error');
        setErrorFlash(true);
        if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = window.setTimeout(() => setErrorFlash(false), 260);
        return;
      }

      // Correct character
      correctCharsRef.current += 1;
      setCorrectChars(correctCharsRef.current);
      streakRef.current += 1;
      setStreak(streakRef.current);
      setBestStreak((prev) => Math.max(prev, streakRef.current));

      const nextTyped = typedIdxRef.current + 1;
      const pan = Math.max(-0.8, Math.min(0.8, (target.x - 50) / 50));

      if (nextTyped >= target.text.length) {
        // Word completed!
        const earned = calculateWordScore(target.text, streakRef.current, difficultyRef.current);
        scoreRef.current += earned;
        setScore(scoreRef.current);

        wordsClearedRef.current += 1;
        setWordsCleared(wordsClearedRef.current);

        let remaining = wordsRef.current.filter((w) => w.id !== target!.id);

        fireLaser(target.x, target.y, target.kind);
        if (soundEnabled) {
          playLaserSound(target.kind, pan);
        }

        if (target.kind === 'freeze') {
          freezeMsRef.current = 3500;
          setFreezeRemainingMs(3500);
          addPop(target.x, target.y, `FREEZE! +${earned}`, 'freeze');
          triggerMascot('celebrating', 1200);
        } else if (target.kind === 'zap') {
          // Clear the lowest remaining word as a bonus
          if (remaining.length > 0) {
            const lowest = remaining.reduce((a, b) => (b.y > a.y ? b : a), remaining[0]);
            remaining = remaining.filter((w) => w.id !== lowest.id);
            const bonus = calculateWordScore(lowest.text, streakRef.current, difficultyRef.current);
            scoreRef.current += bonus;
            setScore(scoreRef.current);
            wordsClearedRef.current += 1;
            setWordsCleared(wordsClearedRef.current);
            fireLaser(lowest.x, lowest.y, 'zap');
            addPop(lowest.x, lowest.y, `ZAP! +${bonus}`, 'zap');
          }
          addPop(target.x, target.y, `+${earned}`, 'zap');
          triggerMascot('celebrating', 1200);
        } else {
          addPop(target.x, target.y, `+${earned}`, 'normal');
          if (streakRef.current > 0 && streakRef.current % 15 === 0) {
            triggerMascot('typing', 900);
          }
        }

        wordsRef.current = remaining;
        setWords(remaining);
        lockedIdRef.current = null;
        typedIdxRef.current = 0;
        setLockedWordId(null);
        setTypedIndex(0);
      } else {
        typedIdxRef.current = nextTyped;
        setTypedIndex(nextTyped);
        playSound('tap', { pan });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addPop, fireLaser, phase, playSound, soundEnabled, startGame, triggerMascot]);

  return (
    <div className="rain-shell">
      <header className="rain-topbar">
        <div className="rain-topbar-left">
          <button
            type="button"
            data-foley-press
            className="btn btn-secondary"
            onClick={onExit}
          >
            ← Back to Tutor
          </button>
          <div className="rain-title-group">
            <h1>Word Rain</h1>
            <span className="rain-route-badge">{activeLevelLabel}</span>
          </div>
        </div>

        <div className="rain-hud-stats">
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Score</span>
            <strong className="rain-hud-value">{score.toLocaleString()}</strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Best</span>
            <strong className="rain-hud-value">{bestScore.toLocaleString()}</strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Wave</span>
            <strong className="rain-hud-value">{wave}</strong>
          </div>
          <div className={`rain-hud-chip ${multiplier > 1 ? 'is-hot' : ''}`}>
            <span className="rain-hud-label">Combo</span>
            <strong className="rain-hud-value">x{multiplier}</strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">WPM</span>
            <strong className="rain-hud-value">{wpm}</strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Lives</span>
            <strong className="rain-hearts" aria-label={`${lives} lives remaining`}>
              {Array.from({ length: INITIAL_LIVES }, (_, i) => (
                <span key={i} className={i < lives ? 'heart-alive' : 'heart-lost'}>
                  ♥
                </span>
              ))}
            </strong>
          </div>
        </div>

        <div className="rain-topbar-actions">
          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              data-foley-press
              className="btn btn-secondary"
              onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            >
              {phase === 'playing' ? 'Pause' : 'Resume'}
            </button>
          )}
        </div>
      </header>

      <main className={`rain-arena ${freezeRemainingMs > 0 ? 'is-frozen' : ''}`}>
        <div className="rain-sky">
          {freezeRemainingMs > 0 && (
            <div className="rain-freeze-banner">
              Freeze Active · {(freezeRemainingMs / 1000).toFixed(1)}s
            </div>
          )}

          {words.map((word) => {
            const isLocked = word.id === lockedWordId;
            const isDanger = word.y >= 74;
            return (
              <div
                key={word.id}
                className={`rain-word ${isLocked ? 'is-locked' : ''} ${isDanger ? 'is-danger' : ''} ${word.kind !== 'normal' ? `is-${word.kind}` : ''} ${isLocked && errorFlash ? 'is-error' : ''}`}
                style={{ left: `${word.x}%`, top: `${word.y}%` }}
              >
                {word.kind === 'freeze' && <span className="rain-word-tag">❄</span>}
                {word.kind === 'zap' && <span className="rain-word-tag">⚡</span>}
                {isLocked ? (
                  <>
                    <span className="rain-char-done">{word.text.slice(0, typedIndex)}</span>
                    <span className="rain-char-next">{word.text[typedIndex]}</span>
                    <span className="rain-char-rest">{word.text.slice(typedIndex + 1)}</span>
                  </>
                ) : (
                  word.text
                )}
              </div>
            );
          })}

          {pops.map((pop) => (
            <div
              key={pop.id}
              className={`rain-pop is-${pop.kind}`}
              style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
            >
              {pop.label}
            </div>
          ))}

          <svg
            className="rain-laser-layer"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {lockedWord && phase === 'playing' && (
              <line
                x1="50"
                y1="91"
                x2={lockedWord.x}
                y2={lockedWord.y}
                className="rain-aim-line"
              />
            )}
            {lasers.map((beam) => (
              <g key={beam.id} className={`rain-laser-group is-${beam.kind}`}>
                <line
                  x1={beam.x1}
                  y1={beam.y1}
                  x2={beam.x2}
                  y2={beam.y2}
                  className="rain-laser-glow"
                />
                <line
                  x1={beam.x1}
                  y1={beam.y1}
                  x2={beam.x2}
                  y2={beam.y2}
                  className="rain-laser-core"
                />
                <circle cx={beam.x2} cy={beam.y2} r="2.6" className="rain-laser-impact" />
              </g>
            ))}
          </svg>

          <div className="rain-danger-line" aria-hidden="true" />

          <div className="rain-turret-dock" aria-hidden="true">
            <LaserBot state={effectiveBotState} aimAngleDeg={aimAngleDeg} size={86} />
          </div>
        </div>

        <footer className="rain-footer">
          <div className="rain-mascot-wrap">
            <Mascot pose={mascotPose} size={44} />
          </div>
          <div className={`rain-target-bar ${errorFlash ? 'is-error' : ''}`}>
            {lockedWord ? (
              <div className="rain-target-word">
                <span className="rain-char-done">{lockedWord.text.slice(0, typedIndex)}</span>
                <span className="rain-char-next">{lockedWord.text[typedIndex]}</span>
                <span className="rain-char-rest">{lockedWord.text.slice(typedIndex + 1)}</span>
                <span className="rain-target-hint">Esc to unlock</span>
              </div>
            ) : (
              <span className="rain-target-placeholder">
                Type the first letter of any falling word to lock on
              </span>
            )}
          </div>
          <div className="rain-footer-meta">
            <span>{accuracy}% acc</span>
            <span>{wordsCleared} cleared</span>
          </div>
        </footer>

        {phase === 'ready' && (
          <div className="rain-overlay">
            <div className="rain-modal">
              <Mascot pose="typing" size={64} />
              <h2>Word Rain</h2>
              <p>
                Type falling words before they reach the baseline. Clear{' '}
                <strong>❄ Freeze</strong> words to slow time and <strong>⚡ Zap</strong> words to
                destroy the lowest threat.
              </p>

              <div className="rain-level-field">
                <label className="rain-level-label" htmlFor="rain-lesson-select">
                  Lesson Level
                </label>
                <select
                  id="rain-lesson-select"
                  className="select-control"
                  value={lessonLevel}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLessonLevel(val === 'all' ? 'all' : Number(val));
                  }}
                >
                  {allowOpenWords && <option value="all">All Words (Open)</option>}
                  {lessonGroups.map((group) => (
                    <optgroup key={group.phase} label={group.phase}>
                      {group.items.map(({ lesson, index }) => (
                        <option key={lesson.id} value={index}>
                          {lesson.title}
                          {index === initialLessonIndex ? ' (Current)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="rain-difficulty-group" role="radiogroup" aria-label="Difficulty">
                {(['calm', 'standard', 'storm'] as RainDifficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    data-foley-press
                    className={`rain-diff-btn ${difficulty === level ? 'active' : ''}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>

              <div className="rain-modal-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-primary"
                  onClick={startGame}
                >
                  Start Game (Enter)
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'paused' && (
          <div className="rain-overlay">
            <div className="rain-modal">
              <h2>Paused</h2>
              <p>Take a breather. Press Esc or Resume when you are ready.</p>
              <div className="rain-modal-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-primary"
                  onClick={() => setPhase('playing')}
                >
                  Resume
                </button>
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-secondary"
                  onClick={startGame}
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'gameover' && (
          <div className="rain-overlay">
            <div className="rain-modal game-complete-modal">
              <Mascot
                pose={isNewBest ? 'celebrating' : 'tip'}
                size={64}
                className="summary-mascot"
              />
              <div className="summary-pills">
                {isNewBest && <span className="summary-best-pill">New High Score</span>}
                <span className="summary-xp-pill">+{earnedXp} XP</span>
              </div>
              <h2>{isNewBest ? 'New High Score!' : 'Game Over'}</h2>
              <div className="rain-summary-grid">
                <div className="rain-summary-stat">
                  <span>Score</span>
                  <strong>{score.toLocaleString()}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Wave</span>
                  <strong>{wave}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Cleared</span>
                  <strong>{wordsCleared}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>WPM</span>
                  <strong>{wpm}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Accuracy</span>
                  <strong>{accuracy}%</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Best Streak</span>
                  <strong>{bestStreak}</strong>
                </div>
              </div>

              <div className="rain-level-field">
                <label className="rain-level-label" htmlFor="rain-gameover-lesson-select">
                  Lesson Level
                </label>
                <select
                  id="rain-gameover-lesson-select"
                  className="select-control"
                  value={lessonLevel}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLessonLevel(val === 'all' ? 'all' : Number(val));
                  }}
                >
                  {allowOpenWords && <option value="all">All Words (Open)</option>}
                  {lessonGroups.map((group) => (
                    <optgroup key={group.phase} label={group.phase}>
                      {group.items.map(({ lesson, index }) => (
                        <option key={lesson.id} value={index}>
                          {lesson.title}
                          {index === initialLessonIndex ? ' (Current)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="rain-modal-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn-primary"
                  onClick={startGame}
                >
                  Play Again (Enter)
                </button>
                <button
                  type="button"
                  data-foley-press
                  className="btn-secondary"
                  onClick={onExit}
                >
                  Back to Tutor
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
