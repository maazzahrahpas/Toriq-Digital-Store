import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import {
  initDatabase,
  getDatabase,
  getPublicDatabase,
  getConfiguredEnvPasscode,
  getAdminAuthMode,
  claimAdminPassword,
  verifyAdminPasscode,
  resetDatabase,
  importDatabase,
  addProduct,
  updateProduct,
  deleteProduct,
  addOrder,
  getOrder,
  updateOrderStatus,
  addCoupon,
  deleteCoupon,
  toggleCoupon,
  updateSettings,
  updateFounder,
  updateSiteConfig,
  addPortfolio,
  updatePortfolio,
  deletePortfolio,
  addFaq,
  updateFaq,
  deleteFaq
} from './db';
import { generateSitemapXml } from '../src/lib/sitemap';

try {
  dotenv.config({ path: '.env.local' });
  dotenv.config();
} catch {
  // Ignore missing .env files in serverless environments
}

// Initialize database (loads from disk or seeds from initial data)
try {
  initDatabase();
} catch (err) {
  console.error('[DATABASE INIT ERROR]', err);
}

export const app = express();

// Guard against serverless runtimes (e.g., Vercel) that pre-parse req.body before Express
app.use((req, _res, next) => {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      try {
        req.body = JSON.parse(req.body.toString('utf-8'));
      } catch {
        // leave as buffer
      }
    } else if (typeof req.body === 'string') {
      try {
        req.body = JSON.parse(req.body);
      } catch {
        // leave as string
      }
    }
    if (typeof req.body === 'object' && req.body !== null && !Buffer.isBuffer(req.body)) {
      (req as any)._body = true;
    }
  }
  next();
});

// Enable 50MB payload limits to easily handle base64 images and catalogs
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Never cache API responses - ensures visitor views immediately reflect admin updates
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

function maskCredentialValue(value: unknown): string {
  if (typeof value !== 'string') {
    return value === undefined ? '<undefined>' : `<non-string:${typeof value}>`;
  }
  const len = value.length;
  if (len === 0) return '<empty:len=0>';
  if (len <= 4) return `${'*'.repeat(len)} (len=${len}, trimmedLen=${value.trim().length})`;
  const middleLen = Math.min(Math.max(len - 2, 2), 10);
  return `${value[0]}${'*'.repeat(middleLen)}${value[len - 1]} (len=${len}, trimmedLen=${value.trim().length})`;
}

function maskBearerHeader(headerVal: unknown): string {
  if (typeof headerVal !== 'string' || !headerVal.trim()) return '<none>';
  const trimmed = headerVal.trim();
  if (!trimmed.startsWith('Bearer ')) return `<non-bearer:len=${trimmed.length}>`;
  const token = trimmed.slice(7).trim();
  if (!token) return '<bearer-empty>';
  if (token.length <= 10) return `Bearer *** (len=${token.length})`;
  return `Bearer ${token.slice(0, 6)}...***...${token.slice(-4)} (len=${token.length})`;
}

// Log incoming authentication requests with masked credentials for payload vs backend diagnostics
app.use('/api/admin/auth', (req, res, next) => {
  const startedAt = Date.now();
  const bodyObj =
    req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)
      ? (req.body as Record<string, unknown>)
      : null;

  const maskedPayload = bodyObj
    ? {
        keys: Object.keys(bodyObj),
        password: 'password' in bodyObj ? maskCredentialValue(bodyObj.password) : '<not-provided>',
        passcode: 'passcode' in bodyObj ? maskCredentialValue(bodyObj.passcode) : '<not-provided>'
      }
    : {
        bodyType: Buffer.isBuffer(req.body) ? 'Buffer' : typeof req.body,
        hasBody: req.body !== undefined
      };

  let authMode: string = 'unknown';
  try {
    authMode = getAdminAuthMode();
  } catch (err: any) {
    authMode = `error:${err?.message || 'unknown'}`;
  }

  console.log('[AUTH REQUEST]', {
    method: req.method,
    originalUrl: req.originalUrl,
    path: req.path,
    contentType: req.headers['content-type'] || '<none>',
    authorization: maskBearerHeader(req.headers.authorization),
    authMode,
    envPassConfigured: Boolean(getConfiguredEnvPasscode()),
    payload: maskedPayload
  });

  res.on('finish', () => {
    console.log('[AUTH RESPONSE]', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt
    });
  });

  next();
});

