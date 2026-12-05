import fs from 'fs';
import path from 'path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'url';
import { 
  Product, 
  Order, 
  Coupon, 
  Review, 
  StoreSettings, 
  FounderProfile, 
  PortfolioProject, 
  SiteComponentConfig, 
  FaqItem, 
  AuditLog, 
  PaymentStatus 
} from '../src/types';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_COUPONS, 
  INITIAL_REVIEWS, 
  DEFAULT_STORE_SETTINGS, 
  FOUNDER_PROFILE, 
  INITIAL_PORTFOLIO, 
  INITIAL_SITE_CONFIG, 
  INITIAL_FAQS, 
  INITIAL_AUDIT_LOGS 
} from '../src/data/initialData';

function resolveSeedDataDir(): string {
  const candidates: string[] = [
    path.resolve(process.cwd(), 'data'),
    '/var/task/data'
  ];

  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      candidates.push(path.resolve(currentDir, '../data'));
      candidates.push(path.resolve(currentDir, 'data'));
    }
  } catch {
    // Ignore if import.meta.url is unavailable in bundled/CJS runtimes
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

const SEED_DATA_DIR = resolveSeedDataDir();
const SEED_DB_FILE = path.join(SEED_DATA_DIR, 'store_database.json');

const isServerless = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.NOW_REGION
);

const DATA_DIR = isServerless
  ? path.join('/tmp', 'toriq-digital-store-data')
  : SEED_DATA_DIR;
const DB_FILE = path.join(DATA_DIR, 'store_database.json');

function normalizeAssetUrl(url?: string): string {
  if (!url) return '';
  return url.replace(/^\/src\/assets\/images\//, '/images/');
}

function normalizeDatabaseAssets(db: DatabaseStructure): DatabaseStructure {
  if (Array.isArray(db.products)) {
    db.products = db.products.map((p) => ({
      ...p,
      thumbnail: normalizeAssetUrl(p.thumbnail),
      gallery: Array.isArray(p.gallery) ? p.gallery.map((g) => normalizeAssetUrl(g)) : []
    }));
  }
  if (db.founder) {
    db.founder = {
      ...db.founder,
      photo: normalizeAssetUrl(db.founder.photo)
    };
  }
  if (Array.isArray(db.portfolio)) {
    db.portfolio = db.portfolio.map((proj) => ({
      ...proj,
      image: normalizeAssetUrl(proj.image)
    }));
  }
  if (db.siteConfig?.heroImage) {
    db.siteConfig = {
      ...db.siteConfig,
      heroImage: normalizeAssetUrl(db.siteConfig.heroImage)
    };
  }
  return db;
}

export interface DatabaseStructure {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  settings: StoreSettings;
  founder: FounderProfile;
  portfolio: PortfolioProject[];
  siteConfig: SiteComponentConfig;
  faqs: FaqItem[];
  auditLogs: AuditLog[];
  adminPasswordHash?: string;
  version: string;
  lastUpdated: string;
}

function getDefaultData(): DatabaseStructure {
  return {
    products: INITIAL_PRODUCTS,
    orders: [],
    coupons: INITIAL_COUPONS,
    reviews: INITIAL_REVIEWS,
    settings: DEFAULT_STORE_SETTINGS,
    founder: FOUNDER_PROFILE,
    portfolio: INITIAL_PORTFOLIO,
    siteConfig: INITIAL_SITE_CONFIG,
    faqs: INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer })),
    auditLogs: [
      {
        id: 'log-init',
        timestamp: new Date().toISOString(),
        action: 'DB_BOOTSTRAP',
        target: 'System',
        details: 'Initial database storage bootstrapped successfully'
      },
      ...INITIAL_AUDIT_LOGS
    ],
    version: '2.0',
    lastUpdated: new Date().toISOString()
  };
}

let inMemoryDb: DatabaseStructure | null = null;

