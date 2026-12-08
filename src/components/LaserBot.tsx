export type LaserBotState = 'idle' | 'aiming' | 'firing' | 'hit';

interface LaserBotProps {
  state?: LaserBotState;
  aimAngleDeg?: number;
  size?: number;
}

export function LaserBot({
  state = 'idle',
  aimAngleDeg = 0,
  size = 86,
}: LaserBotProps) {
  const clampedAngle = Math.max(-68, Math.min(68, aimAngleDeg));
  const coreColor =
    state === 'firing'
      ? '#facc15'
      : state === 'hit'
        ? '#ef4444'
        : state === 'aiming'
          ? '#34d399'
          : 'var(--accent)';

  const barrelKickY = state === 'firing' ? 4 : 0;

  return (
    <svg
      viewBox="0 0 140 124"
      width={size}
      height={Math.round((size * 124) / 140)}
      className={`laserbot-svg laserbot-${state}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="laserbot-armor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--surface-2)" />
          <stop offset="100%" stopColor="var(--border)" />
        </linearGradient>
        <linearGradient id="laserbot-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface)" />
          <stop offset="100%" stopColor="var(--surface-2)" />
        </linearGradient>
        <linearGradient id="laserbot-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>

      {/* Subtle ground glow under turret */}
      <ellipse cx="70" cy="116" rx="46" ry="5" fill={coreColor} opacity="0.22" />

      {/* Heavy turret base & hydraulic stabilizer claws */}
      <path
        d="M22 114 L34 94 L106 94 L118 114 Z"
        fill="url(#laserbot-armor)"
        stroke="var(--text)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Left & right anchor claws */}
      <path
        d="M14 116 L24 102 L32 106 L26 116 Z"
        fill="url(#laserbot-metal)"
        stroke="var(--text)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M126 116 L116 102 L108 106 L114 116 Z"
        fill="url(#laserbot-metal)"
        stroke="var(--text)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="28"
        y="109"
        width="84"
        height="8"
        rx="4"
        fill="var(--surface)"
        stroke="var(--text)"
        strokeWidth="2.2"
      />
      {/* Base status LEDs */}
      <circle cx="46" cy="113" r="2" fill={coreColor} />
      <circle cx="70" cy="113" r="2.2" fill={coreColor} />
      <circle cx="94" cy="113" r="2" fill={coreColor} />

      {/* Rotating upper mech + twin-rail plasma cannon */}
      <g
        transform={`translate(70, 78) rotate(${clampedAngle}) translate(-70, -78)`}
        style={{ transition: 'transform 85ms ease-out' }}
      >
        {/* Twin keycap-style sensor antennae */}
        <line x1="46" y1="44" x2="39" y2="30" stroke="var(--text)" strokeWidth="2.2" />
        <rect
          x="33"
          y="23"
          width="11"
          height="8"
          rx="2.5"
          fill={coreColor}
          stroke="var(--text)"
          strokeWidth="1.8"
        />
        <line x1="94" y1="44" x2="101" y2="30" stroke="var(--text)" strokeWidth="2.2" />
        <rect
          x="96"
          y="23"
          width="11"
          height="8"
          rx="2.5"
          fill={coreColor}
          stroke="var(--text)"
          strokeWidth="1.8"
        />

        {/* Armored shoulder pauldrons */}
        <path
          d="M24 58 Q24 46 36 46 L42 46 L42 78 L28 78 Q24 78 24 72 Z"
          fill="url(#laserbot-armor)"
          stroke="var(--text)"
          strokeWidth="2.3"
        />
        <path
          d="M116 58 Q116 46 104 46 L98 46 L98 78 L112 78 Q116 78 116 72 Z"
          fill="url(#laserbot-armor)"
          stroke="var(--text)"
          strokeWidth="2.3"
        />
        {/* Shoulder energy strips */}
        <rect x="29" y="54" width="6" height="14" rx="3" fill={coreColor} opacity="0.85" />
        <rect x="105" y="54" width="6" height="14" rx="3" fill={coreColor} opacity="0.85" />

        {/* Twin-rail laser cannon assembly (recoils on fire) */}
        <g transform={`translate(0, ${barrelKickY})`} style={{ transition: 'transform 60ms ease-out' }}>
          {/* Left & right rail housings */}
          <rect
            x="58"
            y="14"
            width="8"
            height="34"
            rx="3"
            fill="url(#laserbot-accent)"
            stroke="var(--text)"
            strokeWidth="2.2"
          />
          <rect
            x="74"
            y="14"
            width="8"
            height="34"
            rx="3"
            fill="url(#laserbot-accent)"
            stroke="var(--text)"
            strokeWidth="2.2"
          />
          {/* Central plasma conduit & cooling coils */}
          <rect x="66" y="18" width="8" height="28" fill="#0b1220" />
          <line x1="65" y1="22" x2="75" y2="22" stroke={coreColor} strokeWidth="2.2" />
          <line x1="65" y1="28" x2="75" y2="28" stroke={coreColor} strokeWidth="2.2" />
          <line x1="65" y1="34" x2="75" y2="34" stroke={coreColor} strokeWidth="2.2" />

          {/* Muzzle emitter & flare */}
          <circle
            cx="70"
            cy="12"
            r={state === 'firing' ? 7.5 : state === 'aiming' ? 5.2 : 4}
            fill={coreColor}
            opacity={state === 'idle' ? 0.8 : 1}
          />
          {state === 'firing' && (
            <>
              <circle cx="70" cy="12" r="14" fill={coreColor} opacity="0.32" />
              <path
                d="M70 -2 L73 9 L84 12 L73 15 L70 26 L67 15 L56 12 L67 9 Z"
                fill="#ffffff"
                opacity="0.92"
              />
            </>
          )}
        </g>

        {/* Mech torso / head */}
        <rect
          x="41"
          y="44"
          width="58"
          height="46"
          rx="14"
          fill="url(#laserbot-armor)"
          stroke="var(--text)"
          strokeWidth="2.6"
        />

        {/* Visor */}
        <rect x="48" y="51" width="44" height="19" rx="7" fill="#0b1220" />

        {/* Expressive visor eyes per state */}
        {state === 'idle' && (
          <>
            <circle cx="59" cy="60" r="4" fill={coreColor} />
            <circle cx="81" cy="60" r="4" fill={coreColor} />
          </>
        )}

        {state === 'aiming' && (
          <>
            {/* Focused targeting optics */}
            <path d="M53 58 L64 60 L53 63 Z" fill={coreColor} />
            <path d="M87 58 L76 60 L87 63 Z" fill={coreColor} />
            <circle cx="70" cy="60" r="2" fill={coreColor} opacity="0.7" />
          </>
        )}

        {state === 'firing' && (
          <>
            {/* Intense laser-flash visor bars */}
            <rect x="52" y="57" width="14" height="6" rx="3" fill="#ffffff" />
            <rect x="74" y="57" width="14" height="6" rx="3" fill="#ffffff" />
          </>
        )}

        {state === 'hit' && (
          <>
            {/* X-eyes when hit */}
            <path
              d="M55 56 L63 64 M63 56 L55 64"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M77 56 L85 64 M85 56 L77 64"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Chest reactor core + vents */}
        <polygon
          points="70,73 77,77 77,83 70,87 63,83 63,77"
          fill="#0b1220"
          stroke={coreColor}
          strokeWidth="2"
        />
        <circle cx="70" cy="80" r="3.2" fill={coreColor} className="laserbot-core-pulse" />
        <line x1="49" y1="78" x2="57" y2="78" stroke="var(--text)" strokeWidth="1.8" opacity="0.5" />
        <line x1="49" y1="82" x2="57" y2="82" stroke="var(--text)" strokeWidth="1.8" opacity="0.5" />
        <line x1="83" y1="78" x2="91" y2="78" stroke="var(--text)" strokeWidth="1.8" opacity="0.5" />
        <line x1="83" y1="82" x2="91" y2="82" stroke="var(--text)" strokeWidth="1.8" opacity="0.5" />
      </g>
    </svg>
  );
}
