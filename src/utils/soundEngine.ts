import type { TetMusicTrack } from '../data/audioTracks';

const SFX_MUTED_KEY = 'orion_tet_2027_sfx_muted_v1';
const SFX_VOLUME_KEY = 'orion_tet_2027_sfx_volume_v1';
const MUSIC_VOLUME_KEY = 'orion_tet_2027_music_volume_v1';

let sharedCtx: AudioContext | null = null;
let sfxMasterGain: GainNode | null = null;
let fallbackInterval: number | null = null;
let fallbackGainNode: GainNode | null = null;

let runtimeSfxMuted = false;
let runtimeSfxVolume = 0.78;
let lastHoverChimeAt = 0;
let lastGenericClickAt = 0;
let lastCoupletChimeAt = 0;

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

function getSfxDestination(ctx: AudioContext, isSignature = true): AudioNode {
  if (!sfxMasterGain) {
    sfxMasterGain = ctx.createGain();
    sfxMasterGain.connect(ctx.destination);
  }
  const effective = runtimeSfxMuted ? 0 : Math.max(0, Math.min(1, runtimeSfxVolume));
  sfxMasterGain.gain.setTargetAtTime(effective, ctx.currentTime, 0.012);
  if (isSignature) {
    lastGenericClickAt = Date.now();
  }
  return sfxMasterGain;
}

function canPlaySfx(explicitMuted?: boolean): boolean {
  if (explicitMuted !== undefined) return !explicitMuted && runtimeSfxVolume > 0;
  return !runtimeSfxMuted && runtimeSfxVolume > 0;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const size = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < size; i += 1) {
    const white = Math.random() * 2 - 1;
    // Slight pink-ish warmth so bursts sound organic rather than harsh static
    data[i] = (lastOut + 0.08 * white) / 1.08;
    lastOut = data[i];
    data[i] *= 2.4;
  }
  return buffer;
}

function playTone(
  ctx: AudioContext,
  dest: AudioNode,
  options: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    startTime: number;
    duration: number;
    peakGain: number;
    attack?: number;
  }
): void {
  const {
    type = 'sine',
    freqStart,
    freqEnd,
    startTime,
    duration,
    peakGain,
    attack = 0.012,
  } = options;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, startTime);
  if (freqEnd !== undefined && freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
  }
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

export function setSfxRuntimeState(muted: boolean, volume?: number): void {
  runtimeSfxMuted = muted;
  if (typeof volume === 'number' && !Number.isNaN(volume)) {
    runtimeSfxVolume = Math.max(0, Math.min(1, volume));
  }
  if (sharedCtx && sfxMasterGain) {
    const effective = runtimeSfxMuted ? 0 : runtimeSfxVolume;
    sfxMasterGain.gain.setTargetAtTime(effective, sharedCtx.currentTime, 0.015);
  }
}

export function getInitialSfxMuted(): boolean {
  try {
    const muted = window.localStorage.getItem(SFX_MUTED_KEY) === 'true';
    runtimeSfxMuted = muted;
    return muted;
  } catch {
    return false;
  }
}

export function persistSfxMuted(muted: boolean): void {
  runtimeSfxMuted = muted;
  setSfxRuntimeState(muted);
  try {
    window.localStorage.setItem(SFX_MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function getInitialSfxVolume(): number {
  try {
    const raw = window.localStorage.getItem(SFX_VOLUME_KEY);
    if (!raw) return 0.78;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return 0.78;
    const clamped = Math.max(0, Math.min(1, parsed));
    runtimeSfxVolume = clamped;
    return clamped;
  } catch {
    return 0.78;
  }
}

export function persistSfxVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(1, vol));
  runtimeSfxVolume = clamped;
  setSfxRuntimeState(runtimeSfxMuted, clamped);
  try {
    window.localStorage.setItem(SFX_VOLUME_KEY, String(clamped));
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
 * 1. Âm thanh giấy lì xì xì xoẹt + hợp âm chuông vàng khi mở bao lì xì.
 */
export function playEnvelopeRustleSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const crinkle = i % 83 < 15 ? 1.55 : 0.65;
      data[i] = (Math.random() * 2 - 1) * env * crinkle * 0.48;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, now);
    filter.frequency.exponentialRampToValueAtTime(3600, now + duration);
    filter.Q.value = 1.3;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);

    // Warm pentatonic golden chime tail (C6 - E6 - G6)
    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      playTone(ctx, dest, {
        type: 'sine',
        freqStart: freq,
        startTime: now + 0.06 + idx * 0.055,
        duration: 0.45,
        peakGain: 0.1 - idx * 0.015,
        attack: 0.008,
      });
    });
  } catch {
    // non-blocking
  }
}

