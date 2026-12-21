import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_ORIGIN,
  resolveServerSeoMeta,
  type RouteSeoMeta,
} from './seoData.ts';

export function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeRegexLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function upsertHeadTag(
  headHtml: string,
  pattern: RegExp,
  replacementTag: string,
  missingTags: string[]
): string {
  let matched = false;
  const updated = headHtml.replace(pattern, () => {
    matched = true;
    return replacementTag;
  });
  if (!matched) {
    missingTags.push(replacementTag);
  }
  return updated;
}

function metaTagPattern(attrName: 'name' | 'property', attrKey: string): RegExp {
  const key = escapeRegexLiteral(attrKey);
  return new RegExp(
    `<meta\\b(?=(?:[^>"']|"[^"]*"|'[^']*')*\\b${attrName}\\s*=\\s*(["'])${key}\\1)(?:[^>"']|"[^"]*"|'[^']*')*\\/?>`,
    'i'
  );
}

function linkRelPattern(relValue: string): RegExp {
  const rel = escapeRegexLiteral(relValue);
  return new RegExp(
    `<link\\b(?=(?:[^>"']|"[^"]*"|'[^']*')*\\brel\\s*=\\s*(["'])${rel}\\1)(?:[^>"']|"[^"]*"|'[^']*')*\\/?>`,
    'i'
  );
}

export function injectSeoMetaValuesIntoHtml(html: string, meta: RouteSeoMeta): string {
  const headCloseIdx = html.search(/<\/head>/i);
  const headPart = headCloseIdx >= 0 ? html.slice(0, headCloseIdx) : html;
  const tailPart = headCloseIdx >= 0 ? html.slice(headCloseIdx) : '';

  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath}`;
  const ogType = meta.ogType || 'website';
  const ogImage = meta.ogImage || DEFAULT_OG_IMAGE;
  const ogImageAlt = meta.ogImageAlt || DEFAULT_OG_IMAGE_ALT;
  const robots = meta.robots || 'index, follow';

  const missingTags: string[] = [];
  let updatedHead = headPart;

  updatedHead = upsertHeadTag(
    updatedHead,
    /<title\b[^>]*>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'description'),
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'robots'),
    `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    linkRelPattern('canonical'),
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:type'),
    `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:url'),
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:title'),
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:description'),
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:image'),
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:image:secure_url'),
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImage)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('property', 'og:image:alt'),
    `<meta property="og:image:alt" content="${escapeHtmlAttr(ogImageAlt)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'twitter:url'),
    `<meta name="twitter:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'twitter:title'),
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'twitter:description'),
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'twitter:image'),
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`,
    missingTags
  );

  updatedHead = upsertHeadTag(
    updatedHead,
    metaTagPattern('name', 'twitter:image:alt'),
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(ogImageAlt)}" />`,
    missingTags
  );

  // Sync rel="image_src" if present in template (no need to inject if omitted)
  updatedHead = updatedHead.replace(
    linkRelPattern('image_src'),
    () => `<link rel="image_src" href="${escapeHtmlAttr(ogImage)}" />`
  );

  if (missingTags.length > 0 && headCloseIdx >= 0) {
    updatedHead = `${updatedHead}\n    ${missingTags.join('\n    ')}\n  `;
  }

  return `${updatedHead}${tailPart}`;
}

export function injectSeoMetaIntoHtml(html: string, rawPath: string): string {
  const meta = resolveServerSeoMeta(rawPath);
  return injectSeoMetaValuesIntoHtml(html, meta);
}
