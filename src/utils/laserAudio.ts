import type { RainWordKind } from './wordRain';

let sharedAudioCtx: AudioContext | null = null;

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

/**
 * Synthesize a punchy sci-fi laser sound via Web Audio API.
 */
export function playLaserSound(kind: RainWordKind = 'normal', pan = 0): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const duration = kind === 'zap' ? 0.2 : kind === 'freeze' ? 0.18 : 0.12;
    const startFreq = kind === 'zap' ? 1280 : kind === 'freeze' ? 1480 : 980;
    const endFreq = kind === 'zap' ? 130 : kind === 'freeze' ? 420 : 210;

    osc.type = kind === 'freeze' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), now);
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }

    osc.start(now);
    osc.stop(now + duration + 0.01);

    // Secondary sub-chirp for zap/freeze impact
    if (kind !== 'normal') {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(kind === 'freeze' ? 2100 : 420, now);
      sub.frequency.exponentialRampToValueAtTime(kind === 'freeze' ? 880 : 95, now + duration);
      subGain.gain.setValueAtTime(0.08, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + duration + 0.01);
    }
  } catch {
    // ignore Web Audio errors in unsupported environments
  }
}
