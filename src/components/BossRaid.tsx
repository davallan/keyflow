import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FoleyHandle } from '@foleyjs/react';
import { Mascot } from './Mascot';
import { type BossVisualState } from './BossSprite';
import {
  BattleViewport,
  type BattleFxEvent,
  type BattleFxType,
} from './BattleViewport';
import { LESSONS } from '../data/lessons';
import { type AchievementDef } from '../utils/gamification';
import {
  calculateAccuracy,
  calculateStars,
  calculateWpm,
  getTargetKeyGuide,
} from '../utils/typing';
import {
  BOSS_OVERCLOCK_HP_RATIO,
  BOSS_WINDUP_THRESHOLD,
  MAX_RAID_BOSSES,
  RAID_STAGE_HEAL,
  buildLearnerProfile,
  buildRaidGauntlet,
  calculateBossChargeDurationMs,
  calculateTurnDamage,
  getTopTroubleKeys,
  isWordCompletedAtCursor,
  pickRaidTurnPrompt,
  type ProgressMap,
  type RaidBoss,
  type RaidTurnPrompt,
} from '../utils/raid';
import {
  playRaidSound,
  type RaidSoundEffect,
  type RaidSoundOptions,
} from '../utils/raidAudio';

export interface RaidFinishPayload {
  boss: RaidBoss;
  victory: boolean;
  correctChars: number;
  wpm: number;
  accuracy: number;
  bestStreak: number;
  stars: 1 | 2 | 3;
}

export interface RaidFinishReward {
  xp: number;
  leveledUp: boolean;
  newBadges: AchievementDef[];
  isNewBest: boolean;
}

interface BossRaidProps {
  targetLessonIndex: number;
  progress: ProgressMap;
  xp: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  play: FoleyHandle['play'];
  onExit: () => void;
  onReturnToLesson: (lessonIndex: number) => void;
  onRaidFinish: (result: RaidFinishPayload) => RaidFinishReward;
}

type RaidStatus = 'fighting' | 'victory' | 'defeat';

