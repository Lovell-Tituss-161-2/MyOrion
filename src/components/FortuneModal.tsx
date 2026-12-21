import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookmarkCheck,
  Briefcase,
  Calendar,
  CalendarDays,
  Droplets,
  Flame,
  Heart,
  Info,
  Leaf,
  Mountain,
  Palette,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { BIRTH_HOUR_OPTIONS } from '../data/sexagenaryTable';
import { saveFortuneHistory } from '../services/firestoreService';
import type {
  CalendarInputMode,
  FiveElement,
  FortuneContentItem,
  GenderOption,
} from '../types/campaign';
import { getLuanGiai, parseLocalDateString, type LuanGiaiResult } from '../utils/tuviEngine';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';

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

const RELATION_BADGE_STYLE: Record<LuanGiaiResult['quanHeNguHanh'], string> = {
  'duoc-sinh': 'bg-[#1F3D2B] text-[#F5DE93] border-[#D4AF37]/55',
  'binh-hoa': 'bg-[#1B3A6B] text-[#FFF6E5] border-[#D4AF37]/45',
  'khac-xuat': 'bg-[#6E1423] text-[#F5DE93] border-[#D4AF37]/55',
  'sinh-xuat': 'bg-[#8C5B1A] text-[#FFF6E5] border-[#D4AF37]/55',
  'khac-nhap': 'bg-[#7A2A24] text-[#FFF6E5] border-[#D4AF37]/45',
};

interface FortuneDisplayState {
  fullName: string;
  gender: GenderOption;
  calendarInput: CalendarInputMode;
  birthDateSolar: string;
  birthHourBranch: string;
  luanGiai: LuanGiaiResult;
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

  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<FortuneDisplayState | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedId(null);

    const cleanName = fullName.trim();
    if (!cleanName) {
      setFormError('Vui lòng nhập họ và tên để Thầy Luận Xuân gửi lời chúc cá nhân hóa.');
      return;
    }

    const parsedDate = parseLocalDateString(birthDate);
    if (!parsedDate) {
      setFormError('Vui lòng chọn ngày sinh hợp lệ trong khoảng năm 1920 – 2027.');
      return;
    }

