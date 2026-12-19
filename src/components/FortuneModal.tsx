import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookmarkCheck,
  Calendar,
  Droplets,
  Flame,
  Info,
  Leaf,
  Mountain,
  Sparkles,
  X,
} from 'lucide-react';
import { BIRTH_HOUR_OPTIONS } from '../data/sexagenaryTable';
import { saveFortuneHistory } from '../services/firestoreService';
import { requestFortuneReading } from '../services/tetAiService';
import type {
  CalendarInputMode,
  FiveElement,
  FortuneContentItem,
  GenderOption,
} from '../types/campaign';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';
import {
  buildRuleBasedFortuneReading,
  type LocalFortuneReading,
} from '../utils/lunarCalendar';

interface FortuneModalProps {
  isOpen: boolean;
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  items: FortuneContentItem[];
  onStartFortune?: (zodiacKey: string, aspect: string) => void;
  onSaveFortuneToAccount?: (payload: {
    fullName: string;
    canChi: string;
    napAmName: string;
    element: FiveElement;
    reading2027: string;
    advice2027: string;
    blessing2027: string;
    birthDateSolar: string;
  }) => Promise<void>;
}

const ELEMENT_ICON: Record<FiveElement, typeof Flame> = {
  Kim: Sparkles,
  Mộc: Leaf,
  Thủy: Droplets,
  Hỏa: Flame,
  Thổ: Mountain,
};

interface FortuneDisplayState extends LocalFortuneReading {
  fullName: string;
  gender: GenderOption;
  calendarInput: CalendarInputMode;
  birthDateSolar: string;
  birthHourBranch: string;
  source: 'rule_based' | 'gemini';
}

