export type RaidSoundEffect =
  | 'fight-bell'
  | 'word-punch'
  | 'heavy-strike'
  | 'shield-break'
  | 'counter-parry'
  | 'hadouken'
  | 'boss-windup'
  | 'boss-hit'
  | 'overclock'
  | 'ko-victory'
  | 'ko-defeat';

export interface RaidSoundOptions {
  pan?: number;
  combo?: number;
}

let sharedAudioCtx: AudioContext | null = null;
const noiseBufferCache = new WeakMap<AudioContext, AudioBuffer>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const existing = noiseBufferCache.get(ctx);
  if (existing) return existing;

  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.45));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache.set(ctx, buffer);
  return buffer;
}

function createOutputNode(ctx: AudioContext, pan: number, when: number): AudioNode {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), when);
    panner.connect(ctx.destination);
    return panner;
  }
  return ctx.destination;
}

function playTone(
  ctx: AudioContext,
  out: AudioNode,
  opts: {
    type: OscillatorType;
    startFreq: number;
    endFreq: number;
    startTime: number;
    duration: number;
    volume: number;
    filterFreq?: number;
    filterType?: BiquadFilterType;
  }
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(Math.max(20, opts.startFreq), opts.startTime);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(20, opts.endFreq),
    opts.startTime + opts.duration
  );

  gain.gain.setValueAtTime(Math.max(0.001, opts.volume), opts.startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, opts.startTime + opts.duration);

  if (opts.filterFreq && typeof ctx.createBiquadFilter === 'function') {
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'lowpass';
    filter.frequency.setValueAtTime(opts.filterFreq, opts.startTime);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(out);
  osc.start(opts.startTime);
  osc.stop(opts.startTime + opts.duration + 0.015);
}

function playNoiseBurst(
  ctx: AudioContext,
  out: AudioNode,
  opts: {
    startTime: number;
    duration: number;
    volume: number;
    filterType: BiquadFilterType;
    startFreq: number;
    endFreq?: number;
    q?: number;
  }
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.001, opts.volume), opts.startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, opts.startTime + opts.duration);

  if (typeof ctx.createBiquadFilter === 'function') {
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.startFreq, opts.startTime);
    if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.endFreq),
        opts.startTime + opts.duration
      );
    }
    if (opts.q !== undefined) {
      filter.Q.setValueAtTime(opts.q, opts.startTime);
    }
    src.connect(filter);
    filter.connect(gain);
  } else {
    src.connect(gain);
  }

  gain.connect(out);
  src.start(opts.startTime);
  src.stop(opts.startTime + opts.duration + 0.015);
}

/**
 * Synthesize Street Fighter–style arcade fighting SFX via Web Audio API.
 */
