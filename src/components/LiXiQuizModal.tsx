import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { LIXI_QUIZ_BANK, type LiXiQuizQuestion } from '../data/liXiQuizBank';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';
import {
  playEnvelopeTapSfx,
  playOrderCelebrationSfx,
  playSoftRemoveSfx,
} from '../utils/soundEngine';

interface LiXiQuizModalProps {
  isOpen: boolean;
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  onOpenCreateGreeting: () => void;
}

type QuizStep = 'setup' | 'playing' | 'result';

const QUESTION_COUNT_OPTIONS = [5, 8, 10, 12, 15] as const;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function pickShuffledQuestions(count: number): LiXiQuizQuestion[] {
  const pool = [...LIXI_QUIZ_BANK];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

function getResultFeedback(correctCount: number, totalCount: number): {
  title: string;
  message: string;
} {
  const pct = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;
  if (pct >= 80) {
    return {
      title: 'Bậc thầy văn hóa Tết!',
      message: 'Rành lì xì như người lớn rồi đó!',
    };
  }
  if (pct >= 50) {
    return {
      title: 'Hiểu Tết khá vững rồi!',
      message: 'Khá ổn, năm sau lì xì chuẩn hơn nhé!',
    };
  }
  return {
    title: 'Khởi động xuân vui vẻ!',
    message: 'Chơi lại để rành phong tục lì xì hơn nào!',
  };
}

interface LiXiQuizContentProps {
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  onOpenCreateGreeting: () => void;
}

function LiXiQuizContent({
  originRect,
  onClose,
  onOpenCreateGreeting,
}: LiXiQuizContentProps) {
  const shouldReduceMotion = useReducedMotion();

  const [step, setStep] = useState<QuizStep>('setup');
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [questions, setQuestions] = useState<LiXiQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  const handleStartGame = () => {
    const picked = pickShuffledQuestions(selectedCount);
    setQuestions(picked);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setStep('playing');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedAnswer !== null) return;
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion) return;

    setSelectedAnswer(optionIndex);
    if (optionIndex === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
      playEnvelopeTapSfx();
    } else {
      playSoftRemoveSfx();
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      return;
    }
    setStep('result');
    playOrderCelebrationSfx();
  };

  const handlePlayAgain = () => {
    setStep('setup');
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
  };

  const handleGoToCreateGreeting = () => {
    onClose();
    onOpenCreateGreeting();
  };

  const currentQuestion = questions[currentIndex];
  const progressPct =
    questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;
  const resultPct =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const feedback = getResultFeedback(score, questions.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lixi-quiz-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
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
        transition={{ duration: shouldReduceMotion ? 0.15 : 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Header band */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/60 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Gia Đình · Phong Tục Tết Việt 2027
            </p>
            <h2 id="lixi-quiz-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Giải Mã Lì Xì
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ Giải Mã Lì Xì"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-7 overflow-y-auto">
          {step === 'setup' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/50 p-4 sm:p-5 text-center space-y-2">
                <div className="mx-auto w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37]/80 flex items-center justify-center text-[#F5DE93] shadow-sm">
                  <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#3E2822]">
                  Thử tài hiểu phong tục lì xì ngày Tết
                </h3>
                <p className="text-xs sm:text-sm text-[#3E2822]/80 max-w-lg mx-auto leading-relaxed">
                  Cùng khám phá nguồn gốc, ý nghĩa sắc đỏ vàng và những điều thú vị quanh phong bao
                  lì xì đầu năm qua bộ câu hỏi ngẫu nhiên dành cho cả gia đình.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C1D2B] text-center">
                  Chọn số câu muốn chơi
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                  {QUESTION_COUNT_OPTIONS.map((count) => {
                    const active = selectedCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setSelectedCount(count)}
                        aria-pressed={active}
                        className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all min-w-[64px] sm:min-w-[74px] min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer ${
                          active
                            ? 'tet-crimson-btn border-[#D4AF37] text-[#FFF6E5] shadow-md'
                            : 'bg-[#FFFDF8] border-[#C9A227]/65 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        {count} câu
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl tet-gold-btn border border-[#8E6914]/75 text-sm font-bold text-[#471119] shadow-md hover:brightness-105 transition-all min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Bắt đầu chơi</span>
                </button>
              </div>
            </div>
          )}

          {step === 'playing' && currentQuestion && (
            <div className="space-y-5">
              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#3E2822]/85">
                  <span>
                    Câu {currentIndex + 1}/{questions.length}
                  </span>
                  <span className="text-[#8C1D2B] tabular-nums">
                    Điểm hiện tại: {score}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#EFE0C4] overflow-hidden border border-[#D4AF37]/40">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8C1D2B] to-[#D4AF37] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion.id}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: shouldReduceMotion ? 0.08 : 0.22 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/55 p-4 sm:p-5">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#3E2822] leading-snug">
                      {currentQuestion.question}
                    </h3>
                  </div>

                  {/* 4 full-width answer options */}
                  <div className="space-y-2.5">
                    {currentQuestion.options.map((optionText, idx) => {
                      const hasAnswered = selectedAnswer !== null;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      const isSelected = idx === selectedAnswer;

                      let buttonStyle =
                        'bg-[#FFFDF8] border-[#C9A227]/65 text-[#3E2822] hover:border-[#8C1D2B] hover:bg-[#FFF9EC]';
                      let badgeStyle =
                        'bg-[#F5E6C8] text-[#6E1423] border-[#D4AF37]/60';

                      if (hasAnswered) {
                        if (isCorrect) {
                          buttonStyle =
                            'bg-[#E6F4EC] border-[#1F6B43] text-[#14472C] shadow-xs';
                          badgeStyle = 'bg-[#1F6B43] text-[#FFF6E5] border-[#1F6B43]';
                        } else if (isSelected) {
                          buttonStyle =
                            'bg-[#FDECEE] border-[#B4232C] text-[#7A1120]';
                          badgeStyle = 'bg-[#B4232C] text-[#FFF6E5] border-[#B4232C]';
                        } else {
                          buttonStyle =
                            'bg-[#FFFDF8]/65 border-[#C9A227]/35 text-[#3E2822]/60';
                          badgeStyle =
                            'bg-[#F5E6C8]/65 text-[#3E2822]/55 border-[#D4AF37]/30';
                        }
                      }

                      return (
                        <button
                          key={OPTION_LETTERS[idx]}
                          type="button"
                          data-sfx="custom"
                          disabled={hasAnswered}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left rounded-2xl border px-3 sm:px-4 py-3 sm:py-3.5 text-[13px] sm:text-sm font-medium transition-colors flex items-center justify-between gap-2.5 sm:gap-3 min-h-[50px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] ${
                            hasAnswered ? 'cursor-default' : 'cursor-pointer'
                          } ${buttonStyle}`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${badgeStyle}`}
                            >
                              {OPTION_LETTERS[idx]}
                            </span>
                            <span className="leading-snug">{optionText}</span>
                          </span>
                          {hasAnswered && isCorrect && (
                            <CheckCircle2
                              className="w-5 h-5 text-[#1F6B43] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {hasAnswered && isSelected && !isCorrect && (
                            <XCircle
                              className="w-5 h-5 text-[#B4232C] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation + Next button after answering */}
                  {selectedAnswer !== null && (
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0.08 : 0.2 }}
                      className="space-y-4 pt-1"
                    >
                      <div className="rounded-2xl bg-[#F8ECD4] border border-[#D4AF37]/70 p-4 text-sm text-[#3E2822] leading-relaxed">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#8C1D2B] mb-1">
                          Giải thích ngắn
                        </p>
                        <p>{currentQuestion.explanation}</p>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl tet-crimson-btn border border-[#D4AF37]/85 text-sm font-semibold text-[#FFF6E5] hover:border-[#FCE79C] transition-all min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                        >
                          <span>
                            {currentIndex + 1 < questions.length
                              ? 'Câu tiếp theo'
                              : 'Xem kết quả'}
                          </span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {step === 'result' && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0.1 : 0.25 }}
              className="space-y-6 text-center"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F9ECD2] border border-[#D4AF37]/70 p-6 space-y-3">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] flex items-center justify-center text-[#F5DE93] shadow-md">
                  <Trophy className="w-7 h-7" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C1D2B]">
                  {feedback.title}
                </p>
                <p className="font-display text-4xl sm:text-5xl font-bold text-[#6E1423] tabular-nums">
                  {score}/{questions.length}
                </p>
                <p className="inline-flex items-center px-3 py-1 rounded-lg bg-[#8C1D2B]/10 border border-[#D4AF37]/50 text-xs font-bold text-[#8C1D2B] tabular-nums">
                  Đạt {resultPct}% chính xác
                </p>
                <p className="text-base font-semibold text-[#3E2822] pt-1">
                  “{feedback.message}”
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/80 text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] transition-colors min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#8C1D2B]" aria-hidden="true" />
                  <span>Chơi lại</span>
                </button>
                <button
                  type="button"
                  onClick={handleGoToCreateGreeting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl tet-gold-btn border border-[#8E6914]/75 text-sm font-bold text-[#471119] shadow-md hover:brightness-105 transition-all min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Viết lời chúc &amp; Tạo QR</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Modal Giải Mã Lì Xì (state nội bộ reset sạch hoàn toàn mỗi lần đóng rồi mở lại, không gọi Firestore).
 */
export function LiXiQuizModal({
  isOpen,
  originRect,
  onClose,
  onOpenCreateGreeting,
}: LiXiQuizModalProps) {
  if (!isOpen) return null;

  return (
    <LiXiQuizContent
      originRect={originRect}
      onClose={onClose}
      onOpenCreateGreeting={onOpenCreateGreeting}
    />
  );
}
