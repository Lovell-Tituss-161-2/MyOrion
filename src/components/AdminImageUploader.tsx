import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImageOff,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MAX_PRODUCT_IMAGES,
  uploadImageFileCompressed,
  uploadImageUrlCompressed,
  validateDirectImageUrl,
  type ProcessedImageUpload,
} from '../utils/imageUpload';

interface AdminImageUploaderProps {
  itemId: string;
  currentImage?: string;
  currentImages?: string[];
  multiple?: boolean;
  maxImages?: number;
  onImageUploaded: (downloadUrl: string, stats?: ProcessedImageUpload) => void;
  onImagesChange?: (urls: string[]) => void;
  onClearImage?: () => void;
  onPendingUrlError?: (error: string | null) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function GalleryThumb({
  url,
  index,
  total,
  disabled,
  onMove,
  onRemove,
}: {
  url: string;
  index: number;
  total: number;
  disabled: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
  onRemove: (index: number) => void;
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete) {
      setStatus(el.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [url]);

  return (
    <div className="relative rounded-xl border border-[#CFA75B]/60 bg-[#FFFBF2] overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] w-full bg-[#F8EFDF] flex items-center justify-center overflow-hidden">
        {status !== 'error' ? (
          <>
            <img
              ref={imgRef}
              src={url}
              alt={`Ảnh sản phẩm #${index + 1}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setStatus('loaded')}
              onError={() => setStatus('error')}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                status === 'loaded' ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {status === 'loading' && (
              <Loader2 className="w-4 h-4 text-[#8E292E] animate-spin absolute" />
            )}
          </>
        ) : (
          <div className="px-1.5 text-center">
            <ImageOff className="w-4 h-4 text-[#9A5B13] mx-auto" />
            <p className="mt-0.5 text-[9px] leading-tight text-[#9A5B13] font-medium">
              Lỗi tải URL
            </p>
          </div>
        )}

        <span
          className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold leading-none ${
            index === 0
              ? 'bg-[#8E292E] text-[#FFFBF2]'
              : 'bg-[#49372C]/75 text-[#FFFBF2]'
          }`}
        >
          {index === 0 ? '#1 Chính' : `#${index + 1}`}
        </span>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onRemove(index)}
          aria-label={`Xóa ảnh #${index + 1}`}
          className="absolute top-1 right-1 p-1 rounded-md bg-[#FFFBF2]/90 text-[#8E292E] hover:bg-[#8E292E] hover:text-[#FFFBF2] border border-[#CFA75B]/50 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      {total > 1 && (
        <div className="flex items-center justify-between px-1.5 py-1 bg-[#F8EFDF]/70 border-t border-[#CFA75B]/35">
          <button
            type="button"
            disabled={disabled || index === 0}
            onClick={() => onMove(index, index - 1)}
            aria-label={`Chuyển ảnh #${index + 1} sang trái`}
            className="p-0.5 rounded text-[#49372C]/80 hover:text-[#8E292E] disabled:opacity-30 cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
          </button>
          <span className="text-[9px] font-medium text-[#49372C]/70">
            {index + 1}/{total}
          </span>
          <button
            type="button"
            disabled={disabled || index === total - 1}
            onClick={() => onMove(index, index + 1)}
            aria-label={`Chuyển ảnh #${index + 1} sang phải`}
            className="p-0.5 rounded text-[#49372C]/80 hover:text-[#8E292E] disabled:opacity-30 cursor-pointer"
          >
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminImageUploader({
  itemId,
  currentImage,
  currentImages,
  multiple = false,
  maxImages = MAX_PRODUCT_IMAGES,
  onImageUploaded,
  onImagesChange,
  onClearImage,
  onPendingUrlError,
}: AdminImageUploaderProps) {
  const [mode, setMode] = useState<'url' | 'file'>('url');
  const [externalUrl, setExternalUrl] = useState(() =>
    multiple ? '' : currentImage?.trim() || ''
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const prevItemIdRef = useRef<string>(itemId);

  const imageList = useMemo(() => {
    if (!multiple) {
      const clean = currentImage?.trim() || '';
      return clean ? [clean] : [];
    }
    const rawList = Array.isArray(currentImages) ? currentImages : [];
    const deduped: string[] = [];
    const seen = new Set<string>();
    for (const u of rawList) {
      const clean = typeof u === 'string' ? u.trim() : '';
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        deduped.push(clean);
      }
    }
    if (deduped.length === 0 && currentImage?.trim()) {
      deduped.push(currentImage.trim());
    }
    return deduped.slice(0, maxImages);
  }, [multiple, currentImages, currentImage, maxImages]);

  // Reset draft input & messages when switching to a different product/combo
  useEffect(() => {
    if (prevItemIdRef.current !== itemId) {
      prevItemIdRef.current = itemId;
      setExternalUrl(multiple ? '' : currentImage?.trim() || '');
      setError(null);
      setSuccessNote(null);
      setPreviewFailed(false);
      onPendingUrlError?.(null);
    }
  }, [itemId, multiple, currentImage, onPendingUrlError]);

  // Keep single-preview loading/error status accurate whenever currentImage changes
  useEffect(() => {
    if (multiple) return;
    const clean = currentImage?.trim() || '';
    if (!clean) {
      setPreviewLoading(false);
      setPreviewFailed(false);
      return;
    }
    setPreviewFailed(false);
    const imgEl = previewImgRef.current;
    if (imgEl && imgEl.complete) {
      setPreviewLoading(false);
      if (imgEl.naturalWidth === 0) {
        setPreviewFailed(true);
      }
    } else {
      setPreviewLoading(true);
    }
  }, [currentImage, multiple]);

  const commitMultiImages = (nextList: string[], note?: string) => {
    const cleanList = nextList.slice(0, maxImages);
    onImagesChange?.(cleanList);
    onImageUploaded(cleanList[0] ?? '');
    setError(null);
    onPendingUrlError?.(null);
    if (note) setSuccessNote(note);
  };

  const addUrlsToMultiList = (rawLines: string[], clearInputOnSuccess = true): boolean => {
    const candidates = rawLines
      .map((line) => line.trim())
      .filter(Boolean);
    if (candidates.length === 0) {
      const msg = 'Vui lòng dán đường dẫn URL hình ảnh.';
      setError(msg);
      onPendingUrlError?.(msg);
      return false;
    }

    const validatedUrls: string[] = [];
    for (const candidate of candidates) {
      const checked = validateDirectImageUrl(candidate);
      if (!checked.ok) {
        setError(checked.error);
        setSuccessNote(null);
        onPendingUrlError?.(checked.error);
        return false;
      }
      if (!validatedUrls.includes(checked.url)) {
        validatedUrls.push(checked.url);
      }
    }

    const next = [...imageList];
    let addedCount = 0;
    for (const url of validatedUrls) {
      if (!next.includes(url)) {
        if (next.length >= maxImages) {
          const msg = `Mỗi sản phẩm chỉ hỗ trợ tối đa ${maxImages} ảnh.`;
          setError(msg);
          onPendingUrlError?.(msg);
          return false;
        }
        next.push(url);
        addedCount += 1;
      }
    }

    if (clearInputOnSuccess) {
      setExternalUrl('');
    }
    if (addedCount === 0) {
      setError(null);
      onPendingUrlError?.(null);
      setSuccessNote('Link ảnh này đã có sẵn trong danh sách.');
      return true;
    }
    commitMultiImages(
      next,
      `Đã thêm ${addedCount} ảnh (tổng ${next.length} ảnh). Tiếp tục dán link khác hoặc bấm Lưu.`
    );
    return true;
  };

  const applySingleDirectUrl = (rawValue: string, showEmptyError = true) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setSuccessNote(null);
      if (onClearImage) {
        setError(null);
        onPendingUrlError?.(null);
        onClearImage();
      } else if (showEmptyError) {
        const msg = 'Vui lòng dán đường dẫn URL hình ảnh.';
        setError(msg);
        onPendingUrlError?.(msg);
      }
      return;
    }

    const checked = validateDirectImageUrl(trimmed);
    if (!checked.ok) {
      setError(checked.error);
      setSuccessNote(null);
      onPendingUrlError?.(checked.error);
      return;
    }

    setError(null);
    onPendingUrlError?.(null);
    if (checked.url !== (currentImage?.trim() || '')) {
      setPreviewFailed(false);
      setPreviewLoading(true);
      onImageUploaded(checked.url);
    }
    setSuccessNote('URL hợp lệ – đang xem trước. Bấm Lưu để ghi vào Firestore.');
  };

  const handleExternalUrlChange = (nextVal: string) => {
    setExternalUrl(nextVal);
    if (!multiple) {
      applySingleDirectUrl(nextVal, false);
      return;
    }
    const trimmed = nextVal.trim();
    if (!trimmed) {
      setError(null);
      onPendingUrlError?.(null);
      return;
    }
    if (/^data:/i.test(trimmed)) {
      const msg = 'Không lưu ảnh dạng Base64 vào Firestore. Vui lòng dán URL ảnh HTTP/HTTPS.';
      setError(msg);
      onPendingUrlError?.(msg);
      return;
    }
    setError(null);
    onPendingUrlError?.(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    onPendingUrlError?.(null);
    setSuccessNote(null);
    setPreviewFailed(false);
    setBusy(true);
    try {
      if (!multiple) {
        const result = await uploadImageFileCompressed(itemId, files[0]);
        setExternalUrl(result.downloadUrl);
        onImageUploaded(result.downloadUrl, result);
        setSuccessNote(
          `Đã nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}). Bấm Lưu để hoàn tất.`
        );
      } else {
        const remainingSlots = Math.max(0, maxImages - imageList.length);
        if (remainingSlots === 0) {
          throw new Error(`Đã đạt giới hạn tối đa ${maxImages} ảnh cho sản phẩm.`);
        }
        const uploadedUrls: string[] = [];
        for (const file of files.slice(0, remainingSlots)) {
          const res = await uploadImageFileCompressed(itemId, file);
          uploadedUrls.push(res.downloadUrl);
        }
        const nextList = [...imageList, ...uploadedUrls.filter((u) => !imageList.includes(u))];
        commitMultiImages(
          nextList,
          `Đã nén và thêm ${uploadedUrls.length} ảnh (tổng ${nextList.length} ảnh). Bấm Lưu để hoàn tất.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ảnh từ thiết bị.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlCompressImport = async () => {
    const checked = validateDirectImageUrl(externalUrl);
    if (!checked.ok) {
      setError(checked.error);
      onPendingUrlError?.(checked.error);
      return;
    }
    setError(null);
    onPendingUrlError?.(null);
    setSuccessNote(null);
    setPreviewFailed(false);
    setBusy(true);
    try {
      const result = await uploadImageUrlCompressed(itemId, checked.url);
      if (!multiple) {
        setExternalUrl(result.downloadUrl);
        onImageUploaded(result.downloadUrl, result);
        setSuccessNote(
          `Đã tải về, nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}). Bấm Lưu để cập nhật.`
        );
      } else {
        const nextList = imageList.includes(result.downloadUrl)
          ? imageList
          : [...imageList, result.downloadUrl].slice(0, maxImages);
        setExternalUrl('');
        commitMultiImages(
          nextList,
          `Đã nén ${result.formatLabel} và thêm vào danh sách (tổng ${nextList.length} ảnh). Bấm Lưu để cập nhật.`
        );
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Không thể tải ảnh từ URL này.';
      setError(`${detail} Bạn vẫn có thể dùng link gốc trực tiếp nếu ảnh xem trước hiển thị tốt.`);
    } finally {
      setBusy(false);
    }
  };

  const cleanCurrentImage = currentImage?.trim() || '';

  return (
    <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/55 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-[#49372C]">
            {multiple
              ? 'Thư viện ảnh sản phẩm (thêm nhiều link để tự động chạy lần lượt)'
              : 'Ảnh sản phẩm (ưu tiên dán URL ảnh trực tiếp từ nguồn ngoài)'}
          </p>
          {multiple && (
            <span className="px-2 py-0.5 rounded-md bg-[#FFFBF2] border border-[#CFA75B]/60 text-[10px] font-bold text-[#8E292E] tabular-nums">
              {imageList.length}/{maxImages} ảnh
            </span>
          )}
        </div>
        {(multiple ? imageList.length > 0 || externalUrl : Boolean(cleanCurrentImage || externalUrl)) &&
          onClearImage && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setExternalUrl('');
                setError(null);
                onPendingUrlError?.(null);
                setSuccessNote(null);
                setPreviewFailed(false);
                setPreviewLoading(false);
                if (multiple) {
                  onImagesChange?.([]);
                }
                onClearImage();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8E292E] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{multiple ? 'Xóa tất cả ảnh' : 'Gỡ ảnh'}</span>
            </button>
          )}
      </div>

      {multiple && imageList.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {imageList.map((url, idx) => (
            <GalleryThumb
              key={`${url}-${idx}`}
              url={url}
              index={idx}
              total={imageList.length}
              disabled={busy}
              onMove={(fromIdx, toIdx) => {
                if (toIdx < 0 || toIdx >= imageList.length) return;
                const copy = [...imageList];
                const [moved] = copy.splice(fromIdx, 1);
                copy.splice(toIdx, 0, moved);
                commitMultiImages(copy, 'Đã sắp xếp lại thứ tự chạy ảnh.');
              }}
              onRemove={(removeIdx) => {
                const next = imageList.filter((_, i) => i !== removeIdx);
                if (next.length === 0) {
                  onImagesChange?.([]);
                  onClearImage?.();
                  setSuccessNote(null);
                } else {
                  commitMultiImages(next, `Đã xóa ảnh #${removeIdx + 1} (còn ${next.length} ảnh).`);
                }
              }}
            />
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {!multiple && (
          <div className="relative w-24 h-24 rounded-xl border border-[#CFA75B]/60 bg-[#FFFBF2] overflow-hidden shrink-0 flex items-center justify-center">
            {cleanCurrentImage && !previewFailed ? (
              <>
                <img
                  ref={previewImgRef}
                  src={cleanCurrentImage}
                  alt="Xem trước ảnh sản phẩm"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewFailed(true);
                  }}
                  onLoad={() => {
                    setPreviewLoading(false);
                    setPreviewFailed(false);
                  }}
                  className={`w-full h-full object-cover transition-opacity duration-200 ${
                    previewLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                {previewLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1 bg-[#FFFBF2]">
                    <Loader2 className="w-4 h-4 text-[#8E292E] animate-spin" />
                    <p className="mt-1 text-[10px] text-[#49372C]/70">Đang tải...</p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center px-2">
                <ImageOff className="w-5 h-5 text-[#8E292E]/60 mx-auto" />
                <p className="mt-1 text-[10px] leading-tight text-[#49372C]/70">
                  {previewFailed ? 'Đã có URL nhưng không tải được' : 'Chưa có URL ảnh'}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="flex-1 w-full space-y-2.5">
          <div className="inline-flex rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('url');
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                mode === 'url'
                  ? 'bg-[#8E292E] text-[#FFFBF2]'
                  : 'text-[#49372C]/80 hover:text-[#49372C]'
              }`}
            >
              <Link2 className="w-3 h-3" />
              <span>{multiple ? 'Dán thêm link ảnh' : 'Dán link ảnh'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('file');
                setError(null);
                onPendingUrlError?.(null);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                mode === 'file'
                  ? 'bg-[#8E292E] text-[#FFFBF2]'
                  : 'text-[#49372C]/80 hover:text-[#49372C]'
              }`}
            >
              <Upload className="w-3 h-3" />
              <span>Tải tệp &amp; Nén</span>
            </button>
          </div>

          {mode === 'url' ? (
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  inputMode="url"
                  value={externalUrl}
                  disabled={busy}
                  onChange={(e) => handleExternalUrlChange(e.target.value)}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (!pasted || !pasted.trim()) return;
                    if (multiple) {
                      const lines = pasted.split(/[\r\n]+/).filter((l) => l.trim());
                      const allValid =
                        lines.length > 0 && lines.every((l) => validateDirectImageUrl(l).ok);
                      if (allValid) {
                        e.preventDefault();
                        addUrlsToMultiList(lines, true);
                      }
                    } else {
                      window.setTimeout(() => {
                        setExternalUrl(pasted);
                        applySingleDirectUrl(pasted, true);
                      }, 0);
                    }
                  }}
                  onBlur={() => {
                    if (!multiple) return;
                    const trimmed = externalUrl.trim();
                    if (!trimmed) {
                      setError(null);
                      onPendingUrlError?.(null);
                      return;
                    }
                    const lines = trimmed.split(/[\r\n]+/).filter((l) => l.trim());
                    addUrlsToMultiList(lines, true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (multiple) {
                        addUrlsToMultiList(externalUrl.split(/[\r\n]+/), true);
                      } else {
                        applySingleDirectUrl(externalUrl, true);
                      }
                    }
                  }}
                  placeholder={
                    multiple
                      ? 'Dán link ảnh https://.../anh.jpg (dán là tự thêm vào danh sách)'
                      : 'Dán link ảnh https://.../anh-san-pham.jpg'
                  }
                  className="flex-1 min-w-0 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/60 px-3 py-1.5 text-xs text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                />
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busy || (multiple && imageList.length >= maxImages)}
                    onClick={() => {
                      if (multiple) {
                        addUrlsToMultiList(externalUrl.split(/[\r\n]+/), true);
                      } else {
                        applySingleDirectUrl(externalUrl, true);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold hover:bg-[#274A3A] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {multiple ? (
                      <Plus className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>{multiple ? 'Thêm ảnh' : 'Dùng link'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy || (multiple && imageList.length >= maxImages)}
                    onClick={handleUrlCompressImport}
                    title="Tùy chọn: tải ảnh về máy chủ và nén WebP/JPEG"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/75 text-[#8E292E] text-xs font-semibold hover:bg-[#FDEFC7] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{busy ? 'Đang nén...' : 'Tải & Nén'}</span>
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-[#49372C]/70 leading-snug">
                {multiple
                  ? 'Có thể dán nhiều link liên tiếp (mỗi lần 1 link hoặc nhiều dòng). Ảnh sẽ tự chạy lần lượt trên trang sản phẩm; ảnh #1 là ảnh bìa.'
                  : 'Trình duyệt tải ảnh trực tiếp từ URL nguồn (không tốn băng thông máy chủ, không lưu Base64 vào Firestore).'}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple={multiple}
                  disabled={busy}
                  onChange={handleFileChange}
                  className="block w-full text-xs text-[#49372C] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#CFA75B]/70 file:text-xs file:font-semibold file:bg-[#FFFBF2] file:text-[#49372C] hover:file:border-[#8E292E] cursor-pointer"
                />
              </div>
              <p className="text-[10px] text-[#49372C]/70 leading-snug">
                Tự nén sang WebP/JPEG (tối đa 960px){multiple ? ' và thêm vào bộ ảnh' : ''}. Nếu hosting không giữ tệp tạm, hãy ưu tiên tab &ldquo;{multiple ? 'Dán thêm link ảnh' : 'Dán link ảnh'}&rdquo;.
              </p>
            </div>
          )}

          {busy && mode === 'file' && (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#315B48]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang nén ảnh và tải lên máy chủ...</span>
            </p>
          )}
          {!multiple && previewFailed && cleanCurrentImage && (
            <p role="alert" className="text-[11px] text-[#9A5B13] font-medium">
              URL hợp lệ nhưng trình duyệt không tải được ảnh từ nguồn này (có thể do link sai tệp ảnh hoặc máy chủ nguồn chặn truy cập trực tiếp). Bạn vẫn có thể lưu URL hoặc đổi sang link ảnh khác.
            </p>
          )}
          {successNote && (multiple || (!previewFailed && !previewLoading && cleanCurrentImage)) && (
            <p className="text-[11px] text-[#315B48] font-medium">{successNote}</p>
          )}
          {error && (
            <p role="alert" className="text-[11px] text-[#8E292E] font-medium">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
