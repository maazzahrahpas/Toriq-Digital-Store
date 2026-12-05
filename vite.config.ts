import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { INITIAL_PRODUCTS } from './src/data/initialData';
import { generateSitemapXml, isPublishedProduct } from './src/lib/sitemap';
import type { Product } from './src/types';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function sitemapGeneratorPlugin(outDir = 'dist'): Plugin {
  const generateAndWrite = (targetDirs: string[]) => {
    const dbPath = path.resolve(__dirname, 'data', 'store_database.json');
    let products: Product[] = INITIAL_PRODUCTS;
    let lastUpdated: string | undefined;

    if (fs.existsSync(dbPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
        if (parsed && Array.isArray(parsed.products)) {
          products = parsed.products;
          lastUpdated = parsed.lastUpdated;
        }
      } catch (err) {
        console.warn('[vite:sitemap] Failed to read data/store_database.json, using fallback products:', err);
      }
    }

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

    for (const dir of targetDirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(path.join(dir, 'sitemap.xml'), xml, 'utf-8');
    }

    const publishedCount = products.filter(isPublishedProduct).length;
    console.log(`[vite:sitemap] Generated sitemap.xml (${publishedCount} published products)`);
  };

  return {
    name: 'toriq-sitemap-generator',
    buildStart() {
      generateAndWrite([path.resolve(__dirname, 'public')]);
    },
    closeBundle() {
      generateAndWrite([path.resolve(__dirname, outDir)]);
    }
  };
}

export default defineConfig(() => {
  const outDir = 'dist';

  return {
    plugins: [react(), tailwindcss(), sitemapGeneratorPlugin(outDir)],
    build: {
      outDir,
      emptyOutDir: true,
      sourcemap: false,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
