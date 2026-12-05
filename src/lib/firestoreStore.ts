import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  AuditLog,
  Coupon,
  FaqItem,
  FounderProfile,
  Order,
  PaymentStatus,
  PortfolioProject,
  Product,
  Review,
  SiteComponentConfig,
  StoreSettings
} from '../types';
import {
  DEFAULT_STORE_SETTINGS,
  FOUNDER_PROFILE,
  INITIAL_AUDIT_LOGS,
  INITIAL_COUPONS,
  INITIAL_FAQS,
  INITIAL_PORTFOLIO,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SITE_CONFIG
} from '../data/initialData';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType
} from './firebase';

export function normalizeAssetPath(url?: string): string {
  if (!url) return '';
  return url.replace(/^\/src\/assets\/images\//, '/images/');
}

export function sanitizeId(raw: string, prefix = 'item'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  return cleaned || `${prefix}-${Date.now()}`;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

export function sanitizeProductPayload(p: Product): Product {
  const id = sanitizeId(p.id, 'prod');
  const price = Math.max(0, Number(p.price) || 0);
  const rawPromo = p.promoPrice !== undefined ? Math.max(0, Number(p.promoPrice) || 0) : undefined;
  const promoPrice = rawPromo !== undefined && rawPromo < price ? rawPromo : rawPromo;
  const discountPercentage =
    p.discountPercentage !== undefined
      ? Math.max(0, Number(p.discountPercentage) || 0)
      : promoPrice !== undefined && price > 0 && promoPrice < price
        ? Math.round(((price - promoPrice) / price) * 100)
        : undefined;

  return stripUndefinedDeep<Product>({
    id,
    title: String(p.title || 'Produk Digital').slice(0, 300),
    slug: String(p.slug || id).slice(0, 200),
    category: p.category || 'website',
    badge: p.badge ? String(p.badge).slice(0, 60) as Product['badge'] : undefined,
    shortDescription: String(p.shortDescription || '').slice(0, 1000),
    fullDescription: String(p.fullDescription || '').slice(0, 20000),
    price,
    promoPrice,
    discountPercentage,
    rating: Math.min(5, Math.max(0, Number(p.rating ?? 5) || 5)),
    soldCount: Math.max(0, Number(p.soldCount ?? 0) || 0),
    thumbnail: normalizeAssetPath(p.thumbnail).slice(0, 450000),
    gallery: (Array.isArray(p.gallery) ? p.gallery : [])
      .map((g) => normalizeAssetPath(g).slice(0, 450000))
      .filter(Boolean)
      .slice(0, 10),
    benefits: (Array.isArray(p.benefits) ? p.benefits : [])
      .map((b) => String(b).slice(0, 500))
      .slice(0, 30),
    features: (Array.isArray(p.features) ? p.features : [])
      .map((f) => String(f).slice(0, 500))
      .slice(0, 30),
    packageContent: (Array.isArray(p.packageContent) ? p.packageContent : [])
      .map((c) => String(c).slice(0, 500))
      .slice(0, 30),
    specifications: p.specifications && typeof p.specifications === 'object' ? p.specifications : {},
    deliveryMethod: p.deliveryMethod || 'zip',
    downloadUrl: String(p.downloadUrl || '').slice(0, 2000),
    demoUrl: p.demoUrl ? String(p.demoUrl).slice(0, 2000) : undefined,
    status: p.status === 'draft' ? 'draft' : 'published',
    seoTitle: p.seoTitle ? String(p.seoTitle).slice(0, 300) : undefined,
    seoDescription: p.seoDescription ? String(p.seoDescription).slice(0, 600) : undefined,
    createdAt: String(p.createdAt || new Date().toISOString()).slice(0, 64)
  });
}

export function sanitizePortfolioPayload(proj: PortfolioProject): PortfolioProject {
  const id = sanitizeId(proj.id, 'port');
  return stripUndefinedDeep<PortfolioProject>({
    id,
    title: String(proj.title || 'Proyek Portofolio').slice(0, 300),
    category: proj.category || 'Web App',
    client: String(proj.client || '').slice(0, 200),
    year: String(proj.year || new Date().getFullYear()).slice(0, 20),
    description: String(proj.description || '').slice(0, 5000),
    impact: String(proj.impact || '').slice(0, 2000),
    techStack: (Array.isArray(proj.techStack) ? proj.techStack : [])
      .map((t) => String(t).slice(0, 120))
      .slice(0, 25),
    image: normalizeAssetPath(proj.image).slice(0, 450000),
    liveUrl: proj.liveUrl ? String(proj.liveUrl).slice(0, 2000) : undefined,
    repoUrl: proj.repoUrl ? String(proj.repoUrl).slice(0, 2000) : undefined,
    featured: Boolean(proj.featured)
  });
}

export function sanitizeFaqPayload(faq: FaqItem): FaqItem {
  const id = sanitizeId(faq.id, 'faq');
  return stripUndefinedDeep<FaqItem>({
    id,
    question: String(faq.question || 'Pertanyaan').slice(0, 500),
    answer: String(faq.answer || '-').slice(0, 5000),
    category: faq.category ? String(faq.category).slice(0, 100) : undefined
  });
}

export function sanitizeReviewPayload(rev: Review): Review {
  const id = sanitizeId(rev.id, 'rev');
  return stripUndefinedDeep<Review>({
    id,
    authorName: String(rev.authorName || 'Pelanggan').slice(0, 150),
    role: String(rev.role || '').slice(0, 150),
    avatar: rev.avatar ? normalizeAssetPath(rev.avatar).slice(0, 450000) : undefined,
    rating: Math.min(5, Math.max(1, Number(rev.rating || 5))),
    comment: String(rev.comment || '-').slice(0, 2000),
    productName: String(rev.productName || '').slice(0, 300),
    date: String(rev.date || new Date().toISOString().slice(0, 10)).slice(0, 64)
  });
}

export function sanitizeCouponPayload(c: Coupon): Coupon {
  const code = sanitizeId(String(c.code || '').toUpperCase(), 'PROMO');
  return stripUndefinedDeep<Coupon>({
    code,
    discountPercent:
      c.discountPercent !== undefined ? Math.min(100, Math.max(0, Number(c.discountPercent) || 0)) : undefined,
    discountNominal:
      c.discountNominal !== undefined ? Math.max(0, Number(c.discountNominal) || 0) : undefined,
    minPurchase: Math.max(0, Number(c.minPurchase) || 0),
    isActive: Boolean(c.isActive),
    validUntil: String(c.validUntil || '2026-12-31').slice(0, 64),
    usageCount: Math.max(0, Number(c.usageCount) || 0)
  });
}

export function sanitizeSettingsPayload(s: StoreSettings): StoreSettings {
  return stripUndefinedDeep<StoreSettings>({
    storeName: String(s.storeName || 'Toriq Digital Store').slice(0, 200),
    tagline: String(s.tagline || '').slice(0, 400),
    whatsappNumber: String(s.whatsappNumber || '').slice(0, 40),
    supportEmail: String(s.supportEmail || '').slice(0, 200),
    isDemoPaymentMode: Boolean(s.isDemoPaymentMode),
    midtransClientKey: s.midtransClientKey !== undefined ? String(s.midtransClientKey).slice(0, 200) : undefined,
    midtransServerKeyConfigured:
      s.midtransServerKeyConfigured !== undefined ? Boolean(s.midtransServerKeyConfigured) : undefined,
    logoUrl: s.logoUrl !== undefined ? normalizeAssetPath(s.logoUrl).slice(0, 450000) : undefined,
    qrisImageUrl: s.qrisImageUrl !== undefined ? normalizeAssetPath(s.qrisImageUrl).slice(0, 450000) : undefined,
    bankAccounts: Array.isArray(s.bankAccounts) ? s.bankAccounts.slice(0, 10) : []
  });
}

export function sanitizeFounderPayload(f: FounderProfile): FounderProfile {
  return stripUndefinedDeep<FounderProfile>({
    name: String(f.name || 'Founder').slice(0, 200),
    role: String(f.role || '').slice(0, 200),
    tagline: String(f.tagline || '').slice(0, 500),
    photo: normalizeAssetPath(f.photo).slice(0, 450000),
    bio: String(f.bio || '').slice(0, 10000),
    experienceYears: Math.max(0, Number(f.experienceYears) || 0),
    completedProjects: Math.max(0, Number(f.completedProjects) || 0),
    clientSatisfaction: Math.min(100, Math.max(0, Number(f.clientSatisfaction) || 0)),
    skills: (Array.isArray(f.skills) ? f.skills : []).map((s) => String(s).slice(0, 150)).slice(0, 40),
    certifications: (Array.isArray(f.certifications) ? f.certifications : [])
      .map((c) => String(c).slice(0, 200))
      .slice(0, 40),
    socialLinks: f.socialLinks && typeof f.socialLinks === 'object' ? f.socialLinks : {}
  });
}

export function sanitizeSiteConfigPayload(cfg: SiteComponentConfig): SiteComponentConfig {
  return stripUndefinedDeep<SiteComponentConfig>({
    heroTitle: String(cfg.heroTitle || '').slice(0, 300),
    heroHighlight: String(cfg.heroHighlight || '').slice(0, 300),
    heroSubtitle: String(cfg.heroSubtitle || '').slice(0, 1000),
    announcementBadge: String(cfg.announcementBadge || '').slice(0, 300),
    primaryCtaText: String(cfg.primaryCtaText || '').slice(0, 120),
    secondaryCtaText: String(cfg.secondaryCtaText || '').slice(0, 120),
    heroImage: cfg.heroImage !== undefined ? normalizeAssetPath(cfg.heroImage).slice(0, 450000) : undefined,
    trustPoints: Array.isArray(cfg.trustPoints) ? cfg.trustPoints.slice(0, 12) : [],
    quickReplies: Array.isArray(cfg.quickReplies) ? cfg.quickReplies.slice(0, 12) : []
  });
}

export function sanitizeOrderPayload(order: Order): Order {
  const id = sanitizeId(order.id, 'ord');
  const orderNumber = sanitizeId(order.orderNumber, 'TDS');
  return stripUndefinedDeep<Order>({
    id,
    orderNumber,
    customerName: String(order.customerName || 'Pembeli').slice(0, 200),
    customerEmail: String(order.customerEmail || 'buyer@example.com').slice(0, 200),
    customerWhatsapp: String(order.customerWhatsapp || '0800000000').slice(0, 40),
    notes: order.notes ? String(order.notes).slice(0, 2000) : undefined,
    items: (Array.isArray(order.items) ? order.items : []).slice(0, 50).map((item) => ({
      ...item,
      thumbnail: normalizeAssetPath(item.thumbnail).slice(0, 2000)
    })),
    subtotal: Math.max(0, Number(order.subtotal) || 0),
    discountAmount: Math.max(0, Number(order.discountAmount) || 0),
    couponCode: order.couponCode ? String(order.couponCode).slice(0, 64) : undefined,
    totalAmount: Math.max(0, Number(order.totalAmount) || 0),
    paymentMethod: order.paymentMethod || 'qris',
    paymentStatus: order.paymentStatus || 'Menunggu Pembayaran',
    qrisData: order.qrisData,
    vaNumber: order.vaNumber ? String(order.vaNumber).slice(0, 64) : undefined,
    createdAt: String(order.createdAt || new Date().toISOString()).slice(0, 64),
    paidAt: order.paidAt ? String(order.paidAt).slice(0, 64) : undefined,
    verifiedAt: order.verifiedAt ? String(order.verifiedAt).slice(0, 64) : undefined,
    proofImageUrl: order.proofImageUrl ? String(order.proofImageUrl).slice(0, 450000) : undefined,
    rejectionReason: order.rejectionReason ? String(order.rejectionReason).slice(0, 1000) : undefined,
    adminNotes: order.adminNotes ? String(order.adminNotes).slice(0, 2000) : undefined
  });
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (err) {
    console.warn('[Auth] Admin allowlist lookup declined for', path, err);
    return false;
  }
}

let seedPromise: Promise<boolean> | null = null;

/**
 * One-time guarded seed: runs ONLY when admin is authenticated AND `store/meta` does not exist.
 * Never overwrites existing admin-managed Firestore documents.
 */
export async function seedFirestoreDefaultsIfUnseeded(): Promise<boolean> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const metaRef = doc(db, 'store', 'meta');
      const metaSnap = await getDoc(metaRef);
      if (metaSnap.exists() && metaSnap.data()?.seeded === true) {
        return false;
      }

      const batch = writeBatch(db);

      batch.set(doc(db, 'store', 'settings'), sanitizeSettingsPayload(DEFAULT_STORE_SETTINGS));
      batch.set(doc(db, 'store', 'founder'), sanitizeFounderPayload(FOUNDER_PROFILE));
      batch.set(doc(db, 'store', 'siteConfig'), sanitizeSiteConfigPayload(INITIAL_SITE_CONFIG));

      for (const product of INITIAL_PRODUCTS) {
        const clean = sanitizeProductPayload(product);
        batch.set(doc(db, 'products', clean.id), clean);
      }

      for (const project of INITIAL_PORTFOLIO) {
        const clean = sanitizePortfolioPayload(project);
        batch.set(doc(db, 'portfolio', clean.id), clean);
      }

      INITIAL_FAQS.forEach((f, idx) => {
        const clean = sanitizeFaqPayload({
          id: `faq-${idx + 1}`,
          question: f.question,
          answer: f.answer
        });
        batch.set(doc(db, 'faqs', clean.id), clean);
      });

      for (const rev of INITIAL_REVIEWS) {
        const clean = sanitizeReviewPayload(rev);
        batch.set(doc(db, 'reviews', clean.id), clean);
      }

      for (const coupon of INITIAL_COUPONS) {
        const clean = sanitizeCouponPayload(coupon);
        batch.set(doc(db, 'coupons', clean.code), clean);
      }

      for (const log of INITIAL_AUDIT_LOGS) {
        const cleanId = sanitizeId(log.id, 'log');
        batch.set(doc(db, 'audit_logs', cleanId), {
          id: cleanId,
          timestamp: String(log.timestamp).slice(0, 64),
          action: String(log.action).slice(0, 120),
          target: String(log.target).slice(0, 300),
          details: String(log.details).slice(0, 1000)
        });
      }

      batch.set(metaRef, {
        seeded: true,
        version: '2.0',
        seededAt: new Date().toISOString()
      });

      await batch.commit();
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'store/meta');
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}

