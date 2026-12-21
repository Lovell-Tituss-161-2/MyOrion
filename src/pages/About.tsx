import { ArrowLeft, ExternalLink, Gift, Heart, MapPin, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import type { AppRoute } from '../components/Header';
import type { CampaignSettings } from '../types/campaign';

interface AboutProps {
  settings: CampaignSettings;
  onNavigate: (route: AppRoute) => void;
}

export function About({ settings, onNavigate }: AboutProps) {
  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-14 space-y-7 sm:space-y-10">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F5DE93] hover:text-[#FFF6E5] transition-colors cursor-pointer mb-4 min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay về trang chủ</span>
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Câu chuyện thương hiệu &amp; Chiến dịch 2027
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl font-bold tet-gold-text leading-tight">
          Giới thiệu về MyOrion
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          <em>&ldquo;Mỗi món quà, một lời chúc. Mỗi bao lì xì, một câu chuyện.&rdquo;</em> — MyOrion
          là không gian trải nghiệm và đặt mua bộ sưu tập 6 combo quà Tết Phúc – Lộc – Thọ của
          Orion Việt Nam cho xuân Đinh Mùi 2027.
        </p>
      </div>

      {/* Hero Story Split Card */}
      <section className="tet-ivory-card rounded-3xl overflow-hidden text-[#3E2822]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C1D2B]">
              Câu chuyện dự án
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#6E1423] leading-snug">
              Tết Đong Đầy Yêu Thương 2027
            </h2>
            <p className="text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
              Trong nhịp sống hiện đại, một hộp quà Tết ý nghĩa không chỉ nằm ở những chiếc bánh
              ngon bên trong mà còn ở tấm lòng và lời chúc chân thành gửi tới gia đình, thầy cô,
              bạn bè và đồng nghiệp.
            </p>
            <p className="text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
              <strong>MyOrion</strong> ra đời nhằm kết hợp trọn vẹn giá trị truyền thống của bộ
              tứ <strong>Phúc – Lộc – Thọ</strong> cùng trải nghiệm số ấm áp: mỗi hộp quà có thể
              đi kèm một mã <strong>QR bao lì xì</strong> riêng tư treo trên{' '}
              <strong>Cây Đào Yêu Thương</strong>, để người nhận quét mã là nghe trọn câu chuyện
              đầu xuân từ người tặng.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('combos')}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-xl tet-crimson-btn text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
                <span>Khám phá 6 Combo Tết</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('create-greeting')}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-xl tet-gold-btn text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <QrCode className="w-4 h-4" aria-hidden="true" />
                <span>Tạo lời chúc QR</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full">
            <img
              src="/src/assets/images/combo_phuc_vien_man_1797581626802.jpg"
              alt="Hộp quà Tết Phúc Viên Mãn thuộc bộ sưu tập MyOrion 2027"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Purpose Pillars */}
      <section className="space-y-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
            Sứ mệnh của chúng tôi
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tet-gold-text">
            Lan tỏa yêu thương qua từng món quà Tết
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="tet-ivory-card rounded-3xl p-5 sm:p-6 space-y-3 text-[#3E2822]">
            <div className="w-11 h-11 rounded-2xl bg-[#8C1D2B]/10 border border-[#C9A227]/45 flex items-center justify-center">
              <Gift className="w-5 h-5 text-[#8C1D2B]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#6E1423]">
              6 Combo Phúc – Lộc – Thọ
            </h3>
            <p className="text-sm text-[#3E2822]/85 leading-relaxed">
              Tuyển chọn các dòng bánh kẹo và snack quen thuộc của Orion Việt Nam thành 6 set quà
              ý nghĩa — từ <em>Phúc Sum Vầy</em>, <em>Phúc Viên Mãn</em> đến <em>Lộc Thịnh Vượng</em>{' '}
              và <em>Thọ Trường Niên</em>.
            </p>
          </div>

          <div className="tet-ivory-card rounded-3xl p-5 sm:p-6 space-y-3 text-[#3E2822]">
            <div className="w-11 h-11 rounded-2xl bg-[#8C1D2B]/10 border border-[#C9A227]/45 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-[#8C1D2B]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#6E1423]">
              QR Lời Chúc &amp; Cây Đào
            </h3>
            <p className="text-sm text-[#3E2822]/85 leading-relaxed">
              Mỗi lời chúc được gói ghém trong bao lì xì đỏ gắn trên Cây Đào Yêu Thương tương tác.
              Gửi link hoặc mã QR để người thân mở thiệp với hiệu ứng cánh đào bay đầy cảm xúc.
            </p>
          </div>

          <div className="tet-ivory-card rounded-3xl p-5 sm:p-6 space-y-3 text-[#3E2822]">
            <div className="w-11 h-11 rounded-2xl bg-[#8C1D2B]/10 border border-[#C9A227]/45 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#8C1D2B]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#6E1423]">
              Trải Nghiệm Văn Hóa Xuân
            </h3>
            <p className="text-sm text-[#3E2822]/85 leading-relaxed">
              Kết nối nét đẹp truyền thống với trải nghiệm số hiện đại qua góc{' '}
              <em>Xin chữ Ông Đồ</em> đầu xuân, <em>Luận Xuân Đinh Mùi 2027</em> và bộ câu đối lưu
              giữ trên tài khoản cá nhân.
            </p>
          </div>
        </div>
      </section>

      {/* Peach Tree Scene + Quality Commitment */}
      <section className="tet-ivory-card rounded-3xl overflow-hidden text-[#3E2822]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full order-2 lg:order-1">
            <img
              src="/src/assets/images/hero_peach_tree_scene_1797611713640.jpg"
              alt="Cây Đào Yêu Thương mùa xuân Đinh Mùi 2027 tại MyOrion"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-5 sm:p-10 space-y-5 order-1 lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C1D2B]">
              Cam kết &amp; Đơn vị thực hiện
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#6E1423]">
              Chất lượng chính hãng &amp; Kết nối chân thành
            </h2>
            <ul className="space-y-3 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#1F3D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Sản phẩm Orion chính hãng:</strong> Tất cả bánh kẹo, snack và thức uống
                  trong 6 combo đều được chọn lọc kỹ lưỡng, nguồn gốc rõ ràng và bảo quản đúng tiêu
                  chuẩn.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Heart className="w-5 h-5 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Đóng gói &amp; tư vấn tận tâm:</strong> Mỗi hộp quà được hoàn thiện chỉn
                  chu, giá bán công khai minh bạch và hỗ trợ thanh toán COD thuận tiện hoặc đặt qua
                  Shopee.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Đơn vị thực hiện &amp; điểm kết nối:</strong> Chiến dịch sinh viên đồng
                  hành cùng Tết Việt — kết nối từ <strong>Đại học Thủy Lợi, 167 Tây Sơn, Hà Nội</strong>.
                  {settings.contactAddress?.trim() && (
                    <span> Địa chỉ hỗ trợ: {settings.contactAddress.trim()}.</span>
                  )}
                </span>
              </li>
            </ul>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl tet-crimson-btn text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <span>Liên hệ với MyOrion</span>
              </button>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#8C1D2B]/40 text-[#8C1D2B] hover:bg-[#8C1D2B]/5 text-xs sm:text-sm font-semibold transition-colors min-h-[44px]"
              >
                <span>Facebook Fanpage</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#C9A227]/70 text-[#6E1423] hover:bg-[#C9A227]/10 text-xs sm:text-sm font-semibold transition-colors min-h-[44px]"
              >
                <span>Gian hàng Shopee</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