/**
 * 2. Chạm nhẹ bao lì xì (trước khi mở / chọn bao).
 */
export function playEnvelopeTapSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 920,
      freqEnd: 1380,
      startTime: now,
      duration: 0.09,
      peakGain: 0.12,
      attack: 0.005,
    });
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 1567.98,
      startTime: now + 0.03,
      duration: 0.18,
      peakGain: 0.075,
      attack: 0.006,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 3. Chuông gió lướt qua bao lì xì trên cành đào (có throttle chống ồn).
 */
export function playEnvelopeHoverChimeSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const nowMs = Date.now();
  if (nowMs - lastHoverChimeAt < 140) return;
  lastHoverChimeAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const pentatonic = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: freq,
      startTime: now,
      duration: 0.22,
      peakGain: 0.045,
      attack: 0.006,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 4. Âm thanh bút lông lướt trên giấy dó + ngân khánh ngọc khi Ông Đồ viết xong.
 */
export function playBrushStrokeSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const duration = 0.42;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const progress = i / bufferSize;
      const sweepEnv = Math.sin(progress * Math.PI) * (1 - progress * 0.22);
      data[i] = (Math.random() * 2 - 1) * sweepEnv * 0.45;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(780, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + duration * 0.65);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    source.start(now);

    // Subtle jade finishing note
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 880,
      startTime: now + 0.26,
      duration: 0.42,
      peakGain: 0.065,
      attack: 0.01,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 5. Gió xuân xào xạc qua tán đào kèm chuông gió lấp lánh.
 */
export function playWindGustSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const duration = 1.25;
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1180, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    source.start(now);

    // Windchime sparkles swept by the breeze
    [1318.51, 1567.98, 1760.0, 2093.0].forEach((freq, idx) => {
      playTone(ctx, dest, {
        type: 'sine',
        freqStart: freq,
        startTime: now + 0.16 + idx * 0.11,
        duration: 0.55,
        peakGain: 0.055,
        attack: 0.012,
      });
    });
  } catch {
    // non-blocking
  }
}

/**
 * 6. Chuông gió câu đối đỏ hai bên gốc đào (throttle nhẹ khi hover).
 */
export function playWindChimeSfx(muted?: boolean, force = false): void {
  if (!canPlaySfx(muted)) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastCoupletChimeAt < 280) return;
  lastCoupletChimeAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    [1174.66, 1567.98, 1760.0].forEach((freq, idx) => {
      playTone(ctx, dest, {
        type: 'sine',
        freqStart: freq,
        startTime: now + idx * 0.065,
        duration: 0.48,
        peakGain: 0.075 - idx * 0.012,
        attack: 0.006,
      });
    });
  } catch {
    // non-blocking
  }
}

/**
 * 7. Xóc ống quẻ tre + ngân chuông khánh (Thầy Luận Xuân).
 */
