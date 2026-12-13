import type { BossId } from '../utils/raid';

export type BossVisualState =
  | 'idle'
  | 'windup'
  | 'stunned'
  | 'hit'
  | 'attacking'
  | 'shielded'
  | 'defeated'
  | 'victory';

interface BossSpriteProps {
  bossId: BossId;
  state?: BossVisualState;
  size?: number;
  className?: string;
}

export function BossSprite({
  bossId,
  state = 'idle',
  size = 138,
  className = '',
}: BossSpriteProps) {
  const isHurt = state === 'hit' || state === 'defeated' || state === 'stunned';
  const isAttacking = state === 'attacking' || state === 'windup';
  const isVictory = state === 'victory';

  return (
    <svg
      viewBox="0 0 150 160"
      width={size}
      height={size}
      className={`boss-svg boss-state-${state} ${className}`.trim()}
      aria-hidden="true"
    >
      {/* Front-left hexagonal guard barrier when shielded */}
      {state === 'shielded' && (
        <g className="boss-shield-ring">
          <polygon
            points="22,30 44,44 44,116 22,130 6,116 6,44"
            fill="rgba(56, 189, 248, 0.16)"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeDasharray="6 4"
          />
          <line
            x1="24"
            y1="42"
            x2="24"
            y2="118"
            stroke="#bae6fd"
            strokeWidth="1.6"
            opacity="0.75"
          />
        </g>
      )}

      {/* 1. HOME ROW: GLITCH SLIME BRAWLER MECH */}
      {bossId === 'home-row-slime' && (
        <g className="boss-rig-root">
          <g className="boss-rig-leg-back">
            <rect x="86" y="106" width="18" height="30" rx="7" transform="rotate(-12 95 106)" fill="#059669" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="88" y="131" width="26" height="12" rx="5" fill="#34d399" stroke="var(--text)" strokeWidth="2.6" />
          </g>
          <g className="boss-rig-arm-back">
            <rect x="42" y="66" width="24" height="14" rx="6" transform="rotate(14 54 73)" fill="#10b981" stroke="var(--text)" strokeWidth="2.6" />
            <circle cx="36" cy="70" r="11" fill="#34d399" stroke="var(--text)" strokeWidth="2.8" />
          </g>
          <g className="boss-rig-leg-front">
            <rect x="54" y="106" width="18" height="31" rx="7" transform="rotate(14 63 106)" fill="#10b981" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="42" y="132" width="27" height="13" rx="5" fill="#6ee7b7" stroke="var(--text)" strokeWidth="2.6" />
          </g>
          <g className="boss-rig-torso">
            <path
              d="M44 68 C42 56, 108 56, 106 68 L100 108 C98 114, 52 114, 50 108 Z"
              fill="#34d399"
              stroke="var(--text)"
              strokeWidth="3"
            />
            <circle cx="72" cy="88" r="11" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
            <circle cx="72" cy="88" r="5" fill={isAttacking ? '#facc15' : '#6ee7b7'} />
          </g>
          <g className="boss-rig-head">
            <path
              d="M44 56 C40 28, 56 16, 77 16 C98 16, 110 30, 106 56 Z"
              fill="#34d399"
              stroke="var(--text)"
              strokeWidth="3"
            />
            <ellipse cx="90" cy="27" rx="8" ry="4" transform="rotate(20 90 27)" fill="#a7f3d0" opacity="0.7" />
            <rect x="50" y="30" width="44" height="23" rx="8" fill="#0b1220" />
            {isHurt ? (
              <>
                <path d="M56 37 L64 45 M64 37 L56 45" stroke="#fb7185" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M76 37 L84 45 M84 37 L76 45" stroke="#fb7185" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="61" cy="41" r="4.2" fill={isAttacking ? '#facc15' : '#34d399'} />
                <circle cx="79" cy="41" r="4.2" fill={isAttacking ? '#facc15' : '#34d399'} />
                <path d={isVictory ? 'M64 47 Q70 52 76 47' : 'M64 49 Q70 46 76 49'} fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <rect x="86" y="70" width="26" height="14" rx="6" transform="rotate(-18 92 77)" fill="#059669" stroke="var(--text)" strokeWidth="2.6" />
            <circle cx="72" cy="84" r="12" fill="#6ee7b7" stroke="var(--text)" strokeWidth="2.8" />
          </g>
        </g>
      )}

      {/* 2. TOP ROW: TOP-ROW WASP CYBER-STRIKER */}
      {bossId === 'top-row-wasp' && (
        <g className="boss-rig-root">
          {/* Swept cyber wings */}
          <polygon points="88,46 136,18 124,52" fill="#bae6fd" opacity="0.8" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="94,56 142,38 122,68" fill="#7dd3fc" opacity="0.7" stroke="var(--text)" strokeWidth="2.2" strokeLinejoin="round" />
          <g className="boss-rig-leg-back">
            <polygon points="86,98 102,102 108,136 94,136" fill="#0284c7" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="94,136 108,136 101,148" fill="#facc15" stroke="var(--text)" strokeWidth="2" />
          </g>
          <g className="boss-rig-arm-back">
            <polygon points="44,64 62,62 58,76 26,80" fill="#38bdf8" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="26,74 26,82 10,78" fill="#facc15" stroke="var(--text)" strokeWidth="2" />
          </g>
          <g className="boss-rig-leg-front">
            <polygon points="62,98 78,100 66,136 52,134" fill="#38bdf8" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="52,134 66,136 56,148" fill="#facc15" stroke="var(--text)" strokeWidth="2" />
          </g>
          <g className="boss-rig-torso">
            <polygon points="52,56 100,56 88,102 60,102" fill="#38bdf8" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <line x1="59" y1="80" x2="91" y2="80" stroke="#0b1220" strokeWidth="5" />
            <line x1="61" y1="91" x2="88" y2="91" stroke="#0b1220" strokeWidth="4" />
          </g>
          <g className="boss-rig-head">
            <polygon points="72,14 98,32 92,56 54,56 48,32" fill="#0ea5e9" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="52" y="32" width="40" height="19" rx="6" fill="#0b1220" />
            {isHurt ? (
              <>
                <line x1="56" y1="41" x2="65" y2="41" stroke="#fb7185" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="75" y1="41" x2="84" y2="41" stroke="#fb7185" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <>
                <polygon points="56,37 66,42 56,46" fill={isAttacking ? '#fb7185' : '#38bdf8'} />
                <polygon points="84,37 74,42 84,46" fill={isAttacking ? '#fb7185' : '#38bdf8'} />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <polygon points="82,66 102,68 96,86 64,84" fill="#0284c7" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="64,78 64,88 46,83" fill="#facc15" stroke="var(--text)" strokeWidth="2.2" />
          </g>
        </g>
      )}

      {/* 3. BOTTOM ROW: BOTTOM-ROW GOLEM HEAVY GRAPPLER */}
      {bossId === 'bottom-row-golem' && (
        <g className="boss-rig-root">
          <g className="boss-rig-leg-back">
            <rect x="86" y="102" width="22" height="32" rx="6" transform="rotate(-10 97 102)" fill="#c2410c" stroke="var(--text)" strokeWidth="2.8" />
            <rect x="86" y="130" width="30" height="15" rx="5" fill="#fb923c" stroke="var(--text)" strokeWidth="2.8" />
          </g>
          <g className="boss-rig-arm-back">
            <rect x="34" y="64" width="26" height="16" rx="5" fill="#c2410c" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="18" y="60" width="22" height="26" rx="6" fill="#fb923c" stroke="var(--text)" strokeWidth="2.8" />
          </g>
          <g className="boss-rig-leg-front">
            <rect x="46" y="102" width="22" height="32" rx="6" transform="rotate(10 57 102)" fill="#ea580c" stroke="var(--text)" strokeWidth="2.8" />
            <rect x="34" y="130" width="30" height="15" rx="5" fill="#fdba74" stroke="var(--text)" strokeWidth="2.8" />
          </g>
          <g className="boss-rig-torso">
            <polygon points="40,52 110,52 102,106 48,106" fill="#ea580c" stroke="var(--text)" strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="57" y="72" width="32" height="22" rx="5" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
            <circle cx="73" cy="83" r="6" fill={isAttacking ? '#fef08a' : '#fb923c'} />
          </g>
          <g className="boss-rig-head">
            <polygon points="50,18 98,18 102,52 46,52" fill="#c2410c" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="51" y="27" width="42" height="19" rx="5" fill="#0b1220" />
            {isHurt ? (
              <path d="M56 36 L88 36" stroke="#fb7185" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
            ) : (
              <>
                <rect x="56" y="33" width="11" height="7" rx="2" fill={isAttacking ? '#fef08a' : '#fb923c'} />
                <rect x="75" y="33" width="11" height="7" rx="2" fill={isAttacking ? '#fef08a' : '#fb923c'} />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <rect x="86" y="64" width="26" height="16" rx="5" transform="rotate(-14 96 72)" fill="#ea580c" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="64" y="74" width="26" height="28" rx="7" fill="#fdba74" stroke="var(--text)" strokeWidth="2.8" />
          </g>
        </g>
      )}

      {/* 4. CAPITALS: SHIFT TITAN SAMURAI-MECH */}
      {bossId === 'shift-titan' && (
        <g className="boss-rig-root">
          <g className="boss-rig-leg-back">
            <rect x="84" y="102" width="18" height="34" rx="5" transform="rotate(-14 93 102)" fill="#6d28d9" stroke="var(--text)" strokeWidth="2.8" />
            <rect x="86" y="132" width="26" height="13" rx="4" fill="#a78bfa" stroke="var(--text)" strokeWidth="2.6" />
          </g>
          <g className="boss-rig-arm-back">
            <rect x="34" y="64" width="26" height="13" rx="5" transform="rotate(14 48 70)" fill="#7c3aed" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="20" y="62" width="18" height="18" rx="5" fill="#c4b5fd" stroke="var(--text)" strokeWidth="2.6" />
          </g>
          <g className="boss-rig-leg-front">
            <rect x="50" y="102" width="18" height="34" rx="5" transform="rotate(14 59 102)" fill="#7c3aed" stroke="var(--text)" strokeWidth="2.8" />
            <rect x="38" y="132" width="27" height="13" rx="4" fill="#c4b5fd" stroke="var(--text)" strokeWidth="2.6" />
          </g>
          <g className="boss-rig-torso">
            {/* Samurai pauldrons */}
            <polygon points="36,56 54,54 54,72 34,68" fill="#a78bfa" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="114,56 96,54 96,72 116,68" fill="#a78bfa" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="50,54 100,54 92,104 58,104" fill="#8b5cf6" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            {/* Shift arrow core */}
            <path d="M74 68 L83 78 H78 V87 H70 V78 H65 Z" fill="#ede9fe" />
          </g>
          <g className="boss-rig-head">
            <polygon points="48,24 58,6 64,22" fill="#ddd6fe" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="100,24 90,6 84,22" fill="#ddd6fe" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="49" y="20" width="50" height="34" rx="10" fill="#7c3aed" stroke="var(--text)" strokeWidth="3" />
            <rect x="52" y="29" width="40" height="19" rx="6" fill="#0b1220" />
            {isHurt ? (
              <>
                <path d="M57 35 L64 42 M64 35 L57 42" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M76 35 L83 42 M83 35 L76 42" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="61" cy="38" r="4" fill={isAttacking ? '#facc15' : '#c4b5fd'} />
                <circle cx="79" cy="38" r="4" fill={isAttacking ? '#facc15' : '#c4b5fd'} />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <rect x="86" y="66" width="26" height="13" rx="5" transform="rotate(-18 96 72)" fill="#6d28d9" stroke="var(--text)" strokeWidth="2.6" />
            <rect x="66" y="75" width="22" height="18" rx="6" fill="#ddd6fe" stroke="var(--text)" strokeWidth="2.8" />
          </g>
        </g>
      )}

      {/* 5. NUMBERS: CIPHER WARDEN CYBER-MONK */}
      {bossId === 'cipher-warden' && (
        <g className="boss-rig-root">
          <g className="boss-rig-leg-back">
            <polygon points="84,104 98,104 104,136 90,138" fill="#ca8a04" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="88" y="134" width="24" height="11" rx="5" fill="#facc15" stroke="var(--text)" strokeWidth="2.4" />
          </g>
          <g className="boss-rig-arm-back">
            <circle cx="28" cy="70" r="11" fill="#fde047" stroke="var(--text)" strokeWidth="2.6" />
            <circle cx="42" cy="72" r="5" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
          </g>
          <g className="boss-rig-leg-front">
            <polygon points="54,104 68,104 58,138 44,136" fill="#eab308" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="38" y="134" width="24" height="11" rx="5" fill="#fef08a" stroke="var(--text)" strokeWidth="2.4" />
          </g>
          <g className="boss-rig-torso">
            <polygon points="75,50 106,72 90,106 58,106 44,72" fill="#eab308" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="62" y="74" width="24" height="18" rx="5" fill="#0b1220" />
            <text x="74" y="87" textAnchor="middle" fill="#facc15" fontSize="12" fontWeight="800" fontFamily="monospace">01</text>
          </g>
          <g className="boss-rig-head">
            <circle cx="44" cy="24" r="5.5" fill="#fef08a" stroke="var(--text)" strokeWidth="2" />
            <circle cx="104" cy="24" r="5.5" fill="#fef08a" stroke="var(--text)" strokeWidth="2" />
            <polygon points="74,10 98,32 90,54 58,54 50,32" fill="#ca8a04" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="54" y="24" width="38" height="24" rx="8" fill="#0b1220" />
            {isHurt ? (
              <circle cx="72" cy="36" r="7" fill="none" stroke="#fb7185" strokeWidth="2.8" />
            ) : (
              <>
                <circle cx="72" cy="36" r="8" fill={isAttacking ? '#ef4444' : '#facc15'} />
                <circle cx="72" cy="36" r="3.2" fill="#0b1220" />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <circle cx="88" cy="84" r="5" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
            <circle cx="68" cy="86" r="12" fill="#facc15" stroke="var(--text)" strokeWidth="2.8" />
          </g>
        </g>
      )}

      {/* 6. SYMBOLS: SYNTAX HYDRA FINAL BOSS MECH */}
      {bossId === 'syntax-hydra' && (
        <g className="boss-rig-root">
          <g className="boss-rig-leg-back">
            <rect x="86" y="102" width="19" height="34" rx="6" transform="rotate(-14 95 102)" fill="#be123c" stroke="var(--text)" strokeWidth="2.8" />
            <polygon points="88,133 114,133 118,145 86,145" fill="#fb7185" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
          </g>
          <g className="boss-rig-arm-back">
            <rect x="30" y="64" width="26" height="14" rx="5" transform="rotate(16 44 71)" fill="#e11d48" stroke="var(--text)" strokeWidth="2.6" />
            <polygon points="14,62 32,60 32,80 12,74" fill="#fda4af" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
          </g>
          <g className="boss-rig-leg-front">
            <rect x="48" y="102" width="19" height="34" rx="6" transform="rotate(14 57 102)" fill="#e11d48" stroke="var(--text)" strokeWidth="2.8" />
            <polygon points="34,133 62,133 64,145 30,145" fill="#fda4af" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
          </g>
          <g className="boss-rig-torso">
            {/* Shoulder mini-hydra cannons */}
            <rect x="34" y="46" width="18" height="19" rx="6" fill="#f43f5e" stroke="var(--text)" strokeWidth="2.4" />
            <circle cx="41" cy="55" r="2.8" fill="#0b1220" />
            <rect x="98" y="46" width="18" height="19" rx="6" fill="#f43f5e" stroke="var(--text)" strokeWidth="2.4" />
            <circle cx="107" cy="55" r="2.8" fill="#0b1220" />

            <polygon points="48,54 102,54 94,105 56,105" fill="#fb7185" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="74" cy="80" r="10" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
            <text x="74" y="84" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="800" fontFamily="monospace">{'#'}</text>
          </g>
          <g className="boss-rig-head">
            <path d="M55 20 L44 6 M93 20 L104 6" stroke="var(--text)" strokeWidth="3.2" strokeLinecap="round" />
            <polygon points="74,14 98,28 94,54 54,54 50,28" fill="#e11d48" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round" />
            <rect x="53" y="27" width="40" height="22" rx="7" fill="#0b1220" />
            {isHurt ? (
              <>
                <path d="M58 34 L65 41 M65 34 L58 41" stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M77 34 L84 41 M84 34 L77 41" stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <polygon points="57,33 67,38 57,42" fill={isAttacking ? '#fef08a' : '#fb7185'} />
                <polygon points="86,33 76,38 86,42" fill={isAttacking ? '#fef08a' : '#fb7185'} />
                <path d="M63 45 L68 42 L73 45 L78 42 L83 45" fill="none" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
              </>
            )}
          </g>
          <g className="boss-rig-arm-front">
            <rect x="86" y="66" width="26" height="14" rx="5" transform="rotate(-18 96 73)" fill="#be123c" stroke="var(--text)" strokeWidth="2.6" />
            <polygon points="62,74 84,72 86,92 60,86" fill="#fda4af" stroke="var(--text)" strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        </g>
      )}

      {/* Danger telegraph glint during Counter-Parry windup window */}
      {state === 'windup' && (
        <g className="boss-windup-glint">
          <polygon
            points="44,18 48,30 60,34 48,38 44,50 40,38 28,34 40,30"
            fill="#facc15"
            stroke="#ef4444"
            strokeWidth="1.6"
          />
          <circle cx="44" cy="34" r="4" fill="#ffffff" />
        </g>
      )}

      {/* Orbiting dizzy stars when stunned by Shield Break / Counter Parry */}
      {state === 'stunned' && (
        <g className="boss-stun-stars">
          <ellipse
            cx="74"
            cy="14"
            rx="24"
            ry="6"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <polygon points="52,7 54,12 59,12 55,15 56,20 52,17 48,20 49,15 45,12 50,12" fill="#facc15" />
          <polygon points="74,2 76,7 81,7 77,10 78,15 74,12 70,15 71,10 67,7 72,7" fill="#38bdf8" />
          <polygon points="96,7 98,12 103,12 99,15 100,20 96,17 92,20 93,15 89,12 94,12" fill="#facc15" />
        </g>
      )}
    </svg>
  );
}
