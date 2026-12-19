import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { CampaignSettings } from '../types/campaign';

interface ContactViewProps {
  settings: CampaignSettings;
  onSocialClick?: (network: string) => void;
}

export function ContactView({ settings, onSocialClick }: ContactViewProps) {
  const hasAdminContact = Boolean(
    settings.contactEmail?.trim() ||
      settings.contactPhone?.trim() ||
      settings.contactAddress?.trim()
  );

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Kết nối chiến dịch 2027
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tet-gold-text">
          Liên hệ &amp; Kênh chính thức
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          Theo dõi các hoạt động của chiến dịch Orion – Tết Đong Đầy Yêu Thương 2027 trên mạng xã
          hội và ghé thăm gian hàng Shopee chính thức.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#49372C]">
            Kênh truyền thông &amp; Mua sắm
          </h2>
          <div className="space-y-3">
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onSocialClick?.('facebook')}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/40 hover:border-[#8E292E] transition-colors"
            >
              <div>
                <p className="font-semibold text-sm text-[#49372C]">Facebook Fanpage</p>
                <p className="text-xs text-[#49372C]/70">Cập nhật hoạt động &amp; minigame Tết 2027</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#8E292E]" />
            </a>

            <a
              href={settings.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onSocialClick?.('tiktok')}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/40 hover:border-[#8E292E] transition-colors"
            >
              <div>
                <p className="font-semibold text-sm text-[#49372C]">TikTok @tetdongdayyeuthuong2027</p>
                <p className="text-xs text-[#49372C]/70">Video câu chuyện Tết &amp; hậu trường chiến dịch</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#8E292E]" />
            </a>

            <a
              href={settings.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onSocialClick?.('shopee')}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#8E292E] text-[#FFFBF2] hover:bg-[#761F24] transition-colors"
            >
              <div>
                <p className="font-semibold text-sm">Gian hàng Shopee Chính Thức</p>
                <p className="text-xs text-[#FFFBF2]/80">Đặt mua trực tiếp 6 Combo Phúc – Lộc – Thọ</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#CFA75B]" />
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#49372C]">
            Thông tin liên hệ ban tổ chức
          </h2>

          {hasAdminContact ? (
            <div className="space-y-4 text-sm text-[#49372C]">
              {settings.contactEmail && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#8E292E]" />
                  <span>{settings.contactEmail}</span>
                </div>
              )}
              {settings.contactPhone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#8E292E]" />
                  <span>{settings.contactPhone}</span>
                </div>
              )}
              {settings.contactAddress && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#8E292E]" />
                  <span>{settings.contactAddress}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-5 text-sm text-[#49372C]/80 leading-relaxed">
              Thông tin liên hệ trực tiếp (email, hotline, điểm nhận hỗ trợ) hiện được để trống để
              quản trị viên bổ sung trong phần Quản trị chiến dịch.
            </div>
          )}

          <div className="pt-3 border-t border-[#CFA75B]/30">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B48]">
              Điểm kết nối chiến dịch
            </p>
            <p className="mt-1 text-sm font-semibold text-[#49372C]">
              Đại học Thủy Lợi · 167 Tây Sơn, Hà Nội
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
