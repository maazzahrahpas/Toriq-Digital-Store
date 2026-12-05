import app from './app';

export default async function handler(req: any, res: any) {
  try {
    if (req?.url) {
      const parsed = new URL(req.url, 'http://localhost');
      const routeParam = parsed.searchParams.get('__route');
      if (routeParam !== null) {
        parsed.searchParams.delete('__route');
        const remainingQuery = parsed.searchParams.toString();
        const cleanRoute = routeParam.replace(/^\/+/, '');
        const restoredUrl = `/api/${cleanRoute}${remainingQuery ? `?${remainingQuery}` : ''}`;
        req.url = restoredUrl;
        if (req.originalUrl !== undefined) {
          req.originalUrl = restoredUrl;
        }
      }
    }

    await new Promise<void>((resolve) => {
      if (typeof res?.on === 'function') {
        res.on('finish', resolve);
        res.on('close', resolve);
      }
      app(req, res);
      if (typeof res?.on !== 'function') {
        resolve();
      }
    });
  } catch (err: any) {
    console.error('[VERCEL HANDLER ERROR]', err);
    if (res && !res.headersSent) {
      res.statusCode = 500;
      res.setHeader?.('Content-Type', 'application/json; charset=utf-8');
      res.end?.(
        JSON.stringify({
          success: false,
          error: err?.message || 'Terjadi kesalahan internal pada server API.'
        })
      );
    }
  }
}
