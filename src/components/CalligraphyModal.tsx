import { useState } from 'react';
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

  if (!isOpen) return null;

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

  const handleDownloadCard = () => {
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
    ctx.font = '600 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ÔNG ĐỒ · XIN CHỮ ĐẦU XUÂN ĐINH MÙI 2027', 450, 120);

    ctx.fillStyle = '#FFF6E5';
    ctx.beginPath();
    ctx.arc(450, 410, 200, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#6E1423';
    ctx.font = 'italic bold 132px Georgia, serif';
    ctx.fillText(result.character, 450, 452);

    ctx.fillStyle = '#F5DE93';
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText(result.reading, 450, 675);

    if (result.recipientName) {
      ctx.fillStyle = '#FFF6E5';
      ctx.font = '600 28px sans-serif';
      ctx.fillText(`Tặng: ${result.recipientName}`, 450, 735);
    }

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24060B]/80 overflow-y-auto"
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
        className="relative w-full max-w-4xl rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ xin chữ đầu xuân"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#3E2822]/10 hover:bg-[#8C1D2B] hover:text-[#FFF6E5] text-[#3E2822] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Crimson Calligraphy Scroll */}
          <div className="md:col-span-5 bg-gradient-to-b from-[#6E1423] via-[#8C1D2B] to-[#6E1423] p-6 sm:p-7 text-[#FFF6E5] flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[#D4AF37]/55">
            <div className="w-full text-center">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#E8CA68] font-semibold">
                Giấy điều Ông Đồ · 2027
              </p>
              <p className="mt-1 text-[11px] text-[#FFF6E5]/75">Liên kết {comboLabel} · Orion</p>
            </div>

            <div className="my-6 relative w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-gradient-to-b from-[#FFF6E5] to-[#F8EDD9] border-4 border-[#D4AF37] flex flex-col items-center justify-center p-4 shadow-[0_12px_30px_rgba(24,4,8,0.45)]">
              <motion.div
                key={writeKey}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, clipPath: 'inset(0 100% 0 0)', scale: 0.92 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, clipPath: 'inset(0 0% 0 0)', scale: 1 }
                }
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="text-center"
              >
                <p className="font-display italic font-bold text-6xl sm:text-7xl text-[#6E1423] leading-none">
                  {result.character}
                </p>
              </motion.div>
              {result.recipientName && (
                <p className="mt-2.5 text-xs font-semibold text-[#8C1D2B] max-w-[160px] truncate">
                  Tặng: {result.recipientName}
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
                onClick={handleDownloadCard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl tet-gold-btn text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải thiệp chữ</span>
              </button>
            </div>
          </div>

          {/* Right: 3 Input Choices + Personalized Output */}
          <div className="md:col-span-7 p-6 sm:p-7 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C1D2B]">
                Hoạt động văn hóa đầu xuân
              </p>
              <h2
                id="calligraphy-modal-title"
                className="mt-0.5 font-display text-2xl font-bold text-[#3E2822]"
              >
                Ông Đồ · Xin chữ đầu năm
              </h2>
              <p className="mt-1 text-xs text-[#3E2822]/75">
                Chọn 1 trong 3 cách bên dưới (không bắt buộc điền cả 3):
              </p>
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-3 gap-2">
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
                    className={`px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[40px] cursor-pointer ${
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