// In-memory processed webhook signatures for idempotency
const processedTransactions = new Set<string>();

// In-memory runtime fallback secret for signing admin Bearer tokens
const RUNTIME_SESSION_KEY = crypto.randomBytes(32).toString('hex');

interface SigningKeyResolution {
  key: string;
  source: string;
}

function resolveSessionSigningKey(): SigningKeyResolution {
  const adminSessionSecret =
    typeof process.env.ADMIN_SESSION_SECRET === 'string'
      ? process.env.ADMIN_SESSION_SECRET.trim()
      : '';
  if (adminSessionSecret) {
    return { key: adminSessionSecret, source: 'env:ADMIN_SESSION_SECRET' };
  }

  const sessionSecret =
    typeof process.env.SESSION_SECRET === 'string'
      ? process.env.SESSION_SECRET.trim()
      : '';
  if (sessionSecret) {
    return { key: sessionSecret, source: 'env:SESSION_SECRET' };
  }

  const envPass = getConfiguredEnvPasscode();
  if (envPass) {
    const derived = crypto
      .createHmac('sha256', 'toriq-admin-session-v1')
      .update(envPass)
      .digest('hex');
    return { key: derived, source: 'env:ADMIN_PASSCODE' };
  }

  try {
    const db = getDatabase();
    if (typeof db?.adminPasswordHash === 'string' && db.adminPasswordHash.trim().length > 0) {
      const derived = crypto
        .createHmac('sha256', 'toriq-admin-session-v1')
        .update(db.adminPasswordHash.trim())
        .digest('hex');
      return { key: derived, source: 'db:adminPasswordHash' };
    }
  } catch (err: any) {
    console.error('[AUTH DEBUG][resolveSessionSigningKey] Failed reading db hash, using runtime fallback:', err?.message || err);
  }

  return { key: RUNTIME_SESSION_KEY, source: 'runtime:ephemeral' };
}

function issueAdminToken(): string {
  const { key, source } = resolveSessionSigningKey();
  const iat = Date.now();
  const exp = iat + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat,
      exp
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', key)
    .update(payload)
    .digest('hex');
  const token = `${payload}.${sig}`;
  console.log('[AUTH DEBUG][issueAdminToken]', {
    keySource: source,
    keyLength: key.length,
    iat,
    exp,
    payloadLength: payload.length,
    sigLength: sig.length,
    tokenPreview: `${token.slice(0, 6)}...***...${token.slice(-4)}`
  });
  return token;
}

function verifyAdminToken(token?: string | null): boolean {
  if (!token || typeof token !== 'string') {
    console.log('[AUTH DEBUG][verifyAdminToken] Rejected: missing or non-string token');
    return false;
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) {
    console.log('[AUTH DEBUG][verifyAdminToken] Rejected: invalid token separator', { tokenLength: token.length });
    return false;
  }
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) {
    console.log('[AUTH DEBUG][verifyAdminToken] Rejected: empty token segment');
    return false;
  }

  try {
    const { key, source } = resolveSessionSigningKey();
    const expectedSig = crypto
      .createHmac('sha256', key)
      .update(payload)
      .digest('hex');
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length) {
      console.log('[AUTH DEBUG][verifyAdminToken] Rejected: signature byte length mismatch', {
        keySource: source,
        providedBytes: a.length,
        expectedBytes: b.length
      });
      return false;
    }
    if (!crypto.timingSafeEqual(a, b)) {
      console.log('[AUTH DEBUG][verifyAdminToken] Rejected: HMAC signature mismatch', {
        keySource: source
      });
      return false;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    const now = Date.now();
    const valid = decoded?.role === 'admin' && typeof decoded?.exp === 'number' && decoded.exp > now;
    console.log('[AUTH DEBUG][verifyAdminToken]', {
      keySource: source,
      role: decoded?.role,
      expired: typeof decoded?.exp === 'number' ? decoded.exp <= now : true,
      valid
    });
    return valid;
  } catch (err: any) {
    console.error('[AUTH DEBUG][verifyAdminToken] Exception during token verification:', err?.message || err);
    return false;
  }
}