export function playFortuneShakeSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    // 4 crisp bamboo stick clacks
    const tapTimes = [0, 0.085, 0.165, 0.255];
    const tapFreqs = [620, 740, 680, 810];
    tapTimes.forEach((offset, idx) => {
      playTone(ctx, dest, {
        type: 'triangle',
        freqStart: tapFreqs[idx],
        freqEnd: 240,
        startTime: now + offset,
        duration: 0.065,
        peakGain: 0.18,
        attack: 0.003,
      });
    });

    // Resonant warm temple singing bowl after shake
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 523.25,
      startTime: now + 0.34,
      duration: 0.95,
      peakGain: 0.14,
      attack: 0.02,
    });
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 1046.5,
      startTime: now + 0.34,
      duration: 0.72,
      peakGain: 0.06,
      attack: 0.02,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 8. Chuông chùa đầu xuân (mở Thầy Luận Xuân hoặc chạm đồng hồ đếm ngược Giao thừa).
 */
export function playTempleBellSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 392.0,
      startTime: now,
      duration: 1.25,
      peakGain: 0.18,
      attack: 0.014,
    });
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 784.0,
      startTime: now,
      duration: 0.85,
      peakGain: 0.075,
      attack: 0.012,
    });
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 1176.0,
      startTime: now,
      duration: 0.42,
      peakGain: 0.04,
      attack: 0.006,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 9. Tiếng tiền xu rơi + chuông vui khi thêm sản phẩm/combo vào giỏ hàng.
 */
export function playAddToCartSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 987.77,
      startTime: now,
      duration: 0.16,
      peakGain: 0.14,
      attack: 0.005,
    });
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 1318.51,
      startTime: now + 0.075,
      duration: 0.28,
      peakGain: 0.15,
      attack: 0.005,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 10. Phách gỗ tăng / giảm số lượng.
 */
export function playStepTickSfx(up: boolean, muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: up ? 760 : 540,
      freqEnd: up ? 920 : 410,
      startTime: now,
      duration: 0.065,
      peakGain: 0.11,
      attack: 0.004,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 11. Đàn tranh gảy lên (thích/lưu) hoặc gảy trầm nhẹ (bỏ thích/bỏ lưu).
 */
export function playFavoriteSfx(added: boolean, muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const notes = added ? [659.25, 987.77, 1318.51] : [659.25, 493.88];
    notes.forEach((freq, idx) => {
      playTone(ctx, dest, {
        type: 'triangle',
        freqStart: freq,
        startTime: now + idx * 0.055,
        duration: added ? 0.34 : 0.2,
        peakGain: added ? 0.11 : 0.08,
        attack: 0.006,
      });
    });
  } catch {
    // non-blocking
  }
}

/**
 * 12. Pháo Tết tí tách vui tai (burst nhẹ, dễ chịu).
 */
export function playFirecrackerPopSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const popOffsets = [0, 0.07, 0.15, 0.21, 0.31, 0.39];

    popOffsets.forEach((offset, idx) => {
      const start = now + offset;
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, 0.055);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(900 + (idx % 3) * 550, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.24 - idx * 0.015, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.05);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      source.start(start);
    });

    // Cheerful sparkle chime after pops
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 1567.98,
      freqEnd: 2093.0,
      startTime: now + 0.38,
      duration: 0.34,
      peakGain: 0.09,
      attack: 0.008,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 13. Khúc khải hoàn Tết ngũ cung (đặt hàng COD thành công).
 */
export function playOrderCelebrationSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    melody.forEach((freq, idx) => {
      playTone(ctx, dest, {
        type: 'triangle',
        freqStart: freq,
        startTime: now + idx * 0.09,
        duration: 0.52,
        peakGain: 0.14,
        attack: 0.008,
      });
    });
    playFirecrackerPopSfx(muted);
  } catch {
    // non-blocking
  }
}

/**
 * 14. Khánh ngọc nhẹ khi mở cửa sổ / giỏ hàng / tìm kiếm / khung chat.
 */
export function playModalOpenSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 783.99,
      freqEnd: 1046.5,
      startTime: now,
      duration: 0.18,
      peakGain: 0.08,
      attack: 0.006,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 15. Tiếng gửi / nhận tin nhắn trợ lý chọn quà.
 */
export function playChatSendSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 580,
      freqEnd: 920,
      startTime: now,
      duration: 0.11,
      peakGain: 0.1,
      attack: 0.004,
    });
  } catch {
    // non-blocking
  }
}

