import type { AppRoute } from '../components/Header';
import type { DetailSelection } from '../components/ProductDetailView';
import type { CampaignSettings, Combo } from '../types/campaign';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  ROUTE_SEO_MAP,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_ORIGIN,
  buildComboSeoMeta,
  encodeAbsoluteAssetUrl,
  truncateSeoDescription,
  type RouteSeoMeta,
} from './seoData';

export {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_ORIGIN,
  type RouteSeoMeta,
};

export function resolvePageSeoMeta(
  route: AppRoute,
  detailSelection?: DetailSelection | null
): RouteSeoMeta {
  if (route === 'product-detail' && detailSelection) {
    if (detailSelection.type === 'combo') {
      return buildComboSeoMeta(detailSelection.item);
    }

    const product = detailSelection.item;
    return {
      title: `${product.name} | MyOrion 2027`,
      description: truncateSeoDescription(
        product.description ||
          `Khám phá ${product.name} chính hãng từ Orion Việt Nam (${product.brandLine}). Đặt mua nhanh chóng, giao hàng COD toàn quốc tại MyOrion.`
      ),
      canonicalPath: `/san-pham/${product.slug}`,
      ogType: 'product',
      ogImage: encodeAbsoluteAssetUrl(product.image),
      ogImageAlt: `${product.name} – ${SITE_NAME}`,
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
  upsertMetaTag('property', 'og:image:secure_url', ogImage);
  upsertMetaTag('property', 'og:image:type', DEFAULT_OG_IMAGE_TYPE);
  upsertMetaTag('property', 'og:image:width', DEFAULT_OG_IMAGE_WIDTH);
  upsertMetaTag('property', 'og:image:height', DEFAULT_OG_IMAGE_HEIGHT);
  upsertMetaTag('property', 'og:image:alt', ogImageAlt);

  // Twitter / X Cards
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:url', canonicalUrl);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImage);
  upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);
}

function cleanSocialUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.hostname.includes('tiktok.com')) {
      return `${parsed.origin}${parsed.pathname}`;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function upsertJsonLdScript(id: string, payload: Record<string, unknown> | null): void {
  const existing = document.getElementById(id);
  if (!payload) {
    existing?.remove();
    return;
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function buildOrganizationJsonLd(settings?: CampaignSettings): Record<string, unknown> {
  const sameAs = [
    cleanSocialUrl(settings?.facebookUrl),
    cleanSocialUrl(settings?.tiktokUrl),
  ].filter((url): url is string => Boolean(url));

  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MyOrion',
    url: SITE_ORIGIN,
    image: DEFAULT_OG_IMAGE,
    logo: SITE_LOGO_URL,
  };

  if (sameAs.length > 0) {
    org.sameAs = sameAs;
  }

  const email = settings?.contactEmail?.trim();
  const phone = settings?.contactPhone?.trim();
  if (email || phone) {
    org.contactPoint = {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      areaServed: 'VN',
      availableLanguage: ['Vietnamese'],
      ...(email ? { email } : {}),
      ...(phone ? { telephone: phone } : {}),
    };
  }

  return org;
}

export function buildComboProductJsonLd(combo: Combo): Record<string, unknown> {
  const product: Record<string, unknown> = {
    '@type': 'Product',
    name: combo.name,
    description: combo.meaning || combo.story,
    image: encodeAbsoluteAssetUrl(combo.image),
    sku: combo.id,
    category: `Combo quà Tết ${combo.lineLabel}`,
    brand: {
      '@type': 'Brand',
      name: 'Orion',
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_ORIGIN}/combo/${combo.slug}`,
      price: combo.price,
      priceCurrency: 'VND',
      availability: combo.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };
  return product;
}

export function buildSelectionProductJsonLd(
  selection: DetailSelection
): Record<string, unknown> {
  if (selection.type === 'combo') {
    return {
      '@context': 'https://schema.org',
      ...buildComboProductJsonLd(selection.item),
    };
  }

  const p = selection.item;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: encodeAbsoluteAssetUrl(p.image),
    sku: p.id,
    category: p.brandLine,
    brand: {
      '@type': 'Brand',
      name: 'Orion',
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_ORIGIN}/san-pham/${p.slug}`,
      price: p.price,
      priceCurrency: 'VND',
      availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };
}

export function buildComboListJsonLd(combos: Combo[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bộ sưu tập 6 Combo Quà Tết Phúc – Lộc – Thọ Orion 2027',
    url: `${SITE_ORIGIN}/combo-tet`,
    itemListElement: combos.map((combo, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: buildComboProductJsonLd(combo),
    })),
  };
}

export function applyStructuredData(
  route: AppRoute,
  combos: Combo[],
  settings?: CampaignSettings,
  detailSelection?: DetailSelection | null
): void {
  if (typeof document === 'undefined') return;

  upsertJsonLdScript('ld-organization', buildOrganizationJsonLd(settings));

  if (route === 'product-detail' && detailSelection) {
    upsertJsonLdScript('ld-combo-products', buildSelectionProductJsonLd(detailSelection));
  } else if (route === 'home' || route === 'combos') {
    upsertJsonLdScript(
      'ld-combo-products',
      combos.length > 0 ? buildComboListJsonLd(combos) : null
    );
  } else {
    upsertJsonLdScript('ld-combo-products', null);
  }
}
