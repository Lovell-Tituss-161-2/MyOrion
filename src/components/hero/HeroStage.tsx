import { useEffect, useState } from 'react';
import { Gift, QrCode, Sparkles, Wind } from 'lucide-react';
import { CAMPAIGN_COUPLETS } from '../../data/couplets';
import type { EnvelopeAnchor } from '../../types/campaign';
import { CameraController } from './CameraController';
import { ChildrenPlayDiorama } from './ChildrenPlayDiorama';
import { CoupletBanner } from './CoupletBanner';
import { FallingPetals } from './FallingPetals';
import { FamilyEnvelopeDiorama } from './FamilyEnvelopeDiorama';
import { FortuneTellerDiorama } from './FortuneTellerDiorama';
import { GrandpaScholarDiorama, type CharacterOriginRect } from './GrandpaScholarDiorama';
import { LuckyEnvelopes } from './LuckyEnvelopes';
import { TetCountdown } from '../TetCountdown';
import { TetGroundScene } from './TetGroundScene';
import { WindGustOverlay } from './WindGustOverlay';
import {
  playFirecrackerPopSfx,
  playModalOpenSfx,
  playTempleBellSfx,
  playWindGustSfx,
} from '../../utils/soundEngine';

interface HeroStageProps {
  anchors: EnvelopeAnchor[];
  activeEnvelopeSlot: number | null;
  openedAnchorIds: string[];
  windTriggerCount: number;
  onSelectEnvelope: (anchor: EnvelopeAnchor) => void;
  onOpenCalligraphy: (origin?: CharacterOriginRect) => void;
  onOpenFortune: (origin?: CharacterOriginRect) => void;
  onOpenFamilyEnvelope?: (origin?: CharacterOriginRect) => void;
  onOpenChildrenPlay?: (origin?: CharacterOriginRect) => void;
  onOpenCreateGreeting: () => void;
  onLookupToken: (token: string) => void;
  lookupLoading?: boolean;
  lookupError?: string | null;
}

/**
 * HeroStage 3 lớp: TetGroundScene (cây đào cổ thụ parallax) + LuckyEnvelopes[] + Ambient Particle Layer,
 * tích hợp trực tiếp hai diorama Ông Đồ & Thầy Luận Xuân hai bên gốc đào.
 */
