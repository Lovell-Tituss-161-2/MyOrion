import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BellOff,
  BellRing,
  ChevronDown,
  ChevronUp,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatTrackArtistLabel,
  getNextTrackIndex,
  TET_PLAYLIST,
} from '../data/audioTracks';
import {
  setWebAudioFallbackVolume,
  startWebAudioPentatonicFallback,
  stopWebAudioPentatonicFallback,
} from '../utils/soundEngine';

interface TetMusicPlayerProps {
  volume: number;
  onVolumeChange: (volume: number) => void;
  sfxMuted: boolean;
  onToggleSfxMute: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo?: () => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  setVolume: (volume: number) => void;
  mute?: () => void;
  unMute?: () => void;
  destroy?: () => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement,
    options: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTGlobal | null> | null = null;

function loadYouTubeIframeApi(): Promise<YTGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (yt: YTGlobal | null) => {
      if (settled) return;
      settled = true;
      resolve(yt);
    };

    const timeout = window.setTimeout(() => {
      finish(window.YT?.Player ? window.YT : null);
    }, 5500);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      prevCallback?.();
      finish(window.YT?.Player ? window.YT : null);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        finish(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

/**
 * Trình phát nhạc nền Tết thu gọn góc dưới bên phải (tự động phát khi mở trang;
 * nếu trình duyệt chặn autoplay, tự kích hoạt ở lần chạm/phím đầu tiên của người dùng).
 * - Sử dụng YouTube IFrame Player API với khung iframe ẩn hoàn toàn khỏi giao diện.
 * - Nút loa tắt/bật thực sự mute nhạc nền trên cả YouTube, HTML5 audio và nhạc dự phòng.
 */
export function TetMusicPlayer({
  volume,
  onVolumeChange,
  sfxMuted,
  onToggleSfxMute,
}: TetMusicPlayerProps) {
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [musicMuted, setMusicMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [usingFallback, setUsingFallback] = useState(false);

  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const ytFailedRef = useRef(false);
  const ytActuallyPlayingRef = useRef(false);
  const userPausedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const musicMutedRef = useRef(musicMuted);
  musicMutedRef.current = musicMuted;
  const usingFallbackRef = useRef(usingFallback);
  usingFallbackRef.current = usingFallback;
  const trackIndexRef = useRef(trackIndex);
  trackIndexRef.current = trackIndex;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const consecutiveErrorsRef = useRef(0);

  const effectiveVolume = musicMuted ? 0 : volume;
  const effectiveVolumeRef = useRef(effectiveVolume);
  effectiveVolumeRef.current = effectiveVolume;

  const currentTrack = TET_PLAYLIST[trackIndex] ?? TET_PLAYLIST[0];

  const applyVolumeAndMute = useCallback((vol: number, muted: boolean) => {
    const outVol = muted ? 0 : Math.max(0, Math.min(1, vol));
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        if (muted || outVol === 0) {
          ytPlayerRef.current.mute?.();
          ytPlayerRef.current.setVolume(0);
        } else {
          ytPlayerRef.current.unMute?.();
          ytPlayerRef.current.setVolume(Math.round(outVol * 100));
        }
      } catch {
        // ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.muted = muted || outVol === 0;
      audioRef.current.volume = outVol;
    }
    setWebAudioFallbackVolume(outVol);
  }, []);

  const startBackupAudio = useCallback(async (idx: number) => {
    if (userPausedRef.current) return;
    const track = TET_PLAYLIST[idx] ?? TET_PLAYLIST[0];
    stopWebAudioPentatonicFallback();
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }

    const audioEl = audioRef.current;
    if (audioEl) {
      try {
        if (!audioEl.src.endsWith(track.fallbackAudioUrl)) {
          audioEl.src = track.fallbackAudioUrl;
        }
        audioEl.muted = musicMutedRef.current || volumeRef.current <= 0;
        audioEl.volume = effectiveVolumeRef.current;
        await audioEl.play();
        setUsingFallback(true);
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to pentatonic synth
      }
    }

    startWebAudioPentatonicFallback(track, effectiveVolumeRef.current);
    setUsingFallback(true);
    setIsPlaying(true);
  }, []);

  const pauseAllAudio = useCallback(() => {
    stopWebAudioPentatonicFallback();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }
    setIsPlaying(false);
  }, []);

  const ytInitializingRef = useRef(false);

