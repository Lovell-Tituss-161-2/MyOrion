<div align="center">
 
# 🧧 MyOrion
 
### Tết Đong Đầy Yêu Thương 2027
 
Website chiến dịch Marketing số Tết 2027 của **Orion Việt Nam**: bán bộ sưu tập quà Tết, gửi lời chúc qua mã QR, xin chữ Ông Đồ và xem luận xuân năm Đinh Mùi.
 
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
 
</div>
 
---
 
## 📖 Giới thiệu
 
> *"Mỗi món quà, một lời chúc. Mỗi bao lì xì, một câu chuyện."*
 
**MyOrion** là ứng dụng web một trang (SPA) kết hợp thương mại điện tử và trải nghiệm tương tác theo chủ đề Tết. Người dùng có thể chọn combo quà, treo lời chúc lên **Cây Đào Yêu Thương**, quét mã QR trên hộp quà để mở bao lì xì, xin chữ thư pháp và xem luận giải năm mới. Phía quản trị có dashboard phân quyền để quản lý đơn hàng, sản phẩm và nội dung chiến dịch.
 
Toàn bộ giao diện và nội dung bằng **tiếng Việt**.
 
---
 
## ✨ Tính năng chính
 
### 🛍️ Dành cho khách hàng
 
| Tính năng | Mô tả |
| --- | --- |
| **6 combo quà Tết** | Bộ sưu tập **Phúc – Lộc – Thọ**, mỗi dòng có 2 phiên bản (227.000 VNĐ và 389.000 VNĐ) kèm câu chuyện và ý nghĩa của từng hộp. |
| **Danh mục sản phẩm Orion** | 16 sản phẩm thuộc 3 nhóm: Snack, Bánh & Kẹo, Thức uống; có tìm kiếm, lọc và trang chi tiết. |
| **Giỏ hàng & đặt hàng COD** | Giỏ hàng lưu cục bộ trên trình duyệt, thanh toán khi nhận hàng, theo dõi đơn tại trang *Đơn hàng của tôi*. |
| **Cây Đào Yêu Thương** | Cảnh hero tương tác với các bao lì xì treo trên cành đào, hiệu ứng cánh hoa rơi, gió và pháo giấy. |
| **QR gửi lời chúc** | Mỗi bao lì xì gắn một mã nhận quà. Người tặng soạn lời chúc, người nhận quét QR để mở thiệp. Có 4 mẫu thiệp: `phuc-son-do`, `loc-ngoc-bich`, `tho-hoang-kim`, `dao-xuan-hong`. |
| **Xin chữ Ông Đồ** | Chọn chủ đề (bình an, tài lộc, học tập, công danh, gia đình, tình duyên) hoặc nhập mong ước để nhận một chữ thư pháp cùng lời giải nghĩa. |
| **Luận xuân 2027** | Nhập họ tên, giới tính, ngày sinh (dương hoặc âm lịch) để xem Can Chi, Nạp Âm, ngũ hành và lời luận năm Đinh Mùi. |
| **Tài khoản cá nhân** | Đăng nhập bằng email/mật khẩu hoặc Google; lưu sản phẩm yêu thích, câu đối, chữ thư pháp, luận xuân và lời chúc. |
| **Nhạc Tết & hiệu ứng âm thanh** | Trình phát playlist nhạc Tết, có chỉnh âm lượng và tắt tiếng. |
 
### 🛠️ Dành cho quản trị (`/admin` hoặc `/quan-tri`)
 
Dashboard chia theo hai vai trò:
 
| Vai trò | Quyền hạn |
| --- | --- |
| **Boss** | Toàn quyền: thống kê, đơn hàng (đổi trạng thái), sản phẩm và combo, quản lý admin, nhật ký thao tác, mã QR và lời chúc, thư pháp và luận xuân, cài đặt chiến dịch và liên hệ. |
| **Moderator** | Chỉ xem tổng quan và cập nhật một số trường của sản phẩm (giá, ảnh). Không được tạo, xóa hay sửa tên và mô tả. |
 
Mọi thao tác quản trị được ghi vào **nhật ký bất biến** (không thể sửa hoặc xóa).
 
---
 
## 🧱 Công nghệ sử dụng
 
| Lớp | Công nghệ |
| --- | --- |
| Giao diện | React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide React |
| Build | Vite 8 (có plugin sao chép `src/assets` vào `dist/`) |
| Máy chủ | Express 4 chạy bằng `tsx` (phát triển) hoặc Node (production) |
| Xác thực & dữ liệu | Firebase Authentication, Cloud Firestore |
| Tiện ích | `qrcode` (tạo mã QR), Google Analytics 4 (tùy chọn) |
| Kiểm thử | `node:test` chạy qua `tsx` |
 
---
 
## 🗂️ Cấu trúc thư mục
 