export function playChatReceiveSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 880,
      startTime: now,
      duration: 0.2,
      peakGain: 0.085,
      attack: 0.008,
    });
    playTone(ctx, dest, {
      type: 'sine',
      freqStart: 1174.66,
      startTime: now + 0.08,
      duration: 0.28,
      peakGain: 0.09,
      attack: 0.008,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 16. Gõ phách gỗ nhẹ cho chuyển trang / tab điều hướng.
 */
export function playNavWoodClickSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const nowMs = Date.now();
  if (nowMs - lastGenericClickAt < 55) return;
  lastGenericClickAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 640,
      freqEnd: 290,
      startTime: now,
      duration: 0.048,
      peakGain: 0.085,
      attack: 0.003,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 17. Tiếng gỗ rất nhẹ cho nút bấm phụ / tab chung (không gây chói tai).
 */
export function playSoftButtonClickSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const nowMs = Date.now();
  if (nowMs - lastGenericClickAt < 120) return;
  lastGenericClickAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx, false);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 520,
      freqEnd: 260,
      startTime: now,
      duration: 0.04,
      peakGain: 0.055,
      attack: 0.002,
    });
  } catch {
    // non-blocking
  }
}

/**
 * 18. Tiếng gõ gỗ trầm khi xóa / đặt lại.
 */
export function playSoftRemoveSfx(muted?: boolean): void {
  if (!canPlaySfx(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const dest = getSfxDestination(ctx);
    const now = ctx.currentTime;
    playTone(ctx, dest, {
      type: 'triangle',
      freqStart: 360,
      freqEnd: 170,
      startTime: now,
      duration: 0.09,
      peakGain: 0.11,
      attack: 0.004,
    });
  } catch {
    // non-blocking
  }
}

export interface SfxPreviewItem {
  id: string;
  label: string;
  hint: string;
  play: () => void;
}

export const SFX_PREVIEW_LIST: SfxPreviewItem[] = [
  {
    id: 'wind',
    label: 'Gió xuân',
    hint: 'Nút thổi gió & cành đào',
    play: () => playWindGustSfx(false),
  },
  {
    id: 'envelope',
    label: 'Bao lì xì',
    hint: 'Mở bao lì xì trên cây',
    play: () => playEnvelopeRustleSfx(false),
  },
  {
    id: 'brush',
    label: 'Bút Ông Đồ',
    hint: 'Hoàn thành nét chữ thư pháp',
    play: () => playBrushStrokeSfx(false),
  },
  {
    id: 'fortune',
    label: 'Xóc quẻ',
    hint: 'Luận xuân cùng Thầy',
    play: () => playFortuneShakeSfx(false),
  },
  {
    id: 'bell',
    label: 'Chuông chùa',
    hint: 'Đếm ngược & mở quẻ',
    play: () => playTempleBellSfx(false),
  },
  {
    id: 'cart',
    label: 'Giỏ hàng',
    hint: 'Thêm combo & tiền xu',
    play: () => playAddToCartSfx(false),
  },
  {
    id: 'favorite',
    label: 'Đàn tranh',
    hint: 'Thích & lưu câu đối',
    play: () => playFavoriteSfx(true, false),
  },
  {
    id: 'firecracker',
    label: 'Pháo xuân',
    hint: 'Đặt hàng & lì xì mẫu',
    play: () => playFirecrackerPopSfx(false),
  },
];

export function startWebAudioPentatonicFallback(track: TetMusicTrack, volume: number): void {
  stopWebAudioPentatonicFallback();
  const ctx = getAudioContext();
  if (!ctx) return;

  fallbackGainNode = ctx.createGain();
  fallbackGainNode.gain.value = volume <= 0 ? 0 : Math.min(0.3, volume * 0.24);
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
    const target = volume <= 0 ? 0 : Math.min(0.3, volume * 0.24);
    fallbackGainNode.gain.setValueAtTime(target, sharedCtx.currentTime);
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
