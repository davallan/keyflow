import { useId } from 'react';

export type FighterAction =
  | 'idle'
  | 'jab'
  | 'cross'
  | 'kick'
  | 'roundhouse'
  | 'strike'
  | 'uppercut'
  | 'parry'
  | 'hadouken'
  | 'hurt'
  | 'stagger'
  | 'victory'
  | 'ko';

interface FighterBotProps {
  action?: FighterAction;
  width?: number;
  height?: number;
  className?: string;
}

export function FighterBot({
  action = 'idle',
  width = 132,
  height = 140,
  className = '',
}: FighterBotProps) {
  const uid = useId();
  const shellGradId = `kb-mech-shell-${uid}`;
  const orbGradId = `kb-orb-glow-${uid}`;

  const isHurt = action === 'hurt' || action === 'ko';
  const isHappy = action === 'victory';
  const isFocused =
    action === 'jab' ||
    action === 'cross' ||
    action === 'kick' ||
    action === 'roundhouse' ||
    action === 'strike' ||
    action === 'uppercut' ||
    action === 'parry' ||
    action === 'hadouken';
  const showOrb = action === 'hadouken' || action === 'uppercut';

  return (
    <svg
      viewBox="0 0 150 160"
      width={width}
      height={height}
      className={`fighter-svg kb-action-${action} ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={shellGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
        <radialGradient id={orbGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#facc15" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="kb-rig-root">
        {/* Back leg with knee joint accent */}
        <g className="kb-rig-leg-back">
          <rect
            x="45"
            y="102"
            width="16"
            height="34"
            rx="6"
            transform="rotate(14 53 102)"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.8"
          />
          <circle cx="49" cy="120" r="4" fill="var(--accent)" stroke="var(--text)" strokeWidth="1.6" />
          <rect
            x="33"
            y="132"
            width="24"
            height="12"
            rx="5"
            fill="var(--accent-2)"
            stroke="var(--text)"
            strokeWidth="2.6"
          />
        </g>

        {/* Rear guard / cross arm */}
        <g className="kb-rig-arm-back">
          <rect
            x="84"
            y="64"
            width="28"
            height="13"
            rx="6"
            transform="rotate(-18 84 70)"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.6"
          />
          <circle
            cx="114"
            cy="61"
            r="9.5"
            fill="var(--accent-2)"
            stroke="var(--text)"
            strokeWidth="2.6"
          />
          <line
            x1="119"
            y1="56"
            x2="119"
            y2="65"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>

        {/* Front leg with armored knee pad */}
        <g className="kb-rig-leg-front">
          <rect
            x="73"
            y="102"
            width="17"
            height="35"
            rx="6"
            transform="rotate(-15 80 102)"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.8"
          />
          <circle cx="84" cy="119" r="4.5" fill="var(--accent)" stroke="var(--text)" strokeWidth="1.6" />
          <rect
            x="78"
            y="132"
            width="27"
            height="13"
            rx="5"
            fill="var(--accent)"
            stroke="var(--text)"
            strokeWidth="2.6"
          />
        </g>

        {/* Armored chestplate, pauldrons, chest vents & power core */}
        <g className="kb-rig-torso">
          <rect
            x="58"
            y="95"
            width="26"
            height="13"
            rx="5"
            fill="#0b1220"
            stroke="var(--text)"
            strokeWidth="2.4"
          />
          {/* Shoulder pauldrons */}
          <polygon
            points="39,60 54,58 52,72 36,69"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="103,60 88,58 90,72 106,69"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Torso chassis */}
          <polygon
            points="46,62 96,62 90,98 52,98"
            fill={`url(#${shellGradId})`}
            stroke="var(--text)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Chest vents */}
          <line x1="54" y1="73" x2="58" y2="73" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="54" y1="79" x2="58" y2="79" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="73" x2="88" y2="73" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="79" x2="88" y2="79" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glowing K core */}
          <circle cx="72" cy="80" r="10.5" fill="#0b1220" stroke="var(--text)" strokeWidth="2" />
          <path
            d="M68 74 V86 M76 74 L69 80 L76 86"
            fill="none"
            stroke={isHurt ? '#fb7185' : '#38bdf8'}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* KeyBot keycap head + fluttering arcade headband/scarf */}
        <g className="kb-rig-head">
          {/* Fluttering arcade headband trailing behind */}
          <g className="kb-rig-scarf">
            <path
              d="M44 31 Q26 24 14 31 Q24 37 44 37 Z"
              fill="var(--bad)"
              stroke="var(--text)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M44 36 Q28 38 19 46 Q29 48 44 41 Z"
              fill="var(--accent)"
              stroke="var(--text)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>

          {/* Antenna */}
          <line x1="69" y1="18" x2="69" y2="25" stroke="var(--text)" strokeWidth="2.6" />
          <rect
            x="61"
            y="9"
            width="16"
            height="9"
            rx="3"
            fill={isHappy ? '#facc15' : isHurt ? '#fb7185' : 'var(--accent)'}
            stroke="var(--text)"
            strokeWidth="2.4"
          />
          {/* Keycap head shell */}
          <rect
            x="43"
            y="24"
            width="54"
            height="41"
            rx="12"
            fill={`url(#${shellGradId})`}
            stroke="var(--text)"
            strokeWidth="3"
          />
          {/* Headband strap across brow */}
          <rect x="43" y="29" width="54" height="5" rx="2" fill="var(--bad)" opacity="0.88" />
          {/* Dark visor */}
          <rect x="52" y="33" width="40" height="24" rx="7" fill="#0b1220" />

          {isHurt && (
            <>
              <path
                d="M58 40 L65 47 M65 40 L58 47"
                stroke="#fb7185"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M77 40 L84 47 M84 40 L77 47"
                stroke="#fb7185"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M64 52 Q72 48 80 52"
                fill="none"
                stroke="#fb7185"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          )}

          {isHappy && (
            <>
              <path
                d="M57 45 Q62 38 67 45"
                fill="none"
                stroke="#facc15"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M76 45 Q81 38 86 45"
                fill="none"
                stroke="#facc15"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M64 50 Q72 56 80 50"
                fill="none"
                stroke="#facc15"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}

          {!isHurt && !isHappy && (
            <>
              {isFocused ? (
                <>
                  <polygon points="57,39 68,42 57,46" fill="#34d399" />
                  <polygon points="75,42 86,39 86,46" fill="#34d399" />
                </>
              ) : (
                <>
                  <rect x="58" y="40" width="9" height="5" rx="2.2" fill="#38bdf8" />
                  <rect x="76" y="40" width="9" height="5" rx="2.2" fill="#38bdf8" />
                </>
              )}
              <line
                x1="65"
                y1="51"
                x2="79"
                y2="51"
                stroke={isFocused ? '#34d399' : '#38bdf8'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* Lead punching arm & energy gauntlet */}
        <g className="kb-rig-arm-front">
          <rect
            x="40"
            y="66"
            width="28"
            height="14"
            rx="6"
            transform="rotate(24 46 72)"
            fill="var(--surface-2)"
            stroke="var(--text)"
            strokeWidth="2.6"
          />
          <rect
            x="61"
            y="72"
            width="23"
            height="16"
            rx="6"
            fill="var(--accent)"
            stroke="var(--text)"
            strokeWidth="2.8"
          />
          <line
            x1="80"
            y1="76"
            x2="80"
            y2="84"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.9"
          />
        </g>

        {/* Parry guard arc */}
        {action === 'parry' && (
          <g className="kb-parry-arc">
            <path
              d="M112 24 C138 46, 138 112, 112 134"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M107 34 C128 52, 128 106, 107 124"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.9"
            />
          </g>
        )}

        {/* Energy orb for Hadouken / Uppercut */}
        {showOrb && (
          <g className="kb-energy-orb">
            <circle
              cx={action === 'uppercut' ? 96 : 118}
              cy={action === 'uppercut' ? 32 : 70}
              r="20"
              fill={`url(#${orbGradId})`}
            />
            <circle
              cx={action === 'uppercut' ? 96 : 118}
              cy={action === 'uppercut' ? 32 : 70}
              r="8"
              fill="#ffffff"
              opacity="0.95"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
