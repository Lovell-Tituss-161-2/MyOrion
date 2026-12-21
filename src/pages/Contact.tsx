import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { submitContactMessage } from '../services/firestoreService';
import type { CampaignSettings } from '../types/campaign';

interface ContactProps {
  settings: CampaignSettings;
  onSocialClick?: (network: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact({ settings, onSocialClick }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const hasAdminContact = Boolean(
    settings.contactEmail?.trim() ||
      settings.contactPhone?.trim() ||
      settings.contactAddress?.trim()
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedSuccess(false);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setErrorMsg('Vui lòng nhập họ và tên từ 2 đến 100 ký tự.');
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 1500) {
      setErrorMsg('Nội dung tin nhắn cần có từ 10 đến 1.500 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
      });
      setSubmittedSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg(
        'Hiện chưa thể gửi tin nhắn. Vui lòng thử lại sau ít phút hoặc liên hệ qua Facebook Fanpage.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-14 space-y-7 sm:space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Kết nối chiến dịch 2027
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold tet-gold-text">
          Liên hệ &amp; Hỗ trợ MyOrion
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          Liên hệ trực tiếp để được tư vấn 6 combo quà Tết Phúc – Lộc – Thọ, hỗ trợ đơn hàng COD
          hoặc gửi góp ý cho chiến dịch Orion – Tết Đong Đầy Yêu Thương 2027.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left: Direct contact info + official channels */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          <div className="tet-ivory-card rounded-3xl p-5 sm:p-8 space-y-5 text-[#3E2822]">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              Thông tin liên hệ ban tổ chức
            </h2>

            {hasAdminContact ? (
              <div className="space-y-4 text-sm text-[#3E2822]">
                {settings.contactEmail?.trim() && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#3E2822]/60">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.contactEmail.trim()}`}
                        className="font-medium text-[#3E2822] hover:text-[#8C1D2B] underline underline-offset-2 break-all sm:break-words"
                      >
                        {settings.contactEmail.trim()}
                      </a>
                    </div>
                  </div>
                )}

                {settings.contactPhone?.trim() && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#3E2822]/60">
                        Điện thoại / Zalo
                      </p>
                      <a
                        href={`tel:${settings.contactPhone.replace(/[^0-9+]/g, '')}`}
                        className="font-medium text-[#3E2822] hover:text-[#8C1D2B]"
                      >
                        {settings.contactPhone.trim()}
                      </a>
                    </div>
                  </div>
                )}

                {settings.contactAddress?.trim() && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#3E2822]/60">
                        Địa chỉ
                      </p>
                      <p className="font-medium text-[#3E2822]">{settings.contactAddress.trim()}</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F8EDD9] border border-[#C9A227]/45 p-4 text-sm text-[#3E2822]/85 leading-relaxed">
                Bạn có thể gửi tin nhắn trực tiếp qua biểu mẫu bên cạnh hoặc nhắn tin qua Facebook
                Fanpage của chiến dịch.
              </div>
            )}

            <div className="pt-4 border-t border-[#C9A227]/35">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1F3D2B]">
                Điểm kết nối chiến dịch
              </p>
              <p className="mt-1 text-sm font-semibold text-[#3E2822]">
                Đại học Thủy Lợi · 167 Tây Sơn, Hà Nội
              </p>
            </div>
          </div>

          <div className="tet-ivory-card rounded-3xl p-5 sm:p-8 space-y-4 text-[#3E2822]">
            <h2 className="font-display text-xl font-bold text-[#6E1423]">
              Kênh truyền thông &amp; Mua sắm
            </h2>
            <div className="space-y-3">
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('facebook')}
                className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#F8EDD9] border border-[#C9A227]/45 hover:border-[#8C1D2B] transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#3E2822]">Facebook Fanpage</p>
                  <p className="text-xs text-[#3E2822]/70">Cập nhật hoạt động &amp; minigame Tết 2027</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#8C1D2B] shrink-0" aria-hidden="true" />
              </a>

              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('tiktok')}
                className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#F8EDD9] border border-[#C9A227]/45 hover:border-[#8C1D2B] transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#3E2822] break-all sm:break-normal">
                    TikTok @tetdongdayyeuthuong2027
                  </p>
                  <p className="text-xs text-[#3E2822]/70">Video câu chuyện Tết &amp; hậu trường chiến dịch</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#8C1D2B] shrink-0" aria-hidden="true" />
              </a>

              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSocialClick?.('shopee')}
                className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl tet-crimson-btn transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#FFF6E5]">Gian hàng Shopee Chính Thức</p>
                  <p className="text-xs text-[#FFF6E5]/80">Đặt mua trực tiếp 6 Combo Phúc – Lộc – Thọ</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#F5DE93] shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: Simple contact form persisted to Firestore `contacts` */}
        <div className="lg:col-span-7 tet-ivory-card rounded-3xl p-5 sm:p-8 space-y-5 sm:space-y-6 text-[#3E2822]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
                Gửi tin nhắn cho MyOrion
              </h2>
            </div>
            <p className="text-sm text-[#3E2822]/75 leading-relaxed">
              Điền thông tin bên dưới, đội ngũ sẽ tiếp nhận và phản hồi qua email trong thời gian
              sớm nhất.
            </p>
          </div>

          {submittedSuccess && (
            <div
              role="status"
              className="rounded-2xl bg-[#1F3D2B]/10 border border-[#1F3D2B]/35 p-4 flex items-start gap-3 text-sm text-[#1F3D2B]"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Gửi liên hệ thành công!</p>
                <p className="mt-0.5 text-[#1F3D2B]/90">
                  Cảm ơn bạn đã nhắn tin cho MyOrion. Chúng tôi đã ghi nhận thông tin và sẽ phản hồi
                  sớm nhất.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl bg-[#8C1D2B]/10 border border-[#8C1D2B]/35 p-4 text-sm text-[#6E1423] font-medium"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-semibold text-[#3E2822] mb-1.5"
              >
                Họ và tên <span className="text-[#8C1D2B]">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Minh Anh"
                className="w-full rounded-xl bg-white/90 border border-[#C9A227]/60 px-4 py-3 text-sm text-[#3E2822] placeholder:text-[#3E2822]/45 focus:outline-none focus:ring-2 focus:ring-[#8C1D2B]/35 focus:border-[#8C1D2B]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-semibold text-[#3E2822] mb-1.5"
              >
                Email liên hệ <span className="text-[#8C1D2B]">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full rounded-xl bg-white/90 border border-[#C9A227]/60 px-4 py-3 text-sm text-[#3E2822] placeholder:text-[#3E2822]/45 focus:outline-none focus:ring-2 focus:ring-[#8C1D2B]/35 focus:border-[#8C1D2B]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-[#3E2822]"
                >
                  Nội dung tin nhắn <span className="text-[#8C1D2B]">*</span>
                </label>
                <span className="text-xs text-[#3E2822]/55 tabular-nums">
                  {message.length}/1500
                </span>
              </div>
              <textarea
                id="contact-message"
                required
                rows={6}
                maxLength={1500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Bạn cần tư vấn combo quà Tết, hỗ trợ đơn hàng COD hay hợp tác truyền thông..."
                className="w-full rounded-xl bg-white/90 border border-[#C9A227]/60 px-4 py-3 text-sm text-[#3E2822] placeholder:text-[#3E2822]/45 focus:outline-none focus:ring-2 focus:ring-[#8C1D2B]/35 focus:border-[#8C1D2B] resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl tet-crimson-btn text-sm font-semibold shadow-sm transition-all disabled:opacity-60 cursor-pointer min-h-[46px]"
            >
              <Send className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
              <span>{submitting ? 'Đang gửi tin nhắn...' : 'Gửi tin nhắn'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