function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ success: false, error: 'Sesi admin tidak valid atau telah berakhir.' });
  }
  next();
}

/**
 * Health check & Store Metadata
 */
app.get('/api/health', (_req, res) => {
  const db = getDatabase();
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    store: db.settings.storeName || 'Toriq Digital Store',
    totalProducts: db.products.length,
    totalOrders: db.orders.length,
    lastUpdated: db.lastUpdated
  });
});

/**
 * Dynamic XML Sitemap (automatically lists all published products)
 */
const sendDynamicSitemap = (req: express.Request, res: express.Response) => {
  try {
    const db = getDatabase();
    const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
    const protocol = forwardedProto || req.protocol || 'https';
    const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host');
    const inferredOrigin = host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1') && !host.startsWith('0.0.0.0')
      ? `${protocol}://${host}`
      : undefined;

    const baseUrl =
      process.env.SITE_URL ||
      process.env.VITE_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : inferredOrigin);

    const xml = generateSitemapXml({
      products: db.products || [],
      baseUrl,
      lastUpdated: db.lastUpdated
    });

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).send(xml);
  } catch (error: any) {
    console.error('Error generating dynamic sitemap:', error);
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
};

app.get('/sitemap.xml', sendDynamicSitemap);
app.get('/api/sitemap.xml', sendDynamicSitemap);

/**
 * Admin Authentication Endpoints (No hardcoded client credentials)
 */
app.get('/api/admin/auth/status', (_req, res) => {
  try {
    const mode = getAdminAuthMode();
    res.json({
      success: true,
      configured: mode !== 'unclaimed',
      mode
    });
  } catch (error: any) {
    console.error('[AUTH STATUS ERROR]', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Gagal memeriksa status autentikasi.'
    });
  }
});

app.post('/api/admin/auth/setup', (req, res) => {
  try {
    const password = req.body?.password ?? req.body?.passcode;
    if (typeof password !== 'string' || password.trim().length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Kata sandi minimal terdiri dari 6 karakter.'
      });
    }
    if (getAdminAuthMode() !== 'unclaimed') {
      return res.status(409).json({
        success: false,
        error: 'Kata sandi administrator sudah diatur sebelumnya.'
      });
    }
    const claimed = claimAdminPassword(password);
    if (!claimed) {
      return res.status(400).json({
        success: false,
        error: 'Gagal mengatur kata sandi administrator.'
      });
    }
    return res.json({
      success: true,
      token: issueAdminToken()
    });
  } catch (error: any) {
    console.error('[AUTH SETUP ERROR]', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Gagal memproses setup kata sandi administrator.'
    });
  }
});

app.post('/api/admin/auth/login', (req, res) => {
  try {
    const password = req.body?.password ?? req.body?.passcode;
    if (typeof password !== 'string' || !password.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Masukkan kata sandi terlebih dahulu.'
      });
    }
    if (getAdminAuthMode() === 'unclaimed') {
      return res.status(400).json({
        success: false,
        error: 'Kata sandi administrator belum diatur.'
      });
    }
    if (!verifyAdminPasscode(password)) {
      return res.status(401).json({
        success: false,
        error: 'Kata sandi salah. Silakan periksa kembali kata sandi Anda.'
      });
    }
    return res.json({
      success: true,
      token: issueAdminToken()
    });
  } catch (error: any) {
    console.error('[AUTH LOGIN ERROR]', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Terjadi kesalahan saat memverifikasi kata sandi.'
    });
  }
});

app.get('/api/admin/auth/verify', requireAdminAuth, (_req, res) => {
  res.json({ success: true, valid: true });
});

/**
 * 1. GET FULL DATABASE (Authoritative source for client on startup & refresh)
 */
