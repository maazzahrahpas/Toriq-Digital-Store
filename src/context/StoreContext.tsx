import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import {
  AuditLog,
  CartItem,
  Coupon,
  FaqItem,
  FounderProfile,
  Order,
  PaymentMethod,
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
import { generateOrderNumber } from '../lib/utils';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInAdminWithGoogle,
  signOutFirebase
} from '../lib/firebase';
import {
  checkIsUserAdmin,
  createOrderLive,
  deleteCouponLive,
  deleteFaqLive,
  deletePortfolioLive,
  deleteProductLive,
  fetchOrderStatusLive,
  importFirestoreDatabase,
  logAuditLive,
  lookupCouponLive,
  normalizeAssetPath,
  resetFirestoreToDefaults,
  saveFounderLive,
  saveSettingsLive,
  saveSiteConfigLive,
  seedFirestoreDefaultsIfUnseeded,
  submitPaymentProofLive,
  updateOrderStatusLive,
  updateProductLive,
  upsertCouponLive,
  upsertFaqLive,
  upsertPortfolioLive,
  upsertProductLive
} from '../lib/firestoreStore';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export interface AdminSignInResult {
  success: boolean;
  unauthorizedEmail?: string;
  error?: string;
}

interface StoreContextType {
  // Page Routing (Dedicated view: store vs hidden full-page admin vs payment confirmation)
  currentView: 'store' | 'admin' | 'confirmation';
  setCurrentView: (view: 'store' | 'admin' | 'confirmation') => void;

  // Firebase Auth State for Admin
  authReady: boolean;
  firebaseUser: User | null;
  isAdminVerified: boolean;
  isAuthLoading: boolean;
  signInAdmin: () => Promise<AdminSignInResult>;
  signOutAdmin: () => Promise<void>;

  // Loading & Sync status
  isInitialLoading: boolean;
  isSyncing: boolean;
  refreshDataFromServer: () => Promise<void>;