  const ensureYouTubeInitialized = useCallback(async (autoplayIfStarting = false) => {
    if (ytReadyRef.current || ytFailedRef.current || ytInitializingRef.current) return;
    ytInitializingRef.current = true;

    const YT = await loadYouTubeIframeApi();
    if (!YT?.Player || !ytMountRef.current) {
      ytFailedRef.current = true;
      ytInitializingRef.current = false;
      if (autoplayIfStarting && isPlayingRef.current) {
        void startBackupAudio(trackIndexRef.current);
      }
      return;
    }

    try {
      const initialTrack = TET_PLAYLIST[trackIndexRef.current] ?? TET_PLAYLIST[0];
      ytPlayerRef.current = new YT.Player(ytMountRef.current, {
        height: '1',
        width: '1',
        videoId: initialTrack.videoId,
        playerVars: {
          autoplay: autoplayIfStarting ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            ytReadyRef.current = true;
            ytInitializingRef.current = false;
            applyVolumeAndMute(volumeRef.current, musicMutedRef.current);
            if (isPlayingRef.current && !userPausedRef.current && !ytFailedRef.current) {
              const targetTrack = TET_PLAYLIST[trackIndexRef.current] ?? TET_PLAYLIST[0];
              event.target.loadVideoById(targetTrack.videoId);
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            const playingState = YT.PlayerState?.PLAYING ?? 1;
            const pausedState = YT.PlayerState?.PAUSED ?? 2;
            const endedState = YT.PlayerState?.ENDED ?? 0;

            if (event.data === playingState) {
              ytActuallyPlayingRef.current = true;
              consecutiveErrorsRef.current = 0;
              setUsingFallback(false);
              applyVolumeAndMute(volumeRef.current, musicMutedRef.current);
            } else if (event.data === pausedState) {
              ytActuallyPlayingRef.current = false;
            } else if (event.data === endedState && isPlayingRef.current && !userPausedRef.current) {
              ytActuallyPlayingRef.current = false;
              const nextIdx = getNextTrackIndex(trackIndexRef.current, 1);
              setTrackIndex(nextIdx);
              const nextTrack = TET_PLAYLIST[nextIdx] ?? TET_PLAYLIST[0];
              event.target.loadVideoById(nextTrack.videoId);
            }
          },
          onError: (event) => {
            consecutiveErrorsRef.current += 1;
            if (!isPlayingRef.current) return;

            if (consecutiveErrorsRef.current < TET_PLAYLIST.length) {
              const nextIdx = getNextTrackIndex(trackIndexRef.current, 1);
              setTrackIndex(nextIdx);
              const nextTrack = TET_PLAYLIST[nextIdx] ?? TET_PLAYLIST[0];
              try {
                event.target.loadVideoById(nextTrack.videoId);
              } catch {
                ytFailedRef.current = true;
                void startBackupAudio(nextIdx);
              }
            } else {
              ytFailedRef.current = true;
              void startBackupAudio(trackIndexRef.current);
            }
          },
        },
      });
    } catch {
      ytFailedRef.current = true;
      ytInitializingRef.current = false;
      if (autoplayIfStarting && isPlayingRef.current && !userPausedRef.current) {
        void startBackupAudio(trackIndexRef.current);
      }
    }
  }, [applyVolumeAndMute, startBackupAudio]);