```text
MyOrion/
├── server.ts                  # Express: API tải ảnh, phục vụ frontend
├── index.html                 # Điểm vào của Vite, thẻ SEO
├── vite.config.ts
├── firestore.rules            # Luật bảo mật Firestore đang dùng
├── DRAFT_firestore.rules      # Bản nháp luật bảo mật
├── firebase-blueprint.json    # Mô tả schema các collection
├── security_spec.md           # Đặc tả bảo mật và các payload tấn công cần chặn
├── firebase-applet-config.json# Cấu hình Firebase phía client
├── .env.example               # Mẫu biến môi trường
├── public/                    # Ảnh tĩnh, favicon, robots.txt, sitemap.xml
└── src/
    ├── App.tsx                # Định tuyến, trạng thái toàn cục
    ├── main.tsx
    ├── index.css
    ├── components/            # Giao diện: header, giỏ hàng, thanh toán, dashboard...
    │   └── hero/              # Cảnh diorama: Cây Đào, Ông Đồ, Thầy Luận Xuân
    ├── data/                  # Dữ liệu gốc: combo, sản phẩm, thư pháp, câu đối, bảng Can Chi
    ├── firebase/client.ts     # Khởi tạo Firebase
    ├── services/              # Truy cập Firestore, dịch vụ thư pháp và luận xuân
    ├── types/campaign.ts      # Kiểu dữ liệu chung
    └── utils/                 # Logic nghiệp vụ, lịch âm, analytics, tải ảnh, âm thanh, test
```
 
---
 
## 🚀 Bắt đầu nhanh
 
### Yêu cầu
 
- **Node.js 22** trở lên
- **Bun** hoặc **npm** để cài thư viện (repo có sẵn `bun.lock`)
- Một dự án **Firebase** có bật Authentication (Email/Password và Google) và Firestore
 
### Cài đặt
 
```bash
git clone https://github.com/Lovell-Tituss-161-2/MyOrion.git
cd MyOrion
 
# Dùng Bun (khớp với bun.lock)
bun install
 
# hoặc dùng npm
npm install
```
 
### Cấu hình môi trường
 
```bash
cp .env.example .env
```
 
| Biến | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `VITE_GA_MEASUREMENT_ID` | Không | ID Google Analytics 4 (dạng `G-XXXXXXXXXX`). Cũng có thể đặt trong *Cài đặt* của dashboard. |
| `VITE_ENABLE_AI_API` | Không | Đặt `true` để frontend thử gọi `/api/calligraphy` và `/api/fortune`. Hiện server chưa cài các endpoint này (xem phần Lưu ý). |
| `GEMINI_API_KEY`, `APP_URL` | Không | Có trong `.env.example` do mẫu AI Studio, nhưng mã nguồn hiện tại chưa sử dụng. |
| `PORT` | Không | Cổng máy chủ, mặc định `3000`. |
 
Cấu hình Firebase (project, khóa web, database ID) nằm trong `firebase-applet-config.json`. Nếu dùng dự án Firebase của riêng bạn, hãy thay nội dung file này bằng cấu hình của dự án đó.
 
### Chạy môi trường phát triển
 
```bash
npm run dev
```
 