    try {
      const luanGiai = getLuanGiai(parsedDate, {
        calendarInput,
        hoTen: cleanName,
        gioSinhBranch: birthHourBranch || undefined,
      });

      setResult({
        fullName: cleanName,
        gender,
        calendarInput,
        birthDateSolar: birthDate,
        birthHourBranch,
        luanGiai,
      });
      onStartFortune?.(luanGiai.branchKey, 'tong-quan-2027');
    } catch {
      setFormError('Không thể tra cứu năm sinh này. Vui lòng chọn lại trong khoảng 1920 – 2027.');
    }
  };

  const handleSaveHistory = async () => {
    if (!result || saving || savedId) return;
    setSaving(true);
    const lg = result.luanGiai;
    const combinedReading = [
      lg.tongQuan,
      `Công việc: ${lg.congViec}`,
      `Tài lộc: ${lg.taiLoc}`,
      `Sức khỏe: ${lg.sucKhoe}`,
      `Tình duyên: ${lg.tinhDuyen}`,
      `Tháng thuận lợi: ${lg.thangThuanLoi.map((m) => `${m.tenThang} (${m.chiThang})`).join(', ')}. ${lg.thangThuanLoiGiaiThich}`,
      `Màu sắc hợp mệnh: ${lg.mauSacHopMenh.ten}.`,
    ].join('\n');

    try {
      const id = await saveFortuneHistory({
        fullName: result.fullName,
        gender: result.gender,
        calendarInput: result.calendarInput,
        birthDateSolar: result.birthDateSolar,
        birthHourBranch: result.birthHourBranch || undefined,
        canChi: lg.canChi,
        zodiacKey: lg.branchKey,
        napAmName: lg.napAm,
        element: lg.menh,
        reading2027: combinedReading,
        advice2027: lg.loiKhuyen,
        blessing2027: lg.loiChuc,
        source: 'rule_based',
      });
      await onSaveFortuneToAccount?.({
        fullName: result.fullName,
        canChi: lg.canChi,
        napAmName: lg.napAm,
        element: lg.menh,
        reading2027: combinedReading,
        advice2027: lg.loiKhuyen,
        blessing2027: lg.loiChuc,
        birthDateSolar: result.birthDateSolar,
      });
      setSavedId(id);
    } finally {
      setSaving(false);
    }
  };

  const lg = result?.luanGiai ?? null;
  const ElementIcon = lg ? ELEMENT_ICON[lg.menh] : Sparkles;

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fortune-modal-title"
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
        className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Header band with subtle deep green #1F3D2B accent */}
        <div className="bg-gradient-to-r from-[#173021] via-[#1F3D2B] to-[#173021] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/60 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Thầy Luận Xuân · Xuân Đinh Mùi 2027
            </p>
            <h2 id="fortune-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Luận giải đầu năm 2027
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ Luận Xuân 2027"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-7 space-y-4 sm:space-y-5 overflow-y-auto">
          {!result || !lg ? (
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
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1F3D2B] hover:bg-[#173021] text-[#FFF6E5] text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#E8CA68]" />
                  <span>Xem luận giải 2027</span>
                </button>
              </div>
            </form>
          ) : (
            /* Pure Static Folklore Calendar Result View */
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#C9A227]/75 shadow-inner overflow-hidden">
                {/* Top Calendar Tear Bar */}
                <div className="bg-gradient-to-r from-[#6E1423] via-[#8C1D2B] to-[#6E1423] px-5 py-3 text-[#FFF6E5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ElementIcon className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
                    <span className="font-display font-bold text-base">
                      {lg.zodiacName} · {lg.canChi}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#F5DE93]">
                    Mệnh {lg.napAm} ({lg.menh})
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Meta summary & relation badges */}
                  <div className="space-y-2.5 pb-3 border-b border-[#C9A227]/30">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3E2822]/80">
                      <span>
                        Gia chủ: <strong className="text-[#3E2822]">{result.fullName}</strong> ·{' '}
                        {lg.napAmDescription}
                      </span>
                      <span className="text-[#1F3D2B] font-semibold">
                        Năm xem: {lg.canChiNamXem} {lg.namXem} ({lg.napAmNamXem})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${RELATION_BADGE_STYLE[lg.quanHeNguHanh]}`}
                      >
                        Ngũ hành: {lg.quanHeNguHanhLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8EDD9] border border-[#C9A227]/60 text-[#3E2822]">
                        Địa chi: {lg.quanHeDiaChiLabel}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[#3E2822]/85 leading-relaxed">
                      {lg.tongQuan}
                    </p>
                  </div>

                  {/* 4 Core Folklore Sections */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8EDD9]/65 p-3.5 border border-[#C9A227]/40 space-y-1">
                      <p className="text-xs font-semibold text-[#6E1423] uppercase tracking-wide flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Công việc &amp; Học tập</span>
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#3E2822] leading-relaxed">
                        {lg.congViec}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8EDD9]/65 p-3.5 border border-[#C9A227]/40 space-y-1">
                      <p className="text-xs font-semibold text-[#8C5B1A] uppercase tracking-wide flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tài lộc</span>
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#3E2822] leading-relaxed">
                        {lg.taiLoc}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8EDD9]/65 p-3.5 border border-[#C9A227]/40 space-y-1">
                      <p className="text-xs font-semibold text-[#1F3D2B] uppercase tracking-wide flex items-center gap-1.5">
                        <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sức khỏe</span>
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#3E2822] leading-relaxed">
                        {lg.sucKhoe}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8EDD9]/65 p-3.5 border border-[#C9A227]/40 space-y-1">
                      <p className="text-xs font-semibold text-[#A61E2E] uppercase tracking-wide flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tình duyên &amp; Gia đạo</span>
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#3E2822] leading-relaxed">
                        {lg.tinhDuyen}
                      </p>
                    </div>
                  </div>

                  {/* Auspicious Months & Lucky Colors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#FFF7E8] p-3.5 border border-[#C9A227]/55 space-y-2">
                      <p className="text-xs font-semibold text-[#1F3D2B] uppercase tracking-wide flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tháng thuận lợi (Âm lịch)</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {lg.thangThuanLoi.map((m) => (
                          <span
                            key={m.thangAm}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                              m.loai === 'Bản mệnh'
                                ? 'bg-[#6E1423] text-[#F5DE93] border-[#D4AF37]/60'
                                : 'bg-[#FFFDF8] text-[#3E2822] border-[#C9A227]/55'
                            }`}
                          >
                            <span>
                              T{m.thangAm} ({m.chiThang})
                            </span>
                            <span className="opacity-75 font-normal">· {m.loai}</span>
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#3E2822]/85 leading-relaxed">
                        {lg.thangThuanLoiGiaiThich}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#FFF7E8] p-3.5 border border-[#C9A227]/55 space-y-2">
                      <p className="text-xs font-semibold text-[#6E1423] uppercase tracking-wide flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Màu sắc hợp mệnh ({lg.menh})</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {lg.mauSacHopMenh.swatches.map((swatch) => (
                          <span
                            key={swatch.label}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#C9A227]/50 text-[11px] font-semibold text-[#3E2822]"
                          >
                            <span
                              aria-hidden="true"
                              className="w-3 h-3 rounded-full border border-[#3E2822]/25 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span>{swatch.label}</span>
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#3E2822]/85 leading-relaxed">
                        {lg.mauSacHopMenh.moTa}
                      </p>
                    </div>
                  </div>

                  {/* Advice & Personal Blessing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8EDD9] p-3.5 border border-[#C9A227]/45">
                      <p className="text-xs font-semibold text-[#1F3D2B] uppercase tracking-wide">
                        Lời khuyên nhẹ nhàng
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#3E2822] leading-relaxed">
                        {lg.loiKhuyen}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#6E1423]/8 p-3.5 border border-[#8C1D2B]/25">
                      <p className="text-xs font-semibold text-[#8C1D2B] uppercase tracking-wide flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lời chúc cá nhân hóa</span>
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#3E2822] italic leading-relaxed">
                        “{lg.loiChuc}”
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
            <span>{lg ? lg.disclaimer : 'Nội dung mang tính giải trí và khám phá văn hóa dân gian Việt Nam dịp Tết Đinh Mùi 2027, hướng tới tinh thần tích cực và không đưa ra khẳng định về sức khỏe, tài chính hay tương lai tuyệt đối.'}</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
