import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { PASSAGES } from '../data/passages';
import {
  calculateAccuracy,
  calculateStars,
  calculateWpm,
  getTargetKeyGuide,
} from './typing';

describe('typing utilities', () => {
  it('computes WPM using 5-character word standard', () => {
    // 100 chars = 20 words in 0.5 min = 40 WPM
    expect(calculateWpm(100, 30_000)).toBe(40);
    expect(calculateWpm(0, 10_000)).toBe(0);
    expect(calculateWpm(25, 0)).toBe(0);
  });

  it('computes accuracy percentage clamped to 0..100', () => {
    expect(calculateAccuracy(10, 10)).toBe(100);
    expect(calculateAccuracy(9, 10)).toBe(90);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it('awards 1 to 3 stars based on WPM and accuracy', () => {
    expect(calculateStars(40, 96)).toBe(3);
    expect(calculateStars(25, 90)).toBe(2);
    expect(calculateStars(12, 80)).toBe(1);
  });

  it('returns correct finger and opposite-hand Shift guide', () => {
    expect(getTargetKeyGuide('f')).toEqual({
      keyCode: 'KeyF',
      shiftCode: null,
      finger: 'left-index',
      displayChar: 'f',
    });

    // Uppercase 'A' is left-pinky, so it should recommend ShiftRight
    expect(getTargetKeyGuide('A')).toEqual({
      keyCode: 'KeyA',
      shiftCode: 'ShiftRight',
      finger: 'left-pinky',
      displayChar: 'A',
    });

    // Uppercase 'J' is right-index, so it should recommend ShiftLeft
    expect(getTargetKeyGuide('J')).toEqual({
      keyCode: 'KeyJ',
      shiftCode: 'ShiftLeft',
      finger: 'right-index',
      displayChar: 'J',
    });

    expect(getTargetKeyGuide(' ')).toEqual({
      keyCode: 'Space',
      shiftCode: null,
      finger: 'thumb',
      displayChar: 'Space',
    });
  });

  it('maps every character in all lessons and passages to a keyboard guide', () => {
    for (const lesson of LESSONS) {
      for (const prompt of lesson.prompts) {
        for (const ch of prompt) {
          expect(getTargetKeyGuide(ch), `lesson ${lesson.id} char "${ch}"`).not.toBeNull();
        }
      }
    }
    for (const passage of PASSAGES) {
      for (const ch of passage.text) {
        expect(getTargetKeyGuide(ch), `passage ${passage.id} char "${ch}"`).not.toBeNull();
      }
    }
  });
});