Mở [http://localhost:3000](http://localhost:3000). Express nhúng sẵn Vite dạng middleware nên giao diện và API chạy chung một cổng.
 
### Build và chạy production
 
```bash
npm run build     # tạo thư mục dist/
npm run start     # NODE_ENV=production, phục vụ dist/ và API
```
 
---
 
## 📜 Các lệnh có sẵn
 
| Lệnh | Tác dụng |
| --- | --- |
| `npm run dev` | Chạy máy chủ Express kèm Vite (có HMR). |
| `npm run build` | Build frontend vào `dist/`. |
| `npm run start` | Chạy máy chủ ở chế độ production. |
| `npm run preview` | Xem thử bản build bằng Vite. |
| `npm run lint` | Kiểm tra kiểu TypeScript (`tsc --noEmit`). |
| `npm run clean` | Xóa `dist/` và `server.js`. |
| `npx tsx --test src/utils/logic.test.ts` | Chạy bộ kiểm thử đơn vị (23 test). |
 
---
 
## 🧭 Các trang
 
| Đường dẫn | Nội dung |
| --- | --- |
| `/` | Trang chủ với cảnh Cây Đào Yêu Thương |
| `/combo-tet` | Bộ sưu tập combo quà Tết |
| `/snack`, `/banh-keo`, `/thuc-uong` | Danh mục sản phẩm theo nhóm |
| `/gui-loi-chuc` | Soạn lời chúc và tạo mã QR |
| `/lien-he` | Thông tin liên hệ |
| `/tai-khoan` | Trung tâm tài khoản và mục đã lưu |
| `/don-hang-cua-toi` | Lịch sử đơn hàng |
| `/admin`, `/quan-tri` | Dashboard quản trị (không được lập chỉ mục trong `robots.txt`) |
 
---
 
## 🔌 API máy chủ
 
| Phương thức | Đường dẫn | Mô tả |
| --- | --- | --- |
| `POST` | `/api/proxy-image` | Nhận `{ "url": "..." }`, tải ảnh từ nguồn ngoài và trả về. Chỉ chấp nhận JPG, PNG, WebP, GIF, AVIF tối đa 8 MB, chặn địa chỉ nội bộ (chống SSRF), giới hạn 3 lần chuyển hướng. |
| `POST` | `/api/upload-image?itemId=...` | Tải ảnh **WebP** (tối đa 3 MB) lên `public/uploads/products/`. Yêu cầu header `Authorization: Bearer <Firebase ID token>` của tài khoản Boss hoặc Moderator đã xác minh email. |
| `GET` | `/uploads/*` | Phục vụ ảnh đã tải lên, cache 30 ngày. |
 
---
 
## 🗃️ Mô hình dữ liệu Firestore
 
Schema chi tiết nằm trong [`firebase-blueprint.json`](./firebase-blueprint.json).
 
| Collection | Nội dung |
| --- | --- |
| `combos`, `products` | Danh mục combo quà Tết và sản phẩm Orion |
| `giftTokens`, `greetings` | Mã QR nhận quà và lời chúc riêng tư |
| `envelopeAnchors` | Vị trí các bao lì xì trên Cây Đào |
| `calligraphy`, `fortuneContent` | Thư viện chữ thư pháp và nội dung luận xuân |
| `calligraphyHistory`, `fortuneHistory` | Lịch sử xin chữ và luận xuân của người dùng |
| `userSavedItems` | Mục yêu thích và đã lưu của từng tài khoản |
| `orders` | Đơn hàng COD |
| `admins`, `auditLogs` | Tài khoản quản trị và nhật ký thao tác |
| `campaignSettings`, `analyticsEvents` | Cài đặt chiến dịch và sự kiện đo lường |
 
---
 
## 🔐 Bảo mật
 
Quy tắc truy cập được mô tả trong [`security_spec.md`](./security_spec.md) và triển khai trong [`firestore.rules`](./firestore.rules):
 
- Danh mục `combos` và `products` công khai để đọc; chỉ Boss được tạo, xóa và sửa toàn bộ.
- Khách chỉ đọc được **đơn hàng của chính mình**; chỉ Boss xem toàn bộ và đổi trạng thái đơn.
- Đơn hàng mới bắt buộc `status = pending`, `paymentMethod = COD`, từ 1 đến 50 dòng hàng và dùng thời gian máy chủ.
- `auditLogs` chỉ ghi thêm, không sửa, không xóa; chỉ Boss đọc được.
- Không ai tự cấp quyền admin cho mình; tài khoản bootstrap Boss phải có email đã xác minh.
- Server kiểm tra ID token và vai trò trong Firestore trước khi nhận ảnh tải lên, đồng thời kiểm tra magic bytes của file WebP.
 
Tệp `security_spec.md` liệt kê 12 payload tấn công mà luật bảo mật bắt buộc phải từ chối.
 
> ⚠️ Khóa web trong `firebase-applet-config.json` là cấu hình client công khai của Firebase, không phải bí mật. Dữ liệu được bảo vệ bằng Firestore Rules, vì vậy hãy luôn triển khai `firestore.rules` trước khi mở site ra công khai.
 
---
 
## ⚠️ Lưu ý khi triển khai
 
- **Gemini chưa hoạt động phía server.** Frontend có sẵn mã gọi `/api/calligraphy` và `/api/fortune` khi bật `VITE_ENABLE_AI_API=true`, nhưng `server.ts` chưa cài hai endpoint này. Khi để mặc định, ứng dụng dùng bộ luật cục bộ (`rule_based`), cho kết quả tức thì và không cần mạng.
- **Ảnh tải lên lưu trên ổ đĩa của máy chủ** (`public/uploads/products/`). Trên nền tảng có hệ thống file tạm thời như Cloud Run, ảnh sẽ mất khi khởi động lại; nên chuyển sang Firebase Storage hoặc ổ đĩa bền vững.
- **Playlist nhạc** tham chiếu các file dự phòng `/audio/*.mp3` chưa có trong `public/`; nhạc chính phát qua YouTube.
- Bản `DRAFT_firestore.rules` chỉ là bản nháp, luật đang áp dụng là `firestore.rules`.
 
---
 
## 🧪 Kiểm thử
 
```bash
npx tsx --test src/utils/logic.test.ts
```
 
Bộ test bao phủ định dạng tiền VNĐ, sinh và kiểm tra mã quà, kiểm tra lời chúc, tính giỏ hàng, lọc sản phẩm, chuyển trạng thái mã QR, so khớp thư pháp, tính lịch âm, Can Chi và dữ liệu combo, câu đối, bao lì xì.
 
---
 
## 🤝 Đóng góp
 
1. Fork repo và tạo nhánh mới: `git checkout -b feature/ten-tinh-nang`
2. Chạy `npm run lint` và bộ test trước khi commit.
3. Mở Pull Request mô tả rõ thay đổi.
 
---
 
<div align="center">
 
Made with ❤️ cho mùa Tết 2027 · **MyOrion – Tết Đong Đầy Yêu Thương**
 
</div>
 
