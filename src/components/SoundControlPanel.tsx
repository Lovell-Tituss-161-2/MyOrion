import { useEffect, useRef, useState } from 'react';
import { BellOff, BellRing, Play, Volume2, VolumeX, X } from 'lucide-react';
import {
  playModalOpenSfx,
  playNavWoodClickSfx,
  playSoftRemoveSfx,
  SFX_PREVIEW_LIST,
  setSfxRuntimeState,
} from '../utils/soundEngine';

interface SoundControlPanelProps {
  sfxMuted: boolean;
  sfxVolume: number;
  onToggleSfxMute: () => void;
  onSfxVolumeChange: (volume: number) => void;
}

/**
 * Bảng điều khiển Âm thanh tương tác (SFX) rõ ràng ngay trên Header:
 * - Phân biệt hẳn với Nhạc nền Tết góc dưới bên phải.
 * - Có công tắc Bật/Tắt, thanh trượt Âm lượng hiệu ứng và bảng Nghe thử 8 âm Tết.
 */
export function SoundControlPanel({
  sfxMuted,
  sfxVolume,
  onToggleSfxMute,
  onSfxVolumeChange,
}: SoundControlPanelProps) {
  const [open, setOpen] = useState(false);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const isAudible = !sfxMuted && sfxVolume > 0;

  const handleTogglePanel = () => {
    const next = !open;
    if (next && isAudible) playModalOpenSfx();
    setOpen(next);
  };

  const handleToggleMute = () => {
    const willBeMuted = !sfxMuted;
    setSfxRuntimeState(willBeMuted, sfxVolume);
    onToggleSfxMute();
    if (!willBeMuted && sfxVolume > 0) {
      playNavWoodClickSfx(false);
    }
  };

  const handlePreview = (id: string, playFn: () => void) => {
    // Auto-enable volume slightly if user tries to preview while muted
    if (sfxMuted) {
      setSfxRuntimeState(false, Math.max(0.5, sfxVolume));
      onToggleSfxMute();
    } else if (sfxVolume <= 0) {
      setSfxRuntimeState(false, 0.78);
      onSfxVolumeChange(0.78);
    }
    playFn();
    setActivePreviewId(id);
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = window.setTimeout(() => {
      setActivePreviewId(null);
    }, 650);
  };

  return (
    <div ref={containerRef} className="relative" data-sfx-container="panel">
      <button
        type="button"
        data-sfx="custom"
        onClick={handleTogglePanel}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          isAudible
            ? 'Mở bảng âm thanh tương tác (đang bật)'
            : 'Mở bảng âm thanh tương tác (đang tắt)'
        }
        title="Âm thanh tương tác (Gió xuân, lì xì, bút Ông Đồ, xóc quẻ, giỏ hàng...)"
        className={`relative inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition-all sm:min-w-[38px] sm:min-h-[38px] cursor-pointer whitespace-nowrap ${
          isAudible
            ? 'bg-[#4B0B17]/80 border-[#D4AF37]/70 text-[#F5DE93] hover:border-[#F5DE93] hover:bg-[#5F1120]'
            : 'bg-[#3D0913]/70 border-[#D4AF37]/30 text-[#FFF6E5]/60 hover:text-[#FFF6E5] hover:border-[#D4AF37]/60'
        }`}
      >
        {isAudible ? (
          <>
            <Volume2 className="w-4 h-4 sm:hidden shrink-0 text-[#E8CA68]" aria-hidden="true" />
            <BellRing className="hidden sm:block w-4 h-4 shrink-0 text-[#E8CA68]" aria-hidden="true" />
          </>
        ) : (
          <>
            <VolumeX className="w-4 h-4 sm:hidden shrink-0" aria-hidden="true" />
            <BellOff className="hidden sm:block w-4 h-4 shrink-0" aria-hidden="true" />
          </>
        )}
        <span className="hidden xl:inline text-xs font-semibold">
          Hiệu ứng
        </span>
        <span
          aria-hidden="true"
          className={`hidden sm:inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
            isAudible
              ? 'bg-[#FDE8A2] shadow-[0_0_6px_rgba(253,232,162,0.85)]'
              : 'bg-[#FFF6E5]/30'
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Cài đặt âm thanh tương tác"
          data-testid="sfx-control-panel"
          className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-[64px] sm:top-[calc(100%+10px)] sm:w-[324px] z-50 rounded-2xl bg-[#4A0B17]/98 border border-[#D4AF37]/85 shadow-[0_22px_50px_rgba(18,3,6,0.88)] p-4 text-[#FFF6E5] backdrop-blur-sm"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#D4AF37]/25">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8CA68]">
                Hiệu ứng Tết · SFX
              </p>
              <h3 className="mt-0.5 font-display text-base font-bold text-[#FFF6E5]">
                Âm thanh tương tác
              </h3>
              <p className="text-[11px] text-[#FFF6E5]/70 leading-snug mt-0.5">
                Phát khi mở lì xì, thổi gió xuân, viết chữ, xóc quẻ, thêm giỏ hàng &amp; chạm câu đối.
              </p>
            </div>
            <button
              type="button"
              data-sfx="custom"
              onClick={() => {
                if (isAudible) playSoftRemoveSfx();
                setOpen(false);
              }}
              aria-label="Đóng bảng âm thanh tương tác"
              className="p-1.5 rounded-lg text-[#FFF6E5]/75 hover:bg-white/10 hover:text-[#F5DE93] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Master toggle + volume */}
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#FFF6E5]">
                Trạng thái hiệu ứng
              </span>
              <button
                type="button"
                data-sfx="custom"
                data-testid="sfx-master-toggle"
                onClick={handleToggleMute}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  isAudible
                    ? 'tet-gold-btn border-[#F5DE93]/90 text-[#3E1218]'
                    : 'bg-white/8 border-[#D4AF37]/30 text-[#FFF6E5]/75 hover:bg-white/14'
                }`}
              >
                {isAudible ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đang bật</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đang tắt</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="sfx-volume-slider"
                className="text-[11px] text-[#FFF6E5]/78 shrink-0"
              >
                Âm lượng
              </label>
              <input
                id="sfx-volume-slider"
                type="range"
                min={0}
                max={100}
                value={sfxMuted ? 0 : Math.round(sfxVolume * 100)}
                onChange={(e) => {
                  const nextVol = Number(e.target.value) / 100;
                  if (nextVol > 0 && sfxMuted) {
                    setSfxRuntimeState(false, nextVol);
                    onToggleSfxMute();
                  } else {
                    setSfxRuntimeState(sfxMuted, nextVol);
                  }
                  onSfxVolumeChange(nextVol);
                }}
                onPointerUp={() => {
                  if (sfxVolume > 0 && !sfxMuted) playNavWoodClickSfx(false);
                }}
                className="flex-1 accent-[#D4AF37] h-1.5 cursor-pointer"
              />
              <span className="text-[11px] font-semibold text-[#F5DE93] tabular-nums w-8 text-right">
                {sfxMuted ? '0%' : `${Math.round(sfxVolume * 100)}%`}
              </span>
            </div>
          </div>

          {/* Interactive preview soundboard */}
          <div className="mt-3.5 pt-3 border-t border-[#D4AF37]/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[#F5DE93]">
                Nghe thử nhanh ({SFX_PREVIEW_LIST.length} âm Tết)
              </span>
              <span className="text-[10px] text-[#FFF6E5]/55">Chạm để phát</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SFX_PREVIEW_LIST.map((item) => {
                const active = activePreviewId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-sfx="custom"
                    onClick={() => handlePreview(item.id, item.play)}
                    title={item.hint}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#8C1D2B] border-[#FDE8A2] text-[#FDE8A2] scale-[0.98]'
                        : 'bg-white/6 border-[#D4AF37]/28 text-[#FFF6E5]/92 hover:bg-white/12 hover:border-[#D4AF37]/65'
                    }`}
                  >
                    <Play
                      className={`w-3 h-3 shrink-0 ${
                        active ? 'text-[#FDE8A2]' : 'text-[#E8CA68]/85'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold leading-tight truncate">
                        {item.label}
                      </span>
                      <span className="block text-[9px] text-[#FFF6E5]/55 leading-tight truncate">
                        {item.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clarification footer */}
          <p className="mt-3 pt-2.5 border-t border-[#D4AF37]/20 text-[10px] text-[#FFF6E5]/60 leading-relaxed">
            Nhạc nền Tết được bật/tắt riêng ở thanh <strong className="text-[#F5DE93]">Nhạc Tết</strong> góc dưới bên phải.
          </p>
        </div>
      )}
    </div>
  );
}
