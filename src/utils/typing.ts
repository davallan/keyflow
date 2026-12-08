export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyMeta {
  code: string;
  label: string;
  shiftLabel?: string;
  finger: FingerId;
  width?: number; // relative to 1u key
  isHome?: boolean;
}

export const FINGER_NAMES: Record<FingerId, string> = {
  'left-pinky': 'Left Pinky',
  'left-ring': 'Left Ring',
  'left-middle': 'Left Middle',
  'left-index': 'Left Index',
  thumb: 'Thumb',
  'right-index': 'Right Index',
  'right-middle': 'Right Middle',
  'right-ring': 'Right Ring',
  'right-pinky': 'Right Pinky',
};

export const KEYBOARD_ROWS: KeyMeta[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', finger: 'left-pinky' },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'left-pinky' },
    { code: 'Digit2', label: '2', shiftLabel: '@', finger: 'left-ring' },
    { code: 'Digit3', label: '3', shiftLabel: '#', finger: 'left-middle' },
    { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'left-index' },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'left-index' },
    { code: 'Digit6', label: '6', shiftLabel: '^', finger: 'right-index' },
    { code: 'Digit7', label: '7', shiftLabel: '&', finger: 'right-index' },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 'right-middle' },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 'right-ring' },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 'right-pinky' },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 'right-pinky' },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 'right-pinky' },
    { code: 'Backspace', label: '⌫', finger: 'right-pinky', width: 2 },
  ],
  [
    { code: 'Tab', label: 'Tab', finger: 'left-pinky', width: 1.5 },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', finger: 'left-pinky' },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', finger: 'left-ring' },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', finger: 'left-middle' },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', finger: 'left-index' },
    { code: 'KeyT', label: 't', shiftLabel: 'T', finger: 'left-index' },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', finger: 'right-index' },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', finger: 'right-index' },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', finger: 'right-middle' },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', finger: 'right-ring' },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', finger: 'right-pinky' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 'right-pinky' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 'right-pinky' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', finger: 'right-pinky', width: 1.5 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', finger: 'left-pinky', width: 1.75 },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', finger: 'left-pinky', isHome: true },
    { code: 'KeyS', label: 's', shiftLabel: 'S', finger: 'left-ring', isHome: true },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', finger: 'left-middle', isHome: true },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', finger: 'left-index', isHome: true },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', finger: 'left-index' },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', finger: 'right-index' },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', finger: 'right-index', isHome: true },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', finger: 'right-middle', isHome: true },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', finger: 'right-ring', isHome: true },
    { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 'right-pinky', isHome: true },
    { code: 'Quote', label: "'", shiftLabel: '"', finger: 'right-pinky' },
    { code: 'Enter', label: 'Enter', finger: 'right-pinky', width: 2.25 },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', finger: 'left-pinky', width: 2.25 },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', finger: 'left-pinky' },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', finger: 'left-ring' },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', finger: 'left-middle' },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', finger: 'left-index' },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', finger: 'left-index' },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', finger: 'right-index' },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', finger: 'right-index' },
    { code: 'Comma', label: ',', shiftLabel: '<', finger: 'right-middle' },
    { code: 'Period', label: '.', shiftLabel: '>', finger: 'right-ring' },
    { code: 'Slash', label: '/', shiftLabel: '?', finger: 'right-pinky' },
    { code: 'ShiftRight', label: 'Shift', finger: 'right-pinky', width: 2.75 },
  ],
  [
    { code: 'Space', label: 'Space', finger: 'thumb', width: 6.5 },
  ],
];

export interface TargetKeyGuide {
  keyCode: string;
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null;
  finger: FingerId;
  displayChar: string;
}

const CHAR_TO_KEY = new Map<string, { meta: KeyMeta; shifted: boolean }>();

for (const row of KEYBOARD_ROWS) {
  for (const meta of row) {
    if (meta.code === 'Space') {
      CHAR_TO_KEY.set(' ', { meta, shifted: false });
      continue;
    }
    if (meta.label.length === 1) {
      CHAR_TO_KEY.set(meta.label, { meta, shifted: false });
    }
    if (meta.shiftLabel && meta.shiftLabel.length === 1) {
      CHAR_TO_KEY.set(meta.shiftLabel, { meta, shifted: true });
    }
  }
}

export function getTargetKeyGuide(char: string | undefined): TargetKeyGuide | null {
  if (!char) return null;
  const entry = CHAR_TO_KEY.get(char);
  if (!entry) return null;

  const isLeftHand = entry.meta.finger.startsWith('left-');
  const shiftCode = entry.shifted
    ? isLeftHand
      ? 'ShiftRight'
      : 'ShiftLeft'
    : null;

  return {
    keyCode: entry.meta.code,
    shiftCode,
    finger: entry.meta.finger,
    displayChar: char === ' ' ? 'Space' : char,
  };
}

export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (correctChars <= 0 || elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60_000;
  return Math.round(correctChars / 5 / minutes);
}

export function calculateAccuracy(correctChars: number, totalAttempts: number): number {
  if (totalAttempts <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((correctChars / totalAttempts) * 100)));
}

export function calculateStars(wpm: number, accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 95 && wpm >= 35) return 3;
  if (accuracy >= 88 && wpm >= 20) return 2;
  return 1;
}
