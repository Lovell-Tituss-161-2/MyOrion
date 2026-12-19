import type { AppRoute } from './Header';

/**
 * Họa tiết con Dê (Đinh Mùi 2027) phong cách tranh khắc gỗ / ấn đồng Á Đông truyền thống.
 * Xuất hiện rải rác theo chiều dài toàn trang (Hero, Combo Tết, Danh mục, Chân trang)
 * với độ mờ 15–16%, tuyệt đối không dồn cụm hoặc lặp tile dày đặc.
 */
function EastAsianGoatPaths() {
  return (
    <>
      {/* Twin sweeping East Asian spiral horns (Sừng xoắn Á Đông thanh thoát) */}
      <path d="M 164 114 C 176 74, 232 62, 260 92 C 276 109, 270 136, 248 139 C 234 141, 228 128, 237 120" />
      <path d="M 173 111 C 185 83, 226 73, 249 94" strokeWidth="1.5" />
      <path d="M 155 117 C 162 84, 202 74, 228 91" strokeWidth="1.85" />

      {/* Head in auspicious hồi thủ (turning-back) pose, slender ear & calligraphic goatee */}
      <path d="M 164 114 C 142 115, 118 129, 108 145 C 106 153, 116 159, 134 157 C 146 156, 154 149, 160 144" />
      <path d="M 174 123 C 192 114, 206 121, 200 134 C 191 140, 180 134, 174 123 Z" strokeWidth="1.85" />
      <path d="M 137 132 C 143 129, 150 130, 153 134" strokeWidth="1.7" />
      <path d="M 122 156 C 117 174, 123 189, 133 196 C 129 184, 129 170, 135 157" strokeWidth="1.85" />

      {/* Continuous rhythmic neck, arched spine, curled tail, noble chest & haunch */}
      <path d="M 176 135 C 204 148, 250 149, 286 164 C 308 173, 316 196, 304 220" />
      <path d="M 290 166 C 311 157, 326 168, 318 183 C 312 180, 308 173, 298 170" strokeWidth="1.95" />
      <path d="M 142 156 C 138 192, 162 222, 204 228 C 238 232, 266 226, 288 214" />

      {/* Organic rhythmic cloud-scroll shoulder & flank contours (vân xoắn cổ điển) */}
      <path
        d="M 164 166 C 176 155, 196 158, 198 174 C 199 186, 186 192, 180 183"
        strokeWidth="1.65"
      />
      <path
        d="M 212 178 C 228 168, 246 174, 244 190 C 242 200, 229 200, 226 191"
        strokeWidth="1.6"
      />
      <path
        d="M 258 174 C 276 168, 292 178, 288 195 C 285 206, 273 206, 270 197"
        strokeWidth="1.65"
      />

      {/* Lively poised East Asian legs: one lifted foreleg + grounded stride */}
      <path d="M 174 220 C 160 236, 146 238, 130 234 C 124 233, 120 238, 125 243 C 136 248, 154 247, 168 234" />
      <path d="M 192 226 C 194 252, 190 276, 182 294 L 190 296 C 199 278, 203 252, 202 228" />
      <path d="M 274 220 C 280 246, 278 274, 270 294 L 279 296 C 288 274, 290 246, 285 218" />
      <path d="M 294 214 C 308 236, 308 264, 298 286 L 306 289 C 316 265, 317 236, 304 212" />
    </>
  );
}