export function initDatabase(): DatabaseStructure {
  if (inMemoryDb) {
    return inMemoryDb;
  }

  const candidateFiles = DB_FILE === SEED_DB_FILE
    ? [DB_FILE]
    : [DB_FILE, SEED_DB_FILE];

  for (const filePath of candidateFiles) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products)) {
          inMemoryDb = normalizeDatabaseAssets({
            products: parsed.products || [],
            orders: parsed.orders || [],
            coupons: parsed.coupons || [],
            reviews: parsed.reviews || INITIAL_REVIEWS,
            settings: parsed.settings || DEFAULT_STORE_SETTINGS,
            founder: parsed.founder || FOUNDER_PROFILE,
            portfolio: parsed.portfolio || [],
            siteConfig: parsed.siteConfig || INITIAL_SITE_CONFIG,
            faqs: parsed.faqs || [],
            auditLogs: parsed.auditLogs || [],
            adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : undefined,
            version: parsed.version || '2.0',
            lastUpdated: parsed.lastUpdated || new Date().toISOString()
          });
          console.log(`[DATABASE] Loaded database from ${filePath} (${inMemoryDb.products.length} products, ${inMemoryDb.orders.length} orders).`);
          if (filePath !== DB_FILE) {
            saveDatabase(inMemoryDb);
          }
          return inMemoryDb;
        }
      } catch (err) {
        console.error(`[DATABASE] Error reading database file ${filePath}:`, err);
      }
    }
  }

  // File does not exist yet: create initial database
  console.log('[DATABASE] Initializing new permanent store_database.json from seed data...');
  inMemoryDb = normalizeDatabaseAssets(getDefaultData());
  saveDatabase(inMemoryDb);
  return inMemoryDb;
}

export function saveDatabase(data: DatabaseStructure): boolean {
  data.lastUpdated = new Date().toISOString();
  inMemoryDb = data;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.warn('[DATABASE] Could not persist database file to disk (using in-memory state):', err);
    return false;
  }
}

export function getDatabase(): DatabaseStructure {
  if (!inMemoryDb) {
    return initDatabase();
  }
  return inMemoryDb;
}

export function getPublicDatabase(): Omit<DatabaseStructure, 'adminPasswordHash'> {
  const db = getDatabase();
  const { adminPasswordHash: _omitted, ...publicDb } = db;
  return publicDb;
}

function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyAdminPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function getConfiguredEnvPasscode(): string {
  let raw = (process.env.ADMIN_PASSCODE || '').trim();
  if (
    (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) ||
    (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2)
  ) {
    raw = raw.slice(1, -1).trim();
  }
  return raw;
}

export function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getConfiguredEnvPasscode().length > 0) {
    return 'env';
  }
  const db = getDatabase();
  if (db.adminPasswordHash && db.adminPasswordHash.includes(':')) {
    return 'claimed';
  }
  return 'unclaimed';
}

export function claimAdminPassword(password: string): boolean {
  if (getAdminAuthMode() !== 'unclaimed') {
    return false;
  }
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return false;
  }
  const db = getDatabase();
  db.adminPasswordHash = hashAdminPassword(trimmed);
  addAuditLog('ADMIN_SETUP', 'Admin Gateway', 'Initial administrator passcode claimed and hashed');
  saveDatabase(db);
  return true;
}

function constantTimeEquals(aStr: string, bStr: string): boolean {
  const a = crypto.createHash('sha256').update(aStr).digest();
  const b = crypto.createHash('sha256').update(bStr).digest();
  return crypto.timingSafeEqual(a, b);
}

export function verifyAdminPasscode(password: string): boolean {
  const trimmed = password.trim();
  if (!trimmed) return false;

  const envPass = getConfiguredEnvPasscode();
  if (envPass) {
    return constantTimeEquals(trimmed, envPass) || constantTimeEquals(password, envPass);
  }

  const db = getDatabase();
  if (db.adminPasswordHash) {
    return verifyAdminPasswordHash(trimmed, db.adminPasswordHash);
  }

  return false;
}

export function addAuditLog(action: string, target: string, details: string) {
  const db = getDatabase();
  const newLog: AuditLog = {
    id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    timestamp: new Date().toISOString(),
    action,
    target,
    details
  };
  db.auditLogs = [newLog, ...(db.auditLogs || []).slice(0, 99)];
}

// Product operations
export function addProduct(productData: Omit<Product, 'id' | 'createdAt'> & { id?: string }): Product {
  const db = getDatabase();
  const newProduct: Product = {
    ...productData,
    id: productData.id || ('prod-' + Date.now()),
    createdAt: new Date().toISOString()
  };
  db.products = [newProduct, ...db.products];
  addAuditLog('PRODUCT_ADD', newProduct.title, `Category: ${newProduct.category}, Price: Rp ${newProduct.price}`);
  saveDatabase(db);
  return newProduct;
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const db = getDatabase();
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) return null;

  db.products[index] = { ...db.products[index], ...updates };
  addAuditLog('PRODUCT_UPDATE', id, `Updated keys: ${Object.keys(updates).join(', ')}`);
  saveDatabase(db);
  return db.products[index];
}

