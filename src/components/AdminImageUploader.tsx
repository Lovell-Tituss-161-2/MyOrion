import { useRef, useState } from 'react';
import { ImageOff, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import {
  uploadImageFileCompressed,
  uploadImageUrlCompressed,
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
  const [mode, setMode] = useState<'file' | 'url'>('file');
  const [externalUrl, setExternalUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccessNote(null);
    setBusy(true);
    try {
      const result = await uploadImageFileCompressed(itemId, file);
      onImageUploaded(result.downloadUrl, result);
      setSuccessNote(
        `Đã nén WebP (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}) và lưu ảnh.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ảnh từ thiết bị.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlImport = async () => {
    if (!externalUrl.trim()) {
      setError('Vui lòng dán đường dẫn URL hình ảnh.');
      return;
    }
    setError(null);
    setSuccessNote(null);
    setBusy(true);
    try {
      const result = await uploadImageUrlCompressed(itemId, externalUrl.trim());
      onImageUploaded(result.downloadUrl, result);
      setExternalUrl('');
      setSuccessNote(
        `Đã tải qua proxy, nén WebP (${result.width}×${result.height}px · ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}) và lưu ảnh.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ảnh từ URL này.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/55 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#49372C]">
          Ảnh sản phẩm (tự động tối ưu WebP &amp; lưu Firebase Storage)
        </p>
        {currentImage && onClearImage && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError(null);
              setSuccessNote(null);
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
          {currentImage ? (
            <img
              src={currentImage}
              alt="Xem trước ảnh sản phẩm"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-2">
              <ImageOff className="w-5 h-5 text-[#8E292E]/60 mx-auto" />
              <p className="mt-1 text-[10px] leading-tight text-[#49372C]/65">
                Thiếu ảnh thật
              </p>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="inline-flex rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/50 p-0.5">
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
              <span>Tải tệp ảnh</span>
            </button>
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
              <span>Dán link URL</span>
            </button>
          </div>

          {mode === 'file' ? (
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
          ) : (
            <div className="flex gap-2">
              <input
                type="url"
                value={externalUrl}
                disabled={busy}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://orion.vn/.../anh-san-pham.jpg"
                className="flex-1 min-w-0 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/60 px-3 py-1.5 text-xs text-[#49372C] focus:outline-none focus:border-[#8E292E]"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleUrlImport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#761F24] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{busy ? 'Đang nén...' : 'Tải & Nén WebP'}</span>
              </button>
            </div>
          )}

          {busy && mode === 'file' && (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#315B48]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang nén WebP và tải lên Firebase Storage...</span>
            </p>
          )}
          {successNote && (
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