function GoatMedallionSvg({
  mirrored = false,
  phaseClass = 'tet-goat-glow-layer',
}: {
  mirrored?: boolean;
  phaseClass?: string;
}) {
  return (
    <svg
      viewBox="0 0 420 420"
      className={`w-full h-full ${mirrored ? '-scale-x-100' : ''}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Base East Asian medallion & woodcut-style goat at 15.5% pale gold (12-18% spec range) */}
      <g
        fill="none"
        stroke="#ECCF76"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.155"
      >
        <circle cx="210" cy="210" r="184" strokeWidth="1.55" strokeDasharray="24 8 4 8" />
        <circle cx="210" cy="210" r="170" strokeWidth="1.25" strokeDasharray="44 16" />

        <path d="M 102 68 C 118 54, 140 54, 152 64" strokeWidth="1.6" />
        <path d="M 268 64 C 280 54, 302 54, 318 68" strokeWidth="1.6" />
        <path d="M 94 342 C 112 360, 138 364, 158 354" strokeWidth="1.6" />
        <path d="M 262 354 C 282 364, 308 360, 326 342" strokeWidth="1.6" />

        <path
          d="M 164 114 C 142 115, 118 129, 108 145 C 106 153, 116 159, 142 156 C 138 192, 162 222, 204 228 C 238 232, 266 226, 288 214 C 312 200, 312 174, 286 164 C 250 149, 204 148, 176 135 Z"
          fill="#EED178"
          fillOpacity="0.2"
          stroke="none"
        />

        <g strokeWidth="2.7">
          <EastAsianGoatPaths />
        </g>

        <path
          d="M 92 310 C 104 294, 128 294, 140 306 C 156 290, 184 292, 198 307 C 216 294, 244 294, 258 307 C 274 292, 300 293, 312 306 C 324 297, 338 302, 338 313 C 338 322, 326 324, 320 318"
          strokeWidth="2.1"
        />
        <path
          d="M 92 310 C 84 316, 86 325, 96 324 C 104 323, 106 315, 100 312"
          strokeWidth="1.8"
        />
        <path
          d="M 126 324 C 152 316, 176 318, 196 328 C 222 316, 254 317, 276 328 C 292 319, 308 319, 320 324"
          strokeWidth="1.6"
        />
      </g>

      {/* Out-of-phase subtle breathing highlight */}
      <g
        fill="none"
        stroke="#FFF1B6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={phaseClass}
      >
        <EastAsianGoatPaths />
      </g>
    </svg>
  );
}

export function ZodiacGoatMotif({ route = 'home' }: { route?: AppRoute }) {
  const isHome = route === 'home';
  const isTallCatalog = route === 'combos' || route === 'snack' || route === 'banh-keo';

  return (
    <div
      aria-hidden="true"
      data-testid="zodiac-goat-motif"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Vùng trên-giữa bên trái (dưới tua câu đối trái trên Hero & rìa trái các trang danh mục) */}
      <div
        data-testid="zodiac-goat-instance-left"
        className="absolute top-[575px] sm:top-[588px] left-[-52px] sm:left-[-8px] xl:left-[1.5%] w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] xl:w-[440px] xl:h-[440px]"
      >
        <GoatMedallionSvg mirrored phaseClass="tet-goat-glow-layer" />
      </div>

      {/* 2. Vùng chuyển tiếp Hero -> Combo bên phải (hiện rõ trên nền mở của Combo header & trang Thức uống) */}
      <div
        data-testid="zodiac-goat-instance-upper"
        className="absolute top-[645px] sm:top-[665px] right-[-48px] sm:right-[1%] xl:right-[3%] w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] xl:w-[440px] xl:h-[440px]"
      >
        <GoatMedallionSvg phaseClass="tet-goat-glow-layer tet-breath-delay-1" />
      </div>

      {/* 3. Rải thêm dọc chiều sâu trang chủ (giữa Combo Lộc và Combo Thọ) */}
      {isHome && (
        <>
          <div
            data-testid="zodiac-goat-instance-mid-right"
            className="hidden sm:block absolute top-[1460px] right-[-40px] xl:right-[2%] w-[340px] h-[340px] xl:w-[410px] xl:h-[410px]"
          >
            <GoatMedallionSvg phaseClass="tet-goat-glow-layer tet-breath-delay-2" />
          </div>
          <div
            data-testid="zodiac-goat-instance-mid-left"
            className="hidden sm:block absolute top-[2140px] left-[-36px] xl:left-[2%] w-[340px] h-[340px] xl:w-[410px] xl:h-[410px]"
          >
            <GoatMedallionSvg mirrored phaseClass="tet-goat-glow-layer tet-breath-delay-3" />
          </div>
        </>
      )}

      {/* 4. Rải thêm giữa trang danh mục dài (Combo Tết, Snack, Bánh & Kẹo) */}
      {isTallCatalog && (
        <div
          data-testid="zodiac-goat-instance-catalog-mid"
          className="hidden sm:block absolute top-[1280px] right-[-34px] xl:right-[2.5%] w-[340px] h-[340px] xl:w-[400px] xl:h-[400px]"
        >
          <GoatMedallionSvg phaseClass="tet-goat-glow-layer tet-breath-delay-2" />
        </div>
      )}

      {/* 5. Vùng chân trang bên trái (rải suốt đến cuối trang, đối xứng chéo trên nền đỏ trầm) */}
      <div
        data-testid="zodiac-goat-instance-lower"
        className="hidden sm:block absolute bottom-[24px] left-[1%] xl:left-[4%] w-[340px] h-[340px] xl:w-[410px] xl:h-[410px]"
      >
        <GoatMedallionSvg mirrored phaseClass="tet-goat-glow-layer tet-breath-delay-1" />
      </div>
    </div>
  );
}