  products: Product[];
  cart: CartItem[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  settings: StoreSettings;
  founder: FounderProfile;
  portfolio: PortfolioProject[];
  siteConfig: SiteComponentConfig;
  faqs: FaqItem[];
  auditLogs: AuditLog[];
  appliedCoupon: Coupon | null;
  toasts: ToastItem[];

  // Navigation & Filtering
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  sortOption: string;
  setSortOption: (sort: string) => void;

  // Modals & Navigation state
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  selectedPortfolio: PortfolioProject | null;
  setSelectedPortfolio: (p: PortfolioProject | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  currentOrder: Order | null;
  setCurrentOrder: (order: Order | null) => void;
  paymentModalState: 'processing' | 'success' | 'failed' | null;
  setPaymentModalState: (state: 'processing' | 'success' | 'failed' | null) => void;
  isMyOrdersOpen: boolean;
  setIsMyOrdersOpen: (open: boolean) => void;
  isDeploymentGuideOpen: boolean;
  setIsDeploymentGuideOpen: (open: boolean) => void;

  // Cart operations
  addToCart: (product: Product, openDrawer?: boolean) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;
  applyCoupon: (code: string, minPurchaseSubtotalOverride?: number) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;

  // Order operations
  createOrder: (buyerData: {
    customerName: string;
    customerEmail: string;
    customerWhatsapp: string;
    notes?: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
  updateOrderStatus: (
    orderId: string,
    status: PaymentStatus,
    rejectionReason?: string,
    adminNotes?: string
  ) => Promise<void>;
  submitPaymentConfirmation: (
    orderId: string,
    proofImageUrl?: string,
    buyerNote?: string
  ) => Promise<void>;
  fetchOrderById: (orderId: string) => Promise<Order | null>;
  openPaymentConfirmation: (order: Order) => void;
  findOrderByIdOrEmail: (query: string) => Order[];

  // Admin Product Operations
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Admin Portfolio Operations
  addPortfolioProject: (proj: Omit<PortfolioProject, 'id'>) => Promise<void>;
  updatePortfolioProject: (id: string, updates: Partial<PortfolioProject>) => Promise<void>;
  deletePortfolioProject: (id: string) => Promise<void>;

  // Admin Coupon Operations
  addCoupon: (coupon: Coupon) => Promise<void>;
  deleteCoupon: (code: string) => Promise<void>;
  toggleCouponStatus: (code: string) => Promise<void>;

  // Admin Site Component & FAQ Operations
  updateFounderProfile: (updates: Partial<FounderProfile>) => Promise<void>;
  updateSiteConfig: (updates: Partial<SiteComponentConfig>) => Promise<void>;
  addFaq: (faq: Omit<FaqItem, 'id'>) => Promise<void>;
  updateFaq: (id: string, updates: Partial<FaqItem>) => Promise<void>;
  deleteFaq: (id: string) => Promise<void>;

  // Admin Database Operations
  exportDatabaseJson: () => string;
  importDatabaseJson: (jsonString: string) => Promise<boolean>;
  resetDatabaseToDefaults: () => Promise<void>;
  setProductsRaw: (products: Product[]) => void;
  setOrdersRaw: (orders: Order[]) => void;

  // Settings
  updateSettings: (updates: Partial<StoreSettings>) => Promise<void>;

  // Notifications
  addToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  removeToast: (id: string) => void;
}

const MY_ORDERS_STORAGE_KEY = 'toriq_my_orders';

const DEFAULT_FAQS_LIST: FaqItem[] = INITIAL_FAQS.map((f, idx) => ({
  id: `faq-${idx + 1}`,
  question: f.question,
  answer: f.answer
}));

function loadDeviceOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MY_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDeviceOrders(list: Order[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    // Ignore storage quota issues
  }
}

function getFriendlyFirebaseErrorMessage(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return 'Akses ditolak Firestore. Pastikan Anda masuk dengan akun Google admin yang sah.';
  }
  if (raw.includes('Quota exceeded') || raw.includes('Free daily')) {
    return 'Kuota harian Firestore tercapai.';
  }
  if (raw.includes('exceeds the maximum allowed size')) {
    return 'Ukuran dokumen terlalu besar untuk Firestore (maks. 1MB). Gunakan gambar lebih ringkas atau tautan URL.';
  }
  return fallback;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Page Routing: 'store' vs hidden '/admin' vs 'confirmation'
  const [currentView, setCurrentView] = useState<'store' | 'admin' | 'confirmation'>(() => {
    if (typeof window !== 'undefined') {
      const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash;
      const search = window.location.search;
      if (normalizedPath === '/admin' || hash === '#admin' || search.includes('view=admin')) {
        return 'admin';
      }
      if (hash.startsWith('#konfirmasi') || search.includes('view=confirmation')) {
        return 'confirmation';
      }
    }
    return 'store';
  });

  // Firebase Auth State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Clean up legacy local demo cache so stale pre-Firebase data never persists
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('toriq_db_cache');
        localStorage.removeItem('toriq_db_sync_timestamp');
      } catch {
        // Ignore
      }
    }
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);
      if (user) {
        const verified = await checkIsUserAdmin(user);
        if (!active) return;
        setIsAdminVerified(verified);
        if (verified) {
          seedFirestoreDefaultsIfUnseeded().catch((err) => {
            console.warn('[StoreContext] Initial Firestore seed skipped/failed:', err);
          });
        }
      } else {
        setIsAdminVerified(false);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Sync URL with currentView cleanly without breaking Vercel /admin deep links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (currentView === 'admin') {
      if (normalizedPath !== '/admin' || window.location.hash === '#admin') {
        window.history.replaceState(null, '', '/admin');
      }
    } else if (currentView === 'confirmation') {
      if (!window.location.hash.startsWith('#konfirmasi')) {
        window.history.replaceState(null, '', '/#konfirmasi');
      }
    } else {
      if (
        normalizedPath === '/admin' ||
        window.location.hash === '#admin' ||
        window.location.hash.startsWith('#konfirmasi')
      ) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [currentView]);

  // Listen to browser navigation (back/forward or manual hash change to #admin)
  useEffect(() => {
    const syncViewFromLocation = () => {
      const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash;
      const search = window.location.search;
      if (normalizedPath === '/admin' || hash === '#admin' || search.includes('view=admin')) {
        setCurrentView('admin');
      } else if (hash.startsWith('#konfirmasi') || search.includes('view=confirmation')) {
        setCurrentView('confirmation');
      } else {
        setCurrentView('store');
      }
    };
    window.addEventListener('popstate', syncViewFromLocation);
    window.addEventListener('hashchange', syncViewFromLocation);
    return () => {
      window.removeEventListener('popstate', syncViewFromLocation);
      window.removeEventListener('hashchange', syncViewFromLocation);
    };
  }, []);

  // Meta sentinel & raw snapshot states (preventing demo defaults from overriding admin deletions)
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [metaSeeded, setMetaSeeded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const [productsFromDb, setProductsFromDb] = useState<Product[] | null>(null);
  const [portfolioFromDb, setPortfolioFromDb] = useState<PortfolioProject[] | null>(null);
  const [faqsFromDb, setFaqsFromDb] = useState<FaqItem[] | null>(null);
  const [reviewsFromDb, setReviewsFromDb] = useState<Review[] | null>(null);
  const [couponsFromDb, setCouponsFromDb] = useState<Coupon[] | null>(null);
  const [adminOrdersFromDb, setAdminOrdersFromDb] = useState<Order[]>([]);
  const [auditLogsFromDb, setAuditLogsFromDb] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [founder, setFounder] = useState<FounderProfile>(FOUNDER_PROFILE);
  const [siteConfig, setSiteConfig] = useState<SiteComponentConfig>(INITIAL_SITE_CONFIG);

  // Device-scoped orders for buyers (so visitors only see orders placed on their own browser)
  const [myOrders, setMyOrders] = useState<Order[]>(loadDeviceOrders);

  // Cart state (device-specific user shopping cart)
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('toriq_cart');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return [];
  });

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // UI Navigation & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('terbaru');

  // Modals & Panels state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioProject | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [paymentModalState, setPaymentModalState] = useState<'processing' | 'success' | 'failed' | null>(null);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isDeploymentGuideOpen, setIsDeploymentGuideOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist device buyer orders
  useEffect(() => {
    saveDeviceOrders(myOrders);
  }, [myOrders]);