export function playRaidSound(
  effect: RaidSoundEffect,
  options: RaidSoundOptions = {}
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pan = options.pan ?? 0;
    const combo = Math.max(0, options.combo ?? 0);
    const out = createOutputNode(ctx, pan, now);

    switch (effect) {
      case 'fight-bell': {
        playTone(ctx, out, {
          type: 'triangle',
          startFreq: 880,
          endFreq: 872,
          startTime: now,
          duration: 0.34,
          volume: 0.14,
        });
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 1320,
          endFreq: 1312,
          startTime: now + 0.01,
          duration: 0.3,
          volume: 0.09,
        });
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 1760,
          endFreq: 1745,
          startTime: now + 0.02,
          duration: 0.24,
          volume: 0.06,
        });
        break;
      }

      case 'word-punch': {
        const pitchLift = 1 + Math.min(8, combo % 9) * 0.035;
        playNoiseBurst(ctx, out, {
          startTime: now,
          duration: 0.085,
          volume: 0.14,
          filterType: 'bandpass',
          startFreq: 1450 * pitchLift,
          endFreq: 680,
          q: 1.4,
        });
        playTone(ctx, out, {
          type: 'triangle',
          startFreq: 195 * pitchLift,
          endFreq: 68,
          startTime: now,
          duration: 0.095,
          volume: 0.18,
        });
        break;
      }

      case 'heavy-strike': {
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 210,
          endFreq: 52,
          startTime: now,
          duration: 0.18,
          volume: 0.2,
          filterFreq: 620,
        });
        playNoiseBurst(ctx, out, {
          startTime: now,
          duration: 0.14,
          volume: 0.16,
          filterType: 'bandpass',
          startFreq: 1100,
          endFreq: 380,
          q: 1.1,
        });
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 660,
          endFreq: 880,
          startTime: now + 0.04,
          duration: 0.12,
          volume: 0.08,
        });
        break;
      }

      case 'shield-break': {
        // Rising dragon uppercut sweep
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 240,
          endFreq: 1180,
          startTime: now,
          duration: 0.22,
          volume: 0.15,
          filterFreq: 2400,
        });
        // Shattering hex barrier pings
        playNoiseBurst(ctx, out, {
          startTime: now + 0.04,
          duration: 0.18,
          volume: 0.16,
          filterType: 'highpass',
          startFreq: 2200,
          endFreq: 4200,
        });
        [1560, 2090, 2640].forEach((freq, idx) => {
          playTone(ctx, out, {
            type: 'sine',
            startFreq: freq,
            endFreq: freq * 0.85,
            startTime: now + 0.05 + idx * 0.035,
            duration: 0.13,
            volume: 0.08,
          });
        });
        break;
      }

      case 'counter-parry': {
        // Iconic bright metallic parry "TING!"
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 1560,
          endFreq: 1545,
          startTime: now,
          duration: 0.28,
          volume: 0.18,
        });
        playTone(ctx, out, {
          type: 'triangle',
          startFreq: 2340,
          endFreq: 2310,
          startTime: now,
          duration: 0.24,
          volume: 0.12,
        });
        // Counter-slam impact 55ms later
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 260,
          endFreq: 62,
          startTime: now + 0.055,
          duration: 0.17,
          volume: 0.18,
          filterFreq: 900,
        });
        playNoiseBurst(ctx, out, {
          startTime: now + 0.055,
          duration: 0.12,
          volume: 0.14,
          filterType: 'bandpass',
          startFreq: 1600,
          endFreq: 600,
        });
        break;
      }

      case 'hadouken': {
        // Super Flash chime
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 1046,
          endFreq: 2093,
          startTime: now,
          duration: 0.16,
          volume: 0.12,
        });
        // Roaring filtered plasma beam
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 320,
          endFreq: 92,
          startTime: now + 0.04,
          duration: 0.38,
          volume: 0.19,
          filterFreq: 1800,
        });
        playNoiseBurst(ctx, out, {
          startTime: now + 0.04,
          duration: 0.36,
          volume: 0.18,
          filterType: 'bandpass',
          startFreq: 2200,
          endFreq: 420,
          q: 1.5,
        });
        break;
      }

      case 'boss-windup': {
        playTone(ctx, out, {
          type: 'triangle',
          startFreq: 340,
          endFreq: 620,
          startTime: now,
          duration: 0.14,
          volume: 0.07,
        });
        break;
      }

      case 'boss-hit': {
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 140,
          endFreq: 38,
          startTime: now,
          duration: 0.24,
          volume: 0.22,
          filterFreq: 420,
        });
        playNoiseBurst(ctx, out, {
          startTime: now,
          duration: 0.18,
          volume: 0.18,
          filterType: 'lowpass',
          startFreq: 750,
          endFreq: 220,
        });
        break;
      }

      case 'overclock': {
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 180,
          endFreq: 540,
          startTime: now,
          duration: 0.16,
          volume: 0.12,
          filterFreq: 1600,
        });
        playTone(ctx, out, {
          type: 'sawtooth',
          startFreq: 420,
          endFreq: 760,
          startTime: now + 0.15,
          duration: 0.18,
          volume: 0.12,
          filterFreq: 2000,
        });
        break;
      }

      case 'ko-victory': {
        // K.O. sub-drop
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 120,
          endFreq: 32,
          startTime: now,
          duration: 0.26,
          volume: 0.2,
        });
        // Heroic 4-note arcade victory arpeggio (C5 -> E5 -> G5 -> C6)
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          playTone(ctx, out, {
            type: 'triangle',
            startFreq: freq,
            endFreq: freq,
            startTime: now + 0.08 + idx * 0.085,
            duration: idx === 3 ? 0.34 : 0.14,
            volume: 0.13,
          });
        });
        break;
      }

      case 'ko-defeat': {
        playTone(ctx, out, {
          type: 'sine',
          startFreq: 110,
          endFreq: 34,
          startTime: now,
          duration: 0.24,
          volume: 0.18,
        });
        // Descending retro defeat cadence (G4 -> Eb4 -> C4)
        [392.0, 311.13, 261.63].forEach((freq, idx) => {
          playTone(ctx, out, {
            type: 'sawtooth',
            startFreq: freq,
            endFreq: freq * 0.96,
            startTime: now + 0.08 + idx * 0.13,
            duration: idx === 2 ? 0.34 : 0.16,
            volume: 0.11,
            filterFreq: 950,
          });
        });
        break;
      }
    }
  } catch {
    // ignore Web Audio errors in unsupported environments
  }
}
