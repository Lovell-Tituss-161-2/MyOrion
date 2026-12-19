import { ArrowLeft, Database, ExternalLink, Lock, Mail, MapPin, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import type { AppRoute } from '../components/Header';
import type { CampaignSettings } from '../types/campaign';

interface PrivacyPolicyProps {
  settings: CampaignSettings;
  onNavigate: (route: AppRoute) => void;
}

const LAST_UPDATED = '19/12/2026';

export function PrivacyPolicy({ settings, onNavigate }: PrivacyPolicyProps) {
  const hasContactDetails = Boolean(
    settings.contactEmail?.trim() ||
      settings.contactPhone?.trim() ||
      settings.contactAddress?.trim()
  );

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F5DE93] hover:text-[#FFF6E5] transition-colors cursor-pointer mb-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay về trang chủ</span>
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Pháp lý &amp; Quyền riêng tư
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tet-gold-text">
          Chính sách bảo mật
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          Cam kết bảo vệ thông tin cá nhân của khách hàng và người dùng khi truy cập website{' '}
          <strong className="text-[#F5DE93]">MyOrion</strong> (www.vingkemp.id.vn) — nền tảng giới
          thiệu và đặt mua combo quà Tết Phúc – Lộc – Thọ của Orion Việt Nam dịp Tết Đinh Mùi 2027.
        </p>
        <p className="mt-2 text-xs text-[#FFF6E5]/65">
          Ngày cập nhật gần nhất: <time dateTime="2026-12-19">{LAST_UPDATED}</time>
        </p>
      </div>

      <div className="tet-ivory-card rounded-3xl p-6 sm:p-10 space-y-8 text-[#3E2822]">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            1. Giới thiệu chung
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Chính sách bảo mật này mô tả cách website <strong>MyOrion</strong> (truy cập tại{' '}
            <a
              href="https://www.vingkemp.id.vn"
              className="font-medium text-[#8C1D2B] underline underline-offset-2 hover:text-[#6E1423]"
            >
              https://www.vingkemp.id.vn
            </a>
            ) thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân của bạn khi sử dụng các tính
            năng: khám phá 6 combo quà Tết Phúc – Lộc – Thọ, đặt hàng thanh toán khi nhận hàng
            (COD), tạo mã QR gửi lời chúc trên Cây Đào Yêu Thương, xin chữ đầu xuân, luận xuân 2027
            và gửi tin nhắn qua biểu mẫu liên hệ.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              2. Loại dữ liệu thu thập
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Tùy theo thao tác của bạn trên website, chúng tôi chỉ thu thập những thông tin thật sự
            cần thiết:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>
              <strong>Thông tin đặt hàng COD:</strong> Họ và tên người nhận, số điện thoại liên hệ,
              địa chỉ giao hàng, ghi chú đơn hàng, danh sách combo/sản phẩm đã chọn và tổng giá trị
              đơn hàng.
            </li>
            <li>
              <strong>Thông tin tài khoản:</strong> Tên hiển thị, địa chỉ email và ảnh đại diện cơ
              bản khi bạn đăng nhập bằng Google hoặc Email thông qua Firebase Authentication.
            </li>
            <li>
              <strong>Nội dung tương tác chiến dịch:</strong> Tên người gửi, tên người nhận và nội
              dung lời chúc Tết gắn với mã QR bao lì xì; dữ liệu câu đối, chữ thư pháp, luận xuân
              2027 và danh sách sản phẩm yêu thích nếu bạn chủ động lưu vào tài khoản.
            </li>
            <li>
              <strong>Thông tin liên hệ:</strong> Họ tên, địa chỉ email và nội dung tin nhắn bạn gửi
              qua biểu mẫu trên trang Liên hệ.
            </li>
            <li>
              <strong>Dữ liệu kỹ thuật &amp; giỏ hàng:</strong> Giỏ hàng và danh sách yêu thích tạm
              thời được lưu ngay trên trình duyệt (localStorage); các sự kiện tương tác ẩn danh
              (lượt xem trang, nhấn nút mua hàng, mở bao lì xì) nhằm cải thiện trải nghiệm.
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            3. Mục đích sử dụng dữ liệu
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>Xác nhận, xử lý và giao các đơn hàng combo quà Tết / sản phẩm Orion theo phương thức COD.</li>
            <li>Tạo, hiển thị và chia sẻ thiệp lời chúc Tết qua mã QR trên Cây Đào Yêu Thương.</li>
            <li>Đồng bộ đơn hàng, sản phẩm yêu thích, câu đối và lời chúc trong không gian cá nhân khi bạn đăng nhập.</li>
            <li>Tiếp nhận, phản hồi các yêu cầu hỗ trợ, thắc mắc hoặc góp ý gửi qua trang Liên hệ.</li>
            <li>Phân tích thống kê tổng quan ở dạng ẩn danh để nâng cao chất lượng nội dung và hiệu năng website.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              4. Cách lưu trữ &amp; bảo mật dữ liệu
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Dữ liệu người dùng của MyOrion được lưu trữ trên hạ tầng đám mây{' '}
            <strong>Google Firebase (Cloud Firestore &amp; Firebase Authentication)</strong>, được
            bảo vệ bởi các biện pháp kỹ thuật sau:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>
              <strong>Mã hóa đường truyền:</strong> Mọi kết nối tới website và cơ sở dữ liệu đều sử
              dụng giao thức bảo mật HTTPS/TLS.
            </li>
            <li>
              <strong>Phân quyền truy cập chặt chẽ:</strong> Quy tắc bảo mật Firestore (Security
              Rules) giới hạn quyền đọc đơn hàng và mục đã lưu chỉ dành cho đúng chủ tài khoản;
              tin nhắn liên hệ chỉ dành cho quản trị viên được ủy quyền truy cập.
            </li>
            <li>
              <strong>Không lưu trữ mật khẩu trực tiếp:</strong> Quá trình xác thực do Firebase
              Authentication quản lý an toàn; MyOrion không lưu mật khẩu thô trong cơ sở dữ liệu.
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              5. Chia sẻ dữ liệu với bên thứ ba
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            MyOrion cam kết <strong>không bán, trao đổi hoặc cho thuê</strong> thông tin cá nhân của
            bạn cho bất kỳ bên thứ ba nào vì mục đích quảng cáo. Dữ liệu chỉ được chia sẻ ở mức tối
            thiểu khi thực sự cần thiết:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>
              <strong>Đơn vị vận chuyển &amp; giao nhận:</strong> Tên, số điện thoại và địa chỉ
              nhận hàng để giao đơn hàng COD đến đúng người nhận.
            </li>
            <li>
              <strong>Nhà cung cấp hạ tầng công nghệ:</strong> Google Firebase (lưu trữ, xác thực)
              và Google Analytics (nếu được kích hoạt) để vận hành website ổn định.
            </li>
            <li>
              <strong>Yêu cầu pháp lý:</strong> Khi có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm
              quyền theo quy định của pháp luật Việt Nam.
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              6. Quyền của người dùng
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Bạn có toàn quyền đối với dữ liệu cá nhân của mình trên MyOrion:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>Xem lại lịch sử đơn hàng, danh sách yêu thích, câu đối và lời chúc đã lưu trong mục Tài khoản.</li>
            <li>Chủ động xóa các mục đã lưu hoặc dữ liệu giỏ hàng lưu tạm trên trình duyệt bất cứ lúc nào.</li>
            <li>Gửi yêu cầu chỉnh sửa hoặc xóa hoàn toàn thông tin cá nhân, lời chúc QR hoặc tin nhắn liên hệ thông qua thông tin bên dưới.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            7. Thông tin liên hệ
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Nếu bạn có bất kỳ câu hỏi nào về Chính sách bảo mật hoặc muốn yêu cầu chỉnh sửa / xóa dữ
            liệu, vui lòng liên hệ ban tổ chức MyOrion qua các kênh sau:
          </p>

          <div className="rounded-2xl bg-[#F8EDD9] border border-[#C9A227]/50 p-5 space-y-2.5 text-sm text-[#3E2822]">
            {hasContactDetails ? (
              <>
                {settings.contactEmail?.trim() && (
                  <p className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#8C1D2B] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${settings.contactEmail.trim()}`}
                      className="font-medium hover:text-[#8C1D2B] underline underline-offset-2"
                    >
                      {settings.contactEmail.trim()}
                    </a>
                  </p>
                )}
                {settings.contactPhone?.trim() && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#8C1D2B] shrink-0" aria-hidden="true" />
                    <span>{settings.contactPhone.trim()}</span>
                  </p>
                )}
                {settings.contactAddress?.trim() && (
                  <p className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#8C1D2B] shrink-0" aria-hidden="true" />
                    <span>{settings.contactAddress.trim()}</span>
                  </p>
                )}
              </>
            ) : (
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8C1D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Đại học Thủy Lợi · 167 Tây Sơn, Hà Nội</span>
              </p>
            )}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl tet-crimson-btn text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Gửi yêu cầu qua trang Liên hệ</span>
              </button>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#8C1D2B]/40 text-[#8C1D2B] hover:bg-[#8C1D2B]/5 text-xs font-semibold transition-colors"
              >
                <span>Facebook Fanpage</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-[#C9A227]/35 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#3E2822]/75">
          <span>Phiên bản áp dụng cho chiến dịch Tết Đong Đầy Yêu Thương 2027.</span>
          <span className="font-semibold text-[#6E1423]">Cập nhật ngày {LAST_UPDATED}</span>
        </section>
      </div>
    </article>
  );
}
