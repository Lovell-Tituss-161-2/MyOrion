import type { TetMusicTrack } from '../data/audioTracks';

const SFX_MUTED_KEY = 'orion_tet_2027_sfx_muted_v1';
const MUSIC_VOLUME_KEY = 'orion_tet_2027_music_volume_v1';

let sharedCtx: AudioContext | null = null;
let fallbackInterval: number | null = null;
let fallbackGainNode: GainNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function getInitialSfxMuted(): boolean {
  try {
    return window.localStorage.getItem(SFX_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function persistSfxMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(SFX_MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function getInitialMusicVolume(): number {
  try {
    const raw = window.localStorage.getItem(MUSIC_VOLUME_KEY);
    if (!raw) return 0.45;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return 0.45;
    return Math.max(0, Math.min(1, parsed));
  } catch {
    return 0.45;
  }
}

export function persistMusicVolume(vol: number): void {
  try {
    window.localStorage.setItem(MUSIC_VOLUME_KEY, String(Math.max(0, Math.min(1, vol))));
  } catch {
    // ignore storage errors
  }
}

/**
 * Âm thanh giấy lì xì xì xoẹt nhẹ nhàng + ngân vàng kim khi mở bao lì xì thành công.
 */
export function playEnvelopeRustleSfx(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const crinkle = i % 97 < 14 ? 1.35 : 0.7;
      data[i] = (Math.random() * 2 - 1) * env * crinkle * 0.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Soft celebratory golden chime tail
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.24);
    oscGain.gain.setValueAtTime(0.001, now + 0.06);
    oscGain.gain.exponentialRampToValueAtTime(0.045, now + 0.09);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now + 0.06);
    osc.stop(now + 0.38);
  } catch {
    // Web Audio failure is non-blocking
  }
}

/**
 * Âm thanh bút lông lướt trên giấy dó nhẹ nhàng khi Ông Đồ viết xong chữ thư pháp.
 */
export function playBrushStrokeSfx(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.34;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const progress = i / bufferSize;
      const sweepEnv = Math.sin(progress * Math.PI) * (1 - progress * 0.25);
      data[i] = (Math.random() * 2 - 1) * sweepEnv * 0.35;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, now);
    filter.frequency.exponentialRampToValueAtTime(1750, now + duration * 0.7);
    filter.frequency.exponentialRampToValueAtTime(650, now + duration);
    filter.Q.value = 1.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  } catch {
    // Web Audio failure is non-blocking
  }
}

export function startWebAudioPentatonicFallback(track: TetMusicTrack, volume: number): void {
  stopWebAudioPentatonicFallback();
  const ctx = getAudioContext();
  if (!ctx) return;

  fallbackGainNode = ctx.createGain();
  fallbackGainNode.gain.value = Math.max(0.01, volume * 0.24);
  fallbackGainNode.connect(ctx.destination);

  let stepIdx = 0;
  const playStep = () => {
    if (!sharedCtx || !fallbackGainNode) return;
    const midi = track.fallbackNotes[stepIdx % track.fallbackNotes.length];
    stepIdx += 1;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const now = sharedCtx.currentTime;

    const osc = sharedCtx.createOscillator();
    const noteGain = sharedCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.6, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + (track.stepMs / 1000) * 1.4);

    osc.connect(noteGain);
    noteGain.connect(fallbackGainNode);
    osc.start(now);
    osc.stop(now + (track.stepMs / 1000) * 1.5);
  };

  playStep();
  fallbackInterval = window.setInterval(playStep, track.stepMs);
}

export function setWebAudioFallbackVolume(volume: number): void {
  if (fallbackGainNode && sharedCtx) {
    fallbackGainNode.gain.setValueAtTime(Math.max(0.001, volume * 0.24), sharedCtx.currentTime);
  }
}

export function stopWebAudioPentatonicFallback(): void {
  if (fallbackInterval !== null) {
    window.clearInterval(fallbackInterval);
    fallbackInterval = null;
  }
  if (fallbackGainNode) {
    try {
      fallbackGainNode.disconnect();
    } catch {
      // ignore
    }
    fallbackGainNode = null;
  }
}
