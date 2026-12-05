import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_PRODUCTS } from '../src/data/initialData';
import { generateSitemapXml, isPublishedProduct } from '../src/lib/sitemap';
import type { Product } from '../src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function loadProductsForSitemap(): { products: Product[]; lastUpdated?: string } {
  const dbPath = path.join(ROOT_DIR, 'data', 'store_database.json');
  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products)) {
        return {
          products: parsed.products,
          lastUpdated: parsed.lastUpdated
        };
      }
    } catch (err) {
      console.warn('[SITEMAP] Failed to read data/store_database.json, falling back to INITIAL_PRODUCTS:', err);
    }
  }
  return {
    products: INITIAL_PRODUCTS
  };
}

export function writeSitemapFiles(outputDirs: string[] = [path.join(ROOT_DIR, 'public')]): {
  xml: string;
  publishedCount: number;
  writtenPaths: string[];
} {
  const { products, lastUpdated } = loadProductsForSitemap();
  const baseUrl =
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined);

  const xml = generateSitemapXml({
    products,
    baseUrl,
    lastUpdated
  });

  const writtenPaths: string[] = [];
  for (const dir of outputDirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const targetPath = path.join(dir, 'sitemap.xml');
    fs.writeFileSync(targetPath, xml, 'utf-8');
    writtenPaths.push(targetPath);
  }

  const publishedCount = products.filter(isPublishedProduct).length;
  return { xml, publishedCount, writtenPaths };
}

const isCliEntry = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCliEntry) {
  const targets = [path.join(ROOT_DIR, 'public')];
  const distDir = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(distDir)) {
    targets.push(distDir);
  }
  const { publishedCount, writtenPaths } = writeSitemapFiles(targets);
  console.log(`[SITEMAP] Generated sitemap.xml with ${publishedCount} published products -> ${writtenPaths.join(', ')}`);
}
