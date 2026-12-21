import { useId } from 'react';

interface MyOrionLogoProps {
  className?: string;
  size?: 'header' | 'footer';
}

/**
 * Logo thư pháp "MyOrion" SVG tùy chỉnh (Hướng A):
 * - "My" đỏ son tươi kèm viền vàng kim mảnh nổi bật trên nền đỏ rượu vang.
 * - "Orion" vàng kim ánh lụa, tách khoảng rõ ràng với "My".
 * - Trên: nét cọ mảnh cành mai/đào rủ hai bên cùng cánh hoa đào hồng phấn.
 * - Dưới: nét cọ gạch chân bay bổng và dấu triện tròn nhỏ góc phải.
 */
export function MyOrionLogo({ className = '', size = 'header' }: MyOrionLogoProps) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `myorion-gold-${uid}`;
  const branchGradId = `myorion-branch-${uid}`;

  const sizeClass =
    size === 'footer'
      ? 'h-12 sm:h-14 w-auto'
      : 'h-8 sm:h-11 w-auto';

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <span className="sr-only">MyOrion</span>
      <svg
        viewBox="0 0 238 66"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${sizeClass} overflow-visible`}
      >
        <defs>
          <linearGradient id={goldGradId} x1="88" y1="14" x2="210" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0B8" />
            <stop offset="42%" stopColor="#E6C35C" />
            <stop offset="100%" stopColor="#C49622" />
          </linearGradient>
          <linearGradient id={branchGradId} x1="8" y1="6" x2="228" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DE93" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#E8CA68" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F5DE93" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* Top arching apricot/peach branch strokes drooping gracefully on left & right */}
        <path
          d="M 76 11 C 52 5, 29 9, 11 23"
          stroke={`url(#${branchGradId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M 39 9 C 31 14, 26 19, 23 25"
          stroke="#E8CA68"
          strokeOpacity="0.72"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M 150 10 C 176 5, 200 10, 222 23"
          stroke={`url(#${branchGradId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M 188 8 C 197 13, 203 19, 207 25"
          stroke="#E8CA68"
          strokeOpacity="0.72"
          strokeWidth="0.95"
          strokeLinecap="round"
        />

        {/* Scattered delicate peach-blossom petals around upper drooping twigs */}
        <g fill="#F6C1CA">
          <path d="M 16 14 C 19 13, 20 17, 17 19 C 14 18, 14 15, 16 14 Z" opacity="0.9" />
          <path d="M 27 11 C 30 9, 32 13, 29 15 C 26 15, 25 12, 27 11 Z" opacity="0.78" />
          <path d="M 13 24 C 16 23, 17 26, 14 28 C 11 27, 11 24, 13 24 Z" opacity="0.72" />
          <path d="M 196 10 C 199 8, 201 12, 198 14 C 195 14, 194 11, 196 10 Z" opacity="0.82" />
          <path d="M 213 15 C 217 14, 218 18, 215 20 C 211 19, 211 16, 213 15 Z" opacity="0.9" />
          <path d="M 222 24 C 225 23, 226 26, 223 28 C 220 27, 220 24, 222 24 Z" opacity="0.7" />
        </g>

        {/* Calligraphic "My" — Bright Vermilion (#EF4E45) with thin luminous gold rim (#F5DE93) */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Gold outer hairline rim for contrast on deep burgundy */}
          <g stroke="#F5DE93" strokeOpacity="0.9" strokeWidth="5.4">
            <path d="M 29 44 C 31 32, 34 23, 38 19 C 41 25, 43 32, 46 37 C 50 29, 54 22, 58 19 C 59 27, 57 36, 56 44" />
            <path d="M 65 29 C 65 36, 68 41, 72 40 C 76 39, 79 34, 81 28 C 79 38, 76 49, 70 54 C 66 57, 62 55, 64 51" />
          </g>
          {/* Bright vermilion calligraphic brush core */}
          <g stroke="#EF4E45" strokeWidth="3.6">
            <path d="M 29 44 C 31 32, 34 23, 38 19 C 41 25, 43 32, 46 37 C 50 29, 54 22, 58 19 C 59 27, 57 36, 56 44" />
            <path d="M 65 29 C 65 36, 68 41, 72 40 C 76 39, 79 34, 81 28 C 79 38, 76 49, 70 54 C 66 57, 62 55, 64 51" />
          </g>
        </g>

        {/* Calligraphic "Orion" — Flowing Gold Gradient with clear horizontal separation from "My" (x=96..204) */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Subtle warm burgundy contour shadow for depth */}
          <g stroke="#34060D" strokeOpacity="0.55" strokeWidth="5.2">
            <path d="M 113 19 C 102 20, 96 29, 98 38 C 100 45, 109 46, 117 41 C 124 36, 126 26, 119 20 C 115 17, 109 18, 106 23" />
            <path d="M 130 43 C 132 36, 133 31, 133 28 M 133 34 C 136 29, 141 28, 144 30" />
            <path d="M 150 43 C 151 37, 152 32, 153 29" />
            <path d="M 168 28 C 161 29, 159 36, 161 41 C 163 45, 171 45, 175 39 C 178 34, 175 28, 168 28 Z" />
            <path d="M 183 43 C 185 36, 185 31, 185 28 C 190 27, 196 28, 198 33 C 199 37, 198 42, 203 43" />
          </g>
          {/* Luminous gold calligraphic strokes */}
          <g stroke={`url(#${goldGradId})`} strokeWidth="3.55">
            {/* O */}
            <path d="M 113 19 C 102 20, 96 29, 98 38 C 100 45, 109 46, 117 41 C 124 36, 126 26, 119 20 C 115 17, 109 18, 106 23" />
            {/* r */}
            <path d="M 130 43 C 132 36, 133 31, 133 28 M 133 34 C 136 29, 141 28, 144 30" />
            {/* i */}
            <path d="M 150 43 C 151 37, 152 32, 153 29" />
            {/* o */}
            <path d="M 168 28 C 161 29, 159 36, 161 41 C 163 45, 171 45, 175 39 C 178 34, 175 28, 168 28 Z" />
            {/* n */}
            <path d="M 183 43 C 185 36, 185 31, 185 28 C 190 27, 196 28, 198 33 C 199 37, 198 42, 203 43" />
          </g>
          {/* Calligraphic petal dot above 'i' */}
          <circle cx="154.5" cy="21.5" r="2.15" fill="#F5DE93" />
        </g>

        {/* Bottom curved calligraphic brush underline */}
        <path
          d="M 27 54 C 75 60, 141 56, 196 49"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity="0.92"
        />

        {/* Circular artist seal stamp accent at bottom-right */}
        <g transform="translate(216 49)">
          <circle
            cx="0"
            cy="0"
            r="8.2"
            fill="#8C1D2B"
            fillOpacity="0.88"
            stroke="#F6C1CA"
            strokeWidth="1.3"
          />
          <circle
            cx="0"
            cy="0"
            r="6"
            stroke="#EF4E45"
            strokeWidth="0.9"
            strokeDasharray="16 3"
          />
          <path
            d="M -2.5 0 H 2.5 M 0 -2.6 V 2.6"
            stroke="#F5DE93"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}
