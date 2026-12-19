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
}: AdminImageUploaderProps) {
  const [mode, setMode] = useState<'url' | 'file'>('url');
  const [externalUrl, setExternalUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastAppliedUrlRef = useRef<string>('');

  useEffect(() => {
    setPreviewFailed(false);
  }, [currentImage]);

  const applyDirectUrl = (rawValue: string, showValidationError = true) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      if (showValidationError) {
        setError('Vui lòng dán đường dẫn URL hình ảnh.');
      }
      return;
    }

    const checked = validateDirectImageUrl(trimmed);
    if (!checked.ok) {
      if (showValidationError) {
        setError(checked.error);
        setSuccessNote(null);
      }
      return;
    }

    if (checked.url === lastAppliedUrlRef.current && checked.url === currentImage) {
      return;
    }

    lastAppliedUrlRef.current = checked.url;
    setError(null);
    setPreviewFailed(false);
    onImageUploaded(checked.url);
    setSuccessNote('Đã áp dụng trực tiếp link ảnh! Bấm Lưu để cập nhật sản phẩm.');
  };

  // Auto-apply valid external image URL shortly after user finishes typing/pasting
  useEffect(() => {
    if (mode !== 'url' || busy) return;
    const trimmed = externalUrl.trim();
    if (!trimmed) return;
    const checked = validateDirectImageUrl(trimmed);
    if (!checked.ok) return;

    const timer = window.setTimeout(() => {
      applyDirectUrl(trimmed, false);
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalUrl, mode, busy]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccessNote(null);
    setPreviewFailed(false);
    setBusy(true);
    try {
      const result = await uploadImageFileCompressed(itemId, file);
      lastAppliedUrlRef.current = result.downloadUrl;
      onImageUploaded(result.downloadUrl, result);
      setSuccessNote(
        `Đã nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}) và lưu ảnh.`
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
      return;
    }
    setError(null);
    setSuccessNote(null);
    setPreviewFailed(false);
    setBusy(true);
    try {
      const result = await uploadImageUrlCompressed(itemId, checked.url);
      lastAppliedUrlRef.current = result.downloadUrl;
      onImageUploaded(result.downloadUrl, result);
      setExternalUrl('');
      setSuccessNote(
        `Đã tải về, nén ${result.formatLabel} (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}) và lưu máy chủ.`
      );
    } catch (err) {
      // Fall back clearly to suggesting direct URL usage
      const detail = err instanceof Error ? err.message : 'Không thể tải ảnh từ URL này.';
      setError(`${detail} Bạn vẫn có thể giữ link gốc trực tiếp nếu ảnh xem trước hiển thị tốt.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/55 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#49372C]">
          Ảnh sản phẩm (dán link trực tiếp hoặc tải ảnh nén lên máy chủ)
        </p>
        {currentImage && onClearImage && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              lastAppliedUrlRef.current = '';
              setExternalUrl('');
              setError(null);
              setSuccessNote(null);
              setPreviewFailed(false);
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
        <div className="w-24 h-24 rounded-xl border border-[#CFA75B]/60 bg-[#FFFBF2] overflow-hidden shrink-0 flex items-center justify-center">
          {currentImage && !previewFailed ? (
            <img
              src={currentImage}
              alt="Xem trước ảnh sản phẩm"
              referrerPolicy="no-referrer"
              onError={() => setPreviewFailed(true)}
              onLoad={() => setPreviewFailed(false)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-2">
              <ImageOff className="w-5 h-5 text-[#8E292E]/60 mx-auto" />
              <p className="mt-1 text-[10px] leading-tight text-[#49372C]/65">
                {previewFailed ? 'Link lỗi / chặn hiển thị' : 'Chưa có ảnh'}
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
                  onChange={(e) => {
                    setExternalUrl(e.target.value);
                    setError(null);
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (pasted && pasted.trim()) {
                      window.setTimeout(() => applyDirectUrl(pasted, true), 0);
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
                Mẹo: Dán link ảnh trực tiếp (HTTPS) sẽ tự động hiện ngay ở khung xem trước bên trái mà không cần nén lại.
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
                Tự nén sang WebP/JPEG (tối đa 960px) và lưu lên máy chủ. Nếu máy chủ hosting không giữ tệp tạm, hãy ưu tiên tab &ldquo;Dán link ảnh&rdquo;.
              </p>
            </div>
          )}

          {busy && mode === 'file' && (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#315B48]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang nén ảnh và tải lên máy chủ...</span>
            </p>
          )}
          {previewFailed && currentImage && (
            <p role="alert" className="text-[11px] text-[#8E292E] font-medium">
              Trình duyệt không tải được ảnh từ đường dẫn này. Hãy chắc chắn bạn copy đúng link trực tiếp của tệp ảnh (không phải link trang web).
            </p>
          )}
          {successNote && !previewFailed && (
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
