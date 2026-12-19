import { ArrowLeft, ExternalLink, FileText, Mail, MapPin, PackageCheck, Phone, Scale } from 'lucide-react';
import type { AppRoute } from '../components/Header';
import type { CampaignSettings } from '../types/campaign';

interface TermsOfServiceProps {
  settings: CampaignSettings;
  onNavigate: (route: AppRoute) => void;
}

const LAST_UPDATED = '19/12/2026';

export function TermsOfService({ settings, onNavigate }: TermsOfServiceProps) {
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
          Quy định sử dụng dịch vụ
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tet-gold-text">
          Điều khoản sử dụng
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          Vui lòng đọc kỹ các điều khoản sau trước khi sử dụng website{' '}
          <strong className="text-[#F5DE93]">MyOrion</strong> (www.vingkemp.id.vn) để khám phá sản
          phẩm, đặt mua combo quà Tết hoặc tạo lời chúc Tết qua mã QR.
        </p>
        <p className="mt-2 text-xs text-[#FFF6E5]/65">
          Ngày cập nhật gần nhất: <time dateTime="2026-12-19">{LAST_UPDATED}</time>
        </p>
      </div>

      <div className="tet-ivory-card rounded-3xl p-6 sm:p-10 space-y-8 text-[#3E2822]">
        <section className="space-y-2.5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              1. Phạm vi áp dụng
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Các điều khoản này áp dụng cho mọi cá nhân, khách hàng truy cập và sử dụng website{' '}
            <strong>MyOrion</strong> (
            <a
              href="https://www.vingkemp.id.vn"
              className="font-medium text-[#8C1D2B] underline underline-offset-2 hover:text-[#6E1423]"
            >
              https://www.vingkemp.id.vn
            </a>
            ), bao gồm: xem thông tin sản phẩm Orion, đặt mua 6 combo quà Tết Phúc – Lộc – Thọ,
            tham gia hoạt động Cây Đào Yêu Thương, xin chữ đầu xuân, luận xuân 2027, tạo và mở thiệp
            QR lời chúc. Khi tiếp tục sử dụng website, bạn đồng ý tuân thủ các điều khoản này.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              2. Quy định đặt hàng combo quà Tết
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Khách hàng có thể đặt mua trực tiếp trên website MyOrion hoặc qua gian hàng Shopee chính
            thức của chiến dịch. Quy trình đặt hàng trực tuyến trên MyOrion gồm 4 bước:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>
              <strong>Bước 1 – Đặt hàng:</strong> Chọn combo hoặc sản phẩm lẻ, đăng nhập tài khoản
              và điền đầy đủ thông tin người nhận (họ tên, số điện thoại, địa chỉ giao hàng).
            </li>
            <li>
              <strong>Bước 2 – Xác nhận đơn hàng:</strong> Đơn hàng được ghi nhận với mã đơn riêng
              và hiển thị trong mục <em>Đơn hàng của tôi</em>; ban tổ chức xác nhận tình trạng còn
              hàng và thời gian giao dự kiến.
            </li>
            <li>
              <strong>Bước 3 – Thanh toán &amp; Giao hàng:</strong> Đơn đặt trực tiếp trên website
              áp dụng phương thức thanh toán tiền mặt khi nhận hàng (<strong>COD</strong>). Đối với
              đơn đặt qua Shopee, chính sách thanh toán và vận chuyển tuân theo quy định của nền
              tảng Shopee.
            </li>
            <li>
              <strong>Bước 4 – Kiểm tra &amp; Đổi trả:</strong> Khách hàng vui lòng kiểm tra tình
              trạng nguyên vẹn của hộp quà khi nhận. MyOrion hỗ trợ đổi mới hoặc xử lý lại trong
              trường hợp giao sai combo, thiếu sản phẩm, hoặc bao bì/sản phẩm hư hại do vận chuyển
              (vui lòng liên hệ kèm hình ảnh trong vòng 48 giờ kể từ khi nhận hàng).
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            3. Quyền &amp; trách nhiệm của người dùng
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>Được cung cấp thông tin rõ ràng về thành phần, ý nghĩa, giá bán tham khảo/niêm yết của từng combo và sản phẩm.</li>
            <li>Chịu trách nhiệm về tính chính xác của thông tin giao hàng, email và số điện thoại khi đặt đơn COD hoặc gửi liên hệ.</li>
            <li>Giữ lời chúc Tết trên mã QR văn minh, tích cực, không chứa nội dung phản cảm, thù hận, lừa đảo hoặc vi phạm pháp luật.</li>
            <li>Không sử dụng công cụ tự động, tấn công kỹ thuật, can thiệp trái phép vào hệ thống, mã QR hay dữ liệu của người dùng khác.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            4. Quyền &amp; trách nhiệm của MyOrion
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>Đảm bảo sản phẩm trong các combo là hàng Orion chính hãng, còn hạn sử dụng rõ ràng và đóng gói chỉn chu khi giao.</li>
            <li>Có quyền tạm ngưng hoặc thu hồi mã QR / lời chúc nếu phát hiện nội dung vi phạm thuần phong mỹ tục hoặc quy định pháp luật.</li>
            <li>Có quyền cập nhật giá bán, tồn kho, chương trình ưu đãi và nội dung hiển thị cho phù hợp với thực tế chiến dịch Tết 2027.</li>
            <li>Bảo vệ thông tin cá nhân người dùng theo đúng{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy-policy')}
                className="font-semibold text-[#8C1D2B] underline underline-offset-2 hover:text-[#6E1423] cursor-pointer"
              >
                Chính sách bảo mật
              </button>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            5. Sở hữu trí tuệ
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            Toàn bộ giao diện, logo <strong>MyOrion</strong>, bố cục, hình ảnh thiết kế minh họa,
            câu chuyện combo, mã nguồn và nội dung biên tập trên website thuộc quyền sở hữu hoặc
            quyền sử dụng hợp pháp của đội ngũ MyOrion. Các nhãn hiệu sản phẩm Orion (ChocoPie,
            Custas, Goute, O&apos;Star, Swing, Marine Boy, v.v.) thuộc quyền sở hữu của{' '}
            <strong>Orion Việt Nam</strong>. Mọi hành vi sao chép, trích xuất hoặc sử dụng lại cho
            mục đích thương mại mà chưa có sự đồng ý bằng văn bản đều không được phép.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#8C1D2B] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
              6. Giới hạn trách nhiệm
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#3E2822]/90 leading-relaxed">
            <li>
              Các tính năng tương tác như <em>Xin chữ Ông Đồ</em> và <em>Luận Xuân 2027</em> chỉ
              mang ý nghĩa văn hóa, giải trí và gửi gắm lời chúc tích cực đầu năm — không thay thế
              cho lời khuyên chuyên môn, tài chính hay pháp lý.
            </li>
            <li>
              MyOrion nỗ lực duy trì website hoạt động ổn định nhưng không chịu trách nhiệm đối với
              sự gián đoạn do sự cố đường truyền mạng, bảo trì hạ tầng bên thứ ba hoặc các yếu tố
              bất khả kháng (thiên tai, gián đoạn vận chuyển mùa cao điểm Tết).
            </li>
          </ul>
        </section>

        <section className="space-y-2.5 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            7. Thay đổi điều khoản
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3E2822]/90">
            MyOrion có thể điều chỉnh nội dung Điều khoản sử dụng theo từng giai đoạn của chiến dịch
            hoặc để phù hợp với quy định pháp luật hiện hành. Phiên bản cập nhật sẽ được đăng tải
            trực tiếp tại trang này kèm ngày cập nhật mới nhất.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#C9A227]/35 pt-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#6E1423]">
            8. Thông tin liên hệ
          </h2>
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
                <span>Liên hệ hỗ trợ</span>
              </button>
              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#8C1D2B]/40 text-[#8C1D2B] hover:bg-[#8C1D2B]/5 text-xs font-semibold transition-colors"
              >
                <span>Gian hàng Shopee</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-[#C9A227]/35 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#3E2822]/75">
          <span>MyOrion · Tết Đong Đầy Yêu Thương 2027</span>
          <span className="font-semibold text-[#6E1423]">Cập nhật ngày {LAST_UPDATED}</span>
        </section>
      </div>
    </article>
  );
}
