import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import {
  initDatabase,
  getDatabase,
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

dotenv.config();

// Initialize database (loads from disk or seeds from initial data)
initDatabase();

export const app = express();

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

// In-memory processed webhook signatures for idempotency
const processedTransactions = new Set<string>();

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
 * 1. GET FULL DATABASE (Authoritative source for client on startup & refresh)
 */
app.get('/api/data', (_req, res) => {
  try {
    const data = getDatabase();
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
app.put('/api/data', (req, res) => {
  try {
    const imported = importDatabase(req.body);
    if (!imported) {
      return res.status(400).json({ success: false, error: 'Format data tidak valid' });
    }
    res.json({
      success: true,
      message: 'Database berhasil diperbarui dan disimpan secara permanen',
      data: imported
    });
  } catch (error: any) {
    console.error('Error importing database:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal mengimpor database' });
  }
});

/**
 * 3. RESET DATABASE TO DEFAULTS
 */
app.post('/api/reset-defaults', (_req, res) => {
  try {
    const fresh = resetDatabase();
    res.json({
      success: true,
      message: 'Database berhasil di-reset ke nilai default pabrik',
      data: fresh
    });
  } catch (error: any) {
    console.error('Error resetting database:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal mereset database' });
  }
});

/**
 * 4. PRODUCT CRUD ENDPOINTS
 */
app.post('/api/products', (req, res) => {
  try {
    const newProduct = addProduct(req.body);
    res.json({ success: true, product: newProduct });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah produk' });
  }
});

app.put('/api/products/:id', (req, res) => {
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

app.delete('/api/products/:id', (req, res) => {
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
app.post('/api/coupons', (req, res) => {
  try {
    const coupon = addCoupon(req.body);
    res.json({ success: true, coupon });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah kupon' });
  }
});

app.delete('/api/coupons/:code', (req, res) => {
  try {
    const deleted = deleteCoupon(req.params.code);
    res.json({ success: true, deleted });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menghapus kupon' });
  }
});

app.patch('/api/coupons/:code/toggle', (req, res) => {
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
app.put('/api/settings', (req, res) => {
  try {
    const settings = updateSettings(req.body);
    res.json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menyimpan pengaturan toko' });
  }
});

app.put('/api/founder', (req, res) => {
  try {
    const founder = updateFounder(req.body);
    res.json({ success: true, founder });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menyimpan profil founder' });
  }
});

app.put('/api/site-config', (req, res) => {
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
app.post('/api/portfolio', (req, res) => {
  try {
    const project = addPortfolio(req.body);
    res.json({ success: true, project });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah proyek portofolio' });
  }
});

app.put('/api/portfolio/:id', (req, res) => {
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

app.delete('/api/portfolio/:id', (req, res) => {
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
app.post('/api/faqs', (req, res) => {
  try {
    const faq = addFaq(req.body);
    res.json({ success: true, faq });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Gagal menambah FAQ' });
  }
});

app.put('/api/faqs/:id', (req, res) => {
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

app.delete('/api/faqs/:id', (req, res) => {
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

export default app;
