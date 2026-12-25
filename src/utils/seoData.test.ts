import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { COMBO_PRODUCT_MAPPINGS } from '../data/comboProducts.ts';
import {
  DEFAULT_OG_IMAGE,
  SITE_ORIGIN,
  normalizeSeoPathname,
  resolveServerSeoMeta,
} from './seoData.ts';
import {
  injectSeoMetaIntoHtml,
  injectSeoMetaValuesIntoHtml,
} from './seoHtmlInjector.ts';

const INDEX_HTML_PATH = path.resolve(process.cwd(), 'index.html');
const INDEX_HTML_TEMPLATE = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

test('resolveServerSeoMeta returns distinct titles, descriptions, and canonical paths for all static sitemap routes', () => {
  const staticPaths = [
    '/',
    '/combo-tet',
    '/snack',
    '/banh-keo',
    '/thuc-uong',
    '/gui-loi-chuc',
    '/gioi-thieu',
    '/lien-he',
    '/chinh-sach-bao-mat',
    '/dieu-khoan-su-dung',
    '/bo-the-12-con-giap',
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const canonicals = new Set<string>();

  for (const p of staticPaths) {
    const meta = resolveServerSeoMeta(p);
    assert.equal(meta.canonicalPath, p);
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.title.length > 10, `Expected non-empty title for ${p}`);
    assert.ok(meta.description.length > 30, `Expected non-empty description for ${p}`);
    titles.add(meta.title);
    descriptions.add(meta.description);
    canonicals.add(meta.canonicalPath);
  }

  assert.equal(titles.size, staticPaths.length);
  assert.equal(descriptions.size, staticPaths.length);
  assert.equal(canonicals.size, staticPaths.length);
});

test('resolveServerSeoMeta resolves all 6 /combo/:slug pages with product OG type and combo image', () => {
  assert.equal(COMBO_PRODUCT_MAPPINGS.length, 6);

  for (const combo of COMBO_PRODUCT_MAPPINGS) {
    const routePath = `/combo/${combo.slug}`;
    const meta = resolveServerSeoMeta(routePath);
    assert.equal(meta.title, `${combo.name} – Combo Quà Tết Orion 2027 | MyOrion`);
    assert.equal(meta.canonicalPath, routePath);
    assert.equal(meta.ogType, 'product');
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.description.includes(combo.meaning.slice(0, 40)));
    assert.ok(meta.ogImage && meta.ogImage !== DEFAULT_OG_IMAGE);
    assert.ok(meta.ogImage.startsWith(`${SITE_ORIGIN}/`));
    assert.ok(!meta.ogImage.includes(' '));
  }
});

test('resolveServerSeoMeta marks private routes as noindex and normalizes trailing slashes / queries', () => {
  assert.equal(resolveServerSeoMeta('/tai-khoan').robots, 'noindex, nofollow');
  assert.equal(resolveServerSeoMeta('/don-hang-cua-toi/').robots, 'noindex, nofollow');
  assert.equal(resolveServerSeoMeta('/admin?tab=orders').robots, 'noindex, nofollow');

  assert.equal(normalizeSeoPathname('/Snack/?utm_source=test#top'), '/snack');
  assert.equal(resolveServerSeoMeta('/Snack/').canonicalPath, '/snack');
  assert.equal(
    resolveServerSeoMeta('/combo/phuc-sum-vay/?ref=share').title,
    'Phúc Sum Vầy – Combo Quà Tết Orion 2027 | MyOrion'
  );

  const fallback = resolveServerSeoMeta('/khong-ton-tai-123');
  assert.equal(fallback.canonicalPath, '/');
  assert.equal(fallback.title, 'MyOrion – Tết Đong Đầy Yêu Thương 2027');
});

test('injectSeoMetaIntoHtml replaces head title, meta description, canonical, OG, and Twitter tags on real index.html', () => {
  const snackHtml = injectSeoMetaIntoHtml(INDEX_HTML_TEMPLATE, '/snack');

  assert.match(snackHtml, /<title>Snack Orion Tết 2027 – Giòn Ngon Đón Xuân \| MyOrion<\/title>/);
  assert.match(snackHtml, /<link rel="canonical" href="https:\/\/www\.vingkemp\.id\.vn\/snack" \/>/);
  assert.match(
    snackHtml,
    /<meta property="og:title" content="Snack Orion Tết 2027 – Giòn Ngon Đón Xuân \| MyOrion" \/>/
  );
  assert.match(snackHtml, /<meta property="og:url" content="https:\/\/www\.vingkemp\.id\.vn\/snack" \/>/);
  assert.match(
    snackHtml,
    /<meta name="twitter:title" content="Snack Orion Tết 2027 – Giòn Ngon Đón Xuân \| MyOrion" \/>/
  );
  assert.match(snackHtml, /<meta name="twitter:url" content="https:\/\/www\.vingkemp\.id\.vn\/snack" \/>/);
  assert.match(snackHtml, /<div id="root"><\/div>/);
  assert.match(snackHtml, /<script id="ld-combo-products" type="application\/ld\+json">/);

  const comboHtml = injectSeoMetaIntoHtml(INDEX_HTML_TEMPLATE, '/combo/phuc-sum-vay');
  assert.match(comboHtml, /<title>Phúc Sum Vầy – Combo Quà Tết Orion 2027 \| MyOrion<\/title>/);
  assert.match(
    comboHtml,
    /<link rel="canonical" href="https:\/\/www\.vingkemp\.id\.vn\/combo\/phuc-sum-vay" \/>/
  );
  assert.match(comboHtml, /<meta property="og:type" content="product" \/>/);
  assert.match(
    comboHtml,
    /<meta property="og:image" content="https:\/\/www\.vingkemp\.id\.vn\/Ph%C3%BAc%20\(1\)\.png" \/>/
  );
  assert.match(
    comboHtml,
    /<meta name="twitter:image" content="https:\/\/www\.vingkemp\.id\.vn\/Ph%C3%BAc%20\(1\)\.png" \/>/
  );
});

test('injectSeoMetaValuesIntoHtml escapes HTML special characters and $ replacements safely', () => {
  const escaped = injectSeoMetaValuesIntoHtml(INDEX_HTML_TEMPLATE, {
    title: 'Quà & Tết <2027> "$100"',
    description: 'Mô tả có "ngoặc kép" & <tag> và $&',
    canonicalPath: '/combo-tet',
    ogType: 'website',
    robots: 'index, follow',
  });

  assert.match(escaped, /<title>Quà &amp; Tết &lt;2027&gt; "\$100"<\/title>/);
  assert.match(
    escaped,
    /<meta name="description" content="Mô tả có &quot;ngoặc kép&quot; &amp; &lt;tag&gt; và \$&amp;" \/>/
  );
  assert.match(
    escaped,
    /<meta property="og:title" content="Quà &amp; Tết &lt;2027&gt; &quot;\$100&quot;" \/>/
  );
});
