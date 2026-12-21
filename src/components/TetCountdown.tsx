import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { playTempleBellSfx } from '../utils/soundEngine';

/**
 * Đếm ngược đến Giao thừa Tết Đinh Mùi 2027 (đêm 30 Tết, 16/02/2027 theo lịch dương, múi giờ Việt Nam UTC+7).
 */
const TET_2027_TARGET_MS = new Date('2027-02-16T00:00:00+07:00').getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

function getTimeRemaining(nowMs: number): TimeRemaining {
  const diff = TET_2027_TARGET_MS - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isReached: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isReached: false };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

interface CountdownUnitProps {
  value: string;
  label: string;
  testId: string;
}

function CountdownUnit({ value, label, testId }: CountdownUnitProps) {
  return (
    <div className="flex flex-col items-center">
      <div
        data-testid={testId}
        className="relative overflow-hidden min-w-[44px] h-[42px] sm:min-w-[62px] sm:h-[54px] px-1.5 sm:px-2 rounded-xl bg-gradient-to-b from-[#7E1627] via-[#6E1423] to-[#4A0E19] border border-[#D4AF37]/85 shadow-[0_8px_18px_-8px_rgba(20,3,6,0.78),inset_0_1px_0_rgba(249,231,165,0.28)] flex items-center justify-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-[9px] border border-[#F5DE93]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-1/2 h-px bg-[#2D060D]/45"
        />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 14, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative font-display font-bold tabular-nums text-[1.1rem] sm:text-[1.6rem] leading-none text-[#FDE8A2] drop-shadow-[0_2px_6px_rgba(20,3,6,0.65)] select-none"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F5DE93]/90 leading-none">
        {label}
      </span>
    </div>
  );
}

function ColonSeparator() {
  return (
    <span
      aria-hidden="true"
      className="font-display font-bold text-lg sm:text-2xl text-[#E8CA68] pb-4 leading-none select-none opacity-90"
    >
      :
    </span>
  );
}

export function TetCountdown() {
  const [remaining, setRemaining] = useState<TimeRemaining>(() => getTimeRemaining(Date.now()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(getTimeRemaining(Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (remaining.isReached) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="tet-countdown-celebration"
        className="mt-2.5 mb-2 flex items-center justify-center"
      >
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#580C1A]/95 via-[#6E1423]/95 to-[#580C1A]/95 border border-[#D4AF37] shadow-[0_10px_28px_-10px_rgba(20,3,6,0.85)]">
          <Sparkles className="w-4 h-4 text-[#FDE8A2] shrink-0" aria-hidden="true" />
          <p className="font-display font-bold text-base sm:text-xl tet-gold-text text-center">
            Chúc Mừng Năm Mới 2027! 🎉
          </p>
          <Sparkles className="w-4 h-4 text-[#FDE8A2] shrink-0" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="tet-countdown"
      aria-label={`Còn ${remaining.days} ngày ${remaining.hours} giờ ${remaining.minutes} phút ${remaining.seconds} giây đến Tết Đinh Mùi 2027`}
      className="mt-2 mb-2.5 flex flex-col items-center justify-center"
    >
      <button
        type="button"
        data-sfx="custom"
        onClick={() => playTempleBellSfx()}
        title="Chạm để nghe tiếng chuông Giao thừa"
        className="inline-flex flex-col items-center max-w-full px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-[#4A0E19]/75 border border-[#D4AF37]/55 hover:border-[#FDE8A2]/85 active:scale-[0.985] shadow-[0_12px_30px_-14px_rgba(18,3,6,0.82)] backdrop-blur-xs transition-all cursor-pointer"
      >
        <p className="mb-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.06em] sm:tracking-[0.08em] text-[#FFF6E5]/92 text-center">
          Còn{' '}
          <span className="font-bold text-[#FDE8A2] tabular-nums">
            {remaining.days} ngày {padTwo(remaining.hours)}:{padTwo(remaining.minutes)}:
            {padTwo(remaining.seconds)}
          </span>{' '}
          đến Tết Đinh Mùi 2027
        </p>
        <div className="flex items-center justify-center gap-1 sm:gap-2.5">
          <CountdownUnit value={padTwo(remaining.days)} label="Ngày" testId="countdown-days" />
          <ColonSeparator />
          <CountdownUnit value={padTwo(remaining.hours)} label="Giờ" testId="countdown-hours" />
          <ColonSeparator />
          <CountdownUnit value={padTwo(remaining.minutes)} label="Phút" testId="countdown-minutes" />
          <ColonSeparator />
          <CountdownUnit value={padTwo(remaining.seconds)} label="Giây" testId="countdown-seconds" />
        </div>
      </button>
    </div>
  );
}