app.get('/api/data', (_req, res) => {
  try {
    const data = getPublicDatabase();
    res.json({
      success: true,
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Error fetching database:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal memuat database' });
  }
});

/**
 * 2. BULK IMPORT / RESTORE DATABASE
 */
app.put('/api/data', requireAdminAuth, (req, res) => {
  try {
    const imported = importDatabase(req.body);
    if (!imported) {
      return res.status(400).json({ success: false, error: 'Format data tidak valid' });
    }
    const { adminPasswordHash: _omitted, ...safeData } = imported;
    res.json({
      success: true,
      message: 'Database berhasil diperbarui dan disimpan secara permanen',
      data: safeData
    });
  } catch (error: any) {
    console.error('Error importing database:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal mengimpor database' });
  }
});

/**
 * 3. RESET DATABASE TO DEFAULTS
 */
app.post('/api/reset-defaults', requireAdminAuth, (_req, res) => {
  try {
    const fresh = resetDatabase();
    const { adminPasswordHash: _omitted, ...safeData } = fresh;
    res.json({
      success: true,
      message: 'Database berhasil di-reset ke nilai default pabrik',
      data: safeData
    });
  } catch (error: any) {
    console.error('Error resetting database:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal mereset database' });
  }
});

/**
 * 4. PRODUCT CRUD ENDPOINTS
 */
app.post('/api/products', requireAdminAuth, (req, res) => {
  try {
    const newProduct = addProduct(req.body);
    res.json({ success: true, product: newProduct });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah produk' });
  }
});

app.put('/api/products/:id', requireAdminAuth, (req, res) => {
  try {
    const updated = updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Produk tidak ditemukan' });
    }
    res.json({ success: true, product: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal memperbarui produk' });
  }
});

app.delete('/api/products/:id', requireAdminAuth, (req, res) => {
  try {
    const deleted = deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Produk tidak ditemukan' });
    }
    res.json({ success: true, message: 'Produk berhasil dihapus' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menghapus produk' });
  }
});

/**
 * 5. ORDER ENDPOINTS
 */
app.get('/api/orders/:id', (req, res) => {
  try {
    const order = getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Pesanan tidak ditemukan' });
    }
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal memuat pesanan' });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const order = addOrder(req.body);
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal membuat pesanan' });
  }
});

app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const { status, rejectionReason, proofImageUrl, adminNotes } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, error: 'Status pesanan wajib disertakan' });
    }
    const updated = updateOrderStatus(req.params.id, status, { rejectionReason, proofImageUrl, adminNotes });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Pesanan tidak ditemukan' });
    }
    res.json({ success: true, order: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal memperbarui status pesanan' });
  }
});

/**
 * 6. COUPON ENDPOINTS
 */
app.post('/api/coupons', requireAdminAuth, (req, res) => {
  try {
    const coupon = addCoupon(req.body);
    res.json({ success: true, coupon });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah kupon' });
  }
});

app.delete('/api/coupons/:code', requireAdminAuth, (req, res) => {
  try {
    const deleted = deleteCoupon(req.params.code);
    res.json({ success: true, deleted });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menghapus kupon' });
  }
});

app.patch('/api/coupons/:code/toggle', requireAdminAuth, (req, res) => {
  try {
    const toggled = toggleCoupon(req.params.code);
    if (!toggled) {
      return res.status(404).json({ success: false, error: 'Kupon tidak ditemukan' });
    }
    res.json({ success: true, coupon: toggled });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal mengubah status kupon' });
  }
});

/**
 * 7. SETTINGS, FOUNDER & SITE COMPONENTS ENDPOINTS
 */
app.put('/api/settings', requireAdminAuth, (req, res) => {
  try {
    const settings = updateSettings(req.body);
    res.json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menyimpan pengaturan toko' });
  }
});

app.put('/api/founder', requireAdminAuth, (req, res) => {
  try {
    const founder = updateFounder(req.body);
    res.json({ success: true, founder });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menyimpan profil founder' });
  }
});

app.put('/api/site-config', requireAdminAuth, (req, res) => {
  try {
    const siteConfig = updateSiteConfig(req.body);
    res.json({ success: true, siteConfig });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menyimpan komponen website' });
  }
});

