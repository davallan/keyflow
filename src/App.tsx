import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFoley, type ThemeName } from '@foleyjs/react';
import { Keyboard } from './components/Keyboard';
import { Mascot, type MascotPose } from './components/Mascot';
import {
  BossRaid,
  type RaidFinishPayload,
  type RaidFinishReward,
} from './components/BossRaid';
import { WordRain } from './components/WordRain';
import { TYPING_GAMES, type GameId } from './data/games';
import { LESSONS, type Lesson } from './data/lessons';
import { PASSAGES } from './data/passages';
import {
  FINGER_NAMES,
  calculateAccuracy,
  calculateStars,
  calculateWpm,
  getTargetKeyGuide,
} from './utils/typing';
import {
  ACHIEVEMENTS,
  calculateEarnedXp,
  getLevelInfo,
  getNewlyUnlockedAchievements,
  type AchievementDef,
} from './utils/gamification';
import {
  buildLearnerProfile,
  type ProgressMap,
} from './utils/raid';

type VisualTheme = 'midnight' | 'paper' | 'forest' | 'sunset';
type PracticeMode = 'lessons' | 'longform';
type AppRoute = '/' | '/word-rain' | '/boss-raid';

function getRouteFromLocation(): AppRoute {
  if (window.location.pathname === '/word-rain') return '/word-rain';
  if (window.location.pathname === '/boss-raid') return '/boss-raid';
  return '/';
}

const DEFAULT_CUSTOM_TEXT =
  'Paste or write any paragraph here to practice typing your own notes, articles, or prose at your own pace.';

const BUDDY_TIPS = [
  'Rest your index fingers on the F and J bumps.',
  'Keep your eyes on the screen — let muscle memory guide you.',
  'Accuracy first! Speed comes naturally from clean rhythm.',
  'Use the opposite-hand Shift key for capital letters.',
  'Return your fingers to ASDF and JKL; after every reach.',
];

const STORAGE_KEY = 'keyflow-progress-v1';
const THEME_STORAGE_KEY = 'keyflow-theme-v1';
const GAMIFICATION_STORAGE_KEY = 'keyflow-gamification-v1';

interface GamificationState {
  xp: number;
  achievements: string[];
}

