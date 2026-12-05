import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import app from './server/app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, 'dist');
const port = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd && !process.env.VERCEL) {
    const vitePkg = 'vite';
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(200).send('Toriq Digital Store is ready. Build frontend with `npm run build` to see web content.');
      }
    });
  }

  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`[SERVER] Toriq Digital Store running on http://0.0.0.0:${port} (${isProd ? 'Production' : 'Development'})`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('[SERVER ERROR] Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