export function deleteProduct(id: string): boolean {
  const db = getDatabase();
  const target = db.products.find(p => p.id === id);
  if (!target) return false;

  db.products = db.products.filter(p => p.id !== id);
  addAuditLog('PRODUCT_DELETE', target.title || id, 'Product removed from permanent database');
  saveDatabase(db);
  return true;
}

// Order operations
export function addOrder(order: Order): Order {
  const db = getDatabase();
  db.orders = [order, ...(db.orders || [])];

  if (order.couponCode) {
    const couponIndex = db.coupons.findIndex(c => c.code.toUpperCase() === order.couponCode?.toUpperCase());
    if (couponIndex !== -1) {
      db.coupons[couponIndex].usageCount = (db.coupons[couponIndex].usageCount || 0) + 1;
    }
  }

  addAuditLog('ORDER_CREATE', order.orderNumber, `Customer: ${order.customerName}, Total: Rp ${order.totalAmount}`);
  saveDatabase(db);
  return order;
}

export function getOrder(orderId: string): Order | null {
  const db = getDatabase();
  return db.orders.find(o => o.id === orderId || o.orderNumber === orderId) || null;
}

export function updateOrderStatus(
  orderId: string, 
  status: PaymentStatus, 
  extra?: { rejectionReason?: string; proofImageUrl?: string; adminNotes?: string }
): Order | null {
  const db = getDatabase();
  const order = db.orders.find(o => o.id === orderId || o.orderNumber === orderId);
  if (!order) return null;

  order.paymentStatus = status;
  if ((status === 'paid' || status === 'Pembayaran Terverifikasi') && !order.paidAt) {
    order.paidAt = new Date().toISOString();
    order.verifiedAt = new Date().toISOString();
  }
  if (extra?.rejectionReason !== undefined) {
    order.rejectionReason = extra.rejectionReason;
  }
  if (extra?.proofImageUrl !== undefined) {
    order.proofImageUrl = extra.proofImageUrl;
  }
  if (extra?.adminNotes !== undefined) {
    order.adminNotes = extra.adminNotes;
  }

  addAuditLog(
    'ORDER_STATUS_UPDATE', 
    order.orderNumber, 
    `Status changed to ${status}${extra?.rejectionReason ? ` (Alasan: ${extra.rejectionReason})` : ''}`
  );
  saveDatabase(db);
  return order;
}

// Coupon operations
export function addCoupon(coupon: Coupon): Coupon {
  const db = getDatabase();
  // If exists with same code, replace or update
  db.coupons = [coupon, ...db.coupons.filter(c => c.code.toUpperCase() !== coupon.code.toUpperCase())];
  addAuditLog('COUPON_ADD', coupon.code, `Discount: ${coupon.discountPercent || coupon.discountNominal}`);
  saveDatabase(db);
  return coupon;
}

export function deleteCoupon(code: string): boolean {
  const db = getDatabase();
  const initialLen = db.coupons.length;
  db.coupons = db.coupons.filter(c => c.code.toUpperCase() !== code.toUpperCase());
  if (db.coupons.length !== initialLen) {
    addAuditLog('COUPON_DELETE', code, 'Coupon removed');
    saveDatabase(db);
    return true;
  }
  return false;
}

export function toggleCoupon(code: string): Coupon | null {
  const db = getDatabase();
  const c = db.coupons.find(item => item.code.toUpperCase() === code.toUpperCase());
  if (!c) return null;
  c.isActive = !c.isActive;
  addAuditLog('COUPON_TOGGLE', code, `Set active: ${c.isActive}`);
  saveDatabase(db);
  return c;
}

// Store Settings
export function updateSettings(updates: Partial<StoreSettings>): StoreSettings {
  const db = getDatabase();
  db.settings = { ...db.settings, ...updates };
  addAuditLog('SETTINGS_UPDATE', 'Store Settings', `Updated store settings`);
  saveDatabase(db);
  return db.settings;
}

// Founder Profile
export function updateFounder(updates: Partial<FounderProfile>): FounderProfile {
  const db = getDatabase();
  db.founder = { ...db.founder, ...updates };
  addAuditLog('FOUNDER_PROFILE_UPDATE', 'Founder', `Updated founder profile fields`);
  saveDatabase(db);
  return db.founder;
}

