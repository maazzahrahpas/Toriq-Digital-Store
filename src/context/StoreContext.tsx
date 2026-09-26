import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, 
  CartItem, 
  Order, 
  Coupon, 
  Review, 
  StoreSettings, 
  ProductCategory, 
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
  // Page Routing (Dedicated view: store vs full-page admin)
  currentView: 'store' | 'admin';
  setCurrentView: (view: 'store' | 'admin') => void;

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
  updateOrderStatus: (orderId: string, status: PaymentStatus) => void;
  findOrderByIdOrEmail: (query: string) => Order[];

  // Admin Product Operations
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Admin Portfolio Operations
  addPortfolioProject: (proj: Omit<PortfolioProject, 'id'>) => void;
  updatePortfolioProject: (id: string, updates: Partial<PortfolioProject>) => void;
  deletePortfolioProject: (id: string) => void;

  // Admin Coupon Operations
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  toggleCouponStatus: (code: string) => void;

  // Admin Site Component & FAQ Operations
  updateFounderProfile: (updates: Partial<FounderProfile>) => void;
  updateSiteConfig: (updates: Partial<SiteComponentConfig>) => void;
  addFaq: (faq: Omit<FaqItem, 'id'>) => void;
  updateFaq: (id: string, updates: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;

  // Admin Database Operations
  exportDatabaseJson: () => string;
  importDatabaseJson: (jsonString: string) => boolean;
  resetDatabaseToDefaults: () => void;
  setProductsRaw: (products: Product[]) => void;
  setOrdersRaw: (orders: Order[]) => void;

  // Settings
  updateSettings: (updates: Partial<StoreSettings>) => void;

  // Notifications
  addToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  removeToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Page Routing: 'store' vs dedicated 'admin'
  const [currentView, setCurrentView] = useState<'store' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const search = window.location.search;
      if (path.includes('admin') || hash === '#admin' || search.includes('view=admin')) {
        return 'admin';
      }
    }
    return 'store';
  });

  // Sync hash/URL with currentView
  useEffect(() => {
    if (currentView === 'admin') {
      window.location.hash = '#admin';
    } else if (window.location.hash === '#admin') {
      window.location.hash = '';
    }
  }, [currentView]);

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('toriq_products');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_PRODUCTS;
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('toriq_cart');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('toriq_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  // Coupons
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('toriq_coupons');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_COUPONS;
  });

  // Reviews
  const [reviews] = useState<Review[]>(INITIAL_REVIEWS);

  // Settings
  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('toriq_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return DEFAULT_STORE_SETTINGS;
  });

  // Founder Profile
  const [founder, setFounder] = useState<FounderProfile>(() => {
    const saved = localStorage.getItem('toriq_founder');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return FOUNDER_PROFILE;
  });

  // Portfolio
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(() => {
    const saved = localStorage.getItem('toriq_portfolio');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_PORTFOLIO;
  });

  // Site Component Config
  const [siteConfig, setSiteConfig] = useState<SiteComponentConfig>(() => {
    const saved = localStorage.getItem('toriq_site_config');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_SITE_CONFIG;
  });

  // FAQs
  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    const saved = localStorage.getItem('toriq_faqs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer }));
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('toriq_audit_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_AUDIT_LOGS;
  });

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('terbaru');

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

  const addAuditLog = (action: string, target: string, details: string) => {
    const log: AuditLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      action,
      target,
      details
    };
    setAuditLogs((prev) => [log, ...prev.slice(0, 99)]);
  };

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('toriq_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('toriq_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('toriq_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('toriq_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('toriq_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('toriq_founder', JSON.stringify(founder));
  }, [founder]);

  useEffect(() => {
    localStorage.setItem('toriq_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('toriq_site_config', JSON.stringify(siteConfig));
  }, [siteConfig]);

  useEffect(() => {
    localStorage.setItem('toriq_faqs', JSON.stringify(faqs));
  }, [faqs]);

  useEffect(() => {
    localStorage.setItem('toriq_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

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

  // Order creation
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
      paymentStatus: 'pending',
      createdAt: new Date().toISOString(),
      qrisData: buyerData.paymentMethod === 'qris' || buyerData.paymentMethod === 'gopay' ? {
        qrString: `00020101021226670014ID.LINKAJA.WWW01189360091800000000000215${orderNumber}5204581253033605406${cartTotal}5802ID5919TORIQ DIGITAL STORE6007JAKARTA6304`,
        expiredAt: new Date(Date.now() + 15 * 60 * 1000).toISOString()
      } : undefined,
      vaNumber: buyerData.paymentMethod.includes('va') 
        ? '8801' + Math.floor(1000000000 + Math.random() * 9000000000)
        : undefined
    };

    setOrders((prev) => [newOrder, ...prev]);
    addAuditLog('ORDER_CREATE', newOrder.orderNumber, `Customer: ${newOrder.customerName}, Total: Rp ${newOrder.totalAmount.toLocaleString('id-ID')}`);

    // Update coupon usage count if used
    if (appliedCoupon) {
      setCoupons((prev) =>
        prev.map((c) => (c.code === appliedCoupon.code ? { ...c, usageCount: c.usageCount + 1 } : c))
      );
    }

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId || order.orderNumber === orderId) {
          addAuditLog('ORDER_STATUS_UPDATE', order.orderNumber, `Status changed from ${order.paymentStatus} to ${status}`);
          return {
            ...order,
            paymentStatus: status,
            paidAt: status === 'paid' ? new Date().toISOString() : order.paidAt
          };
        }
        return order;
      })
    );

    // If active current order matches, update it too
    if (currentOrder && (currentOrder.id === orderId || currentOrder.orderNumber === orderId)) {
      setCurrentOrder((prev) => (prev ? {
        ...prev,
        paymentStatus: status,
        paidAt: status === 'paid' ? new Date().toISOString() : prev.paidAt
      } : null));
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

  // Admin Product Operations
  const addProduct = (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: 'prod-' + Date.now(),
      createdAt: new Date().toISOString()
    };
    setProducts((prev) => [newProduct, ...prev]);
    addAuditLog('PRODUCT_ADD', newProduct.title, `Category: ${newProduct.category}, Price: Rp ${newProduct.price}`);
    addToast(`Produk "${newProduct.title}" berhasil ditambahkan!`, 'success');
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    addAuditLog('PRODUCT_UPDATE', id, `Updated keys: ${Object.keys(updates).join(', ')}`);
    addToast('Perubahan produk berhasil disimpan', 'success');
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    addAuditLog('PRODUCT_DELETE', target?.title || id, 'Product removed from catalog');
    addToast('Produk berhasil dihapus', 'info');
  };

  // Admin Portfolio Operations
  const addPortfolioProject = (proj: Omit<PortfolioProject, 'id'>) => {
    const newProj: PortfolioProject = {
      ...proj,
      id: 'port-' + Date.now()
    };
    setPortfolio((prev) => [newProj, ...prev]);
    addAuditLog('PORTFOLIO_ADD', newProj.title, `Client: ${newProj.client}`);
    addToast('Proyek portofolio berhasil ditambahkan!', 'success');
  };

  const updatePortfolioProject = (id: string, updates: Partial<PortfolioProject>) => {
    setPortfolio((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    addAuditLog('PORTFOLIO_UPDATE', id, `Updated keys: ${Object.keys(updates).join(', ')}`);
    addToast('Proyek portofolio diperbarui', 'success');
  };

  const deletePortfolioProject = (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
    addAuditLog('PORTFOLIO_DELETE', id, 'Portfolio project removed');
    addToast('Proyek portofolio dihapus', 'info');
  };

  // Admin Coupon Operations
  const addCoupon = (newCoupon: Coupon) => {
    setCoupons((prev) => [newCoupon, ...prev]);
    addAuditLog('COUPON_ADD', newCoupon.code, `Discount: ${newCoupon.discountPercent ? `${newCoupon.discountPercent}%` : `Rp ${newCoupon.discountNominal}`}`);
    addToast(`Kupon promo ${newCoupon.code} berhasil dibuat`, 'success');
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
    addAuditLog('COUPON_DELETE', code, 'Coupon removed');
    addToast('Kupon promo dihapus', 'info');
  };

  const toggleCouponStatus = (code: string) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.code === code) {
          addAuditLog('COUPON_TOGGLE', code, `Set active: ${!c.isActive}`);
          return { ...c, isActive: !c.isActive };
        }
        return c;
      })
    );
  };

  // Admin Founder & Site Config
  const updateFounderProfile = (updates: Partial<FounderProfile>) => {
    setFounder((prev) => ({ ...prev, ...updates }));
    addAuditLog('FOUNDER_PROFILE_UPDATE', 'Founder', `Updated profile fields`);
    addToast('Profil dan portofolio founder berhasil disimpan', 'success');
  };

  const updateSiteConfig = (updates: Partial<SiteComponentConfig>) => {
    setSiteConfig((prev) => ({ ...prev, ...updates }));
    addAuditLog('SITE_CONFIG_UPDATE', 'Homepage Components', `Updated site component parameters`);
    addToast('Komponen website berhasil diperbarui', 'success');
  };

  // Admin FAQ Operations
  const addFaq = (faqData: Omit<FaqItem, 'id'>) => {
    const newFaq: FaqItem = {
      ...faqData,
      id: 'faq-' + Date.now()
    };
    setFaqs((prev) => [...prev, newFaq]);
    addAuditLog('FAQ_ADD', newFaq.question, 'Added FAQ entry');
    addToast('Pertanyaan FAQ berhasil ditambahkan', 'success');
  };

  const updateFaq = (id: string, updates: Partial<FaqItem>) => {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    addAuditLog('FAQ_UPDATE', id, 'FAQ updated');
    addToast('FAQ berhasil diperbarui', 'success');
  };

  const deleteFaq = (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    addAuditLog('FAQ_DELETE', id, 'FAQ deleted');
    addToast('FAQ dihapus', 'info');
  };

  // Admin Database Studio Operations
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
    addAuditLog('DB_EXPORT', 'All Tables', 'Full database snapshot exported');
    return JSON.stringify(dump, null, 2);
  };

  const importDatabaseJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      const db = parsed.database || parsed;

      if (db.products && Array.isArray(db.products)) setProducts(db.products);
      if (db.orders && Array.isArray(db.orders)) setOrders(db.orders);
      if (db.coupons && Array.isArray(db.coupons)) setCoupons(db.coupons);
      if (db.founder) setFounder(db.founder);
      if (db.portfolio && Array.isArray(db.portfolio)) setPortfolio(db.portfolio);
      if (db.siteConfig) setSiteConfig(db.siteConfig);
      if (db.faqs && Array.isArray(db.faqs)) setFaqs(db.faqs);
      if (db.settings) setSettings(db.settings);

      addAuditLog('DB_IMPORT', 'All Tables', 'Full database imported from JSON backup');
      addToast('Database berhasil dipulihkan dari file backup JSON!', 'success');
      return true;
    } catch (e) {
      console.error(e);
      addToast('Gagal mengimpor file database. Format JSON tidak valid.', 'error');
      return false;
    }
  };

  const resetDatabaseToDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setCoupons(INITIAL_COUPONS);
    setSettings(DEFAULT_STORE_SETTINGS);
    setFounder(FOUNDER_PROFILE);
    setPortfolio(INITIAL_PORTFOLIO);
    setSiteConfig(INITIAL_SITE_CONFIG);
    setFaqs(INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer })));
    setOrders([]);
    addAuditLog('DB_RESET', 'Factory Defaults', 'Database restored to initial seed dataset');
    addToast('Database berhasil di-reset ke data pabrik default!', 'info');
  };

  const setProductsRaw = (p: Product[]) => setProducts(p);
  const setOrdersRaw = (o: Order[]) => setOrders(o);

  const updateSettings = (updates: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    addAuditLog('SETTINGS_UPDATE', 'Store Settings', `Updated settings`);
    addToast('Pengaturan toko berhasil diperbarui', 'success');
  };

  return (
    <StoreContext.Provider
      value={{
        currentView,
        setCurrentView,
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
