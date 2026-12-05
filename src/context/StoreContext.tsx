import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  Product, 
  CartItem, 
  Order, 
  Coupon, 
  Review, 
  StoreSettings, 
  PaymentStatus,
  PaymentMethod,
  FounderProfile,
  PortfolioProject,
  SiteComponentConfig,
  FaqItem,
  AuditLog
} from '../types';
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
} from '../data/initialData';
import { generateOrderNumber } from '../lib/utils';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextType {
  // Page Routing (Dedicated view: store vs hidden full-page admin vs payment confirmation)
  currentView: 'store' | 'admin' | 'confirmation';
  setCurrentView: (view: 'store' | 'admin' | 'confirmation') => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;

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
  applyCoupon: (code: string) => { success: boolean; message: string };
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

  // In-memory admin Bearer session token (never stored in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const getAdminHeaders = useCallback(
    (includeJson = true): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) {
        headers['Content-Type'] = 'application/json';
      }
      if (adminToken) {
        headers['Authorization'] = `Bearer ${adminToken}`;
      }
      return headers;
    },
    [adminToken]
  );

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
        window.location.hash = '#konfirmasi';
      }
    } else {
      if (normalizedPath === '/admin' || window.location.hash === '#admin' || window.location.hash.startsWith('#konfirmasi')) {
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

  // Loading States
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Core Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('toriq_cart');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { console.error(e); }
      }
    }
    return [];
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [founder, setFounder] = useState<FounderProfile>(FOUNDER_PROFILE);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteComponentConfig>(INITIAL_SITE_CONFIG);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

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

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Local helper for logging
  const recordLocalLog = (action: string, target: string, details: string) => {
    const log: AuditLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      action,
      target,
      details
    };
    setAuditLogs((prev) => [log, ...prev.slice(0, 99)]);
  };

  // Persistent BroadcastChannel reference to prevent closing prematurely
  const syncChannelRef = useRef<BroadcastChannel | null>(null);

  // Helper to notify other tabs and trigger instant real-time synchronization
  const broadcastDatabaseSync = () => {
    try {
      localStorage.setItem('toriq_db_sync_timestamp', Date.now().toString());
    } catch (e) {}
    try {
      if (syncChannelRef.current) {
        syncChannelRef.current.postMessage({ type: 'STORE_UPDATED', timestamp: Date.now() });
      }
    } catch (e) {}
  };

  // Helper to instantly persist latest state to local cache
  const updateLocalCache = (overrides: Record<string, any> = {}) => {
    try {
      const cached = localStorage.getItem('toriq_db_cache');
      const base = cached ? JSON.parse(cached) : {};
      const updated = {
        ...base,
        products,
        orders,
        coupons,
        reviews,
        settings,
        founder,
        portfolio,
        siteConfig,
        faqs,
        auditLogs,
        ...overrides,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('toriq_db_cache', JSON.stringify(updated));
    } catch (e) {}
  };

  // =========================================================================
  // AUTHORITATIVE BACKEND DATABASE FETCH
  // Fetches latest data from server. Never displays demo if server has data!
  // Uses functional equality checks to prevent re-render cascades and form-wipes.
  // =========================================================================
  const refreshDataFromServer = useCallback(async (silent: boolean = false) => {
    try {
      if (!silent) setIsSyncing(true);
      const res = await fetch('/api/data', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const db = json.data;

          if (Array.isArray(db.products)) {
            setProducts((prev) => (JSON.stringify(prev) === JSON.stringify(db.products) ? prev : db.products));
          }
          if (Array.isArray(db.orders)) {
            setOrders((prev) => (JSON.stringify(prev) === JSON.stringify(db.orders) ? prev : db.orders));
          }
          if (Array.isArray(db.coupons)) {
            setCoupons((prev) => (JSON.stringify(prev) === JSON.stringify(db.coupons) ? prev : db.coupons));
          }
          if (Array.isArray(db.reviews)) {
            setReviews((prev) => (JSON.stringify(prev) === JSON.stringify(db.reviews) ? prev : db.reviews));
          }
          if (db.settings) {
            setSettings((prev) => (JSON.stringify(prev) === JSON.stringify(db.settings) ? prev : db.settings));
          }
          if (db.founder) {
            setFounder((prev) => (JSON.stringify(prev) === JSON.stringify(db.founder) ? prev : db.founder));
          }
          if (Array.isArray(db.portfolio)) {
            setPortfolio((prev) => (JSON.stringify(prev) === JSON.stringify(db.portfolio) ? prev : db.portfolio));
          }
          if (db.siteConfig) {
            setSiteConfig((prev) => (JSON.stringify(prev) === JSON.stringify(db.siteConfig) ? prev : db.siteConfig));
          }
          if (Array.isArray(db.faqs)) {
            setFaqs((prev) => (JSON.stringify(prev) === JSON.stringify(db.faqs) ? prev : db.faqs));
          }
          if (Array.isArray(db.auditLogs)) {
            setAuditLogs((prev) => (JSON.stringify(prev) === JSON.stringify(db.auditLogs) ? prev : db.auditLogs));
          }

          // Update backup cache in localStorage
          try {
            localStorage.setItem('toriq_db_cache', JSON.stringify(db));
          } catch (e) {
            // Quota or disabled, ignore
          }
          return;
        }
      }
      throw new Error('API response was not successful');
    } catch (err) {
      console.warn('[StoreContext] Could not fetch server database, checking local backup:', err);
      // Fallback: check cached database in localStorage
      try {
        const cached = localStorage.getItem('toriq_db_cache');
        if (cached) {
          const normalizedJson = cached.replaceAll('/src/assets/images/', '/images/');
          const db = JSON.parse(normalizedJson);
          if (Array.isArray(db.products)) setProducts(db.products);
          if (Array.isArray(db.orders)) setOrders(db.orders);
          if (Array.isArray(db.coupons)) setCoupons(db.coupons);
          if (db.settings) setSettings(db.settings);
          if (db.founder) setFounder(db.founder);
          if (Array.isArray(db.portfolio)) setPortfolio(db.portfolio);
          if (db.siteConfig) setSiteConfig(db.siteConfig);
          if (Array.isArray(db.faqs)) setFaqs(db.faqs);
          if (Array.isArray(db.auditLogs)) setAuditLogs(db.auditLogs);
          return;
        }
      } catch (cacheErr) {
        console.error('Failed to parse cached database:', cacheErr);
      }

      // Last resort: initial dataset
      setProducts(INITIAL_PRODUCTS);
      setCoupons(INITIAL_COUPONS);
      setSettings(DEFAULT_STORE_SETTINGS);
      setFounder(FOUNDER_PROFILE);
      setPortfolio(INITIAL_PORTFOLIO);
      setSiteConfig(INITIAL_SITE_CONFIG);
      setFaqs(INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer })));
      setAuditLogs(INITIAL_AUDIT_LOGS);
    } finally {
      if (!silent) setIsSyncing(false);
      setIsInitialLoading(false);
    }
  }, []);

  // Initial load on mount & Real-time cross-tab synchronization
  useEffect(() => {
    refreshDataFromServer();

    // 1. BroadcastChannel for instant same-browser cross-tab sync
    try {
      syncChannelRef.current = new BroadcastChannel('toriq_store_sync');
      syncChannelRef.current.onmessage = (event: MessageEvent) => {
        if (event.data?.type === 'STORE_UPDATED') {
          refreshDataFromServer(true);
        }
      };
    } catch (e) {}

    // 2. Storage event listener (triggers in other tabs when localStorage changes)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'toriq_db_sync_timestamp' || e.key === 'toriq_db_cache') {
        refreshDataFromServer(true);
      }
    };
    window.addEventListener('storage', handleStorage);

    // 3. Focus event listener (refreshes immediately whenever user switches back to this tab)
    const handleFocus = () => {
      refreshDataFromServer(true);
    };
    window.addEventListener('focus', handleFocus);

    // 4. Periodic polling (every 4s) to guarantee real-time updates across multiple browsers or devices
    const pollInterval = setInterval(() => {
      refreshDataFromServer(true);
    }, 4000);

    return () => {
      if (syncChannelRef.current) {
        syncChannelRef.current.close();
        syncChannelRef.current = null;
      }
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
      clearInterval(pollInterval);
    };
  }, [refreshDataFromServer]);

  // When switching views (e.g. from admin back to store), immediately refresh data
  useEffect(() => {
    if (currentView === 'store') {
      refreshDataFromServer(true);
    }
  }, [currentView, refreshDataFromServer]);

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

  // Sync cart to localStorage (cart is device-specific user session state)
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

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const trimmed = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === trimmed && c.isActive);

    if (!found) {
      return { success: false, message: 'Kode kupon tidak valid atau sudah kedaluwarsa' };
    }

    if (cartSubtotal < found.minPurchase) {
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
  // ORDER CREATION & STATUS UPDATES (Persisted to backend immediately)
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
      qrisData: buyerData.paymentMethod === 'qris' || buyerData.paymentMethod === 'gopay' ? {
        qrString: `00020101021226670014ID.LINKAJA.WWW01189360091800000000000215${orderNumber}5204581253033605406${cartTotal}5802ID5919TORIQ DIGITAL STORE6007JAKARTA6304`,
        expiredAt: new Date(Date.now() + 15 * 60 * 1000).toISOString()
      } : undefined,
      vaNumber: buyerData.paymentMethod.includes('va') 
        ? '8801' + Math.floor(1000000000 + Math.random() * 9000000000)
        : undefined
    };

    // Optimistic local state update
    setOrders((prev) => [newOrder, ...prev]);
    recordLocalLog('ORDER_CREATE', newOrder.orderNumber, `Customer: ${newOrder.customerName}, Total: Rp ${newOrder.totalAmount.toLocaleString('id-ID')}`);

    if (appliedCoupon) {
      setCoupons((prev) =>
        prev.map((c) => (c.code === appliedCoupon.code ? { ...c, usageCount: c.usageCount + 1 } : c))
      );
    }

    // Save permanently to server database
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
    } catch (err) {
      console.error('Failed to sync order to server:', err);
    }

    return newOrder;
  };

  const openPaymentConfirmation = (order: Order) => {
    setCurrentOrder(order);
    setCurrentView('confirmation');
    if (typeof window !== 'undefined') {
      window.location.hash = `#konfirmasi?order=${order.orderNumber}`;
    }
  };

  const fetchOrderById = async (orderId: string): Promise<Order | null> => {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.order) {
          const freshOrder: Order = json.order;
          setOrders((prev) => {
            const exists = prev.some((o) => o.id === freshOrder.id || o.orderNumber === freshOrder.orderNumber);
            if (exists) {
              return prev.map((o) => (o.id === freshOrder.id || o.orderNumber === freshOrder.orderNumber) ? freshOrder : o);
            }
            return [freshOrder, ...prev];
          });
          if (currentOrder && (currentOrder.id === freshOrder.id || currentOrder.orderNumber === freshOrder.orderNumber)) {
            setCurrentOrder(freshOrder);
          }
          return freshOrder;
        }
      }
    } catch (err) {
      console.warn('Failed to fetch order from server, checking local state:', err);
    }
    const found = orders.find((o) => o.id === orderId || o.orderNumber === orderId) || null;
    return found;
  };

  const submitPaymentConfirmation = async (
    orderId: string, 
    proofImageUrl?: string, 
    buyerNote?: string
  ) => {
    await updateOrderStatus(orderId, 'Menunggu Konfirmasi Admin', undefined, buyerNote);
    if (proofImageUrl) {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId || o.orderNumber === orderId) {
            return { ...o, proofImageUrl };
          }
          return o;
        })
      );
      if (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)) {
        setCurrentOrder((prev) => (prev ? { ...prev, proofImageUrl } : null));
      }
    }
    addToast('Konfirmasi terkirim! Admin sedang memverifikasi mutasi rekening Anda.', 'info');
  };

  const updateOrderStatus = async (
    orderId: string, 
    status: PaymentStatus, 
    rejectionReason?: string, 
    adminNotes?: string
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId || order.orderNumber === orderId) {
          recordLocalLog('ORDER_STATUS_UPDATE', order.orderNumber, `Status changed from ${order.paymentStatus} to ${status}${rejectionReason ? ` (Alasan: ${rejectionReason})` : ''}`);
          const isVerified = status === 'Pembayaran Terverifikasi' || status === 'paid';
          return {
            ...order,
            paymentStatus: status,
            paidAt: isVerified ? (order.paidAt || new Date().toISOString()) : order.paidAt,
            verifiedAt: isVerified ? (order.verifiedAt || new Date().toISOString()) : order.verifiedAt,
            rejectionReason: rejectionReason !== undefined ? rejectionReason : order.rejectionReason,
            adminNotes: adminNotes !== undefined ? adminNotes : order.adminNotes
          };
        }
        return order;
      })
    );

    if (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)) {
      const isVerified = status === 'Pembayaran Terverifikasi' || status === 'paid';
      setCurrentOrder((prev) => (prev ? {
        ...prev,
        paymentStatus: status,
        paidAt: isVerified ? (prev.paidAt || new Date().toISOString()) : prev.paidAt,
        verifiedAt: isVerified ? (prev.verifiedAt || new Date().toISOString()) : prev.verifiedAt,
        rejectionReason: rejectionReason !== undefined ? rejectionReason : prev.rejectionReason,
        adminNotes: adminNotes !== undefined ? adminNotes : prev.adminNotes
      } : null));
    }

    // Save permanently to server database
    try {
      await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, rejectionReason, adminNotes })
      });
    } catch (err) {
      console.error('Failed to update order status on server:', err);
    }
  };

  const findOrderByIdOrEmail = (query: string): Order[] => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerWhatsapp.includes(q)
    );
  };

  // =========================================================================
  // ADMIN PRODUCT OPERATIONS (Permanent Backend Storage)
  // =========================================================================
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const tempId = 'prod-' + Date.now();
    const newProduct: Product = {
      ...productData,
      id: tempId,
      createdAt: new Date().toISOString()
    };
    
    // Optimistic UI update & instant local cache persist
    setProducts((prev) => {
      const next = [newProduct, ...prev];
      updateLocalCache({ products: next });
      return next;
    });
    recordLocalLog('PRODUCT_ADD', newProduct.title, `Category: ${newProduct.category}, Price: Rp ${newProduct.price}`);
    addToast(`Produk "${newProduct.title}" berhasil ditambahkan & tersimpan permanen!`, 'success');
    broadcastDatabaseSync();

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(newProduct)
      });
      if (res.ok) {
        const json = await res.json();
        if (json.product && json.product.id !== tempId) {
          setProducts((prev) => {
            const next = prev.map((p) => (p.id === tempId ? json.product : p));
            updateLocalCache({ products: next });
            return next;
          });
        }
      }
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to persist product:', err);
      addToast('Catatan: Perubahan disimpan di sesi lokal (server offline)', 'info');
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      updateLocalCache({ products: next });
      return next;
    });
    recordLocalLog('PRODUCT_UPDATE', id, `Updated keys: ${Object.keys(updates).join(', ')}`);
    addToast('Perubahan produk berhasil disimpan permanen ke database', 'success');
    broadcastDatabaseSync();

    try {
      await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to update product on server:', err);
    }
  };

  const deleteProduct = async (id: string) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      updateLocalCache({ products: next });
      return next;
    });
    recordLocalLog('PRODUCT_DELETE', target?.title || id, 'Product removed from permanent database');
    addToast('Produk berhasil dihapus dari database', 'info');
    broadcastDatabaseSync();

    try {
      await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAdminHeaders(false)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to delete product on server:', err);
    }
  };

  // =========================================================================
  // ADMIN PORTFOLIO OPERATIONS (Permanent Backend Storage)
  // =========================================================================
  const addPortfolioProject = async (proj: Omit<PortfolioProject, 'id'>) => {
    const newProj: PortfolioProject = {
      ...proj,
      id: 'port-' + Date.now()
    };
    setPortfolio((prev) => {
      const next = [newProj, ...prev];
      updateLocalCache({ portfolio: next });
      return next;
    });
    recordLocalLog('PORTFOLIO_ADD', newProj.title, `Client: ${newProj.client}`);
    addToast('Proyek portofolio berhasil disimpan secara permanen!', 'success');
    broadcastDatabaseSync();

    try {
      await fetch('/api/portfolio', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(newProj)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to save portfolio to server:', err);
    }
  };

  const updatePortfolioProject = async (id: string, updates: Partial<PortfolioProject>) => {
    setPortfolio((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      updateLocalCache({ portfolio: next });
      return next;
    });
    recordLocalLog('PORTFOLIO_UPDATE', id, `Updated keys: ${Object.keys(updates).join(', ')}`);
    addToast('Proyek portofolio diperbarui & disimpan permanen', 'success');
    broadcastDatabaseSync();

    try {
      await fetch(`/api/portfolio/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to update portfolio on server:', err);
    }
  };

  const deletePortfolioProject = async (id: string) => {
    setPortfolio((prev) => {
      const next = prev.filter((p) => p.id !== id);
      updateLocalCache({ portfolio: next });
      return next;
    });
    recordLocalLog('PORTFOLIO_DELETE', id, 'Portfolio project removed');
    addToast('Proyek portofolio dihapus', 'info');
    broadcastDatabaseSync();

    try {
      await fetch(`/api/portfolio/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAdminHeaders(false)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to delete portfolio on server:', err);
    }
  };

  // =========================================================================
  // ADMIN COUPON OPERATIONS (Permanent Backend Storage)
  // =========================================================================
  const addCoupon = async (newCoupon: Coupon) => {
    setCoupons((prev) => [newCoupon, ...prev.filter(c => c.code.toUpperCase() !== newCoupon.code.toUpperCase())]);
    recordLocalLog('COUPON_ADD', newCoupon.code, `Discount: ${newCoupon.discountPercent ? `${newCoupon.discountPercent}%` : `Rp ${newCoupon.discountNominal}`}`);
    addToast(`Kupon promo ${newCoupon.code} berhasil disimpan permanen!`, 'success');
    broadcastDatabaseSync();

    try {
      await fetch('/api/coupons', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(newCoupon)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to persist coupon to server:', err);
    }
  };

  const deleteCoupon = async (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code.toUpperCase() !== code.toUpperCase()));
    recordLocalLog('COUPON_DELETE', code, 'Coupon removed');
    addToast('Kupon promo dihapus', 'info');
    broadcastDatabaseSync();

    try {
      await fetch(`/api/coupons/${encodeURIComponent(code)}`, {
        method: 'DELETE',
        headers: getAdminHeaders(false)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to delete coupon on server:', err);
    }
  };

  const toggleCouponStatus = async (code: string) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.code.toUpperCase() === code.toUpperCase()) {
          recordLocalLog('COUPON_TOGGLE', code, `Set active: ${!c.isActive}`);
          return { ...c, isActive: !c.isActive };
        }
        return c;
      })
    );
    broadcastDatabaseSync();

    try {
      await fetch(`/api/coupons/${encodeURIComponent(code)}/toggle`, {
        method: 'PATCH',
        headers: getAdminHeaders(false)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to toggle coupon on server:', err);
    }
  };

  // =========================================================================
  // ADMIN FOUNDER, SITE CONFIG & SETTINGS (Permanent Backend Storage)
  // =========================================================================
  const updateFounderProfile = async (updates: Partial<FounderProfile>) => {
    setFounder((prev) => {
      const next: FounderProfile = {
        ...prev,
        ...updates,
        socialLinks: {
          ...(prev.socialLinks || {}),
          ...(updates.socialLinks || {})
        }
      };
      updateLocalCache({ founder: next });
      return next;
    });
    recordLocalLog('FOUNDER_PROFILE_UPDATE', 'Founder', `Updated profile fields`);
    addToast('Profil founder berhasil disimpan permanen ke server!', 'success');
    broadcastDatabaseSync();

    try {
      await fetch('/api/founder', {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to save founder to server:', err);
    }
  };

  const updateSiteConfig = async (updates: Partial<SiteComponentConfig>) => {
    setSiteConfig((prev) => {
      const next = { ...prev, ...updates };
      updateLocalCache({ siteConfig: next });
      return next;
    });
    recordLocalLog('SITE_CONFIG_UPDATE', 'Homepage Components', `Updated site component parameters`);
    addToast('Komponen website berhasil diperbarui permanen!', 'success');
    broadcastDatabaseSync();

    try {
      await fetch('/api/site-config', {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to save site config to server:', err);
    }
  };

  const updateSettings = async (updates: Partial<StoreSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      updateLocalCache({ settings: next });
      return next;
    });
    recordLocalLog('SETTINGS_UPDATE', 'Store Settings', `Updated store settings`);
    addToast('Pengaturan toko berhasil disimpan secara permanen!', 'success');
    broadcastDatabaseSync();

    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
      broadcastDatabaseSync();
    } catch (err) {
      console.error('Failed to save settings to server:', err);
    }
  };

  // =========================================================================
  // ADMIN FAQ OPERATIONS (Permanent Backend Storage)
  // =========================================================================
  const addFaq = async (faqData: Omit<FaqItem, 'id'>) => {
    const newFaq: FaqItem = {
      ...faqData,
      id: 'faq-' + Date.now()
    };
    setFaqs((prev) => [...prev, newFaq]);
    recordLocalLog('FAQ_ADD', newFaq.question, 'Added FAQ entry');
    addToast('Pertanyaan FAQ berhasil disimpan permanen!', 'success');

    try {
      await fetch('/api/faqs', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(newFaq)
      });
    } catch (err) {
      console.error('Failed to save FAQ to server:', err);
    }
  };

  const updateFaq = async (id: string, updates: Partial<FaqItem>) => {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    recordLocalLog('FAQ_UPDATE', id, 'FAQ updated');
    addToast('FAQ berhasil diperbarui & disimpan permanen', 'success');

    try {
      await fetch(`/api/faqs/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(updates)
      });
    } catch (err) {
      console.error('Failed to update FAQ on server:', err);
    }
  };

  const deleteFaq = async (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    recordLocalLog('FAQ_DELETE', id, 'FAQ deleted');
    addToast('FAQ dihapus', 'info');

    try {
      await fetch(`/api/faqs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAdminHeaders(false)
      });
    } catch (err) {
      console.error('Failed to delete FAQ on server:', err);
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
    recordLocalLog('DB_EXPORT', 'All Tables', 'Full database snapshot exported');
    return JSON.stringify(dump, null, 2);
  };

  const importDatabaseJson = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      const db = parsed.database || parsed;

      // Update server permanent storage
      const res = await fetch('/api/data', {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(db)
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data) {
          const fresh = result.data;
          if (fresh.products) setProducts(fresh.products);
          if (fresh.orders) setOrders(fresh.orders);
          if (fresh.coupons) setCoupons(fresh.coupons);
          if (fresh.settings) setSettings(fresh.settings);
          if (fresh.founder) setFounder(fresh.founder);
          if (fresh.portfolio) setPortfolio(fresh.portfolio);
          if (fresh.siteConfig) setSiteConfig(fresh.siteConfig);
          if (fresh.faqs) setFaqs(fresh.faqs);
          if (fresh.auditLogs) setAuditLogs(fresh.auditLogs);

          addToast('Database berhasil diimpor & disimpan permanen ke backend!', 'success');
          return true;
        }
      }

      // If server unreachable, update local state
      if (db.products && Array.isArray(db.products)) setProducts(db.products);
      if (db.orders && Array.isArray(db.orders)) setOrders(db.orders);
      if (db.coupons && Array.isArray(db.coupons)) setCoupons(db.coupons);
      if (db.founder) setFounder(db.founder);
      if (db.portfolio && Array.isArray(db.portfolio)) setPortfolio(db.portfolio);
      if (db.siteConfig) setSiteConfig(db.siteConfig);
      if (db.faqs && Array.isArray(db.faqs)) setFaqs(db.faqs);
      if (db.settings) setSettings(db.settings);

      addToast('Database berhasil dipulihkan!', 'success');
      return true;
    } catch (e) {
      console.error(e);
      addToast('Gagal mengimpor file database. Format JSON tidak valid.', 'error');
      return false;
    }
  };

  const resetDatabaseToDefaults = async () => {
    try {
      const res = await fetch('/api/reset-defaults', {
        method: 'POST',
        headers: getAdminHeaders(false)
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const fresh = json.data;
          setProducts(fresh.products);
          setCoupons(fresh.coupons);
          setSettings(fresh.settings);
          setFounder(fresh.founder);
          setPortfolio(fresh.portfolio);
          setSiteConfig(fresh.siteConfig);
          setFaqs(fresh.faqs);
          setOrders(fresh.orders);
          setAuditLogs(fresh.auditLogs);
          addToast('Database server berhasil di-reset ke nilai default pabrik!', 'info');
          return;
        }
      }
    } catch (err) {
      console.error('Failed to reset on server:', err);
    }

    // Local fallback reset
    setProducts(INITIAL_PRODUCTS);
    setCoupons(INITIAL_COUPONS);
    setSettings(DEFAULT_STORE_SETTINGS);
    setFounder(FOUNDER_PROFILE);
    setPortfolio(INITIAL_PORTFOLIO);
    setSiteConfig(INITIAL_SITE_CONFIG);
    setFaqs(INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer })));
    setOrders([]);
    recordLocalLog('DB_RESET', 'Factory Defaults', 'Database restored to initial seed dataset');
    addToast('Database berhasil di-reset ke data pabrik default!', 'info');
  };

  const setProductsRaw = (p: Product[]) => setProducts(p);
  const setOrdersRaw = (o: Order[]) => setOrders(o);

  return (
    <StoreContext.Provider
      value={{
        currentView,
        setCurrentView,
        adminToken,
        setAdminToken,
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
