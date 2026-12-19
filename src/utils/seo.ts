import type { AppRoute } from '../components/Header';
import type { DetailSelection } from '../components/ProductDetailView';

export const SITE_ORIGIN = 'https://www.vingkemp.id.vn';
export const SITE_NAME = 'MyOrion – Tết Đong Đầy Yêu Thương 2027';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/src/assets/images/combo_phuc_vien_man_1797581626802.jpg`;
export const DEFAULT_OG_IMAGE_ALT = 'Bộ sưu tập quà Tết Phúc – Lộc – Thọ Orion 2027 trên MyOrion';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'product';
  ogImage?: string;
  ogImageAlt?: string;
  robots?: 'index, follow' | 'noindex, nofollow';
}

const ROUTE_SEO_MAP: Record<Exclude<AppRoute, 'product-detail'>, RouteSeoMeta> = {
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
  contact: {
    title: 'Liên Hệ & Hỗ Trợ Khách Hàng | MyOrion 2027',
    description:
      'Liên hệ đội ngũ MyOrion – Orion Việt Nam để được tư vấn combo quà Tết 2027, hỗ trợ đơn hàng COD và giải đáp mọi thắc mắc về chương trình Cây Đào.',
    canonicalPath: '/lien-he',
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

function resolveAbsoluteImageUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return DEFAULT_OG_IMAGE;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('data:')) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${SITE_ORIGIN}${trimmed}`;
  return `${SITE_ORIGIN}/${trimmed}`;
}

function truncateDescription(text: string, maxLen = 158): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export function resolvePageSeoMeta(
  route: AppRoute,
  detailSelection?: DetailSelection | null
): RouteSeoMeta {
  if (route === 'product-detail' && detailSelection) {
    if (detailSelection.type === 'combo') {
      const combo = detailSelection.item;
      return {
        title: `${combo.name} – Combo Tết ${combo.lineLabel} | MyOrion`,
        description: truncateDescription(
          combo.meaning ||
            combo.story ||
            `Khám phá ${combo.name} thuộc bộ sưu tập quà Tết ${combo.lineLabel} Orion 2027. Đặt mua ngay kèm mã QR gửi lời chúc tại MyOrion.`
        ),
        canonicalPath: `/combo/${combo.slug}`,
        ogType: 'product',
        ogImage: resolveAbsoluteImageUrl(combo.image),
        ogImageAlt: `${combo.name} – Quà Tết Orion 2027`,
        robots: 'index, follow',
      };
    }

    const product = detailSelection.item;
    return {
      title: `${product.name} | MyOrion 2027`,
      description: truncateDescription(
        product.description ||
          `Khám phá ${product.name} chính hãng từ Orion Việt Nam (${product.brandLine}). Đặt mua nhanh chóng, giao hàng COD toàn quốc tại MyOrion.`
      ),
      canonicalPath: `/san-pham/${product.slug}`,
      ogType: 'product',
      ogImage: resolveAbsoluteImageUrl(product.image),
      ogImageAlt: `${product.name} – Orion Việt Nam`,
      robots: 'index, follow',
    };
  }

  const fallbackRoute = route === 'product-detail' ? 'home' : route;
  return ROUTE_SEO_MAP[fallbackRoute];
}

function upsertMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  const selector = `meta[${attrName}="${key}"]`;
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyPageSeo(route: AppRoute, detailSelection?: DetailSelection | null): void {
  if (typeof document === 'undefined') return;

  const meta = resolvePageSeoMeta(route, detailSelection);
  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath}`;
  const ogImage = meta.ogImage || DEFAULT_OG_IMAGE;
  const ogImageAlt = meta.ogImageAlt || DEFAULT_OG_IMAGE_ALT;
  const ogType = meta.ogType || 'website';
  const robots = meta.robots || 'index, follow';

  document.title = meta.title;

  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', robots);
  upsertCanonicalLink(canonicalUrl);

  // Open Graph
  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('property', 'og:locale', 'vi_VN');
  upsertMetaTag('property', 'og:site_name', SITE_NAME);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:image', ogImage);
  upsertMetaTag('property', 'og:image:alt', ogImageAlt);

  // Twitter / X Cards
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:url', canonicalUrl);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImage);
  upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);
}