export function HeroStage({
  anchors,
  activeEnvelopeSlot,
  openedAnchorIds,
  windTriggerCount,
  onSelectEnvelope,
  onOpenCalligraphy,
  onOpenFortune,
  onOpenFamilyEnvelope,
  onOpenChildrenPlay,
  onOpenCreateGreeting,
  onLookupToken,
  lookupLoading,
  lookupError,
}: HeroStageProps) {
  const [isWindGusting, setIsWindGusting] = useState(false);
  const [tokenInput, setTokenInput] = useState('');

  useEffect(() => {
    if (windTriggerCount === 0) return;
    setIsWindGusting(true);
    const timer = window.setTimeout(() => setIsWindGusting(false), 1600);
    return () => window.clearTimeout(timer);
  }, [windTriggerCount]);

  const activeAnchor =
    activeEnvelopeSlot != null
      ? anchors.find((a) => a.slot === activeEnvelopeSlot) ?? null
      : null;

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    onLookupToken(cleaned);
  };

  return (
    <section
      aria-label="Cây Đào Yêu Thương 2027"
      className="relative overflow-hidden pt-2 pb-6 sm:pt-3 sm:pb-8"
    >
      {/* Two asymmetric peach branches emerging from the outermost left/right section borders, independent of central tree */}
      {CAMPAIGN_COUPLETS.map((couplet) => (
        <CoupletBanner key={couplet.id} couplet={couplet} isWindGusting={isWindGusting} />
      ))}

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Campaign Headline on rich burgundy backdrop */}
        <div className="text-center max-w-3xl mx-auto mb-2 sm:mb-2.5">
          <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-[#E8CA68] uppercase">
            Orion Việt Nam · Xuân Đinh Mùi 2027
          </p>
          <h1
            className="mt-0.5 font-display font-bold leading-[1.1] text-balance tet-gold-text drop-shadow-[0_4px_18px_rgba(24,4,8,0.65)]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            Tết Đong Đầy Yêu Thương 2027
          </h1>
          <p className="mt-1 text-xs sm:text-[13px] text-[#FFF6E5]/88 max-w-2xl mx-auto leading-relaxed">
            “Mỗi món quà, một lời chúc. Mỗi bao lì xì, một câu chuyện.” Chạm vào bao lì xì trên
            cành đào cổ thụ hoặc trò chuyện cùng Ông Đồ &amp; Thầy Luận Xuân dưới gốc cây.
          </p>
        </div>

        {/* Countdown đến Giao thừa Tết Đinh Mùi 2027 */}
        <TetCountdown />

        {/* 3-Layer Interactive Hero Scene Frame (expanded to max-w-[970px] on wide desktop to reduce excess margin) */}
        <div className="relative mx-auto max-w-[920px] min-[1400px]:max-w-[970px]">
          <div
            data-testid="hero-tree-stage"
            className="relative rounded-3xl border border-[#D4AF37]/75 bg-[#5E101E] shadow-[0_24px_60px_-20px_rgba(20,3,6,0.85)] overflow-hidden"
          >
            {/* Ceremonial Đinh Mùi 2027 Seal Badge (top-left with generous edge padding) */}
            <div
              data-testid="dinh-mui-seal"
              className="hidden sm:flex flex-col items-center justify-center absolute top-4 left-4 sm:top-5 sm:left-5 z-30 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-b from-[#FFF7E8]/95 to-[#F3DFBA]/95 border border-[#C9A227] shadow-[0_10px_24px_rgba(20,3,6,0.58)] select-none pointer-events-none"
            >
              <span
                aria-hidden="true"
                className="absolute inset-[3px] rounded-[9px] border border-[#C9A227]/60 pointer-events-none tet-breath-gold"
              />
              <span className="relative text-[9px] sm:text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8C1D2B]/85 leading-none">
                Xuân 2027
              </span>
              <span className="relative mt-0.5 font-display text-sm sm:text-base font-bold text-[#7A1120] leading-tight">
                Đinh Mùi
              </span>
            </div>

            {/* Ceremonial Gió xuân Interactive Seal Button (top-right with generous edge padding) */}
            <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30">
              <button
                type="button"
                data-sfx="custom"
                onClick={() => {
                  playWindGustSfx();
                  setIsWindGusting((v) => !v);
                }}
                className={`relative inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-gradient-to-b from-[#7E1425]/95 to-[#540A16]/95 border text-xs sm:text-sm font-display font-semibold tracking-wide text-[#F9E7A5] transition-all whitespace-nowrap cursor-pointer ${
                  isWindGusting
                    ? 'border-[#FCE79C] shadow-[0_0_20px_rgba(232,202,104,0.38)]'
                    : 'border-[#D4AF37]/85 shadow-[0_10px_24px_rgba(20,3,6,0.58)] hover:border-[#FCE79C]'
                }`}
                title="Thổi một làn gió xuân qua cây đào (kèm âm gió & chuông đào)"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-[3px] rounded-[9px] border border-[#F5DE93]/45 pointer-events-none tet-breath-gold-mid"
                />
                <Wind className="relative w-4 h-4 text-[#E8CA68]" aria-hidden="true" />
                <span className="relative">Gió xuân</span>
              </button>
            </div>

            <CameraController activeAnchor={activeAnchor}>
              {/* Layer 1: Ancient Peach Blossom Tree Backdrop (2-depth parallax) */}
              <TetGroundScene isWindGusting={isWindGusting} />

              {/* Layer 3: Falling Petals + subtle Gold Dust */}
              <FallingPetals isWindGusting={isWindGusting} />

              {/* Transient Wind Gust Ribbon */}
              <WindGustOverlay active={isWindGusting} />

              {/* Two secondary recessed dioramas placed symmetrically closer to the trunk axis, lower & behind elders/envelopes (sm+ only) */}
              <div className="hidden sm:flex justify-center absolute left-[37%] md:left-[38%] -translate-x-1/2 bottom-0 pointer-events-none z-[15] opacity-90">
                <FamilyEnvelopeDiorama
                  onClick={(origin) => {
                    playModalOpenSfx();
                    onOpenFamilyEnvelope?.(origin);
                  }}
                />
              </div>
              <div className="hidden sm:flex justify-center absolute right-[37%] md:right-[38%] translate-x-1/2 bottom-0 pointer-events-none z-[15] opacity-90">
                <ChildrenPlayDiorama
                  onClick={(origin) => {
                    playModalOpenSfx();
                    onOpenChildrenPlay?.(origin);
                  }}
                />
              </div>

              {/* Layer 2: Interactive Lucky Envelopes anchored by % */}
              <LuckyEnvelopes
                anchors={anchors}
                activeAnchorId={activeAnchor?.id ?? null}
                openedAnchorIds={openedAnchorIds}
                isWindGusting={isWindGusting}
                onSelectAnchor={onSelectEnvelope}
              />

              {/* Integrated Seamless Character Dioramas nestled beside the trunk roots */}
              <div className="hidden sm:flex items-end justify-between absolute inset-x-[2%] md:inset-x-[3%] bottom-[1%] pointer-events-none z-20">
                <GrandpaScholarDiorama
                  onClick={(origin) => {
                    playModalOpenSfx();
                    onOpenCalligraphy(origin);
                  }}
                />
                <FortuneTellerDiorama
                  onClick={(origin) => {
                    playTempleBellSfx();
                    onOpenFortune(origin);
                  }}
                />
              </div>
            </CameraController>

            {/* Compact mobile-only diorama row directly under scene (keeps the 2 primary elders spacious on small screens) */}
            <div className="flex sm:hidden items-end justify-around py-3 px-2 bg-[#480915] border-t border-[#D4AF37]/25">
              <GrandpaScholarDiorama
                onClick={(origin) => {
                  playModalOpenSfx();
                  onOpenCalligraphy(origin);
                }}
              />
              <FortuneTellerDiorama
                onClick={(origin) => {
                  playTempleBellSfx();
                  onOpenFortune(origin);
                }}
              />
            </div>
          </div>
        </div>

        {/* Action & QR Token Bar — unified Tết gold-trimmed seal styling */}
        <div className="relative mt-3 max-w-[920px] min-[1400px]:max-w-[970px] mx-auto tet-ivory-card rounded-2xl border border-[#C9A227]/85 shadow-[0_18px_40px_-20px_rgba(20,3,6,0.72),inset_0_0_0_2px_rgba(201,162,39,0.22)] p-3 sm:p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] rounded-[13px] border border-[#D4AF37]/30 tet-breath-gold-slow"
          />
          <form onSubmit={handleTokenSubmit} className="flex-1 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <QrCode
                className="w-4 h-4 text-[#8C1D2B]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="hero-token-input" className="sr-only">
                Nhập mã bao lì xì trên thẻ QR
              </label>
              <input
                id="hero-token-input"
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Nhập mã 6 ký tự (hoa/thường đều được)..."
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#C9A227]/80 pl-10 pr-3 py-2.5 text-sm text-[#3E2822] placeholder:text-[#3E2822]/55 shadow-[inset_0_1px_2px_rgba(62,40,34,0.06)] focus:outline-none focus:border-[#8C1D2B]"
              />
            </div>
            <button
              type="submit"
              disabled={lookupLoading}
              className="relative px-4 py-2.5 rounded-xl tet-crimson-btn border border-[#D4AF37]/90 shadow-[0_6px_16px_rgba(88,11,24,0.32),inset_0_0_0_1px_rgba(249,231,165,0.28)] text-sm font-semibold text-[#FFF6E5] hover:border-[#FCE79C] transition-all whitespace-nowrap disabled:opacity-60 min-h-[44px] cursor-pointer"
            >
              {lookupLoading ? 'Đang mở...' : 'Mở bao lì xì'}
            </button>
          </form>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 lg:pl-3 lg:border-l lg:border-[#C9A227]/45">
            <button
              type="button"
              onClick={onOpenCreateGreeting}
              className="relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl tet-gold-btn border border-[#8E6914]/75 shadow-[0_6px_16px_rgba(110,78,12,0.22),inset_0_0_0_1px_rgba(255,248,225,0.5)] text-sm font-semibold text-[#471119] hover:brightness-105 transition-all whitespace-nowrap min-h-[44px] cursor-pointer"
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Viết lời chúc &amp; Tạo QR</span>
            </button>
            <button
              type="button"
              data-sfx="custom"
              onClick={() => {
                playFirecrackerPopSfx();
                onLookupToken('ORION2027-DEMO-PHUC01');
              }}
              className="relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-b from-[#FFF8EA] to-[#F3E2C0] border border-[#C9A227]/85 shadow-[0_4px_12px_rgba(62,40,34,0.1),inset_0_0_0_1px_rgba(255,255,255,0.65)] text-[#7D1322] text-sm font-semibold hover:border-[#A87F18] transition-all whitespace-nowrap min-h-[44px] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#B18A1E]" aria-hidden="true" />
              <span>Mở lì xì mẫu</span>
            </button>
          </div>
        </div>

        {lookupError && (
          <p
            role="alert"
            className="mt-3 max-w-5xl mx-auto text-center text-sm font-medium text-[#FFF6E5] bg-[#4A0E19]/90 border border-[#D4AF37]/60 rounded-xl px-4 py-2"
          >
            {lookupError}
          </p>
        )}
      </div>
    </section>
  );
}
