import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { Lock, Mail, UserPlus, X } from 'lucide-react';
import { auth, googleProvider } from '../firebase/client';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: User) => void;
  title?: string;
  contextMessage?: string;
}

export function translateFirebaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Đăng nhập Email/Mật khẩu chưa được bật trong Firebase Console. Bạn hãy dùng Google Sign-In phía trên hoặc bật Email/Password trong Authentication.';
  }
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'Email này đã được đăng ký trước đó. Vui lòng chuyển sang tab Đăng nhập.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Định dạng email không hợp lệ.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Cửa sổ đăng nhập Google đã được đóng trước khi hoàn tất.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Bạn đã thử quá nhiều lần. Vui lòng đợi một chút rồi thử lại.';
  }
  return raw || 'Đăng nhập không thành công. Vui lòng thử lại.';
}

export function AuthPanel({
  onSuccess,
  title = 'Đăng nhập để tiếp tục',
  subtitle = 'Chọn đăng nhập nhanh bằng Google hoặc tài khoản Email & Mật khẩu.',
}: {
  onSuccess?: (user: User) => void;
  title?: string;
  subtitle?: string;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      onSuccess?.(cred.user);
    } catch (err) {
      setError(translateFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    if (mode === 'register') {
      if (password.length < 6) {
        setError('Mật khẩu cần tối thiểu 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận chưa khớp.');
        return;
      }
    }

    setBusy(true);
    try {
      const cred =
        mode === 'login'
          ? await signInWithEmailAndPassword(auth, trimmedEmail, password)
          : await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      onSuccess?.(cred.user);
    } catch (err) {
      setError(translateFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1.5">
        <h2 className="font-display text-2xl font-bold text-[#3E2822]">{title}</h2>
        <p className="text-xs sm:text-sm text-[#3E2822]/75 leading-relaxed">{subtitle}</p>
      </div>

      {/* Priority Google Sign-In */}
      <button
        type="button"
        disabled={busy}
        onClick={handleGoogle}
        className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/75 text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] hover:bg-[#F8EDD9]/60 transition-colors min-h-[46px] disabled:opacity-60 cursor-pointer"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Tiếp tục nhanh với Google</span>
      </button>

      <div className="relative flex items-center justify-center">
        <span className="w-full border-t border-[#C9A227]/35" aria-hidden="true" />
        <span className="px-3 bg-[#FFFBF2] text-[11px] font-medium text-[#3E2822]/60 whitespace-nowrap">
          hoặc bằng Email &amp; Mật khẩu
        </span>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4E6CE] border border-[#C9A227]/40">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-[#8C1D2B] text-[#FFF6E5]'
              : 'text-[#3E2822]/75 hover:text-[#3E2822]'
          }`}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-[#8C1D2B] text-[#FFF6E5]'
              : 'text-[#3E2822]/75 hover:text-[#3E2822]'
          }`}
        >
          Đăng ký tài khoản
        </button>
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-[#3E2822] mb-1">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#3E2822]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3E2822] mb-1">Mật khẩu</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#3E2822]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
            />
          </div>
        </div>

        {mode === 'register' && (
          <div>
            <label className="block text-xs font-semibold text-[#3E2822] mb-1">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#3E2822]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
              />
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#8C1D2B]/10 border border-[#8C1D2B]/30 px-3 py-2 text-xs text-[#8C1D2B]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] transition-colors min-h-[46px] disabled:opacity-60 cursor-pointer"
        >
          {mode === 'register' && <UserPlus className="w-4 h-4" />}
          <span>
            {busy
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Đăng nhập bằng Email'
                : 'Tạo tài khoản & Tiếp tục'}
          </span>
        </button>
      </form>
    </div>
  );
}

export function AuthModal({ isOpen, onClose, onSuccess, title, contextMessage }: AuthModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập tài khoản MyOrion"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#1C070B]/75 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-md rounded-2xl sm:rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/75 p-5 sm:p-7 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ đăng nhập"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full text-[#3E2822]/70 hover:bg-[#F4E6CE] hover:text-[#3E2822] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <AuthPanel
          title={title || 'Đăng nhập để hoàn tất đơn hàng'}
          subtitle={
            contextMessage ||
            'Giỏ hàng của bạn được giữ nguyên. Hãy đăng nhập nhanh để nhập thông tin giao hàng COD.'
          }
          onSuccess={(user) => {
            onSuccess?.(user);
          }}
        />
      </div>
    </div>
  );
}
