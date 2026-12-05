import type { Product } from '../types';

export const DEFAULT_SITE_URL = 'https://toriqdigitalstore.com';

export const DEFAULT_STORE_CATEGORIES = [
  'website',
  'game-edukasi',
  'canva',
  'powerpoint'
] as const;

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: string;
  imageLoc?: string;
  imageTitle?: string;
}

export interface GenerateSitemapOptions {
  products: Product[];
  baseUrl?: string;
  lastUpdated?: string;
  includeCategories?: boolean;
  includeImages?: boolean;
}

export function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function resolveSiteBaseUrl(rawUrl?: string): string {
  const candidate = (rawUrl || '').trim();
  if (!candidate) {
    return DEFAULT_SITE_URL;
  }
  const withProtocol = /^https?:\/\//i.test(candidate)
    ? candidate
    : `https://${candidate}`;
  return withProtocol.replace(/\/+$/, '');
}

export function formatSitemapDate(isoOrDate?: string): string {
  if (isoOrDate) {
    const parsed = new Date(isoOrDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

function toProductSlug(product: Product): string {
  if (product.slug && product.slug.trim()) {
    return product.slug.trim().replace(/^\/+|\/+$/g, '');
  }
  return (product.title || product.id)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isPublishedProduct(product: Product): boolean {
  if (!product) return false;
  // Treat missing legacy status as published, exclude explicit drafts
  const published = product.status === 'published' || !product.status;
  return published && Boolean(toProductSlug(product));
}

function resolveProductImageUrl(thumbnail: string | undefined, baseUrl: string): string | undefined {
  if (!thumbnail) return undefined;
  const trimmed = thumbnail.trim();
  // Exclude inline data URIs from XML image tags
  if (!trimmed || trimmed.startsWith('data:')) return undefined;
  const normalized = trimmed.replace(/^\/src\/assets\/images\//, '/images/');
  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }
  return `${baseUrl}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

export function buildSitemapEntries(options: GenerateSitemapOptions): SitemapUrlEntry[] {
  const baseUrl = resolveSiteBaseUrl(options.baseUrl);
  const defaultDate = formatSitemapDate(options.lastUpdated);
  const includeCategories = options.includeCategories !== false;
  const includeImages = options.includeImages !== false;

  const entries: SitemapUrlEntry[] = [
    {
      loc: `${baseUrl}/`,
      lastmod: defaultDate,
      changefreq: 'daily',
      priority: '1.0'
    }
  ];

  const publishedProducts = (options.products || []).filter(isPublishedProduct);

  if (includeCategories) {
    const categories = new Set<string>(DEFAULT_STORE_CATEGORIES);
    for (const product of publishedProducts) {
      if (product.category) {
        categories.add(product.category);
      }
    }
    for (const category of categories) {
      entries.push({
        loc: `${baseUrl}/kategori/${encodeURIComponent(category)}`,
        lastmod: defaultDate,
        changefreq: 'weekly',
        priority: '0.8'
      });
    }
  }

  const seenSlugs = new Set<string>();
  for (const product of publishedProducts) {
    const slug = toProductSlug(product);
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const imageLoc = includeImages ? resolveProductImageUrl(product.thumbnail, baseUrl) : undefined;
    entries.push({
      loc: `${baseUrl}/produk/${encodeURIComponent(slug)}`,
      lastmod: formatSitemapDate(product.createdAt || options.lastUpdated),
      changefreq: 'weekly',
      priority: '0.9',
      imageLoc,
      imageTitle: imageLoc ? (product.seoTitle || product.title) : undefined
    });
  }

  return entries;
}

export function generateSitemapXml(options: GenerateSitemapOptions): string {
  const entries = buildSitemapEntries(options);
  const hasImages = entries.some((entry) => Boolean(entry.imageLoc));

  const namespaceAttrs = hasImages
    ? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'
    : 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

  const urlNodes = entries
    .map((entry) => {
      const lines = [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`
      ];
      if (entry.lastmod) {
        lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
      }
      if (entry.changefreq) {
        lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
      }
      if (entry.priority) {
        lines.push(`    <priority>${entry.priority}</priority>`);
      }
      if (entry.imageLoc) {
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${escapeXml(entry.imageLoc)}</image:loc>`);
        if (entry.imageTitle) {
          lines.push(`      <image:title>${escapeXml(entry.imageTitle)}</image:title>`);
        }
        lines.push('    </image:image>');
      }
      lines.push('  </url>');
      return lines.join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${namespaceAttrs}>\n${urlNodes}\n</urlset>\n`;
}