function loadGamification(): GamificationState {
  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GamificationState>;
      return {
        xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return { xp: 0, achievements: [] };
}

function loadTheme(): VisualTheme {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'midnight' || raw === 'paper' || raw === 'forest' || raw === 'sunset') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'midnight';
}

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [mode, setMode] = useState<PracticeMode>('lessons');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [passageIndex, setPassageIndex] = useState(0);
  const [customDraft, setCustomDraft] = useState(DEFAULT_CUSTOM_TEXT);
  const [customText, setCustomText] = useState(DEFAULT_CUSTOM_TEXT);
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [buddyOpen, setBuddyOpen] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [visualTheme, setVisualTheme] = useState<VisualTheme>(loadTheme);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundTheme, setSoundTheme] = useState<ThemeName>('mechanical');
  const [shakeTick, setShakeTick] = useState(0);
  const [pressedFeedback, setPressedFeedback] = useState<{
    code: string;
    correct: boolean;
  } | null>(null);
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);
  const [gamification, setGamification] = useState<GamificationState>(loadGamification);
  const [route, setRoute] = useState<AppRoute>(getRouteFromLocation);
  const [wordRainLessonIndex, setWordRainLessonIndex] = useState(0);
  const [raidTargetLessonIndex, setRaidTargetLessonIndex] = useState<number>(() =>
    Math.max(
      0,
      buildLearnerProfile(loadProgress(), loadGamification().xp)
        .highestCompletedLessonIndex
    )
  );
  const [sessionReward, setSessionReward] = useState<{
    xp: number;
    leveledUp: boolean;
    newBadges: AchievementDef[];
  } | null>(null);

  const { play, set: setFoley } = useFoley({
    volume: 0.65,
    theme: soundTheme,
    muted: !soundEnabled,
  });

  useEffect(() => {
    setFoley({ muted: !soundEnabled, theme: soundTheme });
  }, [setFoley, soundEnabled, soundTheme]);

  useEffect(() => {
    document.documentElement.dataset.theme = visualTheme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, visualTheme);
    } catch {
      // ignore storage errors
    }
  }, [visualTheme]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState(null, '', nextRoute);
    }
    setRoute(nextRoute);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleWordRainXp = useCallback((xpEarned: number) => {
    if (xpEarned <= 0) return;
    setGamification((prev) => {
      const next: GamificationState = {
        ...prev,
        xp: prev.xp + xpEarned,
      };
      try {
        localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const feedbackTimerRef = useRef<number | null>(null);

  const lesson: Lesson = LESSONS[lessonIndex];
  const isCustomPassage = mode === 'longform' && passageIndex === PASSAGES.length;
  const activePassage =
    passageIndex < PASSAGES.length
      ? PASSAGES[passageIndex]
      : {
          id: 'custom-passage',
          title: 'Custom Passage',
          category: 'Your Text',
          text: customText,
        };

  const activeId = mode === 'lessons' ? lesson.id : activePassage.id;
  const activeTitle = mode === 'lessons' ? lesson.title : activePassage.title;
  const activeSubtitle =
    mode === 'lessons'
      ? lesson.subtitle
      : `${activePassage.category} · ${activePassage.text.split(/\s+/).filter(Boolean).length} words`;
  const activePrompts = useMemo(
    () => (mode === 'lessons' ? lesson.prompts : [activePassage.text]),
    [mode, lesson.prompts, activePassage.text]
  );

  const prompt: string = activePrompts[promptIndex] ?? activePrompts[0] ?? '';
  const isLessonComplete = finishedAt !== null;

  const resetSession = useCallback(() => {
    setPromptIndex(0);
    setCursor(0);
    setCorrectChars(0);
    setTotalAttempts(0);
    setMistakes(0);
    setStreak(0);
    setBestStreak(0);
    setStartTime(null);
    setFinishedAt(null);
    setIsNewBest(false);
    setSessionReward(null);
    setPressedFeedback(null);
  }, []);

  const selectLesson = useCallback(
    (nextLessonIndex: number) => {
      setMode('lessons');
      setIsEditingCustom(false);
      setLessonIndex(nextLessonIndex);
      resetSession();
    },
    [resetSession]
  );

  const selectPassage = useCallback(
    (nextPassageIndex: number) => {
      setMode('longform');
      setPassageIndex(nextPassageIndex);
      setIsEditingCustom(nextPassageIndex === PASSAGES.length);
      resetSession();
    },
    [resetSession]
  );

  const launchGameForLesson = useCallback(
    (gameId: GameId, targetIdx: number) => {
      if (gameId === 'boss-raid') {
        setRaidTargetLessonIndex(targetIdx);
        navigate('/boss-raid');
      } else if (gameId === 'word-rain') {
        setWordRainLessonIndex(targetIdx);
        navigate('/word-rain');
      }
    },
    [navigate]
  );

  const handleRaidFinish = useCallback(
    (result: RaidFinishPayload): RaidFinishReward => {
      let isNewBest = false;
      if (result.victory) {
        const existing = progress[result.boss.storageId];
        if (result.wpm > (existing?.bestWpm ?? 0)) {
          isNewBest = true;
        }
        setProgress((prev) => {
          const prevRec = prev[result.boss.storageId];
          const updated: ProgressMap = {
            ...prev,
            [result.boss.storageId]: {
              bestWpm: Math.max(prevRec?.bestWpm ?? 0, result.wpm),
              stars: Math.max(prevRec?.stars ?? 0, result.stars) as 1 | 2 | 3,
            },
          };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // ignore storage errors
          }
          return updated;
        });
      }

      const earnedXp = calculateEarnedXp({
        correctChars: result.correctChars,
        accuracy: result.accuracy,
        stars: result.stars,
        isLongform: false,
        isRaid: true,
        raidVictory: result.victory,
      });

      const prevLevel = getLevelInfo(gamification.xp).level;
      const nextXp = gamification.xp + earnedXp;
      const nextLevel = getLevelInfo(nextXp).level;
      const newBadges = getNewlyUnlockedAchievements({
        existingIds: gamification.achievements,
        accuracy: result.accuracy,
        bestStreak: result.bestStreak,
        wpm: result.wpm,
        isLongform: false,
        raidVictory: result.victory,
      });

      setGamification((prev) => {
        const updated: GamificationState = {
          xp: prev.xp + earnedXp,
          achievements: Array.from(
            new Set([...prev.achievements, ...newBadges.map((b) => b.id)])
          ),
        };
        try {
          localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage errors
        }
        return updated;
      });

      return {
        xp: earnedXp,
        leveledUp: nextLevel > prevLevel,
        newBadges,
        isNewBest,
      };
    },
    [gamification.achievements, gamification.xp, progress]
  );

  // Live WPM ticker while typing
  useEffect(() => {
    if (startTime === null || isLessonComplete) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [startTime, isLessonComplete]);

  const elapsedMs = useMemo(() => {
    if (startTime === null) return 0;
    return Math.max(0, (finishedAt ?? now) - startTime);
  }, [startTime, finishedAt, now]);

  const wpm = calculateWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(correctChars, totalAttempts);

  const totalSessionChars = useMemo(
    () => activePrompts.reduce((sum, p) => sum + p.length, 0),
    [activePrompts]
  );

  const completedCharsBeforePrompt = useMemo(
    () =>
      activePrompts
        .slice(0, promptIndex)
        .reduce((sum, p) => sum + p.length, 0),
    [activePrompts, promptIndex]
  );

  const overallPercent = isLessonComplete
    ? 100
    : totalSessionChars > 0
      ? Math.round(((completedCharsBeforePrompt + cursor) / totalSessionChars) * 100)
      : 0;

  const totalWords = useMemo(
    () => (prompt.trim() ? prompt.trim().split(/\s+/).length : 0),
    [prompt]
  );

  const promptTokens = useMemo(() => {
    const tokens: { text: string; startIndex: number; isSpace: boolean }[] = [];
    let i = 0;
    while (i < prompt.length) {
      if (prompt[i] === ' ') {
        tokens.push({ text: ' ', startIndex: i, isSpace: true });
        i += 1;
      } else {
        const start = i;
        while (i < prompt.length && prompt[i] !== ' ') {
          i += 1;
        }
        tokens.push({ text: prompt.slice(start, i), startIndex: start, isSpace: false });
      }
    }
    return tokens;
  }, [prompt]);

  const typedWords = useMemo(() => {
    if (isLessonComplete) return totalWords;
    const prefix = prompt.slice(0, cursor).trim();
    return prefix ? prefix.split(/\s+/).length : 0;
  }, [cursor, isLessonComplete, prompt, totalWords]);

  const targetChar = isLessonComplete || isEditingCustom ? undefined : prompt[cursor];
  const guide = useMemo(() => getTargetKeyGuide(targetChar), [targetChar]);

  const flashKey = useCallback((code: string, correct: boolean) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    setPressedFeedback({ code, correct });
    feedbackTimerRef.current = window.setTimeout(() => {
      setPressedFeedback(null);
    }, 180);
  }, []);

  useEffect(() => {
    if (route !== '/') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (focusMode) {
          e.preventDefault();
          setFocusMode(false);
        }
        return;
      }
      if (isEditingCustom) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (
        e.key === 'Shift' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.key.startsWith('Arrow')
      ) {
        return;
      }

      if (e.key === ' ' || e.key === 'Backspace') {
        e.preventDefault();
      }

      if (isLessonComplete) {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (mode === 'lessons') {
            selectLesson(lessonIndex < LESSONS.length - 1 ? lessonIndex + 1 : 0);
          } else {
            selectPassage(passageIndex < PASSAGES.length - 1 ? passageIndex + 1 : 0);
          }
        }
        return;
      }

      if (e.key.length !== 1) return;

      const currentNow = Date.now();
      const effectiveStart = startTime ?? currentNow;
      if (startTime === null) {
        setStartTime(currentNow);
        setNow(currentNow);
      }

      setTotalAttempts((prev) => prev + 1);

      if (e.key === prompt[cursor]) {
        flashKey(e.code, true);
        const pan = guide
          ? guide.finger.startsWith('left-')
            ? -0.25
            : guide.finger.startsWith('right-')
              ? 0.25
              : 0
          : 0;
        const nextCorrect = correctChars + 1;
        const nextStreak = streak + 1;
        setCorrectChars(nextCorrect);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));

        if (cursor + 1 < prompt.length) {
          play('tap', { pan });
          setCursor(cursor + 1);
        } else if (promptIndex + 1 < activePrompts.length) {
          play('chime');
          setPromptIndex(promptIndex + 1);
          setCursor(0);
        } else {
          // Session complete
          play('complete');
          const end = Date.now();
          setFinishedAt(end);
          setNow(end);
          const finalWpm = calculateWpm(nextCorrect, end - effectiveStart);
          const finalAcc = calculateAccuracy(nextCorrect, totalAttempts + 1);
          const stars = calculateStars(finalWpm, finalAcc);

          setProgress((prev) => {
            const existing = prev[activeId];
            if (finalWpm > (existing?.bestWpm ?? 0)) {
              setIsNewBest(true);
            }
            const updated: ProgressMap = {
              ...prev,
              [activeId]: {
                bestWpm: Math.max(existing?.bestWpm ?? 0, finalWpm),
                stars: Math.max(existing?.stars ?? 0, stars) as 1 | 2 | 3,
              },
            };
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch {
              // ignore storage errors
            }
            return updated;
          });

          const finalBestStreak = Math.max(bestStreak, nextStreak);
          const earnedXp = calculateEarnedXp({
            correctChars: nextCorrect,
            accuracy: finalAcc,
            stars,
            isLongform: mode === 'longform',
          });

          setGamification((prev) => {
            const prevLevel = getLevelInfo(prev.xp).level;
            const nextXp = prev.xp + earnedXp;
            const nextLevel = getLevelInfo(nextXp).level;
            const newBadges = getNewlyUnlockedAchievements({
              existingIds: prev.achievements,
              accuracy: finalAcc,
              bestStreak: finalBestStreak,
              wpm: finalWpm,
              isLongform: mode === 'longform',
            });
            const updated: GamificationState = {
              xp: nextXp,
              achievements: [...prev.achievements, ...newBadges.map((b) => b.id)],
            };
            try {
              localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(updated));
            } catch {
              // ignore storage errors
            }
            setSessionReward({
              xp: earnedXp,
              leveledUp: nextLevel > prevLevel,
              newBadges,
            });
            return updated;
          });
        }
      } else {
        flashKey(e.code, false);
        play('error');
        setMistakes((prev) => prev + 1);
        setStreak(0);
        setShakeTick((prev) => prev + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeId,
    activePrompts.length,
    bestStreak,
    correctChars,
    cursor,
    flashKey,
    focusMode,
    guide,
    isEditingCustom,
    isLessonComplete,
    lessonIndex,
    mode,
    passageIndex,
    play,
    prompt,
    promptIndex,
    route,
    selectLesson,
    selectPassage,
    startTime,
    streak,
    totalAttempts,
  ]);

  const starsEarned = calculateStars(wpm, accuracy);
  const levelInfo = useMemo(() => getLevelInfo(gamification.xp), [gamification.xp]);
  const learnerProfile = useMemo(
    () => buildLearnerProfile(progress, gamification.xp),
    [progress, gamification.xp]
  );

  const buddyState = useMemo((): { pose: MascotPose; message: string } => {
    if (isLessonComplete) {
      return {
        pose: 'celebrating',
        message:
          starsEarned === 3
            ? 'Flawless flow! Press Enter to keep going.'
            : 'Nice finish! Press Enter for the next one.',
      };
    }
    if (pressedFeedback && !pressedFeedback.correct && guide) {
      return {
        pose: 'tip',
        message: `Try ${FINGER_NAMES[guide.finger]} for "${guide.displayChar}".`,
      };
    }
    if (streak >= 10) {
      return {
        pose: 'typing',
        message: `${streak} in a row! Smooth, steady rhythm.`,
      };
    }
    if (startTime !== null) {
      return {
        pose: 'typing',
        message: 'Great pace — stay relaxed and keep your eyes up!',
      };
    }
    return {
      pose: 'idle',
      message: BUDDY_TIPS[tipIndex],
    };
  }, [guide, isLessonComplete, pressedFeedback, starsEarned, startTime, streak, tipIndex]);

  const lessonGroups = useMemo(() => {
    const groups: { phase: string; items: { lesson: Lesson; index: number }[] }[] = [];
    for (let i = 0; i < LESSONS.length; i++) {
      const item = LESSONS[i];
      let group = groups.find((g) => g.phase === item.phase);
      if (!group) {
        group = { phase: item.phase, items: [] };
        groups.push(group);
      }
      group.items.push({ lesson: item, index: i });
    }
    return groups;
  }, []);

  const switchMode = useCallback(
    (nextMode: PracticeMode) => {
      if (nextMode === mode) return;
      setMode(nextMode);
      setIsEditingCustom(false);
      resetSession();
    },
    [mode, resetSession]
  );

  if (route === '/word-rain') {
    return (
      <WordRain
        initialLessonIndex={wordRainLessonIndex}
        maxLessonIndex={Math.max(
          wordRainLessonIndex,
          learnerProfile.highestCompletedLessonIndex
        )}
        soundEnabled={soundEnabled}
        onExit={() => navigate('/')}
        playSound={(name, opts) => play(name, opts)}
        onRunComplete={handleWordRainXp}
      />
    );
  }

  if (route === '/boss-raid') {
    return (
      <BossRaid
        targetLessonIndex={raidTargetLessonIndex}
        progress={progress}
        xp={gamification.xp}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        play={play}
        onExit={() => navigate('/')}
        onReturnToLesson={(idx) => {
          selectLesson(idx);
          navigate('/');
        }}
        onRaidFinish={handleRaidFinish}
      />
    );
  }

  return (
    <div className={`workspace ${focusMode ? 'is-focus-mode' : ''} ${!sidebarOpen ? 'sidebar-collapsed' : ''}`}>
      {!focusMode && sidebarOpen && (
        <aside className="sidebar" aria-label="Settings and navigation">
          <div className="sidebar-header">
            <div className="brand">
              <Mascot pose="idle" size={40} className="brand-mascot" />
              <div>
                <h1>KeyFlow</h1>
                <p>Touch Typing Tutor</p>
              </div>
            </div>
            <button
              type="button"
              data-foley-press
              className="icon-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  d="M10 3.5 5.5 8l4.5 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="level-card">
            <div className="level-card-top">
              <span className="level-title">
                Lv.{levelInfo.level} · {levelInfo.rank}
              </span>
              <span className="level-xp">{gamification.xp} XP</span>
            </div>
            <div className="level-bar">
              <div
                className="level-bar-fill"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <div className="level-card-foot">
              <span>
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
              </span>
              <span
                title={
                  gamification.achievements.length > 0
                    ? ACHIEVEMENTS.filter((a) => gamification.achievements.includes(a.id))
                        .map((a) => a.title)
                        .join(', ')
                    : 'Complete lessons to unlock badges'
                }
              >
                {gamification.achievements.length}/{ACHIEVEMENTS.length} Badges
              </span>
            </div>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-label">Mode</span>
            <div className="mode-tabs mode-tabs-full" role="tablist" aria-label="Practice mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'lessons'}
                data-foley-press
                className={`mode-tab ${mode === 'lessons' ? 'active' : ''}`}
                onClick={() => switchMode('lessons')}
              >
                Lessons
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'longform'}
                data-foley-press
                className={`mode-tab ${mode === 'longform' ? 'active' : ''}`}
                onClick={() => switchMode('longform')}
              >
                Long-Form
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-label">
              {mode === 'lessons' ? 'Lesson' : 'Passage'}
            </span>
            <div className="picker-group picker-group-full">
              <button
                type="button"
                data-foley-press
                className="picker-step-btn"
                disabled={mode === 'lessons' ? lessonIndex === 0 : passageIndex === 0}
                onClick={() =>
                  mode === 'lessons'
                    ? selectLesson(Math.max(0, lessonIndex - 1))
                    : selectPassage(Math.max(0, passageIndex - 1))
                }
                aria-label={mode === 'lessons' ? 'Previous lesson' : 'Previous passage'}
                title={mode === 'lessons' ? 'Previous lesson' : 'Previous passage'}
              >
                ‹
              </button>
              <div className="select-wrap select-wrap-joined">
                {mode === 'lessons' ? (
                  <select
                    className="select-control select-control-picker"
                    value={lessonIndex}
                    onChange={(e) => {
                      selectLesson(Number(e.target.value));
                      e.currentTarget.blur();
                    }}
                    aria-label="Select lesson"
                  >
                    {lessonGroups.map((group) => (
                      <optgroup key={group.phase} label={group.phase}>
                        {group.items.map(({ lesson: item, index }) => {
                          const itemProgress = progress[item.id];
                          const suffix = itemProgress
                            ? ` (${'★'.repeat(itemProgress.stars)} · ${itemProgress.bestWpm}wpm)`
                            : '';
                          return (
                            <option key={item.id} value={index}>
                              {item.title}
                              {suffix}
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>
                ) : (
                  <select
                    className="select-control select-control-picker"
                    value={passageIndex}
                    onChange={(e) => {
                      selectPassage(Number(e.target.value));
                      e.currentTarget.blur();
                    }}
                    aria-label="Select passage"
                  >
                    {PASSAGES.map((item, idx) => {
                      const itemProgress = progress[item.id];
                      const suffix = itemProgress ? ` (${itemProgress.bestWpm}wpm)` : '';
                      return (
                        <option key={item.id} value={idx}>
                          {item.title} — {item.category}
                          {suffix}
                        </option>
                      );
                    })}
                    <option value={PASSAGES.length}>Custom Passage</option>
                  </select>
                )}
                <svg className="select-chevron" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M4.25 6.25 8 10l3.75-3.75"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <button
                type="button"
                data-foley-press
                className="picker-step-btn"
                disabled={
                  mode === 'lessons'
                    ? lessonIndex === LESSONS.length - 1
                    : passageIndex === PASSAGES.length
                }
                onClick={() =>
                  mode === 'lessons'
                    ? selectLesson(Math.min(LESSONS.length - 1, lessonIndex + 1))
                    : selectPassage(Math.min(PASSAGES.length, passageIndex + 1))
                }
                aria-label={mode === 'lessons' ? 'Next lesson' : 'Next passage'}
                title={mode === 'lessons' ? 'Next lesson' : 'Next passage'}
              >
                ›
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-label">Appearance</span>
            <div className="select-wrap select-wrap-full">
              <span className="select-prefix">Skin</span>
              <select
                className="select-control"
                value={visualTheme}
                onChange={(e) => {
                  setVisualTheme(e.target.value as VisualTheme);
                  e.currentTarget.blur();
                }}
                aria-label="Visual theme"
              >
                <option value="midnight">Midnight</option>
                <option value="paper">Paper</option>
                <option value="forest">Forest</option>
                <option value="sunset">Sunset</option>
              </select>
              <svg className="select-chevron" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M4.25 6.25 8 10l3.75-3.75"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-label">Audio</span>
            <div className={`control-pair control-pair-full ${!soundEnabled ? 'is-muted' : ''}`}>
              <button
                type="button"
                data-foley-press
                className="control-pair-btn"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-pressed={soundEnabled}
                title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              >
                {soundEnabled ? 'Sound On' : 'Muted'}
              </button>
              <div className="select-wrap select-wrap-joined">
                <select
                  className="select-control"
                  value={soundTheme}
                  disabled={!soundEnabled}
                  onChange={(e) => {
                    setSoundTheme(e.target.value as ThemeName);
                    e.currentTarget.blur();
                  }}
                  aria-label="Sound theme"
                >
                  <option value="mechanical">Mechanical</option>
                  <option value="soft">Soft</option>
                  <option value="default">Default</option>
                  <option value="glass">Glass</option>
                </select>
                <svg className="select-chevron" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M4.25 6.25 8 10l3.75-3.75"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-label">Workspace</span>
            <button
              type="button"
              data-foley-press
              className="btn-secondary btn-full"
              onClick={() => setShowKeyboard((v) => !v)}
            >
              {showKeyboard ? 'Hide Keyboard' : 'Show Keyboard'}
            </button>
            <button
              type="button"
              data-foley-press
              className="btn-secondary btn-full"
              onClick={() => {
                setIsEditingCustom(false);
                setFocusMode(true);
              }}
            >
              Focus Mode
            </button>
            <button
              type="button"
              data-foley-press
              className="btn-secondary btn-full"
              onClick={() => resetSession()}
            >
              Restart Session
            </button>
          </div>
        </aside>
      )}

      <div className="app-shell">
        {focusMode && (
          <div className="focus-bar">
            <button
              type="button"
              data-foley-press
              className="btn-secondary focus-exit-btn"
              onClick={() => setFocusMode(false)}
            >
              Exit Focus (Esc)
            </button>
          </div>
        )}

        {!focusMode && !sidebarOpen && (
          <button
            type="button"
            data-foley-press
            className="sidebar-expand-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <rect
                x="2"
                y="2.5"
                width="12"
                height="11"
                rx="2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path d="M6 2.5v11" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        )}

        <main className="stage">
          {!focusMode && (
            <>
              <section className="stats-bar" aria-label="Live typing statistics">
                <div className="stat-card stat-card-accent">
                  <div className="stat-head">
                    <span className="stat-label">Speed</span>
                    <span className="stat-badge">WPM</span>
                  </div>
                  <span className="stat-value stat-value-accent">{wpm}</span>
                </div>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">Accuracy</span>
                    <span
                      className={`stat-dot ${
                        accuracy >= 95 ? 'dot-good' : accuracy >= 88 ? 'dot-accent' : 'dot-bad'
                      }`}
                    />
                  </div>
                  <span className="stat-value">
                    {accuracy}
                    <small>%</small>
                  </span>
                </div>
                <div className={`stat-card ${streak >= 10 ? 'stat-card-hot' : ''}`}>
                  <div className="stat-head">
                    <span className="stat-label">Streak</span>
                    {streak >= 10 && <span className="stat-badge stat-badge-hot">Hot</span>}
                  </div>
                  <span className="stat-value">{streak}</span>
                </div>
                <div className={`stat-card ${mistakes > 0 ? 'stat-card-warn' : ''}`}>
                  <div className="stat-head">
                    <span className="stat-label">Mistakes</span>
                  </div>
                  <span className="stat-value">{mistakes}</span>
                </div>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">{mode === 'lessons' ? 'Exercise' : 'Words'}</span>
                    <span className="stat-badge">{overallPercent}%</span>
                  </div>
                  <span className="stat-value">
                    {mode === 'lessons' ? promptIndex + 1 : typedWords}
                    <small>/{mode === 'lessons' ? activePrompts.length : totalWords}</small>
                  </span>
                </div>
              </section>

              <div className="progress-track" role="progressbar" aria-valuenow={overallPercent} aria-valuemin={0} aria-valuemax={100}>
                <div className="progress-fill" style={{ width: `${overallPercent}%` }} />
              </div>
            </>
          )}

        <section className="typing-card">
          <div className="lesson-header lesson-header-row">
            <div>
              <h2>{activeTitle}</h2>
              <p>{activeSubtitle}</p>
            </div>
            {isCustomPassage && !isEditingCustom && (
              <button
                type="button"
                data-foley-press
                className="btn-secondary"
                onClick={() => {
                  setCustomDraft(customText);
                  setIsEditingCustom(true);
                  resetSession();
                }}
              >
                Edit Text
              </button>
            )}
          </div>

          {isEditingCustom ? (
            <div className="custom-editor">
              <textarea
                className="custom-textarea"
                rows={5}
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                placeholder="Paste or type any passage here..."
                aria-label="Custom typing passage"
              />
              <div className="custom-editor-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn-primary"
                  disabled={!customDraft.trim()}
                  onClick={() => {
                    const normalized = customDraft.trim().replace(/\s+/g, ' ');
                    setCustomText(normalized);
                    setIsEditingCustom(false);
                    resetSession();
                  }}
                >
                  Start Practicing
                </button>
              </div>
            </div>
          ) : !isLessonComplete ? (
            <div
              key={`${mode}-${activeId}-${promptIndex}`}
              className={`prompt-box ${mode === 'longform' ? 'prompt-box-longform' : ''}`}
              aria-live="polite"
            >
              {promptTokens.map((token) => {
                if (token.isSpace) {
                  const idx = token.startIndex;
                  const stateClass =
                    idx < cursor
                      ? 'char-done'
                      : idx === cursor
                        ? 'char-current'
                        : 'char-upcoming';
                  return (
                    <span
                      key={idx}
                      className={`prompt-char prompt-space ${stateClass} ${
                        idx === cursor && shakeTick > 0 ? 'char-shake' : ''
                      }`}
                    >
                      {' '}
                    </span>
                  );
                }

                return (
                  <span key={token.startIndex} className="prompt-word">
                    {token.text.split('').map((ch, offset) => {
                      const idx = token.startIndex + offset;
                      const stateClass =
                        idx < cursor
                          ? 'char-done'
                          : idx === cursor
                            ? 'char-current'
                            : 'char-upcoming';

                      return (
                        <span
                          key={idx}
                          className={`prompt-char ${stateClass} ${
                            idx === cursor && shakeTick > 0 ? 'char-shake' : ''
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="summary-card">
              <div className="summary-top">
                <Mascot
                  pose={starsEarned >= 2 ? 'celebrating' : 'tip'}
                  size={74}
                  className="summary-mascot"
                />
                <div className="summary-stars" aria-label={`${starsEarned} out of 3 stars`}>
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className={`summary-star ${n <= starsEarned ? 'earned' : 'empty'}`}
                      style={{ animationDelay: `${(n - 1) * 90}ms` }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <div className="summary-pills">
                  {isNewBest && <span className="summary-best-pill">New Personal Best</span>}
                  {sessionReward && (
                    <span className="summary-xp-pill">+{sessionReward.xp} XP</span>
                  )}
                  {sessionReward?.leveledUp && (
                    <span className="summary-best-pill">Level Up! Lv.{levelInfo.level}</span>
                  )}
                </div>
              </div>

              <h3>
                {starsEarned === 3
                  ? 'Flawless Flow!'
                  : starsEarned === 2
                    ? 'Great Rhythm!'
                    : mode === 'lessons'
                      ? 'Lesson Complete!'
                      : 'Passage Complete!'}
              </h3>

              {sessionReward && sessionReward.newBadges.length > 0 && (
                <div className="summary-badges">
                  {sessionReward.newBadges.map((badge) => (
                    <span key={badge.id} className="summary-badge-item">
                      Badge Unlocked: <strong>{badge.title}</strong>
                    </span>
                  ))}
                </div>
              )}

              <div className="summary-metrics">
                <div className="summary-metric">
                  <span className="summary-metric-label">Speed</span>
                  <strong className="summary-metric-value accent">{wpm} WPM</strong>
                </div>
                <div className="summary-metric">
                  <span className="summary-metric-label">Accuracy</span>
                  <strong className="summary-metric-value">{accuracy}%</strong>
                </div>
                <div className="summary-metric">
                  <span className="summary-metric-label">Best Streak</span>
                  <strong className="summary-metric-value">{bestStreak}</strong>
                </div>
                <div className="summary-metric">
                  <span className="summary-metric-label">Time · Errors</span>
                  <strong className="summary-metric-value">
                    {Math.max(1, Math.round(elapsedMs / 1000))}s · {mistakes}
                  </strong>
                </div>
              </div>

              {mode === 'lessons' && (
                <div className="lesson-game-challenge">
                  <div className="lesson-game-header">
                    <strong>Test This Lesson with a Game</strong>
                    <span>
                      Practice &ldquo;{lesson.title}&rdquo; using only the keys you&apos;ve learned so far
                    </span>
                  </div>
                  <div className="game-picker-grid">
                    {TYPING_GAMES.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        data-foley-press
                        className="game-choice-card"
                        onClick={() => launchGameForLesson(game.id, lessonIndex)}
                      >
                        <div className="game-choice-top">
                          <strong>{game.name}</strong>
                          <span className="game-choice-badge">{game.badge}</span>
                        </div>
                        <p className="game-choice-tagline">{game.tagline}</p>
                        <span className="game-choice-cta">Play →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="summary-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn-secondary"
                  onClick={() => resetSession()}
                >
                  Practice Again
                </button>
                {mode === 'lessons' ? (
                  lessonIndex < LESSONS.length - 1 ? (
                    <button
                      type="button"
                      data-foley-press
                      className="btn-primary"
                      onClick={() => selectLesson(lessonIndex + 1)}
                    >
                      Next Lesson (Enter) →
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-foley-press
                      className="btn-primary"
                      onClick={() => selectLesson(0)}
                    >
                      Back to Lesson 1 (Enter)
                    </button>
                  )
                ) : passageIndex < PASSAGES.length - 1 ? (
                  <button
                    type="button"
                    data-foley-press
                    className="btn-primary"
                    onClick={() => selectPassage(passageIndex + 1)}
                  >
                    Next Passage (Enter) →
                  </button>
                ) : (
                  <button
                    type="button"
                    data-foley-press
                    className="btn-primary"
                    onClick={() => selectPassage(0)}
                  >
                    First Passage (Enter)
                  </button>
                )}
              </div>
            </div>
          )}

          {!isLessonComplete && !isEditingCustom && startTime === null && (
            <p className="start-hint">Start typing on your physical keyboard — no click needed.</p>
          )}
        </section>

          {!focusMode && showKeyboard && (
            <Keyboard guide={guide} pressedFeedback={pressedFeedback} />
          )}
        </main>
      </div>

      {!focusMode && !isLessonComplete && (
        <aside className={`mascot-buddy ${buddyOpen ? 'is-open' : 'is-minimized'}`} aria-label="KeyBot assistant">
          {buddyOpen && (
            <div className="mascot-bubble">
              <button
                type="button"
                className="mascot-close"
                onClick={() => setBuddyOpen(false)}
                aria-label="Minimize assistant"
                title="Minimize assistant"
              >
                ×
              </button>
              <span className="mascot-name">KeyBot</span>
              <p>{buddyState.message}</p>
            </div>
          )}
          <button
            type="button"
            data-foley-press
            className="mascot-avatar-btn"
            onClick={() => {
              if (!buddyOpen) {
                setBuddyOpen(true);
              } else {
                setTipIndex((i) => (i + 1) % BUDDY_TIPS.length);
              }
            }}
            aria-label={buddyOpen ? 'Next typing tip' : 'Open KeyBot assistant'}
            title={buddyOpen ? 'Click for another tip' : 'Open KeyBot assistant'}
          >
            <Mascot pose={buddyState.pose} size={52} />
          </button>
        </aside>
      )}
    </div>
  );
}
