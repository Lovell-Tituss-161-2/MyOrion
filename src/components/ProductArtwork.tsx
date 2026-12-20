import { useEffect, useRef, useState } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';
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
  const cleanImageUrl = product.image?.trim() || '';
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(
    cleanImageUrl ? 'loading' : 'loaded'
  );
  const imgRef = useRef<HTMLImageElement | null>(null);
  const accent = BRAND_TONES[product.brandLine] ?? '#8C1D2B';

  useEffect(() => {
    if (!cleanImageUrl) {
      setImgStatus('loaded');
      return;
    }
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete) {
      setImgStatus(imgEl.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setImgStatus('loading');
    }
  }, [cleanImageUrl]);

  if (cleanImageUrl && imgStatus !== 'error') {
    return (
      <div className={`relative w-full h-full bg-[#F8EDD9] overflow-hidden ${className}`}>
        {imgStatus === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center select-none bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5]">
            <Loader2 className="w-5 h-5 text-[#8C1D2B] animate-spin" aria-hidden="true" />
            <span className="mt-1.5 text-[11px] font-medium text-[#49372C]/75">
              Đang tải ảnh sản phẩm...
            </span>
          </div>
        )}
        <img
          ref={imgRef}
          src={cleanImageUrl}
          alt={product.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgStatus('loaded')}
          onError={() => setImgStatus('error')}
          className={`w-full h-full object-cover transition-opacity duration-200 ${
            imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  const hasSavedUrlButFailed = Boolean(cleanImageUrl) && imgStatus === 'error';

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center p-5 text-center select-none overflow-hidden bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5] border-b border-[#C9A227]/35 ${className}`}
      aria-label={
        hasSavedUrlButFailed
          ? `${product.name} – Đã có URL nhưng nguồn ảnh không tải được`
          : `${product.name} – Thiếu ảnh thật, chờ bổ sung`
      }
    >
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

      <div
        className={`relative mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] sm:text-[11px] font-medium ${
          hasSavedUrlButFailed
            ? 'bg-[#9A5B13]/12 border-[#9A5B13]/30 text-[#7A440B]'
            : 'bg-[#6E1423]/10 border-[#8C1D2B]/25 text-[#6E1423]'
        }`}
      >
        <ImageOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {hasSavedUrlButFailed
            ? 'Đã có URL nhưng không tải được ảnh'
            : 'Thiếu ảnh thật – chờ bổ sung'}
        </span>
      </div>

      {product.category === 'thuc-uong' && (
        <span className="relative mt-1.5 text-[10px] font-medium text-[#1F3D2B]">
          Orion VN × Dutch Mill
        </span>
      )}
    </div>
  );
}