  // Live Firestore listeners: Meta + Singleton Settings/Founder/SiteConfig + Portfolio + FAQs + Reviews
  useEffect(() => {
    const unsubMeta = onSnapshot(
      doc(db, 'store', 'meta'),
      (snap) => {
        setMetaSeeded(Boolean(snap.exists() && snap.data()?.seeded === true));
        setMetaLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'store/meta');
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'store', 'settings'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as StoreSettings;
          setSettings({
            ...DEFAULT_STORE_SETTINGS,
            ...data,
            logoUrl: data.logoUrl ? normalizeAssetPath(data.logoUrl) : DEFAULT_STORE_SETTINGS.logoUrl,
            qrisImageUrl: data.qrisImageUrl ? normalizeAssetPath(data.qrisImageUrl) : undefined
          });
        } else {
          setSettings(DEFAULT_STORE_SETTINGS);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'store/settings');
      }
    );

    const unsubFounder = onSnapshot(
      doc(db, 'store', 'founder'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as FounderProfile;
          setFounder({
            ...FOUNDER_PROFILE,
            ...data,
            photo: normalizeAssetPath(data.photo) || FOUNDER_PROFILE.photo,
            socialLinks: {
              ...FOUNDER_PROFILE.socialLinks,
              ...(data.socialLinks || {})
            }
          });
        } else {
          setFounder(FOUNDER_PROFILE);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'store/founder');
      }
    );

    const unsubSiteConfig = onSnapshot(
      doc(db, 'store', 'siteConfig'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as SiteComponentConfig;
          setSiteConfig({
            ...INITIAL_SITE_CONFIG,
            ...data,
            heroImage: data.heroImage ? normalizeAssetPath(data.heroImage) : INITIAL_SITE_CONFIG.heroImage
          });
        } else {
          setSiteConfig(INITIAL_SITE_CONFIG);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'store/siteConfig');
      }
    );

    const unsubPortfolio = onSnapshot(
      query(collection(db, 'portfolio'), limit(100)),
      (snap) => {
        const list = snap.docs.map((d) => {
          const item = d.data() as PortfolioProject;
          return {
            ...item,
            image: normalizeAssetPath(item.image)
          };
        });
        setPortfolioFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'portfolio');
      }
    );

    const unsubFaqs = onSnapshot(
      query(collection(db, 'faqs'), limit(100)),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as FaqItem);
        setFaqsFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'faqs');
      }
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => {
          const item = d.data() as Review;
          return {
            ...item,
            avatar: item.avatar ? normalizeAssetPath(item.avatar) : undefined
          };
        });
        setReviewsFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );

    return () => {
      unsubMeta();
      unsubSettings();
      unsubFounder();
      unsubSiteConfig();
      unsubPortfolio();
      unsubFaqs();
      unsubReviews();
    };
  }, []);

  // Live Products Listener (authReady-gated so visitors only list published products and admins see drafts too)
  useEffect(() => {
    if (!authReady) return;

    const productsQuery = isAdminVerified
      ? query(collection(db, 'products'), limit(100))
      : query(collection(db, 'products'), where('status', '==', 'published'), limit(100));

    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const p = d.data() as Product;
            return {
              ...p,
              thumbnail: normalizeAssetPath(p.thumbnail),
              gallery: Array.isArray(p.gallery) ? p.gallery.map(normalizeAssetPath) : []
            };
          })
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        setProductsFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => {
      unsubProducts();
    };
  }, [authReady, isAdminVerified]);

  // Admin-Only Live Listeners (Coupons, Orders PII, Audit Logs)
  useEffect(() => {
    if (!authReady || !isAdminVerified) {
      setCouponsFromDb(null);
      setAdminOrdersFromDb([]);
      return;
    }

    const unsubCoupons = onSnapshot(
      query(collection(db, 'coupons'), limit(100)),
      (snap) => {
        setCouponsFromDb(snap.docs.map((d) => d.data() as Coupon));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'coupons');
      }
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), limit(100)),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as Order)
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        setAdminOrdersFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'audit_logs'), limit(100)),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as AuditLog)
          .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
        setAuditLogsFromDb(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'audit_logs');
      }
    );

    return () => {
      unsubCoupons();
      unsubOrders();
      unsubLogs();
    };
  }, [authReady, isAdminVerified]);

  // Authoritative derived collections:
  // Once Firestore `store/meta` (`seeded === true`) exists, NEVER fall back to INITIAL_* demo data!
  const products = useMemo(() => {
    if (productsFromDb === null) return [];
    if (productsFromDb.length > 0) return productsFromDb;
    return metaSeeded ? [] : INITIAL_PRODUCTS;
  }, [productsFromDb, metaSeeded]);

  const portfolio = useMemo(() => {
    if (portfolioFromDb === null) return [];
    if (portfolioFromDb.length > 0) return portfolioFromDb;
    return metaSeeded ? [] : INITIAL_PORTFOLIO;
  }, [portfolioFromDb, metaSeeded]);

  const faqs = useMemo(() => {
    if (faqsFromDb === null) return [];
    if (faqsFromDb.length > 0) return faqsFromDb;
    return metaSeeded ? [] : DEFAULT_FAQS_LIST;
  }, [faqsFromDb, metaSeeded]);

  const reviews = useMemo(() => {
    if (reviewsFromDb === null) return INITIAL_REVIEWS;
    if (reviewsFromDb.length > 0) return reviewsFromDb;
    return metaSeeded ? [] : INITIAL_REVIEWS;
  }, [reviewsFromDb, metaSeeded]);

  const coupons = useMemo(() => {
    if (isAdminVerified && couponsFromDb !== null) {
      return couponsFromDb;
    }
    return INITIAL_COUPONS;
  }, [isAdminVerified, couponsFromDb]);

  const orders = useMemo(() => {
    return isAdminVerified ? adminOrdersFromDb : myOrders;
  }, [isAdminVerified, adminOrdersFromDb, myOrders]);

  const auditLogs = useMemo(() => auditLogsFromDb, [auditLogsFromDb]);

  const isInitialLoading = !authReady || !metaLoaded || productsFromDb === null;

  // Keep currentOrder synchronized when live orders update
  useEffect(() => {
    if (!currentOrder) return;
    const match = orders.find(
      (o) => o.id === currentOrder.id || o.orderNumber === currentOrder.orderNumber
    );
    if (match && JSON.stringify(match) !== JSON.stringify(currentOrder)) {
      setCurrentOrder(match);
    }
  }, [orders, currentOrder]);

  // Auth Actions
  const signInAdmin = useCallback(async (): Promise<AdminSignInResult> => {
    setIsAuthLoading(true);
    try {
      const user = await signInAdminWithGoogle();
      setFirebaseUser(user);
      const allowed = await checkIsUserAdmin(user);
      if (!allowed) {
        setIsAdminVerified(false);
        return {
          success: false,
          unauthorizedEmail: user.email || undefined,
          error: `Akun ${user.email || 'ini'} belum terdaftar sebagai Administrator toko.`
        };
      }
      setIsAdminVerified(true);
      await seedFirestoreDefaultsIfUnseeded();
      addToast('Berhasil masuk dengan Google! Database Firebase Live aktif.', 'success');
      return { success: true };
    } catch (error: unknown) {
      const errCode = (error as { code?: string })?.code || '';
      if (errCode === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Jendela login Google ditutup sebelum selesai.' };
      }
      if (errCode === 'auth/unauthorized-domain') {
        return {
          success: false,
          error:
            'Domain ini belum terdaftar di Firebase Authentication Authorized Domains. Tambahkan domain vercel.app Anda di Firebase Console.'
        };
      }
      const message = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      return { success: false, error: message };
    } finally {
      setIsAuthLoading(false);
    }
  }, [addToast]);

  const signOutAdmin = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      await signOutFirebase();
      setFirebaseUser(null);
      setIsAdminVerified(false);
      addToast('Sesi administrator telah ditutup', 'info');
    } catch (error) {
      console.error('[Auth] Sign out failed:', error);
      addToast('Gagal keluar dari akun Google', 'error');
    } finally {
      setIsAuthLoading(false);
    }
  }, [addToast]);

  // Compatibility refresh hook (Firestore streams continuously via onSnapshot)
  const refreshDataFromServer = useCallback(async () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 400);
  }, []);

  // Deep-link support for SEO sitemap URLs (/produk/:slug and /kategori/:category)
  const hasAppliedDeepLinkRef = useRef(false);
  useEffect(() => {
    if (hasAppliedDeepLinkRef.current || products.length === 0 || typeof window === 'undefined') {
      return;
    }
    const pathname = window.location.pathname;
    if (pathname.startsWith('/produk/')) {
      const slug = decodeURIComponent(pathname.replace(/^\/produk\//, '').replace(/\/+$/, ''));
      const matched = products.find(
        (p) => (p.status === 'published' || !p.status) && p.slug === slug
      );
      hasAppliedDeepLinkRef.current = true;
      if (matched) {
        setSelectedProduct(matched);
      }
    } else if (pathname.startsWith('/kategori/')) {
      const category = decodeURIComponent(pathname.replace(/^\/kategori\//, '').replace(/\/+$/, ''));
      hasAppliedDeepLinkRef.current = true;
      if (category) {
        setSelectedCategory(category);
        setTimeout(() => {
          document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [products]);

  // Deep-link support for #konfirmasi?order=...
  useEffect(() => {
    if (typeof window === 'undefined' || currentView !== 'confirmation' || currentOrder) return;
    const hash = window.location.hash;
    const match = hash.match(/order=([A-Za-z0-9_-]+)/);
    if (match?.[1]) {
      const found = orders.find((o) => o.orderNumber === match[1] || o.id === match[1]);
      if (found) {
        setCurrentOrder(found);
      }
    }
  }, [currentView, currentOrder, orders]);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('toriq_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => {
    const effectivePrice = item.product.promoPrice ?? item.product.price;
    return sum + effectivePrice;
  }, 0);

  let cartDiscount = 0;
  if (appliedCoupon && cartSubtotal >= appliedCoupon.minPurchase) {
    if (appliedCoupon.discountPercent) {
      cartDiscount = Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.discountNominal) {
      cartDiscount = appliedCoupon.discountNominal;
    }
  }

  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  // Cart operations
  const addToCart = (product: Product, openDrawer: boolean = true): boolean => {
    const exists = cart.some((item) => item.product.id === product.id);
    if (exists) {
      addToast(`"${product.title}" sudah ada di keranjang belanja Anda`, 'info');
      if (openDrawer) setIsCartOpen(true);
      return false;
    }

    const newItem: CartItem = {
      product,
      addedAt: new Date().toISOString()
    };
    setCart((prev) => [...prev, newItem]);
    addToast(`"${product.title}" berhasil ditambahkan ke keranjang`, 'success');
    if (openDrawer) setIsCartOpen(true);
    return true;
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    addToast('Produk dihapus dari keranjang', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = async (
    code: string,
    minPurchaseSubtotalOverride?: number
  ): Promise<{ success: boolean; message: string }> => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      return { success: false, message: 'Masukkan kode kupon terlebih dahulu.' };
    }

    let found: Coupon | null = null;

    if (metaSeeded) {
      const liveCoupon = await lookupCouponLive(trimmed);
      if (liveCoupon && liveCoupon.isActive) {
        found = liveCoupon;
      }
    }

    if (!found && !metaSeeded) {
      found = coupons.find((c) => c.code.toUpperCase() === trimmed && c.isActive) || null;
    }

    if (!found) {
      return { success: false, message: 'Kode kupon tidak valid atau sudah tidak aktif' };
    }

    const subtotalToCheck = minPurchaseSubtotalOverride ?? cartSubtotal;
    if (subtotalToCheck < found.minPurchase) {
      return {
        success: false,
        message: `Minimal belanja untuk kupon ini adalah Rp ${found.minPurchase.toLocaleString('id-ID')}`
      };
    }

    setAppliedCoupon(found);
    return { success: true, message: `Kupon ${found.code} berhasil dipasang!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    addToast('Kupon promo dilepas', 'info');
  };

  // =========================================================================
  // ORDER OPERATIONS (Firestore Live + Privacy-Isolated Buyer Tracking)
  // =========================================================================
  const createOrder = async (buyerData: {
    customerName: string;
    customerEmail: string;
    customerWhatsapp: string;
    notes?: string;
    paymentMethod: PaymentMethod;
  }): Promise<Order> => {
    const orderNumber = generateOrderNumber();
    const orderItems = cart.map((item) => ({
      productId: item.product.id,
      productTitle: item.product.title,
      price: item.product.promoPrice ?? item.product.price,
      thumbnail: item.product.thumbnail,
      downloadUrl: item.product.downloadUrl,
      deliveryMethod: item.product.deliveryMethod
    }));

    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber,
      customerName: buyerData.customerName,
      customerEmail: buyerData.customerEmail,
      customerWhatsapp: buyerData.customerWhatsapp,
      notes: buyerData.notes,
      items: orderItems,
      subtotal: cartSubtotal,
      discountAmount: cartDiscount,
      couponCode: appliedCoupon?.code,
      totalAmount: cartTotal,
      paymentMethod: buyerData.paymentMethod,
      paymentStatus: 'Menunggu Pembayaran',
      createdAt: new Date().toISOString(),
      qrisData:
        buyerData.paymentMethod === 'qris' || buyerData.paymentMethod === 'gopay'
          ? {
              qrString: `00020101021226670014ID.LINKAJA.WWW01189360091800000000000215${orderNumber}5204581253033605406${cartTotal}5802ID5919TORIQ DIGITAL STORE6007JAKARTA6304`,
              expiredAt: new Date(Date.now() + 15 * 60 * 1000).toISOString()
            }
          : undefined,
      vaNumber: buyerData.paymentMethod.includes('va')
        ? '8801' + Math.floor(1000000000 + Math.random() * 9000000000)
        : undefined
    };

    try {
      await createOrderLive(newOrder);
      setMyOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
      return newOrder;
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan pesanan ke database.'), 'error');
      throw error;
    }
  };

  const openPaymentConfirmation = (order: Order) => {
    setCurrentOrder(order);
    setCurrentView('confirmation');
    if (typeof window !== 'undefined') {
      window.location.hash = `#konfirmasi?order=${order.orderNumber}`;
    }
  };

  const fetchOrderById = useCallback(
    async (orderId: string): Promise<Order | null> => {
      const existing =
        orders.find((o) => o.id === orderId || o.orderNumber === orderId) ||
        (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)
          ? currentOrder
          : null);

      const lookupOrderNumber = existing?.orderNumber || orderId;
      try {
        const snapshot = await fetchOrderStatusLive(lookupOrderNumber);
        if (snapshot && existing) {
          const merged: Order = {
            ...existing,
            paymentStatus: snapshot.paymentStatus,
            paidAt: snapshot.paidAt ?? existing.paidAt,
            verifiedAt: snapshot.verifiedAt ?? existing.verifiedAt,
            rejectionReason: snapshot.rejectionReason ?? existing.rejectionReason,
            adminNotes: snapshot.adminNotes ?? existing.adminNotes
          };
          setMyOrders((prev) =>
            prev.map((o) =>
              o.id === merged.id || o.orderNumber === merged.orderNumber ? merged : o
            )
          );
          if (
            currentOrder &&
            (currentOrder.id === merged.id || currentOrder.orderNumber === merged.orderNumber)
          ) {
            setCurrentOrder(merged);
          }
          return merged;
        }
      } catch (err) {
        console.warn('[StoreContext] Failed refreshing order status from Firestore:', err);
      }
      return existing;
    },
    [orders, currentOrder]
  );

  const submitPaymentConfirmation = async (
    orderId: string,
    proofImageUrl?: string,
    buyerNote?: string
  ) => {
    const target =
      orders.find((o) => o.id === orderId || o.orderNumber === orderId) ||
      (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)
        ? currentOrder
        : null);

    const resolvedId = target?.id || orderId;
    const resolvedNumber = target?.orderNumber || orderId;

    try {
      await submitPaymentProofLive(resolvedId, resolvedNumber, proofImageUrl, buyerNote);
      setMyOrders((prev) =>
        prev.map((o) =>
          o.id === resolvedId || o.orderNumber === resolvedNumber
            ? {
                ...o,
                paymentStatus: 'Menunggu Konfirmasi Admin',
                proofImageUrl: proofImageUrl ?? o.proofImageUrl,
                adminNotes: buyerNote ?? o.adminNotes
              }
            : o
        )
      );
      if (
        currentOrder &&
        (currentOrder.id === resolvedId || currentOrder.orderNumber === resolvedNumber)
      ) {
        setCurrentOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: 'Menunggu Konfirmasi Admin',
                proofImageUrl: proofImageUrl ?? prev.proofImageUrl,
                adminNotes: buyerNote ?? prev.adminNotes
              }
            : null
        );
      }
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal mengirim konfirmasi pembayaran.'), 'error');
      throw error;
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: PaymentStatus,
    rejectionReason?: string,
    adminNotes?: string
  ) => {
    const target =
      orders.find((o) => o.id === orderId || o.orderNumber === orderId) ||
      (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)
        ? currentOrder
        : null);

    const resolvedId = target?.id || orderId;
    const resolvedNumber = target?.orderNumber || orderId;

    try {
      if (!isAdminVerified && status === 'Menunggu Konfirmasi Admin') {
        await submitPaymentProofLive(resolvedId, resolvedNumber, undefined, adminNotes);
      } else {
        await updateOrderStatusLive(resolvedId, resolvedNumber, status, {
          rejectionReason,
          adminNotes,
          paidAt: target?.paidAt,
          verifiedAt: target?.verifiedAt
        });
        if (isAdminVerified) {
          void logAuditLive(
            'ORDER_STATUS_UPDATE',
            resolvedNumber,
            `Status diubah ke ${status}${rejectionReason ? ` (Alasan: ${rejectionReason})` : ''}`
          );
        }
      }

      const isVerified = status === 'Pembayaran Terverifikasi' || status === 'paid' || status === 'Selesai';
      const nowIso = new Date().toISOString();
      setMyOrders((prev) =>
        prev.map((o) =>
          o.id === resolvedId || o.orderNumber === resolvedNumber
            ? {
                ...o,
                paymentStatus: status,
                paidAt: isVerified ? o.paidAt || nowIso : o.paidAt,
                verifiedAt: isVerified ? o.verifiedAt || nowIso : o.verifiedAt,
                rejectionReason: rejectionReason !== undefined ? rejectionReason : o.rejectionReason,
                adminNotes: adminNotes !== undefined ? adminNotes : o.adminNotes
              }
            : o
        )
      );
      if (
        currentOrder &&
        (currentOrder.id === resolvedId || currentOrder.orderNumber === resolvedNumber)
      ) {
        setCurrentOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: status,
                paidAt: isVerified ? prev.paidAt || nowIso : prev.paidAt,
                verifiedAt: isVerified ? prev.verifiedAt || nowIso : prev.verifiedAt,
                rejectionReason:
                  rejectionReason !== undefined ? rejectionReason : prev.rejectionReason,
                adminNotes: adminNotes !== undefined ? adminNotes : prev.adminNotes
              }
            : null
        );
      }
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal memperbarui status pesanan.'), 'error');
      throw error;
    }
  };

  const findOrderByIdOrEmail = (queryText: string): Order[] => {
    const q = queryText.trim().toLowerCase();
    if (!q) return [];
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerWhatsapp.includes(q)
    );
  };

  // =========================================================================
  // ADMIN PRODUCT OPERATIONS (Firebase Firestore Live)
  // =========================================================================
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: 'prod-' + Date.now(),
      createdAt: new Date().toISOString()
    };
    try {
      await upsertProductLive(newProduct);
      void logAuditLive(
        'PRODUCT_ADD',
        newProduct.title,
        `Category: ${newProduct.category}, Price: Rp ${newProduct.price}`
      );
      addToast(`Produk "${newProduct.title}" berhasil disimpan secara live!`, 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menambahkan produk ke Firebase.'), 'error');
      throw error;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) {
      addToast('Produk tidak ditemukan di database.', 'error');
      return;
    }
    const merged: Product = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt
    };
    try {
      await updateProductLive(id, merged);
      void logAuditLive('PRODUCT_UPDATE', merged.title, `Updated keys: ${Object.keys(updates).join(', ')}`);
      addToast('Perubahan produk tersimpan & langsung tampil di toko!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal memperbarui produk di Firebase.'), 'error');
      throw error;
    }
  };

  const deleteProduct = async (id: string) => {
    const target = products.find((p) => p.id === id);
    try {
      await deleteProductLive(id);
      void logAuditLive('PRODUCT_DELETE', target?.title || id, 'Produk dihapus dari Firestore');
      addToast('Produk berhasil dihapus dari database live', 'info');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menghapus produk dari Firebase.'), 'error');
      throw error;
    }
  };

  // =========================================================================
  // ADMIN PORTFOLIO OPERATIONS (Firebase Firestore Live)
  // =========================================================================
  const addPortfolioProject = async (proj: Omit<PortfolioProject, 'id'>) => {
    const newProj: PortfolioProject = {
      ...proj,
      id: 'port-' + Date.now()
    };
    try {
      await upsertPortfolioLive(newProj);
      void logAuditLive('PORTFOLIO_ADD', newProj.title, `Client: ${newProj.client}`);
      addToast('Proyek portofolio tersimpan & langsung muncul di beranda!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan portofolio ke Firebase.'), 'error');
      throw error;
    }
  };

  const updatePortfolioProject = async (id: string, updates: Partial<PortfolioProject>) => {
    const existing = portfolio.find((p) => p.id === id);
    if (!existing) return;
    const merged: PortfolioProject = { ...existing, ...updates, id: existing.id };
    try {
      await upsertPortfolioLive(merged);
      void logAuditLive('PORTFOLIO_UPDATE', merged.title, `Updated keys: ${Object.keys(updates).join(', ')}`);
      addToast('Proyek portofolio diperbarui & langsung live!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal memperbarui portofolio di Firebase.'), 'error');
      throw error;
    }
  };

  const deletePortfolioProject = async (id: string) => {
    try {
      await deletePortfolioLive(id);
      void logAuditLive('PORTFOLIO_DELETE', id, 'Proyek portofolio dihapus');
      addToast('Proyek portofolio dihapus', 'info');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menghapus portofolio.'), 'error');
      throw error;
    }
  };

  // =========================================================================
  // ADMIN COUPON OPERATIONS (Firebase Firestore Live)
  // =========================================================================
  const addCoupon = async (newCoupon: Coupon) => {
    try {
      await upsertCouponLive(newCoupon);
      void logAuditLive(
        'COUPON_ADD',
        newCoupon.code,
        `Discount: ${newCoupon.discountPercent ? `${newCoupon.discountPercent}%` : `Rp ${newCoupon.discountNominal}`}`
      );
      addToast(`Kupon promo ${newCoupon.code} berhasil disimpan secara live!`, 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan kupon ke Firebase.'), 'error');
      throw error;
    }
  };

  const deleteCoupon = async (code: string) => {
    try {
      await deleteCouponLive(code);
      void logAuditLive('COUPON_DELETE', code, 'Kupon dihapus');
      addToast('Kupon promo dihapus', 'info');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menghapus kupon.'), 'error');
      throw error;
    }
  };

  const toggleCouponStatus = async (code: string) => {
    const existing = coupons.find((c) => c.code.toUpperCase() === code.toUpperCase());
    if (!existing) return;
    const updated: Coupon = { ...existing, isActive: !existing.isActive };
    try {
      await upsertCouponLive(updated);
      void logAuditLive('COUPON_TOGGLE', code, `Set active: ${updated.isActive}`);
      addToast(`Status kupon ${code} diperbarui`, 'info');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal mengubah status kupon.'), 'error');
      throw error;
    }
  };

  // =========================================================================
  // ADMIN FOUNDER, SITE CONFIG & SETTINGS (Firebase Firestore Live)
  // =========================================================================
  const updateFounderProfile = async (updates: Partial<FounderProfile>) => {
    const merged: FounderProfile = {
      ...founder,
      ...updates,
      socialLinks: {
        ...(founder.socialLinks || {}),
        ...(updates.socialLinks || {})
      }
    };
    try {
      await saveFounderLive(merged);
      void logAuditLive('FOUNDER_PROFILE_UPDATE', 'Founder', 'Profil founder diperbarui');
      addToast('Profil founder tersimpan & langsung tampil di website utama!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan profil founder.'), 'error');
      throw error;
    }
  };

  const updateSiteConfig = async (updates: Partial<SiteComponentConfig>) => {
    const merged: SiteComponentConfig = { ...siteConfig, ...updates };
    try {
      await saveSiteConfigLive(merged);
      void logAuditLive('SITE_CONFIG_UPDATE', 'Homepage Components', 'Komponen beranda diperbarui');
      addToast('Komponen website tersimpan & langsung live di halaman utama!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan komponen website.'), 'error');
      throw error;
    }
  };

  const updateSettings = async (updates: Partial<StoreSettings>) => {
    const merged: StoreSettings = { ...settings, ...updates };
    try {
      await saveSettingsLive(merged);
      void logAuditLive('SETTINGS_UPDATE', 'Store Settings', 'Pengaturan toko diperbarui');
      addToast('Pengaturan toko berhasil disimpan & aktif secara live!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan pengaturan toko.'), 'error');
      throw error;
    }
  };

  // =========================================================================
  // ADMIN FAQ OPERATIONS (Firebase Firestore Live)
  // =========================================================================
  const addFaq = async (faqData: Omit<FaqItem, 'id'>) => {
    const newFaq: FaqItem = {
      ...faqData,
      id: 'faq-' + Date.now()
    };
    try {
      await upsertFaqLive(newFaq);
      void logAuditLive('FAQ_ADD', newFaq.question, 'FAQ ditambahkan');
      addToast('Pertanyaan FAQ berhasil disimpan secara live!', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menyimpan FAQ.'), 'error');
      throw error;
    }
  };

  const updateFaq = async (id: string, updates: Partial<FaqItem>) => {
    const existing = faqs.find((f) => f.id === id);
    if (!existing) return;
    const merged: FaqItem = { ...existing, ...updates, id: existing.id };
    try {
      await upsertFaqLive(merged);
      void logAuditLive('FAQ_UPDATE', id, 'FAQ diperbarui');
      addToast('FAQ berhasil diperbarui secara live', 'success');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal memperbarui FAQ.'), 'error');
      throw error;
    }
  };

  const deleteFaq = async (id: string) => {
    try {
      await deleteFaqLive(id);
      void logAuditLive('FAQ_DELETE', id, 'FAQ dihapus');
      addToast('FAQ dihapus', 'info');
    } catch (error) {
      addToast(getFriendlyFirebaseErrorMessage(error, 'Gagal menghapus FAQ.'), 'error');
      throw error;
    }
  };

  // =========================================================================
  // DATABASE STUDIO OPERATIONS (EXPORT, IMPORT, RESET)
  // =========================================================================
  const exportDatabaseJson = (): string => {
    const dump = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      database: {
        products,
        orders,
        coupons,
        reviews,
        founder,
        portfolio,
        siteConfig,
        faqs,
        settings,
        auditLogs
      }
    };
    void logAuditLive('DB_EXPORT', 'All Tables', 'Full database snapshot exported');
    return JSON.stringify(dump, null, 2);
  };

  const importDatabaseJson = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      const rawDb = parsed.database || parsed;
      await importFirestoreDatabase(rawDb);
      void logAuditLive('DB_IMPORT', 'Firestore', 'Database JSON diimpor ke Firestore Live');
      addToast('Database berhasil diimpor ke Firebase Live!', 'success');
      return true;
    } catch (e) {
      console.error(e);
      addToast(
        getFriendlyFirebaseErrorMessage(e, 'Gagal mengimpor file database. Periksa format JSON & izin admin.'),
        'error'
      );
      return false;
    }
  };

  const resetDatabaseToDefaults = async () => {
    try {
      await resetFirestoreToDefaults();
      void logAuditLive('DB_RESET', 'Factory Defaults', 'Database dipulihkan ke data pabrik');
      addToast('Database Firebase Live berhasil di-reset ke data default!', 'info');
    } catch (err) {
      addToast(getFriendlyFirebaseErrorMessage(err, 'Gagal me-reset database Firebase.'), 'error');
    }
  };

  const setProductsRaw = () => {};
  const setOrdersRaw = () => {};

  return (
    <StoreContext.Provider
      value={{
        currentView,
        setCurrentView,
        authReady,
        firebaseUser,
        isAdminVerified,
        isAuthLoading,
        signInAdmin,
        signOutAdmin,
        isInitialLoading,
        isSyncing,
        refreshDataFromServer,
        products,
        cart,
        orders,
        coupons,
        reviews,
        settings,
        founder,
        portfolio,
        siteConfig,
        faqs,
        auditLogs,
        appliedCoupon,
        toasts,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        sortOption,
        setSortOption,
        selectedProduct,
        setSelectedProduct,
        selectedPortfolio,
        setSelectedPortfolio,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        currentOrder,
        setCurrentOrder,
        paymentModalState,
        setPaymentModalState,
        isMyOrdersOpen,
        setIsMyOrdersOpen,
        isDeploymentGuideOpen,
        setIsDeploymentGuideOpen,
        addToCart,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartDiscount,
        cartTotal,
        applyCoupon,
        removeCoupon,
        createOrder,
        updateOrderStatus,
        submitPaymentConfirmation,
        fetchOrderById,
        openPaymentConfirmation,
        findOrderByIdOrEmail,
        addProduct,
        updateProduct,
        deleteProduct,
        addPortfolioProject,
        updatePortfolioProject,
        deletePortfolioProject,
        addCoupon,
        deleteCoupon,
        toggleCouponStatus,
        updateFounderProfile,
        updateSiteConfig,
        addFaq,
        updateFaq,
        deleteFaq,
        exportDatabaseJson,
        importDatabaseJson,
        resetDatabaseToDefaults,
        setProductsRaw,
        setOrdersRaw,
        updateSettings,
        addToast,
        removeToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
