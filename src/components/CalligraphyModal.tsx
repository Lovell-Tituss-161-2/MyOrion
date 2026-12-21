import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookmarkCheck, Download, Gift, RefreshCw, Sparkles, X } from 'lucide-react';
import { QUICK_CALLIGRAPHY_CHIPS } from '../data/calligraphyMapping';
import { saveCalligraphyHistory } from '../services/firestoreService';
import { requestCalligraphyReading } from '../services/tetAiService';
import type { CalligraphyInputMode, CalligraphyItem, ComboLine } from '../types/campaign';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';
import { matchCalligraphyRuleBased } from '../utils/calligraphyMatcher';

interface CalligraphyModalProps {
  isOpen: boolean;
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  items: CalligraphyItem[];
  onCompleteCalligraphy?: (label: string) => void;
  onCreateQrFromWish?: (prefill: { recipientName?: string; message: string }) => void;
  onSaveCalligraphyToAccount?: (payload: {
    character: string;
    reading: string;
    meaning: string;
    blessing: string;
    comboLine: ComboLine;
    recipientName?: string;
  }) => Promise<void>;
}

interface CalligraphyResult {
  character: string;
  reading: string;
  meaning: string;
  blessing: string;
  comboLine: ComboLine;
  source: 'rule_based' | 'gemini';
  inputMode: CalligraphyInputMode;
  selectedChip?: string;
  recipientName?: string;
  wishText?: string;
}

const DEFAULT_RESULT: CalligraphyResult = (() => {
  const m = matchCalligraphyRuleBased({ inputMode: 'chip', selectedChip: 'Phúc' });
  return {
    character: m.entry.character,
    reading: m.entry.reading,
    meaning: m.meaning,
    blessing: m.blessing,
    comboLine: m.comboLine,
    source: 'rule_based',
    inputMode: 'chip',
    selectedChip: 'Phúc',
  };
})();

