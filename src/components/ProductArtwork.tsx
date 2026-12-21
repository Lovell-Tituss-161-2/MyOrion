import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Loader2 } from 'lucide-react';
import type { Product } from '../types/campaign';
import { getProductImageList } from '../utils/imageUpload';

interface ProductArtworkProps {
  product: Product;
  className?: string;
  frameClassName?: string;
  interactive?: boolean;
  showThumbnails?: boolean;
  autoPlayIntervalMs?: number;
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

export function ProductArtwork({
  product,
  className = '',
  frameClassName = '',
  interactive = false,
  showThumbnails = false,
  autoPlayIntervalMs = 3200,
}: ProductArtworkProps) {
  const imageList = useMemo(() => getProductImageList(product), [product]);
  const listKey = imageList.join('|');
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const [mountedIndices, setMountedIndices] = useState<Record<number, boolean>>({ 0: true });
  const imgRefs = useRef<Record<number, HTMLImageElement | null>>({});
  const accent = BRAND_TONES[product.brandLine] ?? '#8C1D2B';

  // Reset gallery state whenever product or image list changes
  useEffect(() => {
    setActiveIndex(0);
    setPrevIndex(null);
    setLoadedMap({});
    setFailedMap({});
    setMountedIndices({ 0: true });
  }, [product.id, listKey]);

  // Ensure mounted active slide checks browser cache completeness
  useEffect(() => {
    const activeUrl = imageList[activeIndex];
    if (!activeUrl) return;
    setMountedIndices((prev) => (prev[activeIndex] ? prev : { ...prev, [activeIndex]: true }));
    const el = imgRefs.current[activeIndex];
    if (el && el.complete) {
      if (el.naturalWidth > 0) {
        setLoadedMap((prev) => (prev[activeUrl] ? prev : { ...prev, [activeUrl]: true }));
      } else {
        setFailedMap((prev) => (prev[activeUrl] ? prev : { ...prev, [activeUrl]: true }));
      }
    }
  }, [activeIndex, imageList]);

  // Auto-advance sequentially across multiple product images
  useEffect(() => {
    if (imageList.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        for (let step = 1; step <= imageList.length; step += 1) {
          const candidateIdx = (current + step) % imageList.length;
          const candidateUrl = imageList[candidateIdx];
          if (!failedMap[candidateUrl]) {
            setPrevIndex(current);
            setMountedIndices((prev) =>
              prev[candidateIdx] ? prev : { ...prev, [candidateIdx]: true }
            );
            return candidateIdx;
          }
        }
        return current;
      });
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [imageList, isPaused, autoPlayIntervalMs, failedMap]);

  const goToIndex = (targetIdx: number) => {
    if (imageList.length <= 1) return;
    const normalized = ((targetIdx % imageList.length) + imageList.length) % imageList.length;
    if (normalized === activeIndex) return;
    setPrevIndex(activeIndex);
    setMountedIndices((prev) =>
      prev[normalized] ? prev : { ...prev, [normalized]: true }
    );
    setActiveIndex(normalized);
  };

  const activeUrl = imageList[activeIndex] ?? '';
  const allUrlsFailed =
    imageList.length > 0 && imageList.every((u) => Boolean(failedMap[u]));
  const activeFailed = Boolean(activeUrl && failedMap[activeUrl]);
  const activeLoaded = Boolean(activeUrl && loadedMap[activeUrl]);

  if (imageList.length > 0 && !allUrlsFailed) {
    return (
      <div
        className={`flex flex-col w-full h-full ${className}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={`relative w-full flex-1 min-h-0 bg-[#F8EDD9] overflow-hidden ${frameClassName}`}
        >
          {imageList.map((url, idx) => {
            const shouldRender =
              idx === activeIndex ||
              idx === prevIndex ||
              Boolean(mountedIndices[idx]) ||
              Boolean(loadedMap[url]);
            if (!shouldRender) return null;

            const isCurrent = idx === activeIndex;
            const isLoaded = Boolean(loadedMap[url]);
            const isFailed = Boolean(failedMap[url]);
            if (isFailed) return null;

            return (
              <img
                key={`${url}-${idx}`}
                ref={(el) => {
                  imgRefs.current[idx] = el;
                }}
                src={url}
                alt={
                  imageList.length > 1
                    ? `${product.name} (${idx + 1}/${imageList.length})`
                    : product.name
                }
                loading={interactive && idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() =>
                  setLoadedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }))
                }
                onError={() =>
                  setFailedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  isCurrent && isLoaded ? 'opacity-100 z-[2]' : 'opacity-0 z-[1]'
                }`}
              />
            );
          })}

          {!activeLoaded && !activeFailed && (
            <div className="absolute inset-0 z-[3] flex flex-col items-center justify-center p-4 text-center select-none bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5]">
              <Loader2 className="w-5 h-5 text-[#8C1D2B] animate-spin" aria-hidden="true" />
              <span className="mt-1.5 text-[11px] font-medium text-[#49372C]/75">
                Đang tải ảnh sản phẩm...
              </span>
            </div>
          )}

          {activeFailed && (
            <div className="absolute inset-0 z-[3] flex flex-col items-center justify-center p-4 text-center select-none bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5]">
              <ImageOff className="w-5 h-5 text-[#9A5B13]" aria-hidden="true" />
              <span className="mt-1.5 text-[11px] font-medium text-[#7A440B]">
                Ảnh #{activeIndex + 1} không tải được từ nguồn
              </span>
            </div>
          )}

          {imageList.length > 1 && (
            <>
              <span className="pointer-events-none absolute top-2.5 left-2.5 z-[4] px-2 py-0.5 rounded-md bg-[#2B171A]/70 text-[#FFFBF2] text-[10px] font-semibold tabular-nums backdrop-blur-xs">
                {activeIndex + 1}/{imageList.length}
              </span>

              {interactive && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToIndex(activeIndex - 1);
                    }}
                    aria-label="Ảnh trước"
                    className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 z-[5] w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-[#FFFBF2]/92 hover:bg-[#FFFBF2] border border-[#CFA75B]/65 text-[#49372C] hover:text-[#8E292E] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToIndex(activeIndex + 1);
                    }}
                    aria-label="Ảnh tiếp theo"
                    className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 z-[5] w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-[#FFFBF2]/92 hover:bg-[#FFFBF2] border border-[#CFA75B]/65 text-[#49372C] hover:text-[#8E292E] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div
                className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 z-[4] flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#2B171A]/45 backdrop-blur-xs ${
                  interactive ? '' : 'pointer-events-none'
                }`}
              >
                {imageList.map((_, idx) =>
                  interactive ? (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToIndex(idx);
                      }}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? 'w-4 bg-[#FFFBF2]'
                          : 'w-1.5 bg-[#FFFBF2]/55 hover:bg-[#FFFBF2]/85'
                      }`}
                    />
                  ) : (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex ? 'w-3.5 bg-[#FFFBF2]' : 'w-1.5 bg-[#FFFBF2]/55'
                      }`}
                    />
                  )
                )}
              </div>
            </>
          )}
        </div>

        {interactive && showThumbnails && imageList.length > 1 && (
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
            {imageList.map((url, idx) => (
              <button
                key={`${url}-thumb-${idx}`}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-label={`Chọn ảnh ${idx + 1}`}
                className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 bg-[#F8EFDF] transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'border-[#8E292E] shadow-xs'
                    : 'border-[#CFA75B]/45 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={url}
                  alt={`${product.name} thu nhỏ ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const hasSavedUrlButFailed = imageList.length > 0 && allUrlsFailed;

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center p-5 text-center select-none overflow-hidden bg-gradient-to-br from-[#F8EDD9] via-[#FFF6E5] to-[#EFE0C5] border-b border-[#C9A227]/35 ${frameClassName} ${className}`}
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
