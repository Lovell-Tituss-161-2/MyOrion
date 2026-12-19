import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { Product } from '../types/campaign';

interface ProductArtworkProps {
  product: Product;
  className?: string;
}

const BRAND_TONES: Record<string, string> = {
  "O'Star": '#9E2A2B',
  Swing: '#4E2A66',
  'Marine Boy': '#1F5673',
  Toonies: '#A6541C',
  Cornchip: '#996C19',
  Tok: '#7E3524',
  Kobuk: '#5D4037',
  ChocoPie: '#7C1A26',
  Custas: '#9C6D1E',
  Gouté: '#6B4226',
  'Bánh gạo An': '#1F3D2B',
  "C'est Bon": '#8C3B2B',
  Marika: '#7E3E22',
  'BOOM Jelly': '#9E2B57',
  'ProYo!': '#1D5B6B',
  'Choco IQ': '#5C301E',
};

export function ProductArtwork({ product, className = '' }: ProductArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const accent = BRAND_TONES[product.brandLine] ?? '#8C1D2B';

  useEffect(() => {
    setImgError(false);
  }, [product.image]);

  if (product.image && !imgError) {
    return (
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center p-5 text-center select-none overflow-hidden bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5] border-b border-[#C9A227]/35 ${className}`}
      aria-label={`${product.name} – Thiếu ảnh thật, chờ bổ sung`}
    >
      {/* Fine gold hairline frame */}
      <span
        aria-hidden="true"
        className="absolute inset-2.5 rounded-xl border border-[#C9A227]/45 pointer-events-none"
      />

      <span
        className="relative font-display text-xl sm:text-2xl font-bold tracking-tight"
        style={{ color: accent }}
      >
        {product.brandLine}
      </span>

      {product.weight && (
        <span className="relative mt-0.5 text-[11px] font-medium text-[#3E2822]/70">
          {product.weight}
        </span>
      )}

      <div className="relative mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#6E1423]/10 border border-[#8C1D2B]/25 text-[10px] sm:text-[11px] font-medium text-[#6E1423]">
        <ImageOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Thiếu ảnh thật – chờ bổ sung</span>
      </div>

      {product.category === 'thuc-uong' && (
        <span className="relative mt-1.5 text-[10px] font-medium text-[#1F3D2B]">
          Orion VN × Dutch Mill
        </span>
      )}
    </div>
  );
}

