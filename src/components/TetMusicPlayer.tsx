import { useCallback, useEffect, useRef, useState } from 'react';
import {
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
 * Trình phát nhạc nền Tết thu gọn góc dưới bên phải (KHÔNG tự động phát khi mở trang).
 * - Sử dụng YouTube IFrame Player API với khung iframe ẩn hoàn toàn khỏi giao diện.
 * - Nếu video bị chặn nhúng hoặc mất kết nối: tự động chuyển sang bài kế tiếp hoặc phát nguồn dự phòng.
 */
export function TetMusicPlayer({
  volume,
  onVolumeChange,
  sfxMuted,
  onToggleSfxMute,
}: TetMusicPlayerProps) {
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [usingFallback, setUsingFallback] = useState(false);

  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const ytFailedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const trackIndexRef = useRef(trackIndex);
  trackIndexRef.current = trackIndex;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const consecutiveErrorsRef = useRef(0);

  const currentTrack = TET_PLAYLIST[trackIndex] ?? TET_PLAYLIST[0];

  const startBackupAudio = useCallback(async (idx: number) => {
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
        audioEl.volume = volumeRef.current;
        await audioEl.play();
        setUsingFallback(true);
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to pentatonic synth
      }
    }

    startWebAudioPentatonicFallback(track, volumeRef.current);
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
            event.target.setVolume(Math.round(volumeRef.current * 100));
            if (isPlayingRef.current && !ytFailedRef.current) {
              const targetTrack = TET_PLAYLIST[trackIndexRef.current] ?? TET_PLAYLIST[0];
              event.target.loadVideoById(targetTrack.videoId);
            }
          },
          onStateChange: (event) => {
            const playingState = YT.PlayerState?.PLAYING ?? 1;
            const endedState = YT.PlayerState?.ENDED ?? 0;

            if (event.data === playingState) {
              consecutiveErrorsRef.current = 0;
              setUsingFallback(false);
            } else if (event.data === endedState && isPlayingRef.current) {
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
      if (autoplayIfStarting && isPlayingRef.current) {
        void startBackupAudio(trackIndexRef.current);
      }
    }
  }, [startBackupAudio]);

  // Clean up audio & YouTube instance on unmount
  useEffect(() => {
    return () => {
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
  }, []);

  // Sync volume slider across YouTube player, backup audio, and Web Audio fallback
  useEffect(() => {
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(volume * 100));
      } catch {
        // ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    setWebAudioFallbackVolume(volume);
  }, [volume]);

  const playTrackAt = (idx: number, reloadVideo = false) => {
    const track = TET_PLAYLIST[idx] ?? TET_PLAYLIST[0];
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
      pauseAllAudio();
    } else {
      consecutiveErrorsRef.current = 0;
      playTrackAt(trackIndex, false);
    }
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
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40"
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
          if (isPlaying && usingFallback) {
            startWebAudioPentatonicFallback(currentTrack, volume);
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
            onClick={() => {
              setExpanded(true);
              void ensureYouTubeInitialized(false);
            }}
            aria-expanded="false"
            aria-label="Mở rộng trình phát nhạc Tết"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-[#F9E7A5] hover:bg-white/10 transition-colors whitespace-nowrap min-h-[32px] sm:min-h-[36px] cursor-pointer"
          >
            <Music2 className="w-3.5 h-3.5 text-[#E8CA68]" aria-hidden="true" />
            <span className="max-w-[104px] sm:max-w-[132px] truncate">
              {isPlaying ? currentTrack.title : 'Nhạc Tết'}
            </span>
            <ChevronUp className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="w-[292px] sm:w-[314px] rounded-2xl bg-[#4A0B17]/95 border border-[#D4AF37]/85 shadow-[0_18px_40px_rgba(18,3,6,0.8)] p-3.5 text-[#FFF6E5] backdrop-blur-xs space-y-3">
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
              onClick={onToggleSfxMute}
              aria-label={sfxMuted ? 'Bật âm thanh tương tác' : 'Tắt âm thanh tương tác'}
              title={sfxMuted ? 'Âm thanh tương tác: Đang tắt' : 'Âm thanh tương tác: Đang bật'}
              className={`p-2 rounded-xl border text-xs transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer ${
                sfxMuted
                  ? 'bg-white/5 border-[#D4AF37]/25 text-[#FFF6E5]/55'
                  : 'bg-[#8C1D2B] border-[#D4AF37]/70 text-[#F9E7A5]'
              }`}
            >
              {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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
                value={Math.round(volume * 100)}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                className="flex-1 accent-[#D4AF37] h-1.5 cursor-pointer"
              />
              <span className="text-[11px] text-[#F5DE93] tabular-nums w-8 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <p className="text-[10px] text-[#FFF6E5]/60 flex items-center justify-between">
              <span>Âm tương tác: {sfxMuted ? 'Đang tắt' : 'Đang bật'}</span>
              <span>{usingFallback ? 'Nhạc dự phòng' : 'YouTube Audio'}</span>
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