export function CalligraphyModal({
  isOpen,
  originRect,
  onClose,
  onCompleteCalligraphy,
  onCreateQrFromWish,
  onSaveCalligraphyToAccount,
}: CalligraphyModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [inputMode, setInputMode] = useState<CalligraphyInputMode>('chip');
  const [selectedChip, setSelectedChip] = useState<string>('Phúc');
  const [recipientName, setRecipientName] = useState('');
  const [wishText, setWishText] = useState('');
  const [result, setResult] = useState<CalligraphyResult>(DEFAULT_RESULT);
  const [writeKey, setWriteKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined' || !('fonts' in document)) return;
    void document.fonts.load('400 72px "ThuPhapViet"').catch(() => {
      // Fallback serif renders cleanly if brush font load fails or is slow
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const mainText = result.character.trim();
  const mainCharCount = Array.from(mainText).length;
  const mainFontSizeClass =
    mainCharCount <= 2
      ? 'text-[5.25rem] sm:text-[6.25rem]'
      : mainCharCount <= 4
        ? 'text-[4.25rem] sm:text-[5rem]'
        : mainCharCount <= 8
          ? 'text-[2.65rem] sm:text-[3.15rem]'
          : mainCharCount <= 14
            ? 'text-[1.95rem] sm:text-[2.3rem]'
            : 'text-[1.5rem] sm:text-[1.75rem]';

  const recipientLabel = result.recipientName ? `Tặng: ${result.recipientName.trim()}` : '';
  const recipientLength = Array.from(recipientLabel).length;
  const recipientFontSizeClass =
    recipientLength <= 16
      ? 'text-[19px] sm:text-[21px]'
      : recipientLength <= 24
        ? 'text-[16px] sm:text-[18px]'
        : recipientLength <= 34
          ? 'text-[14px] sm:text-[15.5px]'
          : 'text-[12.5px] sm:text-[13.5px]';

  const inkColor =
    result.comboLine === 'loc'
      ? '#4A141C'
      : result.comboLine === 'tho'
        ? '#4B2219'
        : '#590E1B';

  const handleGenerate = async (overrideMode?: CalligraphyInputMode, overrideChip?: string) => {
    const mode = overrideMode ?? inputMode;
    const chip = overrideChip ?? selectedChip;

    setFormError(null);
    setSavedId(null);

    if (mode === 'name' && !recipientName.trim()) {
      setFormError('Vui lòng nhập tên người nhận để Ông Đồ cho chữ.');
      return;
    }
    if (mode === 'free_text' && wishText.trim().length < 2) {
      setFormError('Vui lòng chia sẻ ngắn gọn mong muốn của bạn năm 2027.');
      return;
    }

    setLoading(true);
    try {
      const response = await requestCalligraphyReading({
        inputMode: mode,
        selectedChip: mode === 'chip' ? chip : undefined,
        recipientName: recipientName.trim() || undefined,
        wishText: mode === 'free_text' ? wishText.trim() : undefined,
      });

      setResult({
        ...response,
        inputMode: mode,
        selectedChip: mode === 'chip' ? chip : undefined,
        recipientName: recipientName.trim() || undefined,
        wishText: mode === 'free_text' ? wishText.trim() : undefined,
      });
      setWriteKey((k) => k + 1);
      onCompleteCalligraphy?.(response.character);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChip = (chipLabel: string) => {
    setInputMode('chip');
    setSelectedChip(chipLabel);
    void handleGenerate('chip', chipLabel);
  };

  const handleSaveHistory = async () => {
    if (saving || savedId) return;
    setSaving(true);
    try {
      const id = await saveCalligraphyHistory({
        inputMode: result.inputMode,
        selectedChip: result.selectedChip,
        recipientName: result.recipientName,
        wishText: result.wishText,
        character: result.character,
        reading: result.reading,
        meaning: result.meaning,
        blessing: result.blessing,
        comboLine: result.comboLine,
        source: result.source,
      });
      await onSaveCalligraphyToAccount?.({
        character: result.character,
        reading: result.reading,
        meaning: result.meaning,
        blessing: result.blessing,
        comboLine: result.comboLine,
        recipientName: result.recipientName,
      });
      setSavedId(id);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCard = async () => {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      try {
        await document.fonts.load('400 140px "ThuPhapViet"');
      } catch {
        // Proceed with serif fallback if brush font fails
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 900, 1200);
    grad.addColorStop(0, '#6E1423');
    grad.addColorStop(1, '#8C1D2B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 1200);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 828, 1128);
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, 792, 1092);

    ctx.fillStyle = '#F5DE93';
    ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ÔNG ĐỒ · XIN CHỮ ĐẦU XUÂN ĐINH MÙI 2027', 450, 120);

    // Giấy dó warm circular seal
    const paperGrad = ctx.createRadialGradient(415, 360, 20, 450, 410, 225);
    paperGrad.addColorStop(0, '#FFFDF6');
    paperGrad.addColorStop(0.65, '#F8EDD6');
    paperGrad.addColorStop(1, '#EAD3AA');
    ctx.fillStyle = paperGrad;
    ctx.beginPath();
    ctx.arc(450, 410, 215, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Subtle paper grain dots inside seal
    ctx.save();
    ctx.beginPath();
    ctx.arc(450, 410, 211, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(130, 95, 48, 0.08)';
    for (let i = 0; i < 180; i += 1) {
      const gx = 240 + ((i * 97) % 420);
      const gy = 200 + ((i * 151) % 420);
      ctx.fillRect(gx, gy, (i % 3) + 1, 1.2);
    }
    ctx.restore();

    // Auto-sized main Vietnamese brush calligraphy word
    ctx.fillStyle = inkColor;
    let mainCanvasSize = mainCharCount <= 4 ? 170 : mainCharCount <= 8 ? 112 : 76;
    ctx.font = `400 ${mainCanvasSize}px "ThuPhapViet", "Playfair Display", Georgia, serif`;
    while (mainCanvasSize > 52 && ctx.measureText(result.character).width > 340) {
      mainCanvasSize -= 8;
      ctx.font = `400 ${mainCanvasSize}px "ThuPhapViet", "Playfair Display", Georgia, serif`;
    }
    ctx.fillText(result.character, 450, result.recipientName ? 430 : 458);

    // Recipient line in matching calligraphy font, auto-scaled to fit cleanly
    if (result.recipientName) {
      const dedText = `Tặng: ${result.recipientName.trim()}`;
      let recSize = 42;
      ctx.fillStyle = '#6D2025';
      ctx.font = `400 ${recSize}px "ThuPhapViet", "Playfair Display", Georgia, serif`;
      while (recSize > 24 && ctx.measureText(dedText).width > 320) {
        recSize -= 2;
        ctx.font = `400 ${recSize}px "ThuPhapViet", "Playfair Display", Georgia, serif`;
      }
      ctx.fillText(dedText, 450, 520);
    }

    ctx.fillStyle = '#F5DE93';
    ctx.font = '600 30px "Playfair Display", Georgia, serif';
    ctx.fillText(result.reading, 450, 695);

    ctx.fillStyle = '#F8EDD9';
    ctx.font = '26px sans-serif';
    const words = result.blessing.split(' ');
    let line = '';
    let y = 820;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = `${line}${words[i]} `;
      if (ctx.measureText(testLine).width > 680 && i > 0) {
        ctx.fillText(line.trim(), 450, y);
        line = `${words[i]} `;
        y += 42;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), 450, y);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('ORION VIỆT NAM · TẾT ĐONG ĐẦY YÊU THƯƠNG 2027', 450, 1110);

    const link = document.createElement('a');
    link.download = `xin-chu-${result.character.toLowerCase()}-orion-2027.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const comboLabel =
    result.comboLine === 'loc' ? 'Dòng Lộc' : result.comboLine === 'tho' ? 'Dòng Thọ' : 'Dòng Phúc';

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calligraphy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#24060B]/80 overflow-y-auto"
    >
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : originRect
              ? { opacity: 0, scale: 0.25, x: offsetX, y: offsetY }
              : { opacity: 0, scale: 0.94, y: 16 }
        }
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-4xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-y-auto max-h-[92dvh] my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ xin chữ đầu xuân"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 p-2 rounded-full bg-[#FFF6E5]/15 text-[#FFF6E5] hover:bg-[#FFF6E5]/25 border border-[#D4AF37]/45 md:border-transparent md:bg-[#3E2822]/10 md:hover:bg-[#8C1D2B] md:hover:text-[#FFF6E5] md:text-[#3E2822] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Crimson Calligraphy Scroll */}
          <div className="md:col-span-5 bg-gradient-to-b from-[#6E1423] via-[#8C1D2B] to-[#6E1423] p-4 sm:p-7 text-[#FFF6E5] flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[#D4AF37]/55">
            <div className="w-full text-center">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#E8CA68] font-semibold">
                Giấy điều Ông Đồ · 2027
              </p>
              <p className="mt-1 text-[11px] text-[#FFF6E5]/75">Liên kết {comboLabel} · Orion</p>
            </div>

            {/* SVG ink-bleed displacement filter (subtle natural brush edge, safe for Vietnamese diacritics) */}
            <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
              <defs>
                <filter
                  id="ong-do-ink-bleed"
                  x="-10%"
                  y="-12%"
                  width="120%"
                  height="124%"
                  colorInterpolationFilters="sRGB"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.065 0.085"
                    numOctaves="2"
                    seed="7"
                    result="inkNoise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="inkNoise"
                    scale="1.35"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>
              </defs>
            </svg>

            <div className="my-3.5 sm:my-5 relative w-48 h-48 sm:w-64 sm:h-64 rounded-full ong-do-paper-circle border-4 border-[#D4AF37] flex flex-col items-center justify-center px-4 py-4 sm:px-5 sm:py-6 overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-full border border-[#8C1D2B]/18"
              />
              <motion.div
                key={writeKey}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, clipPath: 'inset(-12% 100% -12% -6%)', scale: 0.94 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, clipPath: 'inset(-12% -6% -12% -6%)', scale: 1 }
                }
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full flex flex-col items-center justify-center text-center"
              >
                <p
                  style={{ color: inkColor }}
                  className={`ong-do-calligraphy-font ong-do-ink-main ${mainFontSizeClass} leading-[1.28] px-2 py-1 break-words select-none`}
                >
                  {mainText}
                </p>
              </motion.div>
              {result.recipientName && (
                <p
                  className={`relative z-10 mt-1.5 ong-do-calligraphy-font ${recipientFontSizeClass} leading-[1.35] tracking-[0.02em] text-[#6D2025]/92 text-center max-w-[84%] line-clamp-2 break-words`}
                >
                  {recipientLabel}
                </p>
              )}
            </div>

            <div className="w-full flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setWriteKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-[#D4AF37]/50 text-xs font-medium text-[#FFF6E5] hover:bg-white/20 transition-colors min-h-[38px] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Viết lại nét</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadCard()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl tet-gold-btn text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải thiệp chữ</span>
              </button>
            </div>
          </div>

          {/* Right: 3 Input Choices + Personalized Output */}
          <div className="md:col-span-7 p-4 sm:p-7 space-y-3.5 sm:space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C1D2B]">
                Hoạt động văn hóa đầu xuân
              </p>
              <h2
                id="calligraphy-modal-title"
                className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#3E2822]"
              >
                Ông Đồ · Xin chữ đầu năm
              </h2>
              <p className="mt-1 text-xs text-[#3E2822]/75">
                Chọn 1 trong 3 cách bên dưới (không bắt buộc điền cả 3):
              </p>
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {[
                { key: 'chip' as const, label: '1. Chủ đề nhanh' },
                { key: 'name' as const, label: '2. Theo tên riêng' },
                { key: 'free_text' as const, label: '3. Mong muốn riêng' },
              ].map((tab) => {
                const active = inputMode === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setInputMode(tab.key);
                      setFormError(null);
                    }}
                    className={`px-1.5 sm:px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold leading-tight transition-colors min-h-[42px] cursor-pointer ${
                      active
                        ? 'tet-crimson-btn shadow-xs'
                        : 'bg-[#F8EDD9] border border-[#C9A227]/45 text-[#3E2822] hover:border-[#8C1D2B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Mode Panels */}
            {inputMode === 'chip' && (
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CALLIGRAPHY_CHIPS.map((chip) => {
                  const active = selectedChip === chip.label;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleSelectChip(chip.label)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] cursor-pointer ${
                        active
                          ? 'bg-[#8C1D2B] text-[#FFF6E5]'
                          : 'bg-[#FFFDF8] border border-[#C9A227]/50 text-[#3E2822] hover:border-[#8C1D2B]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            )}

            {inputMode === 'name' && (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="calligraphy-name-input"
                  type="text"
                  maxLength={80}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nhập tên của bạn hoặc người thân..."
                  className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/60 px-3.5 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGenerate('name')}
                  className="px-4 py-2.5 rounded-xl tet-crimson-btn text-xs font-semibold whitespace-nowrap min-h-[42px] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Đang xin chữ...' : 'Xin chữ ngay'}
                </button>
              </div>
            )}

            {inputMode === 'free_text' && (
              <div className="space-y-2">
                <textarea
                  id="calligraphy-wish-input"
                  rows={2}
                  maxLength={300}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Ví dụ: Con muốn năm nay thi đỗ đại học và gia đình luôn khỏe mạnh..."
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#C9A227]/60 px-3.5 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Tên ghi trên thiệp (tùy chọn)"
                    className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/45 px-3 py-2 text-xs text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleGenerate('free_text')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl tet-crimson-btn text-xs font-semibold whitespace-nowrap min-h-[40px] disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{loading ? 'Đang luận chữ...' : 'Ông Đồ cho chữ'}</span>
                  </button>
                </div>
              </div>
            )}

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#A61E2E]">
                {formError}
              </p>
            )}

            {/* Result Card */}
            <div className="rounded-2xl bg-[#FFFDF8] border border-[#C9A227]/55 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#8C1D2B] uppercase tracking-wide">
                  {result.reading}
                </p>
                <span className="text-[11px] font-medium text-[#1F3D2B]">
                  {result.source === 'gemini' ? 'Cá nhân hóa' : 'Thư viện Ông Đồ'}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#3E2822]">{result.meaning}</p>
              <div className="pt-2 border-t border-[#C9A227]/30">
                <p className="text-[11px] font-semibold text-[#1F3D2B] uppercase tracking-wide">
                  Lời chúc đầu xuân
                </p>
                <p className="mt-0.5 text-sm italic text-[#3E2822]">“{result.blessing}”</p>
              </div>
            </div>

            {/* Save to Firestore & Link to QR */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={saving || Boolean(savedId)}
                onClick={handleSaveHistory}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8EDD9] border border-[#C9A227]/65 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] transition-colors min-h-[38px] disabled:opacity-70 cursor-pointer"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-[#1F3D2B]" />
                <span>{savedId ? 'Đã lưu lịch sử' : saving ? 'Đang lưu...' : 'Lưu chữ đã xin'}</span>
              </button>
              {onCreateQrFromWish && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreateQrFromWish({
                      recipientName: result.recipientName,
                      message: `Tặng bạn chữ "${result.character}" đầu xuân Đinh Mùi 2027. ${result.blessing}`,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl tet-gold-btn text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Gửi chữ này qua QR</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
