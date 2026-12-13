import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { FighterBot, type FighterAction } from './FighterBot';
import { BossSprite, type BossVisualState } from './BossSprite';
import { getComboGrade, type RaidBoss } from '../utils/raid';

export type BattleFxType =
  | 'player-strike'
  | 'shield-break'
  | 'counter-parry'
  | 'overdrive-beam'
  | 'boss-attack'
  | 'typo-glitch'
  | 'overclock'
  | 'fight-start';

export interface BattleFxEvent {
  id: number;
  type: BattleFxType;
  text?: string;
  tone?: 'good' | 'crit' | 'bad';
}

interface BattleViewportProps {
  boss: RaidBoss;
  bossHp: number;
  bossCharge: number;
  bossState: BossVisualState;
  playerHp: number;
  playerMaxHp: number;
  playerLevel: number;
  overdrive: number;
  keybotAnim: 'idle' | 'attack' | 'hurt';
  isShielded: boolean;
  isOverclocked: boolean;
  isBossStunned: boolean;
  isBossWindup: boolean;
  hasStarted: boolean;
  status: 'fighting' | 'victory' | 'defeat';
  battleLog: string;
  wordPunchTick: number;
  battleFx: BattleFxEvent | null;
  streak: number;
  elapsedMs: number;
  promptText: string;
  cursor: number;
  shakeTick: number;
  turnBannerText: string;
  turnBannerTone: 'normal' | 'shield' | 'parry' | 'overdrive';
  bossStage?: number;
  totalBosses?: number;
  isStageTransition?: boolean;
}

type TapMove = 'idle' | 'jab' | 'cross' | 'kick' | 'roundhouse';
const TAP_CYCLE: Exclude<TapMove, 'idle'>[] = ['jab', 'cross', 'kick', 'roundhouse'];

