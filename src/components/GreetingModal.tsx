import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, Copy, Download, Share2, Sparkles, X } from 'lucide-react';
import type { CardTemplateId, Combo, GiftToken, Greeting } from '../types/campaign';
import { formatGiftCodeDisplay } from '../utils/logic';
import { SITE_ORIGIN } from '../utils/seo';

interface GreetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  greeting: Greeting | null;
  tokenDoc: GiftToken | null;
  combo: Combo | null;
  onShareTracked?: () => void;
}

const TEMPLATE_THEMES: Record<
  CardTemplateId,
  { bg: string; border: string; accent: string; title: string }
> = {
  'phuc-son-do': {
    bg: 'bg-[#8E292E]',
    border: 'border-[#CFA75B]',
    accent: 'text-[#F7DFAA]',
    title: 'Thiệp Phúc Son Đỏ',
  },
  'loc-ngoc-bich': {
    bg: 'bg-[#315B48]',
    border: 'border-[#CFA75B]',
    accent: 'text-[#F5E0B5]',
    title: 'Thiệp Lộc Ngọc Bích',
  },
  'tho-hoang-kim': {
    bg: 'bg-[#49372C]',
    border: 'border-[#CFA75B]',
    accent: 'text-[#EBD094]',
    title: 'Thiệp Thọ Hoàng Kim',
  },
  'dao-xuan-hong': {
    bg: 'bg-[#6F2229]',
    border: 'border-[#DCA1A2]',
    accent: 'text-[#F7D3D4]',
    title: 'Thiệp Đào Xuân Hồng',
  },
};

export function GreetingModal({
  isOpen,
  onClose,
  greeting,
  tokenDoc,
  combo,
  onShareTracked,
}: GreetingModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [flapOpened, setFlapOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFlapOpened(false);
      return;
    }
    const timer = window.setTimeout(() => setFlapOpened(true), shouldReduceMotion ? 10 : 420);
    return () => window.clearTimeout(timer);
  }, [isOpen, shouldReduceMotion]);

  if (!isOpen || !greeting) return null;

  const theme = TEMPLATE_THEMES[greeting.cardTemplate] ?? TEMPLATE_THEMES['phuc-son-do'];
  const shortCode = formatGiftCodeDisplay(greeting.token);
  const shareUrl = `${SITE_ORIGIN}/?token=${encodeURIComponent(shortCode)}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onShareTracked?.();
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadGreetingCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgColors: Record<CardTemplateId, string> = {
      'phuc-son-do': '#8E292E',
      'loc-ngoc-bich': '#315B48',
      'tho-hoang-kim': '#49372C',
      'dao-xuan-hong': '#6F2229',
    };

    ctx.fillStyle = bgColors[greeting.cardTemplate] || '#8E292E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gold border
    ctx.strokeStyle = '#CFA75B';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);

    // Inner cream parchment
    ctx.fillStyle = '#F8EFDF';
    ctx.fillRect(76, 170, canvas.width - 152, canvas.height - 320);

    ctx.fillStyle = '#CFA75B';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ORION · TẾT ĐONG ĐẦY YÊU THƯƠNG 2027', canvas.width / 2, 120);

    ctx.fillStyle = '#8E292E';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(`Thân gửi: ${greeting.receiverName}`, canvas.width / 2, 270);

    // Word-wrap greeting message
    ctx.fillStyle = '#49372C';
    ctx.font = '32px sans-serif';
    const words = greeting.message.split(' ');
    let line = '';
    let y = 370;
    const maxWidth = canvas.width - 240;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = `${line}${words[i]} `;
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), canvas.width / 2, y);
        line = `${words[i]} `;
        y += 52;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), canvas.width / 2, y);

    ctx.fillStyle = '#8E292E';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.fillText(`Người gửi: ${greeting.senderName}`, canvas.width / 2, canvas.height - 230);

    ctx.fillStyle = '#F7DFAA';
    ctx.font = '24px sans-serif';
    ctx.fillText(
      combo ? `Quà tặng kèm theo: ${combo.name}` : 'Mỗi món quà, một lời chúc · Xuân 2027',
      canvas.width / 2,
      canvas.height - 92
    );

    const link = document.createElement('a');
    link.download = `thiep-tet-orion-${greeting.token}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onShareTracked?.();
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="greeting-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#2A1E17]/75 overflow-y-auto"
      >
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 24 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full max-w-lg rounded-2xl sm:rounded-3xl ${theme.bg} border-2 ${theme.border} shadow-2xl overflow-y-auto max-h-[92dvh] text-[#FFFBF2] my-auto`}
        >
          {/* Decorative envelope opening flap */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={{ rotateX: flapOpened ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top center' }}
            aria-hidden="true"
            className="h-6 bg-[#CFA75B]/25 border-b border-[#CFA75B]/45"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thiệp lời chúc"
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full bg-black/20 hover:bg-black/35 text-[#FFFBF2] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-5 sm:p-8">
            <div className="text-center">
              <p className={`text-xs font-medium tracking-widest uppercase ${theme.accent}`}>
                {theme.title} · Cây Đào Yêu Thương
              </p>
              <h2
                id="greeting-modal-title"
                className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#FFFBF2]"
              >
                Bao lì xì đã mở
              </h2>
            </div>

            {/* Cream Letter Parchment */}
            <motion.div
              initial={shouldReduceMotion ? undefined : { y: 18, opacity: 0 }}
              animate={shouldReduceMotion ? undefined : { y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="mt-5 rounded-2xl bg-[#F8EFDF] text-[#49372C] p-5 sm:p-6 border border-[#CFA75B]/60 shadow-inner"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#49372C]/70 pb-3 border-b border-[#CFA75B]/35">
                <span>
                  Thân gửi: <strong className="text-[#8E292E]">{greeting.receiverName}</strong>
                </span>
                {combo && <span>{combo.name}</span>}
              </div>

              <p className="mt-4 text-base sm:text-lg leading-relaxed font-normal text-[#49372C] whitespace-pre-line">
                “{greeting.message}”
              </p>

              <div className="mt-5 pt-3 border-t border-[#CFA75B]/35 flex items-center justify-between text-sm">
                <span className="text-[#49372C]/70">
                  Từ: <strong className="font-display text-base text-[#8E292E]">{greeting.senderName}</strong>
                </span>
                {tokenDoc && (
                  <span className="text-xs text-[#49372C]/65 tabular-nums">
                    Lượt mở: {Math.max(1, tokenDoc.openedCount || 1)}
                  </span>
                )}
              </div>
            </motion.div>

            {/* Share & Save Actions */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadGreetingCard}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#CFA75B] text-[#49372C] text-sm font-semibold hover:bg-[#d9b56f] transition-colors min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                <span>Tải ảnh thiệp</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-[#CFA75B]/60 text-[#FFFBF2] text-sm font-medium hover:bg-white/25 transition-colors min-h-[44px]"
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'Đã sao chép liên kết' : 'Chia sẻ thiệp'}</span>
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-[#FFFBF2]/75 flex flex-wrap items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#CFA75B] shrink-0" aria-hidden="true" />
              <span className="break-all">Mã bao lì xì: {greeting.token} · Có thể mở lại bất cứ lúc nào</span>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(greeting.token)}
                aria-label="Sao chép mã bao lì xì"
                className="inline-flex items-center justify-center p-1 hover:text-[#CFA75B] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