export async function logAuditLive(action: string, target: string, details: string): Promise<void> {
  const id = sanitizeId(`log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, 'log');
  const payload: AuditLog = {
    id,
    timestamp: new Date().toISOString(),
    action: String(action).slice(0, 120),
    target: String(target).slice(0, 300),
    details: String(details).slice(0, 1000)
  };
  try {
    await setDoc(doc(db, 'audit_logs', id), payload);
  } catch (err) {
    console.warn('[Firestore] Failed logging audit event:', err);
  }
}

export async function upsertProductLive(product: Product): Promise<void> {
  const clean = sanitizeProductPayload(product);
  const path = `products/${clean.id}`;
  try {
    await setDoc(doc(db, 'products', clean.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateProductLive(id: string, mergedProduct: Product): Promise<void> {
  const clean = sanitizeProductPayload({ ...mergedProduct, id });
  const path = `products/${clean.id}`;
  try {
    await setDoc(doc(db, 'products', clean.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductLive(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'prod');
  const path = `products/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'products', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertPortfolioLive(project: PortfolioProject): Promise<void> {
  const clean = sanitizePortfolioPayload(project);
  const path = `portfolio/${clean.id}`;
  try {
    await setDoc(doc(db, 'portfolio', clean.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortfolioLive(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'port');
  const path = `portfolio/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'portfolio', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertFaqLive(faq: FaqItem): Promise<void> {
  const clean = sanitizeFaqPayload(faq);
  const path = `faqs/${clean.id}`;
  try {
    await setDoc(doc(db, 'faqs', clean.id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFaqLive(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'faq');
  const path = `faqs/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'faqs', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCouponLive(coupon: Coupon): Promise<void> {
  const clean = sanitizeCouponPayload(coupon);
  const path = `coupons/${clean.code}`;
  try {
    await setDoc(doc(db, 'coupons', clean.code), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCouponLive(code: string): Promise<void> {
  const cleanCode = sanitizeId(code.toUpperCase(), 'PROMO');
  const path = `coupons/${cleanCode}`;
  try {
    await deleteDoc(doc(db, 'coupons', cleanCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function lookupCouponLive(code: string): Promise<Coupon | null> {
  const cleanCode = sanitizeId(code.toUpperCase(), 'PROMO');
  if (!cleanCode) return null;
  try {
    const snap = await getDoc(doc(db, 'coupons', cleanCode));
    if (!snap.exists()) return null;
    return snap.data() as Coupon;
  } catch {
    return null;
  }
}

export async function saveSettingsLive(settings: StoreSettings): Promise<void> {
  const clean = sanitizeSettingsPayload(settings);
  try {
    await setDoc(doc(db, 'store', 'settings'), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/settings');
  }
}

export async function saveFounderLive(founder: FounderProfile): Promise<void> {
  const clean = sanitizeFounderPayload(founder);
  try {
    await setDoc(doc(db, 'store', 'founder'), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/founder');
  }
}

export async function saveSiteConfigLive(siteConfig: SiteComponentConfig): Promise<void> {
  const clean = sanitizeSiteConfigPayload(siteConfig);
  try {
    await setDoc(doc(db, 'store', 'siteConfig'), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/siteConfig');
  }
}

export async function createOrderLive(order: Order): Promise<void> {
  const cleanOrder = sanitizeOrderPayload(order);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', cleanOrder.id), cleanOrder);
    batch.set(
      doc(db, 'order_status', cleanOrder.orderNumber),
      stripUndefinedDeep({
        orderNumber: cleanOrder.orderNumber,
        totalAmount: cleanOrder.totalAmount,
        paymentMethod: cleanOrder.paymentMethod,
        paymentStatus: cleanOrder.paymentStatus,
        createdAt: cleanOrder.createdAt
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${cleanOrder.id}`);
  }
}

export async function submitPaymentProofLive(
  orderId: string,
  orderNumber: string,
  proofImageUrl?: string,
  buyerNote?: string
): Promise<void> {
  const cleanOrderId = sanitizeId(orderId, 'ord');
  const cleanOrderNumber = sanitizeId(orderNumber, 'TDS');
  try {
    const orderUpdate: Record<string, unknown> = {
      paymentStatus: 'Menunggu Konfirmasi Admin'
    };
    if (proofImageUrl !== undefined) {
      orderUpdate.proofImageUrl = String(proofImageUrl).slice(0, 450000);
    }
    if (buyerNote !== undefined) {
      orderUpdate.adminNotes = String(buyerNote).slice(0, 2000);
    }

    const statusUpdate: Record<string, unknown> = {
      paymentStatus: 'Menunggu Konfirmasi Admin'
    };
    if (buyerNote !== undefined) {
      statusUpdate.adminNotes = String(buyerNote).slice(0, 2000);
    }

    await Promise.all([
      updateDoc(doc(db, 'orders', cleanOrderId), orderUpdate),
      updateDoc(doc(db, 'order_status', cleanOrderNumber), statusUpdate).catch(() => undefined)
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanOrderId}`);
  }
}

export async function updateOrderStatusLive(
  orderId: string,
  orderNumber: string,
  status: PaymentStatus,
  extra?: { rejectionReason?: string; adminNotes?: string; paidAt?: string; verifiedAt?: string }
): Promise<void> {
  const cleanOrderId = sanitizeId(orderId, 'ord');
  const cleanOrderNumber = sanitizeId(orderNumber, 'TDS');
  const isVerified = status === 'Pembayaran Terverifikasi' || status === 'paid' || status === 'Selesai';
  const nowIso = new Date().toISOString();

  const updateFields = stripUndefinedDeep<Record<string, unknown>>({
    paymentStatus: status,
    paidAt: isVerified ? extra?.paidAt || nowIso : undefined,
    verifiedAt: isVerified ? extra?.verifiedAt || nowIso : undefined,
    rejectionReason:
      extra?.rejectionReason !== undefined ? String(extra.rejectionReason).slice(0, 1000) : undefined,
    adminNotes: extra?.adminNotes !== undefined ? String(extra.adminNotes).slice(0, 2000) : undefined
  });

  try {
    await Promise.all([
      updateDoc(doc(db, 'orders', cleanOrderId), updateFields),
      updateDoc(doc(db, 'order_status', cleanOrderNumber), updateFields).catch(() => undefined)
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanOrderId}`);
  }
}

export interface OrderStatusSnapshot {
  orderNumber: string;
  totalAmount: number;
  paymentMethod: Order['paymentMethod'];
  paymentStatus: PaymentStatus;
  createdAt: string;
  paidAt?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  adminNotes?: string;
}

export async function fetchOrderStatusLive(orderNumber: string): Promise<OrderStatusSnapshot | null> {
  const cleanOrderNumber = sanitizeId(orderNumber, 'TDS');
  try {
    const snap = await getDoc(doc(db, 'order_status', cleanOrderNumber));
    if (!snap.exists()) return null;
    return snap.data() as OrderStatusSnapshot;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `order_status/${cleanOrderNumber}`);
  }
}

async function clearCollectionDocs(colName: string): Promise<void> {
  const snap = await getDocs(query(collection(db, colName), limit(200)));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

export async function importFirestoreDatabase(rawDb: any): Promise<void> {
  try {
    const batch = writeBatch(db);
    if (rawDb.settings) {
      batch.set(doc(db, 'store', 'settings'), sanitizeSettingsPayload(rawDb.settings));
    }
    if (rawDb.founder) {
      batch.set(doc(db, 'store', 'founder'), sanitizeFounderPayload(rawDb.founder));
    }
    if (rawDb.siteConfig) {
      batch.set(doc(db, 'store', 'siteConfig'), sanitizeSiteConfigPayload(rawDb.siteConfig));
    }

    if (Array.isArray(rawDb.products)) {
      await clearCollectionDocs('products');
      for (const p of rawDb.products) {
        const clean = sanitizeProductPayload(p);
        batch.set(doc(db, 'products', clean.id), clean);
      }
    }

    if (Array.isArray(rawDb.portfolio)) {
      await clearCollectionDocs('portfolio');
      for (const proj of rawDb.portfolio) {
        const clean = sanitizePortfolioPayload(proj);
        batch.set(doc(db, 'portfolio', clean.id), clean);
      }
    }

    if (Array.isArray(rawDb.faqs)) {
      await clearCollectionDocs('faqs');
      for (const f of rawDb.faqs) {
        const clean = sanitizeFaqPayload(f);
        batch.set(doc(db, 'faqs', clean.id), clean);
      }
    }

    if (Array.isArray(rawDb.coupons)) {
      await clearCollectionDocs('coupons');
      for (const c of rawDb.coupons) {
        const clean = sanitizeCouponPayload(c);
        batch.set(doc(db, 'coupons', clean.code), clean);
      }
    }

    batch.set(doc(db, 'store', 'meta'), {
      seeded: true,
      version: '2.0',
      seededAt: new Date().toISOString()
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/import');
  }
}

export async function resetFirestoreToDefaults(): Promise<void> {
  try {
    await Promise.all([
      clearCollectionDocs('products'),
      clearCollectionDocs('portfolio'),
      clearCollectionDocs('faqs'),
      clearCollectionDocs('reviews'),
      clearCollectionDocs('coupons')
    ]);

    const batch = writeBatch(db);
    batch.set(doc(db, 'store', 'settings'), sanitizeSettingsPayload(DEFAULT_STORE_SETTINGS));
    batch.set(doc(db, 'store', 'founder'), sanitizeFounderPayload(FOUNDER_PROFILE));
    batch.set(doc(db, 'store', 'siteConfig'), sanitizeSiteConfigPayload(INITIAL_SITE_CONFIG));

    for (const product of INITIAL_PRODUCTS) {
      const clean = sanitizeProductPayload(product);
      batch.set(doc(db, 'products', clean.id), clean);
    }

    for (const project of INITIAL_PORTFOLIO) {
      const clean = sanitizePortfolioPayload(project);
      batch.set(doc(db, 'portfolio', clean.id), clean);
    }

    INITIAL_FAQS.forEach((f, idx) => {
      const clean = sanitizeFaqPayload({
        id: `faq-${idx + 1}`,
        question: f.question,
        answer: f.answer
      });
      batch.set(doc(db, 'faqs', clean.id), clean);
    });

    for (const rev of INITIAL_REVIEWS) {
      const clean = sanitizeReviewPayload(rev);
      batch.set(doc(db, 'reviews', clean.id), clean);
    }

    for (const coupon of INITIAL_COUPONS) {
      const clean = sanitizeCouponPayload(coupon);
      batch.set(doc(db, 'coupons', clean.code), clean);
    }

    batch.set(doc(db, 'store', 'meta'), {
      seeded: true,
      version: '2.0',
      seededAt: new Date().toISOString()
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/reset');
  }
}
