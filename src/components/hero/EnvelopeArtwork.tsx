import type {
  EnvelopeDecoration,
  EnvelopeSize,
  EnvelopeVariant,
} from '../../types/campaign';

interface EnvelopeArtworkProps {
  variant?: EnvelopeVariant;
  size?: EnvelopeSize;
  decoration?: EnvelopeDecoration;
  inscription?: string;
  isFocused?: boolean;
  isOpened?: boolean;
}

const VARIANT_STYLES: Record<
  EnvelopeVariant,
  {
    body: string;
    flap: string;
    border: string;
    sealBg: string;
    sealText: string;
    accentLine: string;
    tassel: string;
  }
> = {
  'classic-red': {
    body: 'linear-gradient(165deg, #C82B33 0%, #A61E2E 58%, #821422 100%)',
    flap: '#911826',
    border: '#D4AF37',
    sealBg: '#F5DE93',
    sealText: '#6E1423',
    accentLine: 'rgba(245, 222, 147, 0.52)',
    tassel: '#D4AF37',
  },
  'crimson-gold': {
    body: 'linear-gradient(155deg, #DF3C34 0%, #B82628 46%, #8F1B21 100%)',
    flap: '#D4AF37',
    border: '#F7E39B',
    sealBg: '#6E1423',
    sealText: '#F7E39B',
    accentLine: 'rgba(247, 227, 155, 0.85)',
    tassel: '#F2D67B',
  },
  'blush-peach': {
    body: 'linear-gradient(165deg, #F8CDD2 0%, #EEA4AE 55%, #D9818E 100%)',
    flap: '#DF8B98',
    border: '#C99E2C',
    sealBg: '#6E1423',
    sealText: '#FFF6E5',
    accentLine: 'rgba(110, 20, 35, 0.28)',
    tassel: '#C62B38',
  },
  'deep-burgundy': {
    body: 'linear-gradient(165deg, #8E1B2B 0%, #6E1423 58%, #4F0C18 100%)',
    flap: '#5D101D',
    border: '#D4AF37',
    sealBg: '#E6C25A',
    sealText: '#4F0C18',
    accentLine: 'rgba(230, 194, 90, 0.6)',
    tassel: '#E6C25A',
  },
};

const SIZE_CLASSES: Record<EnvelopeSize, string> = {
  sm: 'w-[18px] h-[27px] sm:w-[28px] sm:h-[42px] md:w-[32px] md:h-[48px]',
  md: 'w-[21px] h-[31px] sm:w-[34px] sm:h-[50px] md:w-[39px] md:h-[57px]',
  lg: 'w-[24px] h-[36px] sm:w-[40px] sm:h-[59px] md:w-[45px] md:h-[66px]',
};

/**
 * Tài nguyên bao lì xì tái sử dụng hỗ trợ 4 biến thể màu, 3 kích thước,
 * 3 kiểu phụ kiện (tua rua / nơ đỏ / nút thắt vàng) và chữ chúc nhỏ cách điệu.
 */
export function EnvelopeArtwork({
  variant = 'classic-red',
  size = 'md',
  decoration = 'tassel',
  inscription = 'Phúc',
  isFocused = false,
  isOpened = false,
}: EnvelopeArtworkProps) {
  const s = VARIANT_STYLES[variant];
  const shortText = inscription.length > 5 ? inscription.slice(0, 5) : inscription;

  return (
    <span className="relative flex flex-col items-center pointer-events-none select-none">
      {/* Hanging metallic cord */}
      <span
        aria-hidden="true"
        className="block w-[1.5px] h-1.5 sm:h-3 bg-gradient-to-b from-[#D4AF37] via-[#F7E39B] to-[#B18A1E] rounded-full"
      />

      {/* Top decoration knot/bow */}
      {decoration === 'red-bow' && (
        <span aria-hidden="true" className="relative -my-[2px] flex items-center justify-center z-10">
          <svg viewBox="0 0 24 10" className="w-3 h-1.5 sm:w-4 sm:h-2">
            <path
              d="M12 5 C8 0, 2 1, 2 5 C2 9, 8 10, 12 5 Z M12 5 C16 0, 22 1, 22 5 C22 9, 16 10, 12 5 Z"
              fill="#C62834"
              stroke="#F5DE93"
              strokeWidth="1"
            />
            <circle cx="12" cy="5" r="2" fill="#F5DE93" />
          </svg>
        </span>
      )}
      {decoration === 'gold-knot' && (
        <span
          aria-hidden="true"
          className="relative -my-[2px] w-1.5 h-1.5 sm:w-2 sm:h-2 rotate-45 border border-[#F7E39B] bg-[#A61E2E] z-10"
        />
      )}

      {/* Envelope body */}
      <span
        className={`relative block ${SIZE_CLASSES[size]} rounded-[3px] overflow-hidden border transition-all duration-200 shadow-[0_5px_12px_rgba(24,4,8,0.58)] ${
          isFocused
            ? 'ring-2 ring-[#F5DE93] shadow-[0_0_20px_rgba(245,222,147,0.85)]'
            : 'group-hover:shadow-[0_0_14px_rgba(212,175,55,0.62)]'
        } ${isOpened ? 'brightness-90 saturate-85' : ''}`}
        style={{
          background: s.body,
          borderColor: isFocused ? '#FFF6E5' : s.border,
        }}
      >
        {/* Top flap triangle accent */}
        <svg
          viewBox="0 0 100 38"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute top-0 inset-x-0 w-full h-[32%]"
        >
          <path d="M0 0 L100 0 L50 36 Z" fill={s.flap} opacity="0.92" />
          <path
            d="M0 0 L50 36 L100 0"
            fill="none"
            stroke={s.accentLine}
            strokeWidth="3.5"
          />
        </svg>

        {/* Fine inner gold frame */}
        <span
          aria-hidden="true"
          className="absolute inset-[2px] rounded-[2px] border pointer-events-none"
          style={{ borderColor: s.accentLine }}
        />

        {/* Stylized center diamond seal / inscription */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full px-[3px] py-[1px] sm:min-w-[20px] sm:min-h-[20px] md:min-w-[23px] md:min-h-[23px] border"
          style={{
            backgroundColor: s.sealBg,
            borderColor: s.border,
            color: s.sealText,
          }}
        >
          <span className="hidden sm:inline font-display font-bold text-[6px] md:text-[7.5px] leading-none tracking-tight text-center whitespace-nowrap">
            {shortText}
          </span>
          <span className="inline sm:hidden w-[5px] h-[5px] rotate-45 rounded-[1px] bg-current opacity-85" />
        </span>

        {/* Subtle sheen sweep for metallic gold look */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/12 to-transparent pointer-events-none"
        />
      </span>

      {/* Hanging silk tassel for tassel variant */}
      {decoration === 'tassel' && (
        <span aria-hidden="true" className="flex flex-col items-center -mt-[1px]">
          <span
            className="w-[1.5px] h-1 sm:h-1.5"
            style={{ backgroundColor: s.tassel }}
          />
          <span
            className="w-[3px] h-2 sm:w-[4px] sm:h-3 rounded-b-full opacity-95"
            style={{
              background: `linear-gradient(180deg, ${s.tassel} 0%, rgba(212,175,55,0.45) 100%)`,
            }}
          />
        </span>
      )}
    </span>
  );
}
