export type MascotPose = 'idle' | 'typing' | 'celebrating' | 'tip';

interface MascotProps {
  pose?: MascotPose;
  size?: number;
  className?: string;
}

export function Mascot({ pose = 'idle', size = 44, className = '' }: MascotProps) {
  const antennaColor =
    pose === 'celebrating'
      ? '#facc15'
      : pose === 'typing'
        ? '#34d399'
        : pose === 'tip'
          ? '#fb7185'
          : 'var(--accent)';

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`mascot-svg mascot-pose-${pose} ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="keybot-shell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>

      {/* Keycap antenna */}
      <rect
        x="51"
        y="12"
        width="18"
        height="11"
        rx="3.5"
        fill={antennaColor}
        stroke="var(--text)"
        strokeWidth="2.5"
      />
      <line x1="60" y1="23" x2="60" y2="30" stroke="var(--text)" strokeWidth="2.5" />

      {/* Keycap-shaped head */}
      <rect
        x="26"
        y="30"
        width="68"
        height="54"
        rx="15"
        fill="url(#keybot-shell)"
        stroke="var(--text)"
        strokeWidth="3"
      />

      {/* Visor screen */}
      <rect x="35" y="40" width="50" height="33" rx="9" fill="#0b1220" />

      {/* Eyes + mouth per pose */}
      {pose === 'idle' && (
        <>
          <circle cx="49" cy="53" r="4.5" fill="#38bdf8" />
          <circle cx="71" cy="53" r="4.5" fill="#38bdf8" />
          <path
            d="M52 63 Q60 69 68 63"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      )}

      {pose === 'typing' && (
        <>
          <rect x="43" y="50" width="12" height="5" rx="2.5" fill="#34d399" />
          <rect x="65" y="50" width="12" height="5" rx="2.5" fill="#34d399" />
          <line
            x1="53"
            y1="63"
            x2="67"
            y2="63"
            stroke="#34d399"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      )}

      {pose === 'celebrating' && (
        <>
          <path
            d="M43 54 Q49 46 55 54"
            fill="none"
            stroke="#facc15"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M65 54 Q71 46 77 54"
            fill="none"
            stroke="#facc15"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M50 61 Q60 70 70 61"
            fill="none"
            stroke="#facc15"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {pose === 'tip' && (
        <>
          <circle cx="49" cy="53" r="4.5" fill="#38bdf8" />
          <path
            d="M65 53 Q71 48 77 53"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M53 64 Q60 67 67 63"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Body */}
      <rect
        x="37"
        y="86"
        width="46"
        height="21"
        rx="8"
        fill="var(--surface-2)"
        stroke="var(--text)"
        strokeWidth="2.8"
      />

      {/* Arms */}
      {pose === 'idle' && (
        <>
          <path
            d="M35 92 Q23 96 23 104"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M85 91 Q100 78 102 62"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="102" cy="60" r="5" fill="#38bdf8" stroke="var(--text)" strokeWidth="2.2" />
        </>
      )}

      {pose === 'typing' && (
        <>
          <rect
            x="26"
            y="102"
            width="68"
            height="11"
            rx="4"
            fill="var(--prompt-bg)"
            stroke="var(--text)"
            strokeWidth="2.2"
          />
          <circle cx="42" cy="102" r="4.5" fill="#34d399" stroke="var(--text)" strokeWidth="2" />
          <circle cx="78" cy="102" r="4.5" fill="#34d399" stroke="var(--text)" strokeWidth="2" />
        </>
      )}

      {pose === 'celebrating' && (
        <>
          <path
            d="M35 89 Q19 74 19 57"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="19" cy="55" r="5" fill="#facc15" stroke="var(--text)" strokeWidth="2.2" />
          <path
            d="M85 89 Q101 74 101 57"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="101" cy="55" r="5" fill="#facc15" stroke="var(--text)" strokeWidth="2.2" />
        </>
      )}

      {pose === 'tip' && (
        <>
          <path
            d="M35 92 Q23 96 23 104"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M85 91 Q99 81 97 60"
            fill="none"
            stroke="var(--text)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="97" cy="58" r="5" fill="#fb7185" stroke="var(--text)" strokeWidth="2.2" />
        </>
      )}
    </svg>
  );
}
