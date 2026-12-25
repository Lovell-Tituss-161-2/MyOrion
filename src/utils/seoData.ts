import { COMBO_PRODUCT_MAPPINGS } from '../data/comboProducts.ts';

export const SITE_ORIGIN = 'https://www.vingkemp.id.vn';
export const SITE_NAME = 'MyOrion – Tết Đong Đầy Yêu Thương 2027';
export const SITE_LOGO_URL = `${SITE_ORIGIN}/MyOrion.png`;
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/Back-%20MyOrion.png`;
export const DEFAULT_OG_IMAGE_WIDTH = '1672';
export const DEFAULT_OG_IMAGE_HEIGHT = '941';
export const DEFAULT_OG_IMAGE_TYPE = 'image/png';
export const DEFAULT_OG_IMAGE_ALT = 'MyOrion – Tết Đong Đầy Yêu Thương 2027';

export type StaticSeoRouteKey =
  | 'home'
  | 'combos'
  | 'snack'
  | 'banh-keo'
  | 'thuc-uong'
  | 'create-greeting'
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms-of-service'
  | 'zodiac-cards'
  | 'account'
  | 'my-orders'
  | 'admin';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'product';
  ogImage?: string;
  ogImageAlt?: string;
  robots?: 'index, follow' | 'noindex, nofollow';
}

export const ROUTE_SEO_MAP: Record<StaticSeoRouteKey, RouteSeoMeta> = {
  home: {
    title: 'MyOrion – Tết Đong Đầy Yêu Thương 2027',
    description:
      'Khám phá 6 combo quà Tết Phúc – Lộc – Thọ Orion 2027, trải nghiệm Cây Đào Yêu Thương, xin chữ đầu xuân và tạo bao lì xì QR gửi lời chúc tại MyOrion.',
    canonicalPath: '/',
    ogType: 'website',
    robots: 'index, follow',
  },
  combos: {
    title: 'Combo Quà Tết Phúc – Lộc – Thọ 2027 | MyOrion',
    description:
      'Chọn ngay 6 hộp quà Tết Orion 2027 ý nghĩa thuộc bộ sưu tập Phúc – Lộc – Thọ. Thiết kế sang trọng, kèm thiệp và mã QR gửi lời chúc tận tay người thương.',
    canonicalPath: '/combo-tet',
    ogType: 'website',
    robots: 'index, follow',
  },
  snack: {
    title: 'Snack Orion Tết 2027 – Giòn Ngon Đón Xuân | MyOrion',
    description:
      'Khám phá các dòng snack Orion giòn rụm như O’Star, Swing, Toonies cho bàn tiệc ngày Tết thêm rôm rả. Đặt mua tiện lợi và giao hàng nhanh tại MyOrion.',
    canonicalPath: '/snack',
    ogType: 'website',
    robots: 'index, follow',
  },
  'banh-keo': {
    title: 'Bánh Kẹo Orion – Quà Ngọt Đong Đầy Tết 2027 | MyOrion',
    description:
      'Thưởng thức ChocoPie, Custas, Goute, Marine Boy và nhiều bánh kẹo Orion chính hãng cho mâm quà đầu năm. Khám phá và đặt hàng ngay tại MyOrion.',
    canonicalPath: '/banh-keo',
    ogType: 'website',
    robots: 'index, follow',
  },
  'thuc-uong': {
    title: 'Thức Uống Orion – Tươi Mát Khai Xuân 2027 | MyOrion',
    description:
      'Bổ sung nguồn năng lượng tươi mới dịp Tết với các dòng thức uống chính hãng từ Orion Việt Nam. Khám phá hương vị yêu thích và đặt mua tại MyOrion.',
    canonicalPath: '/thuc-uong',
    ogType: 'website',
    robots: 'index, follow',
  },
  'create-greeting': {
    title: 'Gửi Lời Chúc & Tạo Mã QR Bao Lì Xì | MyOrion',
    description:
      'Soạn lời chúc Tết 2027 chân thành và tạo mã QR bao lì xì gắn lên Cây Đào Yêu Thương MyOrion. Chia sẻ niềm vui đầu xuân nhanh chóng cùng người thân.',
    canonicalPath: '/gui-loi-chuc',
    ogType: 'website',
    robots: 'index, follow',
  },
  about: {
    title: 'Giới Thiệu MyOrion – Tết Đong Đầy Yêu Thương 2027',
    description:
      'Tìm hiểu câu chuyện MyOrion – dự án lan tỏa yêu thương Tết 2027 qua 6 combo quà Phúc – Lộc – Thọ Orion Việt Nam, Cây Đào Yêu Thương và lời chúc QR.',
    canonicalPath: '/gioi-thieu',
    ogType: 'website',
    robots: 'index, follow',
  },
  contact: {
    title: 'Liên Hệ & Hỗ Trợ Khách Hàng | MyOrion 2027',
    description:
      'Liên hệ đội ngũ MyOrion – Orion Việt Nam để được tư vấn combo quà Tết 2027, hỗ trợ đơn hàng COD và giải đáp mọi thắc mắc về chương trình Cây Đào.',
    canonicalPath: '/lien-he',
    ogType: 'website',
    robots: 'index, follow',
  },
  'privacy-policy': {
    title: 'Chính Sách Bảo Mật | MyOrion 2027',
    description:
      'Tìm hiểu cách MyOrion thu thập, sử dụng, lưu trữ an toàn trên Firebase/Firestore và bảo vệ dữ liệu cá nhân của khách hàng trong chiến dịch Tết 2027.',
    canonicalPath: '/chinh-sach-bao-mat',
    ogType: 'website',
    robots: 'index, follow',
  },
  'terms-of-service': {
    title: 'Điều Khoản Sử Dụng | MyOrion 2027',
    description:
      'Xem quy định đặt hàng COD, giao nhận, đổi trả combo quà Tết Orion 2027, quyền và trách nhiệm người dùng cùng điều khoản sở hữu trí tuệ tại MyOrion.',
    canonicalPath: '/dieu-khoan-su-dung',
    ogType: 'website',
    robots: 'index, follow',
  },
  'zodiac-cards': {
    title: 'Bộ thẻ 12 con giáp | MyOrion',
    description:
      'Chiêm ngưỡng bộ thẻ đồ họa 12 con giáp chiến dịch Tết My Orion 2027 với điểm nhấn thẻ hoàng kim Mùi nổi bật.',
    canonicalPath: '/bo-the-12-con-giap',
    ogType: 'website',
    robots: 'index, follow',
  },
  account: {
    title: 'Tài Khoản Cá Nhân | MyOrion 2027',
    description:
      'Quản lý đơn hàng COD, danh sách sản phẩm yêu thích, câu đối Tết, lá số Luận Xuân và các lời chúc QR đã lưu trong không gian cá nhân MyOrion.',
    canonicalPath: '/tai-khoan',
    ogType: 'website',
    robots: 'noindex, nofollow',
  },
  'my-orders': {
    title: 'Đơn Hàng Của Tôi | MyOrion 2027',
    description:
      'Theo dõi trạng thái các đơn hàng combo quà Tết và sản phẩm Orion đã đặt mua tại MyOrion. Kiểm tra thông tin giao hàng COD nhanh chóng.',
    canonicalPath: '/don-hang-cua-toi',
    ogType: 'website',
    robots: 'noindex, nofollow',
  },
  admin: {
    title: 'Quản Trị Hệ Thống | MyOrion 2027',
    description:
      'Trang quản trị nội bộ chiến dịch Tết MyOrion 2027 dành cho quản trị viên được phân quyền.',
    canonicalPath: '/admin',
    ogType: 'website',
    robots: 'noindex, nofollow',
  },
};

export function truncateSeoDescription(text: string, maxLen = 158): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export function encodeAbsoluteAssetUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return DEFAULT_OG_IMAGE;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('data:')) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${SITE_ORIGIN}${encodeURI(normalizedPath)}`;
}

