import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImageOff, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import {
  uploadImageFileCompressed,
  uploadImageUrlCompressed,
  validateDirectImageUrl,
  type ProcessedImageUpload,
} from '../utils/imageUpload';

interface AdminImageUploaderProps {
  itemId: string;
  currentImage?: string;
  onImageUploaded: (downloadUrl: string, stats?: ProcessedImageUpload) => void;
  onClearImage?: () => void;
  onPendingUrlError?: (error: string | null) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function AdminImageUploader({
  itemId,
  currentImage,
  onImageUploaded,
  onClearImage,
  onPendingUrlError,
}: AdminImageUploaderProps) {
  const [mode, setMode] = useState<'url' | 'file'>('url');
  const [externalUrl, setExternalUrl] = useState(() => currentImage?.trim() || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const prevItemIdRef = useRef<string>(itemId);

  // Reset draft input & messages when switching to a different product/combo
  useEffect(() => {
    if (prevItemIdRef.current !== itemId) {
      prevItemIdRef.current = itemId;
      setExternalUrl(currentImage?.trim() || '');
      setError(null);
      setSuccessNote(null);
      setPreviewFailed(false);
      onPendingUrlError?.(null);
    }
  }, [itemId, currentImage, onPendingUrlError]);

  // Keep preview loading/error status accurate whenever currentImage changes
  useEffect(() => {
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
  }, [currentImage]);

  const applyDirectUrl = (rawValue: string, showEmptyError = true) => {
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
    applyDirectUrl(nextVal, false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    onPendingUrlError?.(null);
    setSuccessNote(null);
    setPreviewFailed(false);
    setBusy(true);
    try {
      const result = await uploadImageFileCompressed(itemId, file);
      setExternalUrl(result.downloadUrl);
      onImageUploaded(result.downloadUrl, result);
      setSuccessNote(
        `Đã nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}). Bấm Lưu để hoàn tất.`
      );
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
      setExternalUrl(result.downloadUrl);
      onImageUploaded(result.downloadUrl, result);
      setSuccessNote(
        `Đã tải về, nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}). Bấm Lưu để cập nhật.`
      );
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Không thể tải ảnh từ URL này.';
      setError(`${detail} Bạn vẫn có thể giữ link gốc trực tiếp nếu ảnh xem trước hiển thị tốt.`);
    } finally {
      setBusy(false);
    }
  };

  const cleanCurrentImage = currentImage?.trim() || '';

  return (
    <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/55 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#49372C]">
          Ảnh sản phẩm (ưu tiên dán URL ảnh trực tiếp từ nguồn ngoài)
        </p>
        {(cleanCurrentImage || externalUrl) && onClearImage && (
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
              onClearImage();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8E292E] hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Gỡ ảnh</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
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
              <span>Dán link ảnh</span>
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
                  type="url"
                  value={externalUrl}
                  disabled={busy}
                  onChange={(e) => handleExternalUrlChange(e.target.value)}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (pasted && pasted.trim()) {
                      window.setTimeout(() => {
                        setExternalUrl(pasted);
                        applyDirectUrl(pasted, true);
                      }, 0);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyDirectUrl(externalUrl, true);
                    }
                  }}
                  placeholder="Dán link ảnh https://.../anh-san-pham.jpg"
                  className="flex-1 min-w-0 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/60 px-3 py-1.5 text-xs text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                />
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => applyDirectUrl(externalUrl, true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold hover:bg-[#274A3A] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Dùng link</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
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
                Trình duyệt tải ảnh trực tiếp từ URL nguồn (không tốn băng thông máy chủ, không lưu Base64 vào Firestore).
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  disabled={busy}
                  onChange={handleFileChange}
                  className="block w-full text-xs text-[#49372C] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#CFA75B]/70 file:text-xs file:font-semibold file:bg-[#FFFBF2] file:text-[#49372C] hover:file:border-[#8E292E] cursor-pointer"
                />
              </div>
              <p className="text-[10px] text-[#49372C]/70 leading-snug">
                Tự nén sang WebP/JPEG (tối đa 960px). Nếu hosting không giữ tệp tạm, hãy ưu tiên tab &ldquo;Dán link ảnh&rdquo;.
              </p>
            </div>
          )}

          {busy && mode === 'file' && (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#315B48]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang nén ảnh và tải lên máy chủ...</span>
            </p>
          )}
          {previewFailed && cleanCurrentImage && (
            <p role="alert" className="text-[11px] text-[#9A5B13] font-medium">
              URL hợp lệ nhưng trình duyệt không tải được ảnh từ nguồn này (có thể do link sai tệp ảnh hoặc máy chủ nguồn chặn truy cập trực tiếp). Bạn vẫn có thể lưu URL hoặc đổi sang link ảnh khác.
            </p>
          )}
          {successNote && !previewFailed && !previewLoading && cleanCurrentImage && (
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
