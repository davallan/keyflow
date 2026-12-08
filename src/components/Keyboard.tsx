import { FINGER_NAMES, KEYBOARD_ROWS, type TargetKeyGuide } from '../utils/typing';

interface KeyboardProps {
  guide: TargetKeyGuide | null;
  pressedFeedback: { code: string; correct: boolean } | null;
}

export function Keyboard({ guide, pressedFeedback }: KeyboardProps) {
  return (
    <section className="keyboard-panel" aria-label="Touch typing keyboard guide">
      <div className="finger-guide-banner">
        {guide ? (
          <>
            <span className={`finger-pill finger-${guide.finger}`}>
              {FINGER_NAMES[guide.finger]}
            </span>
            {guide.shiftCode && (
              <>
                <span className="guide-plus">+</span>
                <span
                  className={`finger-pill finger-${
                    guide.shiftCode === 'ShiftLeft' ? 'left-pinky' : 'right-pinky'
                  }`}
                >
                  {guide.shiftCode === 'ShiftLeft' ? 'Left Pinky Shift' : 'Right Pinky Shift'}
                </span>
              </>
            )}
            <span className="guide-arrow">→</span>
            <kbd className="guide-target-key">{guide.displayChar}</kbd>
          </>
        ) : (
          <span className="guide-idle">Lesson complete!</span>
        )}
      </div>

      <div className="keyboard-grid">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((key) => {
              const isTarget =
                guide !== null &&
                (guide.keyCode === key.code || guide.shiftCode === key.code);
              const isPressed = pressedFeedback?.code === key.code;
              const feedbackClass = isPressed
                ? pressedFeedback.correct
                  ? 'key-correct'
                  : 'key-wrong'
                : '';

              return (
                <div
                  key={key.code}
                  style={{ '--key-u': key.width ?? 1 } as React.CSSProperties}
                  className={[
                    'keycap',
                    `finger-zone-${key.finger}`,
                    key.isHome ? 'key-home' : '',
                    isTarget ? 'key-target' : '',
                    feedbackClass,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {key.shiftLabel && (
                    <span className="key-shift-label">{key.shiftLabel}</span>
                  )}
                  <span className="key-main-label">{key.label}</span>
                  {(key.code === 'KeyF' || key.code === 'KeyJ') && (
                    <span className="home-bump" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="finger-legend" aria-hidden="true">
        <span className="legend-item"><i className="dot finger-left-pinky" />Pinky</span>
        <span className="legend-item"><i className="dot finger-left-ring" />Ring</span>
        <span className="legend-item"><i className="dot finger-left-middle" />Middle</span>
        <span className="legend-item"><i className="dot finger-left-index" />Index</span>
        <span className="legend-item"><i className="dot finger-thumb" />Thumb</span>
      </div>
    </section>
  );
}
