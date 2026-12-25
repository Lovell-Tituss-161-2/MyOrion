import { ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import type { CampaignSettings } from '../types/campaign';
import type { AppRoute } from './Header';
import { MyOrionLogo } from './MyOrionLogo';

interface FooterProps {
  settings: CampaignSettings;
  onNavigate: (route: AppRoute) => void;
  onSocialClick?: (network: string) => void;
}

export function Footer({ settings, onNavigate, onSocialClick }: FooterProps) {
  const hasContactInfo = Boolean(
    settings.contactEmail?.trim() ||
      settings.contactPhone?.trim() ||
      settings.contactAddress?.trim()
  );

  return (
    <footer className="bg-gradient-to-b from-[#4E0D19]/30 via-[#440914]/45 to-[#36060F]/60 border-t border-[#D4AF37]/45 text-[#FFF6E5]">
      {/* TLU Map Section floating in warm ivory card */}
      <section aria-labelledby="tlu-map-heading" className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 sm:pb-8">
        <div className="tet-ivory-card rounded-3xl p-4 sm:p-9 text-[#3E2822]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8C1D2B]">
                Điểm hẹn Tết Sinh Viên &amp; Gia Đình
              </p>
              <h2
                id="tlu-map-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#3E2822] text-balance"
              >
                Đồng hành cùng Tết Việt – Kết nối từ Đại học Thủy Lợi
              </h2>
              <div className="flex items-start gap-2.5 text-sm text-[#3E2822]/85 pt-1">
                <MapPin className="w-4 h-4 text-[#8C1D2B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#3E2822]">Đại học Thủy Lợi</p>
                  <p>167 Tây Sơn, Hà Nội</p>
                </div>
              </div>
              <div className="pt-2">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=%C4%90%E1%BA%A1i+h%E1%BB%8Dc+Th%E1%BB%A7y+L%E1%BB%A3i+167+T%C3%A2y+S%C6%A1n+H%C3%A0+N%E1%BB%99i"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl tet-gold-btn text-xs font-semibold transition-colors min-h-[42px]"
                >
                  <span>Mở trên Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl overflow-hidden border border-[#C9A227]/60 bg-[#F8EDD9] shadow-xs aspect-[16/9] max-h-[300px] w-full">
                <iframe
                  title="Bản đồ Đại học Thủy Lợi - 167 Tây Sơn, Hà Nội"
                  src="https://maps.google.com/maps?q=167%20T%C3%A2y%20S%C6%A1n,%20%C4%90%E1%BB%91ng%20%C4%90a,%20H%C3%A0%20N%E1%BB%99i&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="MyOrion – Về trang chủ"
            className="inline-flex items-center text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] cursor-pointer"
          >
            <MyOrionLogo size="footer" />
          </button>
          <p className="mt-2.5 text-sm text-[#FFF6E5]/80 leading-relaxed">
            {settings.heroTitle} — {settings.heroTagline}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E8CA68] mb-3">
            Khám phá
          </h3>
          <ul className="space-y-2 text-sm text-[#FFF6E5]/85">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('combos')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                6 Combo Tết Phúc – Lộc – Thọ
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('create-greeting')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Gửi lời chúc &amp; Tạo QR
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('snack')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Snack Orion
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('banh-keo')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Bánh &amp; Kẹo Orion
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('zodiac-cards')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Bộ thẻ 12 con giáp
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Giới thiệu MyOrion
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-[#F5DE93] transition-colors cursor-pointer"
              >
                Liên hệ &amp; Hỗ trợ
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E8CA68] mb-3">
            Kênh truyền thông &amp; Gian hàng
          </h3>
          <ul className="space-y-2 text-sm text-[#FFF6E5]/85">
            <li>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('facebook')}
                className="inline-flex items-center gap-1.5 hover:text-[#F5DE93] transition-colors"
              >
                <span>Facebook Chiến Dịch</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('tiktok')}
                className="inline-flex items-center gap-1.5 hover:text-[#F5DE93] transition-colors break-words max-w-full"
              >
                <span className="break-all sm:break-normal">TikTok @tetdongdayyeuthuong2027</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('shopee')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#F5DE93] hover:underline"
              >
                <span>Gian hàng Shopee Chính Thức</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E8CA68] mb-3">
            Thông tin liên hệ
          </h3>
          {hasContactInfo ? (
            <div className="space-y-1.5 text-sm text-[#FFF6E5]/85 break-words">
              {settings.contactEmail && <p className="break-all sm:break-words">Email: {settings.contactEmail}</p>}
              {settings.contactPhone && <p>Điện thoại: {settings.contactPhone}</p>}
              {settings.contactAddress && <p>Địa chỉ: {settings.contactAddress}</p>}
            </div>
          ) : (
            <p className="text-xs text-[#FFF6E5]/70 leading-relaxed">
              Thông tin liên hệ chi tiết đang được cập nhật bởi ban quản trị chiến dịch.
            </p>
          )}
          <div className="mt-4 pt-3 border-t border-[#D4AF37]/25 space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('privacy-policy')}
              className="block text-xs font-medium text-[#FFF6E5]/80 hover:text-[#F5DE93] transition-colors cursor-pointer"
            >
              Chính sách bảo mật
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms-of-service')}
              className="block text-xs font-medium text-[#FFF6E5]/80 hover:text-[#F5DE93] transition-colors cursor-pointer"
            >
              Điều khoản sử dụng
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFF6E5]/75 hover:text-[#F5DE93] transition-colors cursor-pointer pt-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quản trị chiến dịch</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[#D4AF37]/25 pt-4 pb-20 sm:pb-4 px-4 sm:px-6 text-center text-xs text-[#FFF6E5]/70">
        MyOrion · Chiến dịch Tết Đong Đầy Yêu Thương 2027 – Orion Việt Nam
      </div>
    </footer>
  );
}