export function FortuneModal({
  isOpen,
  originRect,
  onClose,
  onStartFortune,
  onSaveFortuneToAccount,
}: FortuneModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('2000-05-15');
  const [gender, setGender] = useState<GenderOption>('nam');
  const [birthHourBranch, setBirthHourBranch] = useState('');
  const [calendarInput, setCalendarInput] = useState<CalendarInputMode>('solar');

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<FortuneDisplayState | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedId(null);

    const cleanName = fullName.trim();
    if (!cleanName) {
      setFormError('Vui lòng nhập họ và tên để Thầy Luận Xuân gửi lời chúc cá nhân hóa.');
      return;
    }

    const base = buildRuleBasedFortuneReading({
      fullName: cleanName,
      gender,
      birthDateSolar: birthDate,
      calendarInput,
      birthHourBranch,
    });

    if (!base) {
      setFormError('Vui lòng chọn ngày sinh hợp lệ trong khoảng năm 1920 – 2027.');
      return;
    }

    setLoading(true);
    try {
      const response = await requestFortuneReading({
        fullName: cleanName,
        gender,
        birthDateSolar: birthDate,
        calendarInput,
        birthHourBranch: birthHourBranch || undefined,
      });

      setResult({
        ...response,
        fullName: cleanName,
        gender,
        calendarInput,
        birthDateSolar: birthDate,
        birthHourBranch,
      });
      onStartFortune?.(response.sexagenary.branchKey, 'tong-quan-2027');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveHistory = async () => {
    if (!result || saving || savedId) return;
    setSaving(true);
    try {
      const id = await saveFortuneHistory({
        fullName: result.fullName,
        gender: result.gender,
        calendarInput: result.calendarInput,
        birthDateSolar: result.birthDateSolar,
        birthHourBranch: result.birthHourBranch || undefined,
        canChi: result.sexagenary.canChi,
        zodiacKey: result.sexagenary.branchKey,
        napAmName: result.sexagenary.napAmName,
        element: result.sexagenary.element,
        reading2027: result.reading2027,
        advice2027: result.advice2027,
        blessing2027: result.blessing2027,
        source: result.source,
      });
      await onSaveFortuneToAccount?.({
        fullName: result.fullName,
        canChi: result.sexagenary.canChi,
        napAmName: result.sexagenary.napAmName,
        element: result.sexagenary.element,
        reading2027: result.reading2027,
        advice2027: result.advice2027,
        blessing2027: result.blessing2027,
        birthDateSolar: result.birthDateSolar,
      });
      setSavedId(id);
    } finally {
      setSaving(false);
    }
  };

  const ElementIcon = result ? ELEMENT_ICON[result.sexagenary.element] : Sparkles;

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fortune-modal-title"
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
        className="relative w-full max-w-3xl rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto"
      >
        {/* Header band with subtle deep green #1F3D2B accent */}
        <div className="bg-gradient-to-r from-[#173021] via-[#1F3D2B] to-[#173021] px-6 py-4 text-[#FFF6E5] flex items-center justify-between border-b border-[#D4AF37]/60">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8CA68]">
              Thầy Luận Xuân · Xuân Đinh Mùi 2027
            </p>
            <h2 id="fortune-modal-title" className="font-display text-2xl font-bold mt-0.5">
              Luận giải đầu năm 2027
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ Luận Xuân 2027"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="fortune-full-name"
                    className="block text-xs font-semibold text-[#3E2822] mb-1.5"
                  >
                    Họ và tên *
                  </label>
                  <input
                    id="fortune-full-name"
                    type="text"
                    maxLength={80}
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Anh"
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#C9A227]/60 px-3.5 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#1F3D2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fortune-birth-date"
                    className="block text-xs font-semibold text-[#3E2822] mb-1.5"
                  >
                    Ngày sinh ({calendarInput === 'solar' ? 'Dương lịch' : 'Âm lịch'}) *
                  </label>
                  <input
                    id="fortune-birth-date"
                    type="date"
                    min="1920-01-01"
                    max="2027-12-31"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#C9A227]/60 px-3.5 py-2.5 text-sm text-[#3E2822] tabular-nums focus:outline-none focus:border-[#1F3D2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-[#3E2822] mb-1.5">
                    Giới tính *
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { value: 'nam' as const, label: 'Nam' },
                      { value: 'nu' as const, label: 'Nữ' },
                      { value: 'khac' as const, label: 'Khác' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGender(opt.value)}
                        className={`py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] cursor-pointer ${
                          gender === opt.value
                            ? 'bg-[#1F3D2B] text-[#FFF6E5]'
                            : 'bg-[#F8EDD9] border border-[#C9A227]/50 text-[#3E2822]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#3E2822] mb-1.5">
                    Loại lịch (tùy chọn)
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { value: 'solar' as const, label: 'Dương lịch' },
                      { value: 'lunar' as const, label: 'Âm lịch' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setCalendarInput(opt.value)}
                        className={`py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] cursor-pointer ${
                          calendarInput === opt.value
                            ? 'bg-[#8C1D2B] text-[#FFF6E5]'
                            : 'bg-[#F8EDD9] border border-[#C9A227]/50 text-[#3E2822]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="fortune-birth-hour"
                    className="block text-xs font-semibold text-[#3E2822] mb-1.5"
                  >
                    Giờ sinh (tùy chọn)
                  </label>
                  <select
                    id="fortune-birth-hour"
                    value={birthHourBranch}
                    onChange={(e) => setBirthHourBranch(e.target.value)}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#C9A227]/60 px-3 py-2.5 text-xs text-[#3E2822] focus:outline-none focus:border-[#1F3D2B] min-h-[40px]"
                  >
                    {BIRTH_HOUR_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#A61E2E]">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1F3D2B] hover:bg-[#173021] text-[#FFF6E5] text-sm font-semibold transition-colors min-h-[44px] disabled:opacity-60 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#E8CA68]" />
                  <span>{loading ? 'Đang mở lá số 2027...' : 'Xem luận giải 2027'}</span>
                </button>
              </div>
            </form>
          ) : (
            /* Open Calendar / Lá số Result View */
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#C9A227]/75 shadow-inner overflow-hidden">
                {/* Top Calendar Tear Bar */}
                <div className="bg-gradient-to-r from-[#6E1423] via-[#8C1D2B] to-[#6E1423] px-5 py-3 text-[#FFF6E5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ElementIcon className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
                    <span className="font-display font-bold text-base">
                      {result.sexagenary.zodiacName} · {result.sexagenary.canChi}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#F5DE93]">
                    Mệnh {result.sexagenary.napAmName} ({result.sexagenary.element})
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3E2822]/75 pb-2 border-b border-[#C9A227]/30">
                    <span>
                      Gia chủ: <strong className="text-[#3E2822]">{result.fullName}</strong> ·{' '}
                      {result.sexagenary.napAmDescription}
                    </span>
                    <span className="text-[#1F3D2B] font-medium">
                      Năm xem: Đinh Mùi 2027 (Thiên Hà Thủy)
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#8C1D2B] mb-1">
                      Tổng quan vận khí đầu xuân 2027
                    </p>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#3E2822]">
                      {result.reading2027}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl bg-[#F8EDD9] p-3.5 border border-[#C9A227]/45">
                      <p className="text-xs font-semibold text-[#1F3D2B] uppercase tracking-wide">
                        Lời khuyên nhẹ nhàng
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#3E2822] leading-relaxed">
                        {result.advice2027}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#6E1423]/8 p-3.5 border border-[#8C1D2B]/25">
                      <p className="text-xs font-semibold text-[#8C1D2B] uppercase tracking-wide flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lời chúc cá nhân hóa</span>
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#3E2822] italic leading-relaxed">
                        “{result.blessing2027}”
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setSavedId(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#F8EDD9] border border-[#C9A227]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[40px] cursor-pointer"
                >
                  Luận lại cho người khác
                </button>
                <button
                  type="button"
                  disabled={saving || Boolean(savedId)}
                  onClick={handleSaveHistory}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl tet-gold-btn text-xs font-semibold min-h-[40px] disabled:opacity-75 cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>{savedId ? 'Đã lưu lá số' : saving ? 'Đang lưu...' : 'Lưu lịch sử luận giải'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Folklore / Brand-safe Disclaimer */}
          <p className="text-[11px] sm:text-xs text-[#3E2822]/70 flex items-start gap-2 leading-relaxed pt-1 border-t border-[#C9A227]/25">
            <Info className="w-4 h-4 shrink-0 text-[#1F3D2B] mt-0.5" aria-hidden="true" />
            <span>
              Nội dung mang tính giải trí và khám phá văn hóa dân gian Việt Nam dịp Tết Đinh Mùi
              2027, hướng tới tinh thần tích cực và không đưa ra khẳng định về sức khỏe, tài chính
              hay tương lai tuyệt đối.
            </span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
