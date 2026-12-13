import { afterEach, describe, expect, it, vi } from 'vitest';
import { playRaidSound, type RaidSoundEffect } from './raidAudio';

const ALL_EFFECTS: RaidSoundEffect[] = [
  'fight-bell',
  'word-punch',
  'heavy-strike',
  'shield-break',
  'counter-parry',
  'hadouken',
  'boss-windup',
  'boss-hit',
  'overclock',
  'ko-victory',
  'ko-defeat',
];

describe('raidAudio utilities', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('safely no-ops when window or AudioContext is unavailable', () => {
    expect(() => playRaidSound('word-punch')).not.toThrow();
    expect(() => playRaidSound('hadouken', { pan: 0.5, combo: 12 })).not.toThrow();
  });

  it('synthesizes every raid sound effect cleanly with a mocked AudioContext', () => {
    const startSpy = vi.fn();
    const stopSpy = vi.fn();
    const connectSpy = vi.fn();
    const setValueSpy = vi.fn();
    const expRampSpy = vi.fn();

    class MockAudioContext {
      currentTime = 1;
      sampleRate = 44100;
      state = 'running';
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createOscillator = vi.fn(() => ({
        type: 'sine',
        frequency: {
          setValueAtTime: setValueSpy,
          exponentialRampToValueAtTime: expRampSpy,
        },
        connect: connectSpy,
        start: startSpy,
        stop: stopSpy,
      }));
      createGain = vi.fn(() => ({
        gain: {
          setValueAtTime: setValueAtTimeMock(),
          exponentialRampToValueAtTime: expRampSpy,
        },
        connect: connectSpy,
      }));
      createBuffer = vi.fn((_ch: number, len: number) => ({
        getChannelData: () => new Float32Array(len),
      }));
      createBufferSource = vi.fn(() => ({
        buffer: null,
        connect: connectSpy,
        start: startSpy,
        stop: stopSpy,
      }));
      createBiquadFilter = vi.fn(() => ({
        type: 'lowpass',
        frequency: {
          setValueAtTime: setValueSpy,
          exponentialRampToValueAtTime: expRampSpy,
        },
        Q: { setValueAtTime: setValueSpy },
        connect: connectSpy,
      }));
      createStereoPanner = vi.fn(() => ({
        pan: { setValueAtTime: setValueSpy },
        connect: connectSpy,
      }));
    }

    function setValueAtTimeMock() {
      return setValueSpy;
    }

    vi.stubGlobal('window', { AudioContext: MockAudioContext });

    for (const effect of ALL_EFFECTS) {
      expect(() =>
        playRaidSound(effect, { pan: 0.25, combo: 7 })
      ).not.toThrow();
    }

    expect(startSpy).toHaveBeenCalled();
    expect(stopSpy).toHaveBeenCalled();
    expect(connectSpy).toHaveBeenCalled();
  });
});
