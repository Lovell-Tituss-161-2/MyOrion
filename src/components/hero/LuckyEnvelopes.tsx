import { motion, useReducedMotion } from 'framer-motion';
import type { EnvelopeAnchor } from '../../types/campaign';
import { playEnvelopeHoverChimeSfx, playEnvelopeTapSfx } from '../../utils/soundEngine';
import { EnvelopeArtwork } from './EnvelopeArtwork';

interface LuckyEnvelopesProps {
  anchors: EnvelopeAnchor[];
  activeAnchorId: string | null;
  openedAnchorIds: string[];
  isWindGusting: boolean;
  onSelectAnchor: (anchor: EnvelopeAnchor) => void;
}

/**
 * Lớp 2 (Interactive Overlay): Render 30–35 bao lì xì đa dạng theo tọa độ EnvelopeAnchor[].
 * Mỗi bao có góc xoay, kích thước, màu sắc, phụ kiện và chu kỳ đung đưa lệch pha tự nhiên.
 */
export function LuckyEnvelopes({
  anchors,
  activeAnchorId,
  openedAnchorIds,
  isWindGusting,
  onSelectAnchor,
}: LuckyEnvelopesProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {anchors.map((anchor) => {
        const isFocused = activeAnchorId === anchor.id;
        const isOpened = anchor.isOpened || openedAnchorIds.includes(anchor.id);

        return (
          <motion.button
            key={anchor.id}
            type="button"
            data-sfx="custom"
            onMouseEnter={() => playEnvelopeHoverChimeSfx()}
            onClick={() => {
              playEnvelopeTapSfx();
              onSelectAnchor(anchor);
            }}
            aria-label={
              anchor.demoToken
                ? `Mở ${anchor.label} (mẫu tương tác)`
                : `Chọn bao lì xì ${anchor.label}`
            }
            style={{
              left: `${anchor.xPercent}%`,
              top: `${anchor.yPercent}%`,
              transformOrigin: 'top center',
            }}
            initial={false}
            animate={
              shouldReduceMotion
                ? { scale: anchor.scale }
                : {
                    scale: isFocused ? anchor.scale * 1.2 : anchor.scale,
                    rotate: isWindGusting
                      ? [
                          anchor.rotateDeg,
                          anchor.rotateDeg + 12,
                          anchor.rotateDeg - 9,
                          anchor.rotateDeg,
                        ]
                      : [
                          anchor.rotateDeg - 2.8,
                          anchor.rotateDeg + 2.8,
                          anchor.rotateDeg - 2.8,
                        ],
                  }
            }
            transition={{
              duration: isWindGusting ? 1.45 : anchor.swayDuration,
              delay: isWindGusting ? 0 : anchor.swayDelay,
              repeat: isWindGusting ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            whileHover={shouldReduceMotion ? undefined : { scale: anchor.scale * 1.18 }}
            whileTap={shouldReduceMotion ? undefined : { scale: anchor.scale * 0.94 }}
            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-[8%] group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] rounded-md flex flex-col items-center cursor-pointer ${
              isFocused ? 'z-40' : 'z-10 hover:z-30'
            }`}
          >
            <EnvelopeArtwork
              variant={anchor.envelopeVariant}
              size={anchor.size}
              decoration={anchor.decoration}
              inscription={anchor.inscription}
              isFocused={isFocused}
              isOpened={isOpened}
            />

            {/* Hover Tooltip */}
            <span className="hidden sm:block opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity mt-1 px-2 py-0.5 rounded bg-[#420B15]/95 border border-[#D4AF37]/60 text-[#FFF6E5] text-[10px] font-medium whitespace-nowrap shadow-md pointer-events-none">
              {anchor.demoToken ? `${anchor.label} · Mở thử` : anchor.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