export function BossRaid({
  targetLessonIndex,
  progress,
  xp,
  soundEnabled,
  onToggleSound,
  play,
  onExit,
  onReturnToLesson,
  onRaidFinish,
}: BossRaidProps) {
  const targetLesson = LESSONS[targetLessonIndex] ?? LESSONS[0];
  const gauntlet = useMemo(
    () => buildRaidGauntlet(targetLesson.phase, MAX_RAID_BOSSES),
    [targetLesson.phase]
  );

  const [bossStage, setBossStage] = useState(0);
  const [isStageTransition, setIsStageTransition] = useState(false);
  const boss = gauntlet[bossStage] ?? gauntlet[0];

  const [rematchCount, setRematchCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Snapshot profile per raid attempt so XP/progress changes on finish don't mutate mid-summary
  const profile = useMemo(
    () => buildLearnerProfile(progress, xp),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rematchCount, targetLessonIndex]
  );

  const [status, setStatus] = useState<RaidStatus>('fighting');
  const [playerHp, setPlayerHp] = useState(profile.playerMaxHp);
  const [bossHp, setBossHp] = useState(gauntlet[0].maxHp);
  const [bossStunUntil, setBossStunUntil] = useState(0);
  const [overdrive, setOverdrive] = useState(0);
  const [bossCharge, setBossCharge] = useState(0);
  const [turnNumber, setTurnNumber] = useState(0);
  const [turnPrompt, setTurnPrompt] = useState<RaidTurnPrompt>(() =>
    pickRaidTurnPrompt({
      boss: gauntlet[0],
      profile,
      turnNumber: 0,
      maxLearnedLessonIndex: targetLessonIndex,
      targetLesson,
    })
  );
  const [cursor, setCursor] = useState(0);
  const [turnMistakes, setTurnMistakes] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [damageDealt, setDamageDealt] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missedKeys, setMissedKeys] = useState<Record<string, number>>({});
  const [startTime, setStartTime] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [keybotAnim, setKeybotAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [bossAnim, setBossAnim] = useState<BossVisualState>('idle');
  const [wordPunchTick, setWordPunchTick] = useState(0);
  const [battleFx, setBattleFx] = useState<BattleFxEvent | null>(null);
  const [battleLog, setBattleLog] = useState(
    `Testing ${targetLesson.title} — complete words to punch!`
  );
  const [reward, setReward] = useState<RaidFinishReward | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const finishedRef = useRef(false);
  const overclockTriggeredRef = useRef(false);
  const windupAlertedRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const pausedAtRef = useRef<number | null>(null);
  const totalPausedMsRef = useRef(0);
  const animTimerRef = useRef<number | null>(null);
  const fxTimerRef = useRef<number | null>(null);
  const overclockTimerRef = useRef<number | null>(null);
  const summaryTimerRef = useRef<number | null>(null);
  const stageTimerRef = useRef<number | null>(null);
  const fxIdRef = useRef(0);

  const isOverclocked = bossHp > 0 && bossHp / boss.maxHp <= BOSS_OVERCLOCK_HP_RATIO;

  // Refs synced for the 100ms battle ticker
  const battleRef = useRef({
    status,
    bossStage,
    isStageTransition,
    playerHp,
    bossCharge,
    bossStunUntil,
    isOverclocked,
    startTime,
    correctChars,
    totalAttempts,
    bestStreak,
    turnPrompt,
  });
  battleRef.current = {
    status,
    bossStage,
    isStageTransition,
    playerHp,
    bossCharge,
    bossStunUntil,
    isOverclocked,
    startTime,
    correctChars,
    totalAttempts,
    bestStreak,
    turnPrompt,
  };

  const clearVisualTimers = useCallback(() => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    if (fxTimerRef.current !== null) {
      window.clearTimeout(fxTimerRef.current);
      fxTimerRef.current = null;
    }
    if (overclockTimerRef.current !== null) {
      window.clearTimeout(overclockTimerRef.current);
      overclockTimerRef.current = null;
    }
    if (summaryTimerRef.current !== null) {
      window.clearTimeout(summaryTimerRef.current);
      summaryTimerRef.current = null;
    }
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
      stageTimerRef.current = null;
    }
  }, []);

  const playSfx = useCallback(
    (effect: RaidSoundEffect, opts?: RaidSoundOptions) => {
      if (soundEnabledRef.current) {
        playRaidSound(effect, opts);
      }
    },
    []
  );

  const triggerBattleFx = useCallback(
    (type: BattleFxType, text?: string, tone?: 'good' | 'crit' | 'bad') => {
      if (fxTimerRef.current !== null) {
        window.clearTimeout(fxTimerRef.current);
      }
      fxIdRef.current += 1;
      setBattleFx({ id: fxIdRef.current, type, text, tone });
      const durationMs = type === 'typo-glitch' ? 360 : 900;
      fxTimerRef.current = window.setTimeout(() => {
        setBattleFx(null);
      }, durationMs);
    },
    []
  );

  const triggerCombatAnims = useCallback(
    (nextKeybot: 'idle' | 'attack' | 'hurt', nextBoss: BossVisualState) => {
      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
      }
      setKeybotAnim(nextKeybot);
      setBossAnim(nextBoss);
      animTimerRef.current = window.setTimeout(() => {
        setKeybotAnim('idle');
        setBossAnim('idle');
      }, 480);
    },
    []
  );

  const handleRematch = useCallback(() => {
    setRematchCount((c) => c + 1);
  }, []);

  const togglePause = useCallback(() => {
    if (status !== 'fighting' || startTime === null) return;
    setIsPaused((prev) => {
      const current = Date.now();
      if (!prev) {
        pausedAtRef.current = current;
        return true;
      }
      if (pausedAtRef.current !== null) {
        const pausedDelta = current - pausedAtRef.current;
        totalPausedMsRef.current += pausedDelta;
        setBossStunUntil((s) => (s > pausedAtRef.current! ? s + pausedDelta : s));
        pausedAtRef.current = null;
      }
      setNow(current);
      return false;
    });
  }, [startTime, status]);

  // Reset fight cleanly when targetLessonIndex or rematchCount changes
  useEffect(() => {
    clearVisualTimers();
    finishedRef.current = false;
    overclockTriggeredRef.current = false;
    windupAlertedRef.current = false;
    pausedAtRef.current = null;
    totalPausedMsRef.current = 0;
    setIsPaused(false);
    setStatus('fighting');
    setBossStage(0);
    setIsStageTransition(false);
    setPlayerHp(profile.playerMaxHp);
    setBossHp(gauntlet[0].maxHp);
    setBossStunUntil(0);
    setOverdrive(0);
    setBossCharge(0);
    setTurnNumber(0);
    setTurnPrompt(
      pickRaidTurnPrompt({
        boss: gauntlet[0],
        profile,
        turnNumber: 0,
        maxLearnedLessonIndex: targetLessonIndex,
        targetLesson,
      })
    );
    setCursor(0);
    setTurnMistakes(0);
    setCorrectChars(0);
    setTotalAttempts(0);
    setDamageDealt(0);
    setStreak(0);
    setBestStreak(0);
    setMissedKeys({});
    setStartTime(null);
    setNow(Date.now());
    setFinishedAt(null);
    setShakeTick(0);
    setKeybotAnim('idle');
    setBossAnim('idle');
    setWordPunchTick(0);
    setBattleFx(null);
    setBattleLog(
      `Boss 1/${gauntlet.length}: ${gauntlet[0].name} — complete words to punch!`
    );
    setReward(null);
    setShowSummaryModal(false);
  }, [clearVisualTimers, gauntlet, profile, rematchCount, targetLesson, targetLessonIndex]);

  useEffect(() => () => clearVisualTimers(), [clearVisualTimers]);

  const finishBattle = useCallback(
    (
      victory: boolean,
      finalCorrectChars: number,
      finalTotalAttempts: number,
      finalBestStreak: number,
      effectiveStart: number
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const end = Date.now();
      pausedAtRef.current = null;
      setIsPaused(false);
      setFinishedAt(end);
      setNow(end);
      setStatus(victory ? 'victory' : 'defeat');

      const activeElapsedMs = Math.max(0, end - effectiveStart - totalPausedMsRef.current);
      const finalWpm = calculateWpm(finalCorrectChars, activeElapsedMs);
      const finalAcc = calculateAccuracy(finalCorrectChars, finalTotalAttempts);
      const stars = victory ? calculateStars(finalWpm, finalAcc) : 1;

      const earned = onRaidFinish({
        boss,
        victory,
        correctChars: finalCorrectChars,
        wpm: finalWpm,
        accuracy: finalAcc,
        bestStreak: finalBestStreak,
        stars,
      });
      setReward(earned);

      if (summaryTimerRef.current !== null) {
        window.clearTimeout(summaryTimerRef.current);
      }
      summaryTimerRef.current = window.setTimeout(() => {
        setShowSummaryModal(true);
      }, 1350);
    },
    [boss, onRaidFinish]
  );

  const executeBossCounterattack = useCallback(
    (
      currentPlayerHp: number,
      currentCorrect: number,
      currentAttempts: number,
      currentBestStreak: number,
      effectiveStart: number
    ) => {
      const nextPlayerHp = Math.max(0, currentPlayerHp - boss.attackDamage);
      windupAlertedRef.current = false;
      setBossCharge(0);
      setPlayerHp(nextPlayerHp);
      playSfx('boss-hit');
      triggerCombatAnims('hurt', 'attacking');
      triggerBattleFx('boss-attack', `-${boss.attackDamage} HP`, 'bad');
      setBattleLog(`${boss.name} strikes for ${boss.attackDamage} damage!`);

      if (nextPlayerHp <= 0) {
        playSfx('ko-defeat');
        finishBattle(false, currentCorrect, currentAttempts, currentBestStreak, effectiveStart);
      }
    },
    [boss.attackDamage, boss.name, finishBattle, playSfx, triggerBattleFx, triggerCombatAnims]
  );

  // Target key guide for optional on-screen keyboard
  const targetChar = status === 'fighting' && !isPaused ? turnPrompt.text[cursor] : undefined;
  const guide = useMemo(() => getTargetKeyGuide(targetChar), [targetChar]);

  // 100ms battle ticker for live WPM & boss attack charge
  useEffect(() => {
    if (status !== 'fighting' || startTime === null || isPaused) return;

    const id = window.setInterval(() => {
      const snap = battleRef.current;
      if (snap.status !== 'fighting' || snap.startTime === null || snap.isStageTransition) return;
      const currentTime = Date.now();
      setNow(currentTime);

      if (currentTime < snap.bossStunUntil) {
        return;
      }

      const durationMs = calculateBossChargeDurationMs(
        snap.turnPrompt.text.length,
        profile.averageBestWpm,
        snap.isOverclocked,
        snap.bossStage
      );
      const step = 100 / (durationMs / 100);
      const nextCharge = snap.bossCharge + step;

      if (nextCharge >= 100) {
        executeBossCounterattack(
          snap.playerHp,
          snap.correctChars,
          snap.totalAttempts,
          snap.bestStreak,
          snap.startTime
        );
      } else {
        if (nextCharge >= BOSS_WINDUP_THRESHOLD && !windupAlertedRef.current) {
          windupAlertedRef.current = true;
          playSfx('boss-windup');
        }
        setBossCharge(nextCharge);
      }
    }, 100);

    return () => window.clearInterval(id);
  }, [executeBossCounterattack, isPaused, playSfx, profile.averageBestWpm, startTime, status]);

  // Combat keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (status === 'fighting' && startTime !== null) {
          e.preventDefault();
          togglePause();
        }
        return;
      }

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

      if (status !== 'fighting') {
        if (showSummaryModal && e.key === 'Enter') {
          e.preventDefault();
          if (status === 'victory') {
            onReturnToLesson(
              targetLessonIndex < LESSONS.length - 1 ? targetLessonIndex + 1 : 0
            );
          } else {
            handleRematch();
          }
        }
        return;
      }

      if (isPaused || isStageTransition) return;
      if (e.key.length !== 1) return;

      const currentNow = Date.now();
      const effectiveStart = startTime ?? currentNow;
      if (startTime === null) {
        setStartTime(currentNow);
        setNow(currentNow);
        playSfx('fight-bell');
        triggerBattleFx('fight-start');
        setBattleLog('FIGHT! Land clean strikes!');
      }

      const nextAttempts = totalAttempts + 1;
      setTotalAttempts(nextAttempts);

      const expected = turnPrompt.text[cursor];
      if (e.key === expected) {
        const pan = guide
          ? guide.finger.startsWith('left-')
            ? -0.25
            : guide.finger.startsWith('right-')
              ? 0.25
              : 0
          : 0;

        const nextCorrect = correctChars + 1;
        const nextStreak = streak + 1;
        const nextBestStreak = Math.max(bestStreak, nextStreak);
        const wasOverdriveReady = overdrive >= 100;
        const nextOverdrive = Math.min(100, overdrive + 7);

        setCorrectChars(nextCorrect);
        setStreak(nextStreak);
        setBestStreak(nextBestStreak);

        if (cursor + 1 < turnPrompt.text.length) {
          play('tap', { pan });
          setOverdrive(nextOverdrive);
          if (isWordCompletedAtCursor(turnPrompt.text, cursor)) {
            playSfx('word-punch', { pan: 0.2, combo: nextStreak });
            setWordPunchTick((t) => t + 1);
          }
          setCursor(cursor + 1);
        } else {
          // Completed attack phrase -> strike boss!
          const currentlyStunned = currentNow < bossStunUntil;
          const isCounterParry =
            !currentlyStunned &&
            bossCharge >= BOSS_WINDUP_THRESHOLD &&
            turnMistakes === 0;

          const dmgResult = calculateTurnDamage({
            promptLength: turnPrompt.text.length,
            turnMistakes,
            isShieldBreak: turnPrompt.isShield,
            isOverdrive: wasOverdriveReady,
            isCounterParry,
          });

          const nextBossHp = Math.max(0, bossHp - dmgResult.damage);
          setBossHp(nextBossHp);
          setDamageDealt((prev) => prev + dmgResult.damage);

          const baseNextOd = wasOverdriveReady ? 0 : nextOverdrive;
          const finalNextOd =
            isCounterParry && !wasOverdriveReady
              ? Math.min(100, baseNextOd + 20)
              : baseNextOd;
          setOverdrive(finalNextOd);

          if (isCounterParry) {
            windupAlertedRef.current = false;
            setBossCharge(0);
            setBossStunUntil(currentNow + 1800);
          } else if (turnPrompt.isShield) {
            windupAlertedRef.current = false;
            setBossCharge(0);
            setBossStunUntil(currentNow + 1100);
          } else {
            const reducedCharge = dmgResult.isCrit ? 0 : Math.max(0, bossCharge - 55);
            if (reducedCharge < BOSS_WINDUP_THRESHOLD) {
              windupAlertedRef.current = false;
            }
            setBossCharge(reducedCharge);
          }

          const fxType: BattleFxType = wasOverdriveReady
            ? 'overdrive-beam'
            : isCounterParry
              ? 'counter-parry'
              : turnPrompt.isShield
                ? 'shield-break'
                : 'player-strike';

          const sfxEffect: RaidSoundEffect = wasOverdriveReady
            ? 'hadouken'
            : isCounterParry
              ? 'counter-parry'
              : turnPrompt.isShield
                ? 'shield-break'
                : 'heavy-strike';
          playSfx(sfxEffect, { pan: 0.25, combo: nextStreak });

          triggerCombatAnims('attack', 'hit');
          triggerBattleFx(
            fxType,
            `-${dmgResult.damage} ${dmgResult.label}`,
            dmgResult.isCrit ? 'crit' : 'good'
          );
          setBattleLog(
            isCounterParry
              ? `COUNTER PARRY! ${boss.name} stunned + ${dmgResult.damage} dmg!`
              : `KeyBot dealt ${dmgResult.damage} dmg (${dmgResult.label})!`
          );

          if (nextBossHp <= 0) {
            playSfx('ko-victory');
            if (bossStage < gauntlet.length - 1) {
              const nextStage = bossStage + 1;
              const nextBoss = gauntlet[nextStage];
              setIsStageTransition(true);
              setBossCharge(0);
              setBossStunUntil(0);
              setBattleLog(
                `${boss.name} defeated! Next challenger: ${nextBoss.name} (${nextStage + 1}/${gauntlet.length})...`
              );
              if (stageTimerRef.current !== null) {
                window.clearTimeout(stageTimerRef.current);
              }
              stageTimerRef.current = window.setTimeout(() => {
                if (finishedRef.current) return;
                overclockTriggeredRef.current = false;
                windupAlertedRef.current = false;
                const nextTurn = turnNumber + 1;
                const nextPrompt = pickRaidTurnPrompt({
                  boss: nextBoss,
                  profile,
                  turnNumber: nextTurn,
                  previousText: turnPrompt.text,
                  maxLearnedLessonIndex: targetLessonIndex,
                  targetLesson,
                });
                setBossStage(nextStage);
                setBossHp(nextBoss.maxHp);
                setBossCharge(0);
                setBossStunUntil(0);
                setPlayerHp((hp) => Math.min(profile.playerMaxHp, hp + RAID_STAGE_HEAL));
                setTurnNumber(nextTurn);
                setTurnPrompt(nextPrompt);
                setCursor(0);
                setTurnMistakes(0);
                setIsStageTransition(false);
                playSfx('fight-bell');
                triggerBattleFx('fight-start', `BOSS ${nextStage + 1}/${gauntlet.length}!`);
                setBattleLog(
                  `Boss ${nextStage + 1}/${gauntlet.length}: ${nextBoss.name} (+${RAID_STAGE_HEAL} HP)!`
                );
              }, 1200);
            } else {
              finishBattle(true, nextCorrect, nextAttempts, nextBestStreak, effectiveStart);
            }
          } else {
            if (
              nextBossHp / boss.maxHp <= BOSS_OVERCLOCK_HP_RATIO &&
              !overclockTriggeredRef.current
            ) {
              overclockTriggeredRef.current = true;
              if (overclockTimerRef.current !== null) {
                window.clearTimeout(overclockTimerRef.current);
              }
              overclockTimerRef.current = window.setTimeout(() => {
                if (!finishedRef.current) {
                  playSfx('overclock');
                  triggerBattleFx('overclock');
                  setBattleLog(`${boss.name} entered OVERCLOCK! Charge speed increased!`);
                }
              }, 550);
            }
            const nextTurn = turnNumber + 1;
            const nextPrompt = pickRaidTurnPrompt({
              boss,
              profile,
              turnNumber: nextTurn,
              previousText: turnPrompt.text,
              maxLearnedLessonIndex: targetLessonIndex,
              targetLesson,
            });
            setTurnNumber(nextTurn);
            setTurnPrompt(nextPrompt);
            setCursor(0);
            setTurnMistakes(0);
          }
        }
      } else {
        setTurnMistakes((prev) => prev + 1);
        setStreak(0);
        setOverdrive((prev) => Math.max(0, prev - 15));
        setShakeTick((prev) => prev + 1);

        if (expected) {
          setMissedKeys((prev) => ({
            ...prev,
            [expected]: (prev[expected] ?? 0) + 1,
          }));
        }

        const spikedCharge = bossCharge + 12;
        if (spikedCharge >= 100) {
          executeBossCounterattack(
            playerHp,
            correctChars,
            nextAttempts,
            bestStreak,
            effectiveStart
          );
        } else {
          play('error');
          if (
            spikedCharge >= BOSS_WINDUP_THRESHOLD &&
            currentNow >= bossStunUntil &&
            !windupAlertedRef.current
          ) {
            windupAlertedRef.current = true;
            playSfx('boss-windup');
          }
          if (startTime !== null) {
            triggerBattleFx('typo-glitch');
          }
          setBossCharge(spikedCharge);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    bestStreak,
    boss,
    bossCharge,
    bossHp,
    bossStage,
    bossStunUntil,
    correctChars,
    cursor,
    executeBossCounterattack,
    finishBattle,
    gauntlet,
    guide,
    showSummaryModal,
    handleRematch,
    isPaused,
    isStageTransition,
    onReturnToLesson,
    overdrive,
    play,
    playSfx,
    playerHp,
    profile,
    startTime,
    status,
    streak,
    targetLesson,
    targetLessonIndex,
    togglePause,
    totalAttempts,
    triggerBattleFx,
    triggerCombatAnims,
    turnMistakes,
    turnNumber,
    turnPrompt,
  ]);

  const elapsedMs = useMemo(() => {
    if (startTime === null) return 0;
    const effectiveNow =
      isPaused && pausedAtRef.current !== null
        ? pausedAtRef.current
        : (finishedAt ?? now);
    return Math.max(0, effectiveNow - startTime - totalPausedMsRef.current);
  }, [finishedAt, isPaused, now, startTime]);

  const wpm = calculateWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(correctChars, totalAttempts);
  const starsEarned = status === 'victory' ? calculateStars(wpm, accuracy) : 1;
  const overdriveReady = overdrive >= 100;

  const isBossStunned = status === 'fighting' && now < bossStunUntil;
  const isBossWindup =
    status === 'fighting' && !isBossStunned && bossCharge >= BOSS_WINDUP_THRESHOLD;

  const effectiveBossState: BossVisualState =
    status === 'victory' || isStageTransition
      ? 'defeated'
      : status === 'defeat'
        ? 'victory'
        : bossAnim !== 'idle'
          ? bossAnim
          : isBossStunned
            ? 'stunned'
            : isBossWindup
              ? 'windup'
              : turnPrompt.isShield
                ? 'shielded'
                : 'idle';

  const troubleKeys = useMemo(() => getTopTroubleKeys(missedKeys, 3), [missedKeys]);

  const turnBannerTone: 'normal' | 'shield' | 'parry' | 'overdrive' = overdriveReady
    ? 'overdrive'
    : isBossWindup
      ? 'parry'
      : turnPrompt.isShield
        ? 'shield'
        : 'normal';

  const turnBannerText = overdriveReady
    ? `OVERDRIVE READY (1.75x)${
        turnPrompt.isShield && turnPrompt.shieldLabel
          ? ` · Breaks ${turnPrompt.shieldLabel}`
          : ''
      }`
    : isBossWindup
      ? '⚠ COUNTER PARRY WINDOW (1.35x + Stun)'
      : turnPrompt.isShield
        ? `Shield Break (1.5x + Stun)${
            turnPrompt.focusKeys.length > 0
              ? ` · ${turnPrompt.focusKeys.join(', ')}`
              : ''
          }`
        : 'Complete each word to punch!';

  return (
    <div className="raid-shell">
      <header className="rain-topbar raid-topbar">
        <div className="rain-topbar-left">
          <button
            type="button"
            data-foley-press
            className="btn-secondary"
            onClick={onExit}
          >
            ← Back to Tutor
          </button>
          <div className="rain-title-group">
            <h1>Boss Raid</h1>
            <span className="rain-route-badge raid-lesson-badge" title={targetLesson.title}>
              {targetLesson.title}
            </span>
          </div>
        </div>

        <div className="rain-hud-stats">
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Boss</span>
            <strong className="rain-hud-value">
              {bossStage + 1}/{gauntlet.length}
            </strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">WPM</span>
            <strong className="rain-hud-value">{wpm}</strong>
          </div>
          <div className="rain-hud-chip">
            <span className="rain-hud-label">Acc</span>
            <strong className="rain-hud-value">{accuracy}%</strong>
          </div>
          <div className={`rain-hud-chip ${streak >= 10 ? 'is-hot' : ''}`}>
            <span className="rain-hud-label">Streak</span>
            <strong className="rain-hud-value">{streak}</strong>
          </div>
          <div className={`rain-hud-chip ${overdriveReady ? 'is-hot' : ''}`}>
            <span className="rain-hud-label">Power</span>
            <strong className="rain-hud-value">{overdrive}%</strong>
          </div>
        </div>

        <div className="rain-topbar-actions">
          <button
            type="button"
            data-foley-press
            className="btn-secondary"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? 'Sound' : 'Muted'}
          </button>

          {status === 'fighting' && startTime !== null && (
            <button
              type="button"
              data-foley-press
              className="btn-secondary"
              onClick={togglePause}
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}

          <button
            type="button"
            data-foley-press
            className="btn-secondary"
            onClick={handleRematch}
          >
            Rematch
          </button>
        </div>
      </header>

      <main className="raid-fullscreen-arena">
        <BattleViewport
          boss={boss}
          bossHp={bossHp}
          bossCharge={bossCharge}
          bossState={effectiveBossState}
          playerHp={playerHp}
          playerMaxHp={profile.playerMaxHp}
          playerLevel={profile.levelInfo.level}
          overdrive={overdrive}
          keybotAnim={keybotAnim}
          isShielded={turnPrompt.isShield}
          isOverclocked={isOverclocked}
          isBossStunned={isBossStunned}
          isBossWindup={isBossWindup}
          hasStarted={startTime !== null}
          status={status}
          battleLog={battleLog}
          wordPunchTick={wordPunchTick}
          battleFx={battleFx}
          streak={streak}
          elapsedMs={elapsedMs}
          promptText={turnPrompt.text}
          cursor={cursor}
          shakeTick={shakeTick}
          turnBannerText={turnBannerText}
          turnBannerTone={turnBannerTone}
          bossStage={bossStage}
          totalBosses={gauntlet.length}
          isStageTransition={isStageTransition}
        />

        {status === 'fighting' && isPaused && (
          <div className="rain-overlay">
            <div className="rain-modal">
              <h2>Paused</h2>
              <p>Catch your breath. Press Esc or Resume to jump back into the fight.</p>
              <div className="rain-modal-actions">
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-primary"
                  onClick={togglePause}
                >
                  Resume (Esc)
                </button>
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-secondary"
                  onClick={handleRematch}
                >
                  Rematch
                </button>
                <button
                  type="button"
                  data-foley-press
                  className="btn btn-secondary"
                  onClick={onExit}
                >
                  Back to Tutor
                </button>
              </div>
            </div>
          </div>
        )}

        {status !== 'fighting' && showSummaryModal && (
          <div className="rain-overlay">
            <div className="rain-modal game-complete-modal">
              <Mascot
                pose={status === 'victory' ? 'celebrating' : 'tip'}
                size={64}
                className="summary-mascot"
              />

              {status === 'victory' ? (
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
              ) : (
                <span className="raid-defeat-badge">KeyBot Overwhelmed</span>
              )}

              <div className="summary-pills">
                {reward?.isNewBest && <span className="summary-best-pill">New Personal Best</span>}
                {reward && <span className="summary-xp-pill">+{reward.xp} XP</span>}
                {reward?.leveledUp && <span className="summary-best-pill">Level Up!</span>}
              </div>

              <h2>
                {status === 'victory'
                  ? `All ${gauntlet.length} Bosses Defeated!`
                  : `${boss.name} Held the Line`}
              </h2>

              {reward && reward.newBadges.length > 0 && (
                <div className="summary-badges">
                  {reward.newBadges.map((badge) => (
                    <span key={badge.id} className="summary-badge-item">
                      Badge Unlocked: <strong>{badge.title}</strong>
                    </span>
                  ))}
                </div>
              )}

              <div className="rain-summary-grid">
                <div className="rain-summary-stat">
                  <span>Speed</span>
                  <strong>{wpm} WPM</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Accuracy</span>
                  <strong>{accuracy}%</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Best Streak</span>
                  <strong>{bestStreak}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Bosses</span>
                  <strong>
                    {status === 'victory' ? gauntlet.length : bossStage}/{gauntlet.length}
                  </strong>
                </div>
                <div className="rain-summary-stat">
                  <span>Damage</span>
                  <strong>{damageDealt}</strong>
                </div>
                <div className="rain-summary-stat">
                  <span>XP Earned</span>
                  <strong>+{reward?.xp ?? 0} XP</strong>
                </div>
              </div>

              {troubleKeys.length > 0 && (
                <div className="raid-trouble-keys">
                  <span className="raid-trouble-label">Practice Tip — Watch these keys:</span>
                  <div className="raid-trouble-pills">
                    {troubleKeys.map((item) => (
                      <kbd key={item.key} className="raid-trouble-key">
                        {item.key === ' ' ? 'Space' : item.key} ×{item.count}
                      </kbd>
                    ))}
                  </div>
                </div>
              )}

              <div className="rain-modal-actions">
                {status === 'victory' ? (
                  <>
                    <button
                      type="button"
                      data-foley-press
                      className="btn-primary"
                      onClick={() =>
                        onReturnToLesson(
                          targetLessonIndex < LESSONS.length - 1 ? targetLessonIndex + 1 : 0
                        )
                      }
                    >
                      {targetLessonIndex < LESSONS.length - 1
                        ? 'Next Lesson (Enter) →'
                        : 'Back to Lesson 1 (Enter)'}
                    </button>
                    <button
                      type="button"
                      data-foley-press
                      className="btn-secondary"
                      onClick={handleRematch}
                    >
                      Rematch
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      data-foley-press
                      className="btn-primary"
                      onClick={handleRematch}
                    >
                      Rematch (Enter)
                    </button>
                    <button
                      type="button"
                      data-foley-press
                      className="btn-secondary"
                      onClick={() => onReturnToLesson(targetLessonIndex)}
                    >
                      Practice Lesson
                    </button>
                  </>
                )}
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
