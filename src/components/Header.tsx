import { useId, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Crown,
  LogIn,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AdminRole } from '../types/campaign';
import { playModalOpenSfx, playNavWoodClickSfx, setSfxRuntimeState } from '../utils/soundEngine';
import { MyOrionLogo } from './MyOrionLogo';
import { SoundControlPanel } from './SoundControlPanel';

export type AppRoute =
  | 'home'
  | 'combos'
  | 'snack'
  | 'banh-keo'
  | 'thuc-uong'
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms-of-service'
  | 'create-greeting'
  | 'product-detail'
  | 'zodiac-cards'
  | 'my-orders'
  | 'account'
  | 'admin';

interface HeaderProps {
  currentRoute: AppRoute;
  cartCount: number;
  user: User | null;
  adminRole: AdminRole | null;
  sfxMuted: boolean;
  sfxVolume: number;
  onToggleSfxMute: () => void;
  onSfxVolumeChange: (volume: number) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'home', label: 'Trang chủ' },
  { route: 'combos', label: 'Combo Tết' },
  { route: 'snack', label: 'Snack' },
  { route: 'banh-keo', label: 'Bánh & Kẹo' },
  { route: 'thuc-uong', label: 'Thức uống' },
  { route: 'zodiac-cards', label: 'Thẻ' },
  { route: 'about', label: 'Giới thiệu' },
  { route: 'contact', label: 'Liên hệ' },
];

function getUserInitial(user: User): string {
  const src = user.displayName?.trim() || user.email?.trim() || 'M';
  return src.charAt(0).toUpperCase();
}