function formatClock(elapsedMs: number): string {
  if (elapsedMs <= 0) return 'VS';
  const totalSec = Math.floor(elapsedMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function SvgHitSpark({
  variant,
  className,
}: {
  variant: 'good' | 'shield' | 'crit' | 'boss';
  className: string;
}) {
  const outerFill =
    variant === 'crit'
      ? '#facc15'
      : variant === 'shield'
        ? '#38bdf8'
        : variant === 'boss'
          ? '#ef4444'
          : '#34d399';

  return (
    <svg viewBox="0 0 120 120" className={`fx-spark-svg ${className}`} aria-hidden="true">
      <polygon
        points="60,4 72,38 110,18 84,50 116,74 78,74 82,114 58,82 28,108 38,70 4,62 38,46 20,16 52,36"
        fill={outerFill}
        opacity="0.92"
      />
      <polygon
        points="60,24 68,46 92,36 74,56 96,72 70,70 68,94 56,74 36,88 44,64 24,58 46,48"
        fill="#ffffff"
      />
      <circle cx="60" cy="60" r="14" fill="#ffffff" opacity="0.95" />
    </svg>
  );
}

function SvgTypoSpark() {
  return (
    <svg viewBox="0 0 120 110" className="fx-typo-spark-svg" aria-hidden="true">
      {/* Electric short-circuit arcs radiating from KeyBot */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="56,52 40,36 46,24 28,12" stroke="#ef4444" strokeWidth="3.2" />
        <polyline points="56,52 40,36 46,24 28,12" stroke="#fef08a" strokeWidth="1.4" />

        <polyline points="66,46 84,34 80,22 98,14" stroke="#ef4444" strokeWidth="3.2" />
        <polyline points="66,46 84,34 80,22 98,14" stroke="#ffffff" strokeWidth="1.4" />

        <polyline points="62,64 82,74 78,86 96,94" stroke="#ef4444" strokeWidth="3.2" />
        <polyline points="62,64 82,74 78,86 96,94" stroke="#fef08a" strokeWidth="1.4" />
      </g>

      {/* Crisp arcade spark flecks */}
      <polygon points="22,42 26,38 30,42 26,46" fill="#facc15" />
      <polygon points="100,48 104,44 108,48 104,52" fill="#ef4444" />
      <circle cx="34" cy="76" r="2.6" fill="#ffffff" />
      <circle cx="90" cy="62" r="2.4" fill="#facc15" />

      {/* Subtle horizontal robot glitch scan-lines */}
      <rect x="20" y="50" width="32" height="2" rx="1" fill="#ef4444" opacity="0.75" />
      <rect x="72" y="38" width="26" height="2" rx="1" fill="#ffffff" opacity="0.75" />
    </svg>
  );
}

export function BattleViewport({
  boss,
  bossHp,
  bossCharge,
  bossState,
  playerHp,
  playerMaxHp,
  playerLevel,
  overdrive,
  keybotAnim,
  isShielded,
  isOverclocked,
  isBossStunned,
  isBossWindup,
  hasStarted,
  status,
  battleLog,
  wordPunchTick,
  battleFx,
  streak,
  elapsedMs,
  promptText,
  cursor,
  shakeTick,
  turnBannerText,
  turnBannerTone,
  bossStage = 0,
  totalBosses = 1,
  isStageTransition = false,
}: BattleViewportProps) {
  const [tapMove, setTapMove] = useState<TapMove>('idle');
  const [bossChipped, setBossChipped] = useState(false);

  useEffect(() => {
    if (wordPunchTick <= 0 || status !== 'fighting') {
      setTapMove('idle');
      setBossChipped(false);
      return;
    }
    setTapMove(TAP_CYCLE[(wordPunchTick - 1) % TAP_CYCLE.length]);
    setBossChipped(true);
    const id = window.setTimeout(() => {
      setTapMove('idle');
      setBossChipped(false);
    }, 300);
    return () => window.clearTimeout(id);
  }, [wordPunchTick, status]);

  const promptTokens = useMemo(() => {
    const tokens: { text: string; startIndex: number; isSpace: boolean }[] = [];
    let i = 0;
    while (i < promptText.length) {
      if (promptText[i] === ' ') {
        tokens.push({ text: ' ', startIndex: i, isSpace: true });
        i += 1;
      } else {
        const start = i;
        while (i < promptText.length && promptText[i] !== ' ') {
          i += 1;
        }
        tokens.push({
          text: promptText.slice(start, i),
          startIndex: start,
          isSpace: false,
        });
      }
    }
    return tokens;
  }, [promptText]);

  const keybotAction: FighterAction =
    status === 'victory'
      ? 'victory'
      : status === 'defeat'
        ? 'ko'
        : battleFx?.type === 'overdrive-beam'
          ? 'hadouken'
          : battleFx?.type === 'counter-parry'
            ? 'parry'
            : battleFx?.type === 'shield-break'
              ? 'uppercut'
              : battleFx?.type === 'player-strike'
                ? 'strike'
                : keybotAnim === 'hurt' || battleFx?.type === 'boss-attack'
                  ? 'hurt'
                  : battleFx?.type === 'typo-glitch'
                    ? 'stagger'
                    : tapMove;

  const playerHpPercent = Math.max(0, Math.min(100, Math.round((playerHp / playerMaxHp) * 100)));
  const bossHpPercent = Math.max(0, Math.min(100, Math.round((bossHp / boss.maxHp) * 100)));
  const overdriveReady = overdrive >= 100;
  const chargeClamped = Math.min(100, Math.max(0, Math.round(bossCharge)));
  const chargeAuraOpacity =
    status === 'fighting' && !isBossStunned && bossCharge > 35
      ? Math.min(0.88, ((bossCharge - 35) / 65) * 0.88)
      : 0;

  const isHeavyFx =
    battleFx !== null &&
    (battleFx.type === 'overdrive-beam' ||
      battleFx.type === 'shield-break' ||
      battleFx.type === 'counter-parry' ||
      battleFx.type === 'boss-attack');

  const isSuperFlash = battleFx?.type === 'overdrive-beam';
  const isMistypeFx = battleFx?.type === 'typo-glitch';

  const showBossDmgPop =
    battleFx !== null &&
    Boolean(battleFx.text) &&
    (battleFx.type === 'player-strike' ||
      battleFx.type === 'shield-break' ||
      battleFx.type === 'counter-parry' ||
      battleFx.type === 'overdrive-beam');

  const showPlayerDmgPop =
    battleFx !== null && Boolean(battleFx.text) && battleFx.type === 'boss-attack';

  const comboGrade = getComboGrade(streak);
  const centerText = status !== 'fighting' ? 'K.O.' : formatClock(elapsedMs);

  const announcerCallout =
    status !== 'fighting'
      ? null
      : battleFx?.type === 'overdrive-beam'
        ? { key: `ann-${battleFx.id}`, text: 'KEY-DOUKEN!!', tone: 'crit' }
        : battleFx?.type === 'counter-parry'
          ? { key: `ann-${battleFx.id}`, text: 'COUNTER PARRY!!', tone: 'parry' }
          : battleFx?.type === 'shield-break'
            ? { key: `ann-${battleFx.id}`, text: 'GUARD CRUSH!!', tone: 'shield' }
            : battleFx?.type === 'overclock'
              ? { key: `ann-${battleFx.id}`, text: 'BOSS OVERCLOCK!!', tone: 'danger' }
              : battleFx?.type === 'fight-start'
                ? { key: `ann-${battleFx.id}`, text: battleFx.text ?? 'FIGHT!!', tone: 'start' }
                : null;

  const showP1Afterimage =
    keybotAction === 'strike' || keybotAction === 'uppercut' || keybotAction === 'parry';
  const showP2Afterimage = bossState === 'attacking';

  const superSegments = [
    Math.min(100, Math.round((Math.min(overdrive, 33.4) / 33.4) * 100)),
    Math.min(100, Math.round((Math.max(0, Math.min(overdrive - 33.4, 33.3)) / 33.3) * 100)),
    Math.min(100, Math.round((Math.max(0, overdrive - 66.7) / 33.3) * 100)),
  ];

  return (
    <div
      className={`battle-viewport ${
        isOverclocked && status === 'fighting' ? 'is-overclocked' : ''
      } ${isSuperFlash ? 'is-super-flash' : ''}`}
      style={{ '--boss-accent': boss.accent } as CSSProperties}
      aria-label="Street Fighter robot battle viewport"
    >
      <div
        key={isHeavyFx ? `shake-${battleFx.id}` : 'steady'}
        className={`battle-viewport-inner ${isHeavyFx ? 'is-heavy-shake' : ''}`}
      >
        {/* Subtle Arcade Scanline Sheen */}
        <div className="viewport-scanlines" aria-hidden="true" />

        {/* Cyber-Dojo / Rooftop Arena Backdrop */}
        <svg
          className="viewport-bg"
          viewBox="0 0 800 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="vp-horizon-glow" cx="50%" cy="68%" r="58%">
              <stop
                offset="0%"
                stopColor={isOverclocked ? '#ef4444' : 'var(--boss-accent)'}
                stopOpacity={isOverclocked ? '0.32' : '0.24'}
              />
              <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="vp-spotlight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="800" height="320" fill="url(#vp-horizon-glow)" />

          {/* Twin dojo stage spotlights */}
          <polygon points="150,0 260,0 320,224 90,224" fill="url(#vp-spotlight)" />
          <polygon points="540,0 650,0 710,224 480,224" fill="url(#vp-spotlight)" />

          {/* Distant cyber-city & dojo arch silhouettes with lit windows */}
          <g fill="var(--surface)" opacity="0.48">
            <rect x="28" y="128" width="44" height="96" rx="3" />
            <rect x="82" y="152" width="32" height="72" rx="3" />
            <rect x="134" y="140" width="52" height="84" rx="3" />
            <path d="M295 224 V140 Q400 104 505 140 V224 H478 V154 Q400 126 322 154 V224 Z" />
            <rect x="614" y="138" width="48" height="86" rx="3" />
            <rect x="676" y="154" width="34" height="70" rx="3" />
            <rect x="722" y="124" width="48" height="100" rx="3" />
          </g>
          <g fill="var(--accent)" opacity="0.28">
            <rect x="38" y="142" width="8" height="6" rx="1" />
            <rect x="52" y="142" width="8" height="6" rx="1" />
            <rect x="38" y="156" width="8" height="6" rx="1" />
            <rect x="146" y="154" width="10" height="5" rx="1" />
            <rect x="164" y="154" width="10" height="5" rx="1" />
            <rect x="626" y="150" width="10" height="5" rx="1" />
            <rect x="642" y="150" width="10" height="5" rx="1" />
            <rect x="734" y="138" width="8" height="6" rx="1" />
            <rect x="748" y="138" width="8" height="6" rx="1" />
          </g>

          {/* Horizon line */}
          <line
            x1="0"
            y1="224"
            x2="800"
            y2="224"
            stroke={isOverclocked ? 'var(--bad)' : 'var(--border)'}
            strokeWidth="1.5"
            opacity="0.9"
          />

          {/* Perspective fighting-ring floor mat */}
          <g stroke="var(--border)" strokeWidth="1.1" opacity="0.62">
            <line x1="400" y1="224" x2="-90" y2="320" />
            <line x1="400" y1="224" x2="75" y2="320" />
            <line x1="400" y1="224" x2="215" y2="320" />
            <line x1="400" y1="224" x2="320" y2="320" />
            <line x1="400" y1="224" x2="400" y2="320" strokeDasharray="6 4" />
            <line x1="400" y1="224" x2="480" y2="320" />
            <line x1="400" y1="224" x2="585" y2="320" />
            <line x1="400" y1="224" x2="725" y2="320" />
            <line x1="400" y1="224" x2="890" y2="320" />

            <line x1="0" y1="244" x2="800" y2="244" />
            <line x1="0" y1="270" x2="800" y2="270" />
            <line x1="0" y1="300" x2="800" y2="300" />
          </g>

          {/* Cyber-dojo center ring emblem */}
          <ellipse
            cx="400"
            cy="272"
            rx="118"
            ry="24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.4"
            opacity="0.28"
          />
          <polygon
            points="400,257 434,265 434,279 400,287 366,279 366,265"
            fill="none"
            stroke={isOverclocked ? '#ef4444' : 'var(--boss-accent)'}
            strokeWidth="1.4"
            opacity="0.35"
          />
        </svg>

        {/* Super Flash backdrop behind fighters during Hadouken */}
        {isSuperFlash && <div className="fx-super-flash" aria-hidden="true" />}

        {/* Street Fighter Mirrored Top HUD */}
        <div className="sf-hud">
          {/* P1 KeyBot */}
          <div className="sf-hud-side is-p1">
            <div className="sf-name-row">
              <strong>KeyBot</strong>
              <span>
                Lv.{playerLevel} · {playerHp}/{playerMaxHp}
              </span>
            </div>
            <div
              className="sf-hp-track is-p1"
              aria-label={`KeyBot HP ${playerHp} of ${playerMaxHp}`}
            >
              <div className="sf-hp-trail" style={{ width: `${playerHpPercent}%` }} />
              <div
                className={`sf-hp-fill hp-player ${playerHpPercent <= 25 ? 'is-low' : ''}`}
                style={{ width: `${playerHpPercent}%` }}
              />
            </div>
            <div className="sf-meter-row">
              <span className={`sf-meter-label ${overdriveReady ? 'is-max' : ''}`}>
                {overdriveReady ? 'MAX SUPER!' : `SUPER ${overdrive}%`}
              </span>
              <div className={`sf-super-segments ${overdriveReady ? 'is-ready' : ''}`}>
                {superSegments.map((pct, idx) => (
                  <div key={idx} className="sf-super-cell">
                    <div className="sf-super-cell-fill" style={{ width: `${pct}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center VS / Clock / KO Medallion */}
          <div className={`sf-center-badge ${status !== 'fighting' ? 'is-ko' : ''}`}>
            <span>{centerText}</span>
          </div>

          {/* P2 Boss */}
          <div className="sf-hud-side is-p2">
            <div className="sf-name-row">
              <div className="sf-boss-pills">
                {isBossStunned ? (
                  <span className="sf-status-pill is-stunned">STUNNED</span>
                ) : isOverclocked ? (
                  <span className="sf-status-pill is-overclock">OVERCLOCK</span>
                ) : isShielded ? (
                  <span className="raid-shield-pill">SHIELD</span>
                ) : (
                  <span>
                    {bossHp}/{boss.maxHp} · {boss.phase}
                  </span>
                )}
              </div>
              <strong>
                {totalBosses > 1 ? `Boss ${bossStage + 1}/${totalBosses} · ` : ''}
                {boss.name}
              </strong>
            </div>
            <div
              className="sf-hp-track is-p2"
              aria-label={`${boss.name} HP ${bossHp} of ${boss.maxHp}`}
            >
              <div className="sf-hp-trail" style={{ width: `${bossHpPercent}%` }} />
              <div
                className="sf-hp-fill hp-boss"
                style={{ width: `${bossHpPercent}%`, background: boss.accent }}
              />
            </div>
            <div className="sf-meter-row">
              <div className="charge-bar sf-sub-bar">
                <div
                  className={`charge-bar-fill ${bossCharge >= 75 ? 'is-danger' : ''}`}
                  style={{ width: `${chargeClamped}%` }}
                />
              </div>
              {isBossWindup ? (
                <span className="sf-parry-warning">⚠ PARRY WINDOW!</span>
              ) : (
                <span className="sf-meter-label">ATK {chargeClamped}%</span>
              )}
            </div>
          </div>
        </div>

        {/* Arcade Combo Counter + Rank */}
        {streak >= 3 && status === 'fighting' && (
          <div key={`combo-${streak}`} className="sf-combo-counter" aria-live="off">
            <div className="sf-combo-top">
              <strong>{streak} HITS!</strong>
              <span className={`sf-grade-pill grade-${comboGrade.toLowerCase()}`}>
                RANK {comboGrade}
              </span>
            </div>
          </div>
        )}

        {/* Arcade Announcer Callout */}
        {announcerCallout && (
          <div
            key={announcerCallout.key}
            className={`sf-announcer tone-${announcerCallout.tone}`}
          >
            {announcerCallout.text}
          </div>
        )}

        {/* K.O. Stamp */}
        {status !== 'fighting' && (
          <div className={`sf-ko-banner ${status === 'victory' ? 'is-win' : 'is-loss'}`}>
            {status === 'victory' ? 'K.O.! KEYBOT WINS' : 'K.O.! TRY AGAIN'}
          </div>
        )}

        {/* Center Fighting Stage */}
        <div className="viewport-stage sf-stage">
          {/* Player 1: KeyBot */}
          <div className={`sf-fighter sf-p1 move-${keybotAction}`}>
            {showPlayerDmgPop && battleFx && (
              <div
                key={`pdmg-${battleFx.id}`}
                className={`viewport-dmg-pop tone-${battleFx.tone ?? 'bad'}`}
              >
                {battleFx.text}
              </div>
            )}

            <div className="fighter-body-wrap">
              {overdriveReady && status === 'fighting' && (
                <span className="overdrive-aura" aria-hidden="true" />
              )}
              {showP1Afterimage && (
                <div className="sf-afterimage is-p1" aria-hidden="true">
                  <FighterBot action={keybotAction} width={172} height={182} />
                </div>
              )}
              <FighterBot action={keybotAction} width={172} height={182} />
            </div>
            <span className="fighter-shadow" aria-hidden="true" />
          </div>

          {/* In-Arena Word Callout Next to KeyBot */}
          {status === 'fighting' && !isStageTransition && (
            <div
              className={`viewport-prompt-callout tone-${turnBannerTone} ${
                isMistypeFx ? 'is-mistype' : ''
              }`}
              aria-live="polite"
            >
              {isMistypeFx && battleFx && (
                <span
                  key={`pf-${battleFx.id}`}
                  className="viewport-prompt-error-flash"
                  aria-hidden="true"
                />
              )}
              <div className="viewport-prompt-head">
                <span className={`viewport-prompt-tag tone-${turnBannerTone}`}>
                  {turnBannerText}
                </span>
                {!hasStarted && (
                  <span className="viewport-prompt-hint">Type to fight!</span>
                )}
              </div>
              <div className="viewport-prompt-text">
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
            </div>
          )}

          {/* Center VFX Layer */}
          <div className="viewport-fx-layer" aria-hidden="true">
            {wordPunchTick > 0 && status === 'fighting' && (
              <span key={`wpunch-${wordPunchTick}`} className="fx-word-punch" />
            )}

            {battleFx && battleFx.type === 'player-strike' && (
              <div key={battleFx.id} className="fx-strike-wrap">
                <span className="fx-dash-lines is-p1" />
                <SvgHitSpark variant="good" className="impact-boss" />
              </div>
            )}

            {battleFx && battleFx.type === 'counter-parry' && (
              <div key={battleFx.id} className="fx-strike-wrap">
                <span className="fx-parry-ring" />
                <span className="fx-dash-lines is-p1" />
                <SvgHitSpark variant="crit" className="impact-boss" />
              </div>
            )}

            {battleFx && battleFx.type === 'shield-break' && (
              <div key={battleFx.id} className="fx-strike-wrap">
                <span className="fx-uppercut-arc" />
                <SvgHitSpark variant="shield" className="impact-boss" />
                <span className="fx-shield-shards" />
              </div>
            )}

            {battleFx && battleFx.type === 'overdrive-beam' && (
              <div key={battleFx.id} className="fx-strike-wrap">
                <svg viewBox="0 0 400 100" className="fx-hadouken-svg" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="hadouken-beam-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#facc15" stopOpacity="0.95" />
                      <stop offset="65%" stopColor="#ffffff" stopOpacity="1" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>
                  <rect x="0" y="34" width="355" height="32" rx="16" fill="url(#hadouken-beam-grad)" />
                  <rect x="0" y="43" width="365" height="14" rx="7" fill="#ffffff" />
                  <circle cx="358" cy="50" r="32" fill="#facc15" opacity="0.85" />
                  <circle cx="358" cy="50" r="18" fill="#ffffff" />
                </svg>
                <SvgHitSpark variant="crit" className="impact-boss is-crit" />
              </div>
            )}

            {battleFx && battleFx.type === 'boss-attack' && (
              <div key={battleFx.id} className="fx-strike-wrap">
                <span className="fx-dash-lines is-p2" />
                <SvgHitSpark variant="boss" className="impact-player" />
              </div>
            )}

            {battleFx && battleFx.type === 'typo-glitch' && (
              <div key={battleFx.id} className="fx-typo-wrap">
                <SvgTypoSpark />
                <span className="fx-typo-tag">MISS</span>
              </div>
            )}
          </div>

          {/* Player 2: Raid Boss */}
          <div
            className={`sf-fighter sf-p2 move-${bossState} ${
              bossChipped ? 'is-chipped' : ''
            }`}
          >
            {showBossDmgPop && battleFx && (
              <div
                key={`bdmg-${battleFx.id}`}
                className={`viewport-dmg-pop tone-${battleFx.tone ?? 'good'}`}
              >
                {battleFx.text}
              </div>
            )}

            <div className="fighter-body-wrap">
              {chargeAuraOpacity > 0 && (
                <span
                  className="boss-charge-aura"
                  style={{ opacity: chargeAuraOpacity }}
                  aria-hidden="true"
                />
              )}
              {showP2Afterimage && (
                <div className="sf-afterimage is-p2" aria-hidden="true">
                  <BossSprite bossId={boss.id} state={bossState} size={182} />
                </div>
              )}
              <BossSprite bossId={boss.id} state={bossState} size={182} />
            </div>
            <span className="fighter-shadow" aria-hidden="true" />
          </div>
        </div>

        {/* Bottom combat ticker */}
        <div className="viewport-log-bar" aria-live="polite">
          <span>{battleLog}</span>
        </div>
      </div>
    </div>
  );
}