/**
 * 8. PORTFOLIO ENDPOINTS
 */
app.post('/api/portfolio', requireAdminAuth, (req, res) => {
  try {
    const project = addPortfolio(req.body);
    res.json({ success: true, project });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah proyek portofolio' });
  }
});

app.put('/api/portfolio/:id', requireAdminAuth, (req, res) => {
  try {
    const updated = updatePortfolio(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Proyek portofolio tidak ditemukan' });
    }
    res.json({ success: true, project: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal memperbarui portofolio' });
  }
});

app.delete('/api/portfolio/:id', requireAdminAuth, (req, res) => {
  try {
    deletePortfolio(req.params.id);
    res.json({ success: true, message: 'Proyek portofolio berhasil dihapus' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menghapus portofolio' });
  }
});

/**
 * 9. FAQ ENDPOINTS
 */
app.post('/api/faqs', requireAdminAuth, (req, res) => {
  try {
    const faq = addFaq(req.body);
    res.json({ success: true, faq });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah FAQ' });
  }
});

app.put('/api/faqs/:id', requireAdminAuth, (req, res) => {
  try {
    const updated = updateFaq(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'FAQ tidak ditemukan' });
    }
    res.json({ success: true, faq: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal memperbarui FAQ' });
  }
});

app.delete('/api/faqs/:id', requireAdminAuth, (req, res) => {
  try {
    deleteFaq(req.params.id);
    res.json({ success: true, message: 'FAQ berhasil dihapus' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menghapus FAQ' });
  }
});

/**
 * Payment Transaction Simulator
 */
app.post('/api/create-transaction', async (req, res) => {
  try {
    const { orderNumber, items, customerDetails } = req.body;

    if (!orderNumber || !items || !customerDetails) {
      return res.status(400).json({ error: 'Data pesanan tidak lengkap' });
    }

    res.json({
      success: true,
      orderNumber,
      message: 'Transaksi berhasil dibuat',
      redirectUrl: null,
      token: 'demo-snap-token-' + Date.now()
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Gagal membuat transaksi pembayaran' });
  }
});

/**
 * Webhook Payment Handler
 */
app.post('/api/payment-webhook', (req, res) => {
  try {
    const notification = req.body;
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status
    } = notification;

    const serverKey = process.env.PAYMENT_SERVER_KEY || 'dummy-key';

    if (process.env.PAYMENT_SERVER_KEY) {
      const payload = order_id + status_code + gross_amount + serverKey;
      const expectedSignature = crypto.createHash('sha512').update(payload).digest('hex');

      if (signature_key !== expectedSignature) {
        return res.status(403).json({ error: 'Invalid webhook signature' });
      }
    }

    const idempotencyKey = `${order_id}-${transaction_status}`;
    if (processedTransactions.has(idempotencyKey)) {
      return res.status(200).json({ status: 'already_processed' });
    }

    if (transaction_status === 'capture' || transaction_status === 'settlement') {
      if (fraud_status === 'accept' || !fraud_status) {
        processedTransactions.add(idempotencyKey);
        updateOrderStatus(order_id, 'paid');
        console.log(`[PAYMENT SUCCESS] Order ${order_id} marked as PAID in permanent DB`);
      }
    } else if (
      transaction_status === 'cancel' ||
      transaction_status === 'deny' ||
      transaction_status === 'expire'
    ) {
      processedTransactions.add(idempotencyKey);
      updateOrderStatus(order_id, transaction_status === 'expire' ? 'expired' : 'failed');
      console.log(`[PAYMENT FAILED] Order ${order_id} marked as ${transaction_status}`);
    }

    return res.status(200).json({ status: 'success' });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Ensure unmatched /api/* routes return JSON instead of HTML 404
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint API tidak ditemukan.'
  });
});

// Global Express JSON error handler for unexpected body/middleware/route errors
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API UNHANDLED ERROR]', err);
  if (res.headersSent) return;
  const status = typeof err?.status === 'number' ? err.status : 500;
  res.status(status).json({
    success: false,
    error: err?.message || 'Terjadi kesalahan internal pada server.'
  });
});

export default app;