export function Header({
  currentRoute,
  cartCount,
  user,
  adminRole,
  sfxMuted,
  sfxVolume,
  onToggleSfxMute,
  onSfxVolumeChange,
  onNavigate,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const patternId = `tet-header-wave-${useId().replace(/:/g, '')}`;

  const handleNav = (route: AppRoute) => {
    playNavWoodClickSfx();
    setMobileOpen(false);
    onNavigate(route);
  };

  const handleAvatarClick = () => {
    if (adminRole) {
      handleNav('admin');
    } else {
      handleNav('account');
    }
  };

  const isAccountAreaActive =
    currentRoute === 'account' || currentRoute === 'my-orders' || currentRoute === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-[#5C101E] shadow-[0_6px_18px_-8px_rgba(18,3,6,0.55)]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-[56px] sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3 lg:gap-6">
        {/* Zone 1: Custom Calligraphic MyOrion SVG Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="MyOrion – Về trang chủ"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] cursor-pointer"
        >
          <MyOrionLogo size="header" />
        </button>

        {/* Zone 2: Primary Text Navigation with curved calligraphic brush underline */}
        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-5 xl:gap-6">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`group relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#F5DE93]'
                    : 'text-[#FFF6E5]/88 hover:text-[#F5DE93]'
                }`}
              >
                <span>{item.label}</span>
                <svg
                  viewBox="0 0 80 10"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 w-full h-[7px] transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-70'
                  }`}
                >
                  <path
                    d="M 3 7.5 Q 24 2.2, 46 5.2 T 77 3.8"
                    stroke="#E8CA68"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 14 8.6 Q 42 5.4, 68 6.4"
                    stroke="#F5DE93"
                    strokeOpacity="0.45"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Interactive SFX Panel, Search, Cart, Profile Avatar / Sign In & Combos CTA */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <SoundControlPanel
            sfxMuted={sfxMuted}
            sfxVolume={sfxVolume}
            onToggleSfxMute={onToggleSfxMute}
            onSfxVolumeChange={onSfxVolumeChange}
          />

          <button
            type="button"
            data-sfx="custom"
            onClick={() => {
              playModalOpenSfx();
              onOpenSearch();
            }}
            aria-label="Tìm kiếm sản phẩm"
            className="p-1.5 sm:p-2 rounded-xl text-[#FFF6E5]/90 hover:bg-white/10 hover:text-[#F5DE93] transition-colors w-9 h-9 sm:w-auto sm:h-auto sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-sfx="custom"
            onClick={() => {
              playModalOpenSfx();
              onOpenCart();
            }}
            aria-label={`Giỏ hàng (${cartCount} sản phẩm)`}
            className="relative inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-[#4B0B17]/80 border border-[#D4AF37]/75 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93] shadow-[0_4px_12px_-6px_rgba(18,3,6,0.65),inset_0_0_0_1px_rgba(245,222,147,0.18)] transition-all min-w-[38px] sm:min-w-[40px] min-h-[36px] sm:min-h-[38px] cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[2px] rounded-[9px] border border-[#F5DE93]/30"
            />
            <ShoppingBag className="relative w-4 h-4 text-[#E8CA68]" />
            <span className="relative text-xs font-semibold tabular-nums">{cartCount}</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleAvatarClick}
              aria-label={
                adminRole
                  ? 'Mở Dashboard Quản trị & Tài khoản'
                  : 'Mở Không gian cá nhân & Đơn hàng'
              }
              title={
                adminRole
                  ? `Quản trị viên (${user.email}) · Bấm để mở Dashboard`
                  : `Tài khoản (${user.email}) · Xem đơn hàng & mục đã lưu`
              }
              className={`relative inline-flex items-center gap-2 pl-1 pr-1 sm:pl-1.5 sm:pr-1.5 md:pr-3 py-0.5 sm:py-1 rounded-full border transition-all whitespace-nowrap shrink-0 min-h-[36px] sm:min-h-[38px] cursor-pointer ${
                isAccountAreaActive
                  ? 'bg-[#8C1D2B] border-[#F5DE93] text-[#FFF6E5] shadow-[0_0_12px_rgba(232,202,104,0.35)]'
                  : 'bg-[#4B0B17]/85 border-[#D4AF37]/75 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93]'
              }`}
            >
              <span className="relative w-7 h-7 rounded-full overflow-hidden border border-[#E8CA68] bg-gradient-to-br from-[#8C1D2B] to-[#4A0E19] flex items-center justify-center shrink-0">
                {user.photoURL && !avatarFailed ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || user.email || 'Ảnh đại diện'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-[#F5DE93]">{getUserInitial(user)}</span>
                )}
              </span>

              {adminRole && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 left-5 sm:left-6 w-4 h-4 rounded-full bg-[#E8CA68] border border-[#4B0B17] text-[#4B0B17] flex items-center justify-center shadow-xs"
                >
                  {adminRole === 'boss' ? (
                    <Crown className="w-2.5 h-2.5" />
                  ) : (
                    <ShieldCheck className="w-2.5 h-2.5" />
                  )}
                </span>
              )}

              <span className="hidden md:inline text-xs font-semibold">
                {adminRole ? 'Quản trị' : 'Tài khoản'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              aria-label="Đăng nhập"
              className="relative inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-[#4B0B17]/80 border border-[#D4AF37]/70 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93] text-xs font-semibold transition-all whitespace-nowrap shrink-0 min-w-[36px] min-h-[36px] sm:min-h-[38px] cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-[#E8CA68] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('combos')}
            className="relative hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-xl tet-gold-btn border border-[#F5DE93]/85 shadow-[0_6px_16px_-8px_rgba(18,3,6,0.7),inset_0_0_0_1px_rgba(255,246,229,0.4)] text-xs font-semibold transition-all hover:brightness-105 whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[2.5px] rounded-[9px] border border-[#7E1726]/28"
            />
            <span className="relative">Combo nổi bật</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-1.5 sm:p-2 rounded-xl text-[#FFF6E5] hover:bg-white/10 min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Delicate 12px East Asian cloud-wave SVG trim seamlessly transitioning Header into page backdrop */}
      <div
        aria-hidden="true"
        data-testid="header-cloud-wave-trim"
        className="pointer-events-none absolute left-0 right-0 -bottom-[11px] h-[12px] overflow-hidden"
      >
        <svg className="w-full h-[12px] block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={patternId} width="120" height="12" patternUnits="userSpaceOnUse">
              <path
                d="M 0 0 L 120 0 L 120 3.5 C 106 8.5, 92 8.5, 78 4 C 66 8.8, 54 8.8, 42 4 C 28 8.5, 14 8.5, 0 3.5 Z"
                fill="#5C101E"
              />
              <path
                d="M 0 3.5 C 14 8.5, 28 8.5, 42 4 C 54 8.8, 66 8.8, 78 4 C 92 8.5, 106 8.5, 120 3.5"
                fill="none"
                stroke="#D4AF37"
                strokeOpacity="0.65"
                strokeWidth="1.1"
              />
              <path
                d="M 10 8.2 Q 30 10.6, 50 8.2 M 70 8.2 Q 90 10.6, 110 8.2"
                fill="none"
                stroke="#F5DE93"
                strokeOpacity="0.32"
                strokeWidth="0.75"
                strokeLinecap="round"
              />
            </pattern>
          </defs>
          <rect width="100%" height="12" fill={`url(#${patternId})`} />
        </svg>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu di động"
          className="lg:hidden bg-[#5A0F1D] border-t border-[#D4AF37]/35 px-4 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                  active
                    ? 'tet-crimson-btn border border-[#D4AF37]/50'
                    : 'text-[#FFF6E5] hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {user ? (
            <div className="pt-2 mt-2 border-t border-[#D4AF37]/25 space-y-1">
              {adminRole && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] cursor-pointer flex items-center gap-2 ${
                    currentRoute === 'admin'
                      ? 'tet-crimson-btn border border-[#D4AF37]/50'
                      : 'text-[#F5DE93] hover:bg-white/10'
                  }`}
                >
                  {adminRole === 'boss' ? (
                    <Crown className="w-4 h-4 text-[#E8CA68]" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[#E8CA68]" />
                  )}
                  <span>Dashboard Quản trị ({adminRole === 'boss' ? 'Boss' : 'Kiểm duyệt'})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNav('account')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                  currentRoute === 'account' || currentRoute === 'my-orders'
                    ? 'tet-crimson-btn border border-[#D4AF37]/50'
                    : 'text-[#FFF6E5] hover:bg-white/10'
                }`}
              >
                Không gian cá nhân (Đơn hàng, Yêu thích, Câu đối)
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#F5DE93] hover:bg-white/10 transition-colors min-h-[44px] cursor-pointer"
            >
              Đăng nhập / Đăng ký
            </button>
          )}
          {/* Compact SFX Volume Control inside Mobile Drawer */}
          <div className="pt-2.5 mt-2 border-t border-[#D4AF37]/25 px-2 py-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F5DE93]">
                Âm thanh hiệu ứng
              </span>
              <button
                type="button"
                data-sfx="custom"
                onClick={() => {
                  const willBeMuted = !sfxMuted;
                  setSfxRuntimeState(willBeMuted, sfxVolume);
                  onToggleSfxMute();
                  if (!willBeMuted && sfxVolume > 0) {
                    playNavWoodClickSfx(false);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  !sfxMuted && sfxVolume > 0
                    ? 'tet-gold-btn border-[#F5DE93]/85 text-[#3E1218]'
                    : 'bg-white/8 border-[#D4AF37]/30 text-[#FFF6E5]/80'
                }`}
              >
                {!sfxMuted && sfxVolume > 0 ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đang bật</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đang tắt</span>
                  </>
                )}
              </button>
            </div>
            <div className="flex items-center gap-2.5">
              <label htmlFor="mobile-sfx-volume" className="text-[11px] text-[#FFF6E5]/75 shrink-0">
                Âm lượng
              </label>
              <input
                id="mobile-sfx-volume"
                type="range"
                min={0}
                max={100}
                value={sfxMuted ? 0 : Math.round(sfxVolume * 100)}
                onChange={(e) => {
                  const nextVol = Number(e.target.value) / 100;
                  if (nextVol > 0 && sfxMuted) {
                    setSfxRuntimeState(false, nextVol);
                    onToggleSfxMute();
                  } else {
                    setSfxRuntimeState(sfxMuted, nextVol);
                  }
                  onSfxVolumeChange(nextVol);
                }}
                onPointerUp={() => {
                  if (sfxVolume > 0 && !sfxMuted) playNavWoodClickSfx(false);
                }}
                className="flex-1 accent-[#D4AF37] h-1.5 cursor-pointer"
              />
              <span className="text-[11px] font-semibold text-[#F5DE93] tabular-nums w-8 text-right">
                {sfxMuted ? '0%' : `${Math.round(sfxVolume * 100)}%`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNav('combos')}
            className="w-full mt-2 px-3.5 py-2.5 rounded-xl tet-gold-btn border border-[#F5DE93]/80 text-sm font-semibold min-h-[44px] cursor-pointer"
          >
            Xem 6 Combo nổi bật
          </button>
        </nav>
      )}
    </header>
  );
}
