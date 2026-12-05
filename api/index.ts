import app from '../server/app';

export default function handler(req: any, res: any) {
  // Restore original /api/... pathname when routed via Vercel rewrite (?__route=...)
  if (req?.url) {
    const parsed = new URL(req.url, 'http://localhost');
    const routeParam = parsed.searchParams.get('__route');
    if (routeParam !== null) {
      parsed.searchParams.delete('__route');
      const remainingQuery = parsed.searchParams.toString();
      const cleanRoute = routeParam.replace(/^\/+/, '');
      req.url = `/api/${cleanRoute}${remainingQuery ? `?${remainingQuery}` : ''}`;
    }
  }

  return app(req, res);
}