export function buildComboSeoMeta(combo: {
  name: string;
  slug: string;
  lineLabel?: string;
  meaning?: string;
  story?: string;
  image?: string;
}): RouteSeoMeta {
  const linePart = combo.lineLabel ? ` ${combo.lineLabel}` : '';
  return {
    title: `${combo.name} – Combo Quà Tết Orion 2027 | MyOrion`,
    description: truncateSeoDescription(
      combo.meaning ||
        combo.story ||
        `Khám phá ${combo.name} thuộc bộ sưu tập quà Tết${linePart} Orion 2027. Đặt mua ngay kèm mã QR gửi lời chúc tại MyOrion.`
    ),
    canonicalPath: `/combo/${combo.slug}`,
    ogType: 'product',
    ogImage: encodeAbsoluteAssetUrl(combo.image),
    ogImageAlt: `${combo.name} – ${SITE_NAME}`,
    robots: 'index, follow',
  };
}

export function normalizeSeoPathname(rawPath: string): string {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  const withoutQueryOrHash = rawPath.split(/[?#]/, 1)[0].trim();
  if (!withoutQueryOrHash) return '/';
  const collapsed = withoutQueryOrHash.replace(/\/+/g, '/');
  const withLeadingSlash = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  const trimmedTrailing =
    withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, '') : withLeadingSlash;
  return trimmedTrailing.toLowerCase() || '/';
}

const PATH_TO_SEO_META = new Map<string, RouteSeoMeta>(
  Object.values(ROUTE_SEO_MAP).map((meta) => [normalizeSeoPathname(meta.canonicalPath), meta])
);

const COMBO_SEO_BY_SLUG = new Map<string, RouteSeoMeta>(
  COMBO_PRODUCT_MAPPINGS.map((combo) => [
    combo.slug.toLowerCase(),
    buildComboSeoMeta({
      name: combo.name,
      slug: combo.slug,
      lineLabel: combo.lineLabel,
      meaning: combo.meaning,
      story: combo.storytellingText,
      image: combo.imagePath,
    }),
  ])
);

export function resolveServerSeoMeta(rawPath: string): RouteSeoMeta {
  const pathname = normalizeSeoPathname(rawPath);

  const staticMeta = PATH_TO_SEO_META.get(pathname);
  if (staticMeta) {
    return staticMeta;
  }

  if (pathname === '/the' || pathname === '/the-12-con-giap') {
    return ROUTE_SEO_MAP['zodiac-cards'];
  }

  if (pathname.startsWith('/combo/')) {
    const slug = pathname.slice('/combo/'.length);
    if (slug && !slug.includes('/')) {
      const comboMeta = COMBO_SEO_BY_SLUG.get(slug);
      if (comboMeta) {
        return comboMeta;
      }
    }
  }

  return ROUTE_SEO_MAP.home;
}