// Site Components
export function updateSiteConfig(updates: Partial<SiteComponentConfig>): SiteComponentConfig {
  const db = getDatabase();
  db.siteConfig = { ...db.siteConfig, ...updates };
  addAuditLog('SITE_CONFIG_UPDATE', 'Homepage Components', `Updated site component parameters`);
  saveDatabase(db);
  return db.siteConfig;
}

// Portfolio
export function addPortfolio(proj: Omit<PortfolioProject, 'id'> & { id?: string }): PortfolioProject {
  const db = getDatabase();
  const newProj: PortfolioProject = {
    ...proj,
    id: proj.id || ('port-' + Date.now())
  };
  db.portfolio = [newProj, ...(db.portfolio || [])];
  addAuditLog('PORTFOLIO_ADD', newProj.title, `Client: ${newProj.client}`);
  saveDatabase(db);
  return newProj;
}

export function updatePortfolio(id: string, updates: Partial<PortfolioProject>): PortfolioProject | null {
  const db = getDatabase();
  const index = db.portfolio.findIndex(p => p.id === id);
  if (index === -1) return null;
  db.portfolio[index] = { ...db.portfolio[index], ...updates };
  addAuditLog('PORTFOLIO_UPDATE', id, `Updated portfolio keys: ${Object.keys(updates).join(', ')}`);
  saveDatabase(db);
  return db.portfolio[index];
}

export function deletePortfolio(id: string): boolean {
  const db = getDatabase();
  db.portfolio = db.portfolio.filter(p => p.id !== id);
  addAuditLog('PORTFOLIO_DELETE', id, 'Portfolio project removed');
  saveDatabase(db);
  return true;
}

// FAQs
export function addFaq(faq: Omit<FaqItem, 'id'> & { id?: string }): FaqItem {
  const db = getDatabase();
  const newFaq: FaqItem = {
    ...faq,
    id: faq.id || ('faq-' + Date.now())
  };
  db.faqs = [...(db.faqs || []), newFaq];
  addAuditLog('FAQ_ADD', newFaq.question, 'Added FAQ entry');
  saveDatabase(db);
  return newFaq;
}

export function updateFaq(id: string, updates: Partial<FaqItem>): FaqItem | null {
  const db = getDatabase();
  const index = db.faqs.findIndex(f => f.id === id);
  if (index === -1) return null;
  db.faqs[index] = { ...db.faqs[index], ...updates };
  addAuditLog('FAQ_UPDATE', id, 'Updated FAQ entry');
  saveDatabase(db);
  return db.faqs[index];
}

export function deleteFaq(id: string): boolean {
  const db = getDatabase();
  db.faqs = db.faqs.filter(f => f.id !== id);
  addAuditLog('FAQ_DELETE', id, 'Deleted FAQ entry');
  saveDatabase(db);
  return true;
}

// Reset & Import
export function resetDatabase(): DatabaseStructure {
  const fresh = getDefaultData();
  saveDatabase(fresh);
  return fresh;
}

export function importDatabase(data: any): DatabaseStructure | null {
  try {
    const db = data.database || data;
    const current = getDatabase();

    const merged: DatabaseStructure = {
      products: Array.isArray(db.products) ? db.products : current.products,
      orders: Array.isArray(db.orders) ? db.orders : current.orders,
      coupons: Array.isArray(db.coupons) ? db.coupons : current.coupons,
      reviews: Array.isArray(db.reviews) ? db.reviews : current.reviews,
      settings: db.settings || current.settings,
      founder: db.founder || current.founder,
      portfolio: Array.isArray(db.portfolio) ? db.portfolio : current.portfolio,
      siteConfig: db.siteConfig || current.siteConfig,
      faqs: Array.isArray(db.faqs) ? db.faqs : current.faqs,
      auditLogs: [
        {
          id: 'log-' + Date.now(),
          timestamp: new Date().toISOString(),
          action: 'DB_IMPORT',
          target: 'All Tables',
          details: 'Database imported and permanently saved'
        },
        ...(Array.isArray(db.auditLogs) ? db.auditLogs : current.auditLogs)
      ],
      adminPasswordHash: current.adminPasswordHash,
      version: '2.0',
      lastUpdated: new Date().toISOString()
    };

    saveDatabase(merged);
    return merged;
  } catch (err) {
    console.error('Failed to import database:', err);
    return null;
  }
}