  // Auto-start background music on page load; if browser autoplay policy blocks sound
  // until a user gesture, resume automatically on the very first interaction.
  useEffect(() => {
    void ensureYouTubeInitialized(true);

    const handleFirstInteraction = (evt: Event) => {
      const target = evt.target as HTMLElement | null;
      if (target?.closest('[data-testid="tet-music-player"]')) return;
      if (userPausedRef.current || !isPlayingRef.current) return;
      if (!ytFailedRef.current && ytReadyRef.current && ytPlayerRef.current) {
        if (!ytActuallyPlayingRef.current) {
          try {
            applyVolumeAndMute(volumeRef.current, musicMutedRef.current);
            ytPlayerRef.current.playVideo();
          } catch {
            // ignore
          }
        }
      } else if (!ytFailedRef.current && !ytReadyRef.current) {
        void ensureYouTubeInitialized(true);
      } else if (usingFallbackRef.current && audioRef.current?.paused) {
        void startBackupAudio(trackIndexRef.current);
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, capture: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, { capture: true });
      window.removeEventListener('keydown', handleFirstInteraction, { capture: true });
      stopWebAudioPentatonicFallback();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // ignore
      }
    };
  }, [applyVolumeAndMute, ensureYouTubeInitialized, startBackupAudio]);

  // Sync volume slider & mute state across YouTube player, backup audio, and Web Audio fallback
  useEffect(() => {
    applyVolumeAndMute(volume, musicMuted);
  }, [volume, musicMuted, applyVolumeAndMute]);

  const playTrackAt = (idx: number, reloadVideo = false) => {
    const track = TET_PLAYLIST[idx] ?? TET_PLAYLIST[0];
    userPausedRef.current = false;
    stopWebAudioPentatonicFallback();
    if (audioRef.current) {
      audioRef.current.pause();
    }

    if (!ytFailedRef.current && ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(volumeRef.current * 100));
        if (reloadVideo) {
          ytPlayerRef.current.loadVideoById(track.videoId);
        } else {
          ytPlayerRef.current.playVideo();
        }
        setUsingFallback(false);
        setIsPlaying(true);
        return;
      } catch {
        ytFailedRef.current = true;
      }
    }

    // Lazy-load YouTube IFrame API on first user play click, with backup safety net
    if (!ytFailedRef.current && !ytReadyRef.current) {
      setIsPlaying(true);
      void ensureYouTubeInitialized(true);
      window.setTimeout(() => {
        if (isPlayingRef.current && !ytReadyRef.current) {
          void startBackupAudio(idx);
        }
      }, 2600);
      return;
    }

    void startBackupAudio(idx);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      userPausedRef.current = true;
      pauseAllAudio();
    } else {
      userPausedRef.current = false;
      consecutiveErrorsRef.current = 0;
      playTrackAt(trackIndex, false);
    }
  };

  const handleToggleMusicMute = () => {
    setMusicMuted((prev) => {
      const next = !prev;
      applyVolumeAndMute(volumeRef.current, next);
      return next;
    });
  };

  const handleSelectTrack = (delta: number) => {
    const nextIdx = getNextTrackIndex(trackIndex, delta);
    const nextTrack = TET_PLAYLIST[nextIdx] ?? TET_PLAYLIST[0];
    consecutiveErrorsRef.current = 0;
    setTrackIndex(nextIdx);

    if (isPlaying) {
      if (usingFallback || ytFailedRef.current) {
        void startBackupAudio(nextIdx);
      } else {
        playTrackAt(nextIdx, true);
      }
    } else if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.cueVideoById(nextTrack.videoId);
      } catch {
        // ignore cue failures while paused
      }
    }
  };

  return (
    <aside
      aria-label="Trình phát nhạc Tết"
      data-testid="tet-music-player"
      data-sfx-container="music"
      className="fixed bottom-2.5 right-2.5 sm:bottom-5 sm:right-5 z-40"
    >
      {/* Hidden off-screen YouTube IFrame container (never visible to the user) */}
      <div
        aria-hidden="true"
        data-testid="yt-hidden-player-host"
        className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none overflow-hidden"
      >
        <div ref={ytMountRef} />
      </div>

      {/* Local audio element kept strictly as resilient backup when YouTube embed is blocked/offline */}
      <audio
        ref={audioRef}
        src={currentTrack.fallbackAudioUrl}
        preload="none"
        loop
        onError={() => {
          if (isPlaying && usingFallback && !userPausedRef.current) {
            startWebAudioPentatonicFallback(currentTrack, effectiveVolume);
          }
        }}
      />

      {!expanded ? (
        <div className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-[#4E0C18]/95 border border-[#D4AF37]/80 shadow-[0_12px_30px_rgba(18,3,6,0.72)] p-1 text-[#FFF6E5] backdrop-blur-xs">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng nhạc Tết' : 'Phát nhạc nền Tết'}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl tet-gold-btn text-[#3E1218] hover:brightness-105 transition-all cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleMusicMute}
            aria-label={musicMuted || volume === 0 ? 'Bật tiếng nhạc nền' : 'Tắt tiếng nhạc nền'}
            title={musicMuted || volume === 0 ? 'Đang tắt tiếng' : 'Tắt tiếng nhạc nền'}
            className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              musicMuted || volume === 0
                ? 'bg-white/8 border-[#D4AF37]/30 text-[#FFF6E5]/60'
                : 'bg-[#8C1D2B]/90 border-[#D4AF37]/60 text-[#F9E7A5] hover:bg-[#A12333]'
            }`}
          >
            {musicMuted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              void ensureYouTubeInitialized(false);
            }}
            aria-expanded="false"
            aria-label="Mở rộng trình phát nhạc Tết"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-[#F9E7A5] hover:bg-white/10 transition-colors whitespace-nowrap min-h-[32px] sm:min-h-[36px] cursor-pointer"
          >
            <Music2 className="w-3.5 h-3.5 text-[#E8CA68]" aria-hidden="true" />
            <span className="max-w-[78px] sm:max-w-[128px] truncate">
              {isPlaying ? currentTrack.title : 'Nhạc Tết'}
            </span>
            <ChevronUp className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="w-[calc(100vw-20px)] max-w-[314px] rounded-2xl bg-[#4A0B17]/95 border border-[#D4AF37]/85 shadow-[0_18px_40px_rgba(18,3,6,0.8)] p-3.5 text-[#FFF6E5] backdrop-blur-xs space-y-3">
          {/* Top header + collapse */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8CA68]">
                Nhạc Xuân 2027 · {trackIndex + 1}/{TET_PLAYLIST.length}
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-[#FFF6E5] truncate">
                {currentTrack.title}
              </p>
              <p className="text-[11px] text-[#FFF6E5]/70 truncate">
                {formatTrackArtistLabel(currentTrack)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-expanded="true"
              aria-label="Thu gọn trình phát nhạc"
              className="p-1.5 rounded-lg text-[#FFF6E5]/80 hover:bg-white/10 hover:text-[#F5DE93] transition-colors min-w-[34px] min-h-[34px] flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#D4AF37]/25">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectTrack(-1)}
                aria-label="Bài trước"
                className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-[#D4AF37]/30 text-[#FFF6E5] transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Tạm dừng nhạc Tết' : 'Phát nhạc Tết'}
                className="px-3.5 py-2 rounded-xl tet-gold-btn text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px] cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tạm dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Phát nhạc</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleSelectTrack(1)}
                aria-label="Bài tiếp theo"
                className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-[#D4AF37]/30 text-[#FFF6E5] transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleMusicMute}
              aria-label={musicMuted || volume === 0 ? 'Bật tiếng nhạc nền' : 'Tắt tiếng nhạc nền'}
              title={musicMuted || volume === 0 ? 'Nhạc nền: Đang tắt tiếng' : 'Tắt tiếng nhạc nền'}
              className={`p-2 rounded-xl border text-xs transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer ${
                musicMuted || volume === 0
                  ? 'bg-white/5 border-[#D4AF37]/25 text-[#FFF6E5]/55'
                  : 'bg-[#8C1D2B] border-[#D4AF37]/70 text-[#F9E7A5]'
              }`}
            >
              {musicMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Volume slider & global SFX / audio source note */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <label htmlFor="tet-music-volume" className="text-[11px] text-[#FFF6E5]/75 shrink-0">
                Âm lượng
              </label>
              <input
                id="tet-music-volume"
                type="range"
                min={0}
                max={100}
                value={musicMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => {
                  const nextVol = Number(e.target.value) / 100;
                  if (nextVol > 0 && musicMuted) setMusicMuted(false);
                  onVolumeChange(nextVol);
                }}
                className="flex-1 accent-[#D4AF37] h-1.5 cursor-pointer"
              />
              <span className="text-[11px] text-[#F5DE93] tabular-nums w-8 text-right">
                {musicMuted ? '0%' : `${Math.round(volume * 100)}%`}
              </span>
            </div>
            <div className="pt-2 mt-1 border-t border-[#D4AF37]/20 flex items-center justify-between gap-2">
              <button
                type="button"
                data-sfx="custom"
                onClick={onToggleSfxMute}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold min-h-[34px] transition-colors cursor-pointer ${
                  sfxMuted
                    ? 'bg-white/5 border-[#D4AF37]/25 text-[#FFF6E5]/60 hover:text-[#FFF6E5]'
                    : 'bg-[#8C1D2B]/80 border-[#D4AF37]/55 text-[#FDE8A2] hover:bg-[#A12333]'
                }`}
              >
                {sfxMuted ? (
                  <BellOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <BellRing className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>Âm tương tác: {sfxMuted ? 'Tắt' : 'Bật'}</span>
              </button>
              <span className="text-[10px] text-[#FFF6E5]/55">
                {usingFallback ? 'Nhạc dự phòng' : 'YouTube Audio'}
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
