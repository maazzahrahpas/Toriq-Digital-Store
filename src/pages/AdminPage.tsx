import React, { useState } from 'react';
import { 
  Lock, 
  LayoutDashboard, 
  Database, 
  Layers, 
  Package, 
  ShoppingBag, 
  Briefcase, 
  Tag, 
  HelpCircle, 
  Settings, 
  FileText, 
  LogOut, 
  ArrowLeft, 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  Download, 
  Upload, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  ExternalLink, 
  Search, 
  Server,
  Terminal,
  Eye,
  EyeOff,
  X,
  XCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR, slugify, normalizeOrderStatus, getOrderStatusBadgeInfo, buildWhatsAppLink } from '../lib/utils';
import { 
  Product, 
  ProductCategory, 
  ProductBadge, 
  DeliveryMethod, 
  PaymentStatus, 
  PortfolioProject
} from '../types';
import { ImageUploadField } from '../components/ImageUploadField';
import { GalleryUploadField } from '../components/GalleryUploadField';

const PRODUCT_IMAGE_PRESETS = [
  { label: 'Website Sekolah', url: '/images/product_website_school_1790414745509.jpg' },
  { label: 'Game Edukasi PAUD', url: '/images/product_game_edu_1790414761452.jpg' },
  { label: 'Template Canva Guru', url: '/images/product_canva_teach_1790414780226.jpg' },
  { label: 'Template PPT Presentasi', url: '/images/product_ppt_deck_1790414793667.jpg' },
  { label: 'Hero Digital Showcase', url: '/images/hero_digital_showcase_1790414729855.jpg' }
];

const FOUNDER_PHOTO_PRESETS = [
  { label: 'Foto Toriq Resmi (Jas)', url: '/images/founder_toriq_profile_1790415750455.jpg' }
];

export const AdminPage: React.FC = () => {
  const {
    setCurrentView,
    adminToken,
    setAdminToken,
    products,
    orders,
    coupons,
    settings,
    founder,
    portfolio,
    siteConfig,
    faqs,
    auditLogs,
    addProduct,
    updateProduct,
    deleteProduct,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    updateOrderStatus,
    addCoupon,
    deleteCoupon,
    toggleCouponStatus,
    updateFounderProfile,
    updateSiteConfig,
    addFaq,
    deleteFaq,
    exportDatabaseJson,
    importDatabaseJson,
    resetDatabaseToDefaults,
    updateSettings,
    openPaymentConfirmation,
    addToast
  } = useStore();

  // Order Management Filter & Modal State
  const [orderFilter, setOrderFilter] = useState<'all' | 'menunggu_admin' | 'menunggu_bayar' | 'terverifikasi' | 'ditolak'>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [rejectOrderModal, setRejectOrderModal] = useState<{
    isOpen: boolean;
    orderId: string;
    orderNumber: string;
    reason: string;
  }>({
    isOpen: false,
    orderId: '',
    orderNumber: '',
    reason: 'Dana belum masuk ke mutasi rekening bank setelah 24 jam'
  });
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  // Authentication State (In-memory Bearer token, never persisted in localStorage/sessionStorage)
  const isAuthenticated = Boolean(adminToken);
  const [authMode, setAuthMode] = useState<'checking' | 'env' | 'claimed' | 'unclaimed'>('checking');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const fetchAuthStatus = React.useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status');
      const rawText = await res.text();
      const json = rawText ? JSON.parse(rawText) : {};
      if (json?.mode === 'env' || json?.mode === 'claimed' || json?.mode === 'unclaimed') {
        setAuthMode(json.mode);
      } else {
        setAuthMode('env');
      }
    } catch {
      setAuthMode('env');
    }
  }, []);

  React.useEffect(() => {
    if (isAuthenticated) return;
    fetchAuthStatus();
    const handleFocus = () => {
      fetchAuthStatus();
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, fetchAuthStatus]);

  // Active Console Section
  const [activeSection, setActiveSection] = useState<
    'dashboard' | 'database' | 'components' | 'products' | 'orders' | 'portfolio' | 'coupons' | 'faqs' | 'settings' | 'logs'
  >('dashboard');

  // Database Studio active table tab
  const [selectedDbTable, setSelectedDbTable] = useState<'products' | 'orders' | 'coupons' | 'portfolio' | 'faqs' | 'logs'>('products');
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [jsonImportText, setJsonImportText] = useState('');
  const [showJsonImportModal, setShowJsonImportModal] = useState(false);

  // Product Form Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    title: '',
    category: 'website' as ProductCategory,
    badge: 'Baru' as ProductBadge,
    shortDescription: '',
    fullDescription: '',
    price: 150000,
    promoPrice: 99000,
    thumbnail: '/images/product_website_school_1790414745509.jpg',
    gallery: ['/images/product_website_school_1790414745509.jpg'] as string[],
    deliveryMethod: 'zip' as DeliveryMethod,
    downloadUrl: 'https://drive.google.com/file/d/demo/view',
    demoUrl: '',
    featuresText: 'Akses selamanya\nUpdate gratis berkala\nPanduan PDF langkah demi langkah',
    benefitsText: 'Mudah dipasang\nHemat waktu\nDesain profesional',
    status: 'published' as 'published' | 'draft'
  });

  // Portfolio Form Modal
  const [isPortfolioModalOpen, setIsPortfolioModalOpen] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [portfolioForm, setPortfolioForm] = useState({
    title: '',
    category: 'Web App' as PortfolioProject['category'],
    client: '',
    year: '2026',
    description: '',
    impact: '',
    techStackText: 'Next.js, TypeScript, Tailwind CSS, PostgreSQL',
    image: '/images/product_website_school_1790414745509.jpg',
    liveUrl: '',
    featured: true
  });

  // Site Component Live State
  const [componentForm, setComponentForm] = useState({ ...siteConfig });
  const [founderForm, setFounderForm] = useState({
    name: founder?.name || '',
    role: founder?.role || '',
    tagline: founder?.tagline || '',
    photo: founder?.photo || '',
    bio: founder?.bio || '',
    experienceYears: founder?.experienceYears || 7,
    completedProjects: founder?.completedProjects || 140,
    clientSatisfaction: founder?.clientSatisfaction || 99.4,
    skillsText: (founder?.skills || []).join('\n'),
    certificationsText: (founder?.certifications || []).join('\n'),
    socialLinkedin: founder?.socialLinks?.linkedin || '',
    socialGithub: founder?.socialLinks?.github || '',
    socialInstagram: founder?.socialLinks?.instagram || '',
    socialWhatsapp: founder?.socialLinks?.whatsapp || '',
    socialEmail: founder?.socialLinks?.email || ''
  });
  const [settingsForm, setSettingsForm] = useState({ ...settings });

  // Sync internal forms whenever authoritative server database changes
  React.useEffect(() => {
    setComponentForm({ ...siteConfig });
  }, [siteConfig]);

  React.useEffect(() => {
    setFounderForm({
      name: founder?.name || '',
      role: founder?.role || '',
      tagline: founder?.tagline || '',
      photo: founder?.photo || '',
      bio: founder?.bio || '',
      experienceYears: founder?.experienceYears || 7,
      completedProjects: founder?.completedProjects || 140,
      clientSatisfaction: founder?.clientSatisfaction || 99.4,
      skillsText: (founder?.skills || []).join('\n'),
      certificationsText: (founder?.certifications || []).join('\n'),
      socialLinkedin: founder?.socialLinks?.linkedin || '',
      socialGithub: founder?.socialLinks?.github || '',
      socialInstagram: founder?.socialLinks?.instagram || '',
      socialWhatsapp: founder?.socialLinks?.whatsapp || '',
      socialEmail: founder?.socialLinks?.email || ''
    });
  }, [founder]);

  React.useEffect(() => {
    setSettingsForm({ ...settings });
  }, [settings]);

  // FAQ Modal
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });

  // Coupon Modal
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: 15, minPurchase: 50000, validUntil: '2026-12-31' });

  // Handle Sign In (verified strictly on server)
  const submitLoginRequest = async (passwordToVerify: string) => {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: passwordToVerify })
    });
    const rawText = await res.text();
    let json: { success?: boolean; token?: string; error?: string } = {};
    try {
      json = rawText ? JSON.parse(rawText) : {};
    } catch {
      json = {};
    }

    if (res.ok && json.success && json.token) {
      setAdminToken(json.token);
      setPasscode('');
      setConfirmPasscode('');
      setAuthError('');
      addToast('Selamat datang di Panel Manajemen Toriq Digital Store', 'success');
      return;
    }

    if (res.status === 400 && json.error?.includes('belum diatur')) {
      setAuthMode('unclaimed');
    }
    const plainHint =
      !json.error && rawText && !rawText.trim().startsWith('<')
        ? ` (${rawText.trim().slice(0, 120)})`
        : '';
    setAuthError(
      json.error ||
        (res.status >= 500
          ? `Server autentikasi bermasalah (HTTP ${res.status})${plainHint}.`
          : 'Kata sandi salah. Silakan periksa kembali kata sandi Anda.')
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setAuthError('Masukkan kata sandi terlebih dahulu.');
      return;
    }
    setIsAuthSubmitting(true);
    setAuthError('');
    try {
      await submitLoginRequest(passcode);
    } catch {
      setAuthError('Gagal menghubungi server autentikasi. Coba beberapa saat lagi.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  // Handle First-Run Admin Password Setup (only when server passcode is not yet configured)
  const handleInitialSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 6) {
      setAuthError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setIsAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode })
      });
      const rawText = await res.text();
      let json: { success?: boolean; token?: string; error?: string } = {};
      try {
        json = rawText ? JSON.parse(rawText) : {};
      } catch {
        json = {};
      }

      if (res.ok && json.success && json.token) {
        setAdminToken(json.token);
        setPasscode('');
        setConfirmPasscode('');
        setAuthError('');
        addToast('Kata sandi admin berhasil dibuat & sesi aktif!', 'success');
      } else if (res.status === 409) {
        // ADMIN_PASSCODE was configured while this tab was open — switch to login and verify
        await fetchAuthStatus();
        await submitLoginRequest(passcode);
      } else {
        setAuthError(json.error || 'Gagal menyimpan kata sandi administrator.');
      }
    } catch {
      setAuthError('Gagal menghubungi server autentikasi. Coba beberapa saat lagi.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setPasscode('');
    setConfirmPasscode('');
    addToast('Sesi admin telah ditutup', 'info');
  };

  // Stats Calculations
  const verifiedOrders = orders.filter((o) => {
    const s = normalizeOrderStatus(o.paymentStatus);
    return s === 'Pembayaran Terverifikasi' || s === 'Selesai';
  });

  const totalRevenue = verifiedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingAdminOrders = orders.filter((o) => normalizeOrderStatus(o.paymentStatus) === 'Menunggu Konfirmasi Admin');
  const pendingPaymentOrders = orders.filter((o) => normalizeOrderStatus(o.paymentStatus) === 'Menunggu Pembayaran');
  const rejectedOrders = orders.filter((o) => normalizeOrderStatus(o.paymentStatus) === 'Ditolak');
  const paidOrders = verifiedOrders;
  const pendingOrders = pendingPaymentOrders;

  // Product actions
  const openNewProduct = () => {
    setEditingProductId(null);
    setProductForm({
      title: '',
      category: 'website',
      badge: 'Baru',
      shortDescription: '',
      fullDescription: '',
      price: 150000,
      promoPrice: 99000,
      thumbnail: '/images/product_website_school_1790414745509.jpg',
      gallery: ['/images/product_website_school_1790414745509.jpg'],
      deliveryMethod: 'zip',
      downloadUrl: 'https://drive.google.com/file/d/demo/view',
      demoUrl: '',
      featuresText: 'Akses seumur hidup\nDokumentasi step-by-step lengkap\nDukungan konsultasi teknis WhatsApp',
      benefitsText: 'Langsung pakai\nHemat waktu dan biaya\nDesain modern terstandar',
      status: 'published'
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      title: p.title,
      category: p.category,
      badge: p.badge || 'Pilihan',
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      price: p.price,
      promoPrice: p.promoPrice || p.price,
      thumbnail: p.thumbnail,
      gallery: p.gallery && p.gallery.length > 0 ? p.gallery : [p.thumbnail],
      deliveryMethod: p.deliveryMethod,
      downloadUrl: p.downloadUrl,
      demoUrl: p.demoUrl || '',
      featuresText: p.features.join('\n'),
      benefitsText: p.benefits.join('\n'),
      status: p.status
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title.trim()) {
      addToast('Judul produk wajib diisi', 'error');
      return;
    }

    const features = productForm.featuresText.split('\n').map((s) => s.trim()).filter(Boolean);
    const benefits = productForm.benefitsText.split('\n').map((s) => s.trim()).filter(Boolean);
    const discountPercentage = productForm.promoPrice && productForm.promoPrice < productForm.price
      ? Math.round(((productForm.price - productForm.promoPrice) / productForm.price) * 100)
      : undefined;

    const finalGallery = productForm.gallery && productForm.gallery.length > 0
      ? productForm.gallery
      : [productForm.thumbnail];

    if (editingProductId) {
      updateProduct(editingProductId, {
        title: productForm.title,
        slug: slugify(productForm.title),
        category: productForm.category,
        badge: productForm.badge,
        shortDescription: productForm.shortDescription,
        fullDescription: productForm.fullDescription,
        price: Number(productForm.price),
        promoPrice: Number(productForm.promoPrice),
        discountPercentage,
        thumbnail: productForm.thumbnail,
        gallery: finalGallery,
        deliveryMethod: productForm.deliveryMethod,
        downloadUrl: productForm.downloadUrl,
        demoUrl: productForm.demoUrl,
        features,
        benefits,
        status: productForm.status
      });
    } else {
      addProduct({
        title: productForm.title,
        slug: slugify(productForm.title),
        category: productForm.category,
        badge: productForm.badge,
        shortDescription: productForm.shortDescription,
        fullDescription: productForm.fullDescription,
        price: Number(productForm.price),
        promoPrice: Number(productForm.promoPrice),
        discountPercentage,
        rating: 5.0,
        soldCount: 0,
        thumbnail: productForm.thumbnail,
        gallery: finalGallery,
        deliveryMethod: productForm.deliveryMethod,
        downloadUrl: productForm.downloadUrl,
        demoUrl: productForm.demoUrl,
        features,
        benefits,
        packageContent: ['Berkas Master File Digital', 'Panduan Instalasi & Kustomisasi PDF', 'Lisensi Lifetime'],
        specifications: {
          'Format File': productForm.deliveryMethod.toUpperCase(),
          'Lisensi': 'Commercial / Educational Single-Org License'
        },
        status: productForm.status
      });
    }
    setIsProductModalOpen(false);
  };

  // Portfolio actions
  const openNewPortfolio = () => {
    setEditingPortfolioId(null);
    setPortfolioForm({
      title: '',
      category: 'Web App',
      client: '',
      year: '2026',
      description: '',
      impact: '',
      techStackText: 'React, TypeScript, Tailwind CSS, API',
      image: '/images/product_website_school_1790414745509.jpg',
      liveUrl: '',
      featured: true
    });
    setIsPortfolioModalOpen(true);
  };

  const openEditPortfolio = (proj: PortfolioProject) => {
    setEditingPortfolioId(proj.id);
    setPortfolioForm({
      title: proj.title,
      category: proj.category,
      client: proj.client,
      year: proj.year,
      description: proj.description,
      impact: proj.impact,
      techStackText: proj.techStack.join(', '),
      image: proj.image,
      liveUrl: proj.liveUrl || '',
      featured: proj.featured
    });
    setIsPortfolioModalOpen(true);
  };

  const handleSavePortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioForm.title.trim()) return;

    const techStack = portfolioForm.techStackText.split(',').map((s) => s.trim()).filter(Boolean);

    if (editingPortfolioId) {
      updatePortfolioProject(editingPortfolioId, {
        title: portfolioForm.title,
        category: portfolioForm.category,
        client: portfolioForm.client,
        year: portfolioForm.year,
        description: portfolioForm.description,
        impact: portfolioForm.impact,
        techStack,
        image: portfolioForm.image,
        liveUrl: portfolioForm.liveUrl,
        featured: portfolioForm.featured
      });
    } else {
      addPortfolioProject({
        title: portfolioForm.title,
        category: portfolioForm.category,
        client: portfolioForm.client,
        year: portfolioForm.year,
        description: portfolioForm.description,
        impact: portfolioForm.impact,
        techStack,
        image: portfolioForm.image,
        liveUrl: portfolioForm.liveUrl,
        featured: portfolioForm.featured
      });
    }
    setIsPortfolioModalOpen(false);
  };

  // Save Site Components
  const handleSaveSiteComponents = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteConfig(componentForm);
  };

  // Save Founder Profile
  const handleSaveFounder = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = founderForm.skillsText
      ? founderForm.skillsText.split('\n').map((s) => s.trim()).filter(Boolean)
      : (founder?.skills || []);
    const certifications = founderForm.certificationsText
      ? founderForm.certificationsText.split('\n').map((s) => s.trim()).filter(Boolean)
      : (founder?.certifications || []);

    updateFounderProfile({
      name: founderForm.name,
      role: founderForm.role,
      tagline: founderForm.tagline,
      photo: founderForm.photo,
      bio: founderForm.bio,
      experienceYears: Number(founderForm.experienceYears),
      completedProjects: Number(founderForm.completedProjects),
      clientSatisfaction: Number(founderForm.clientSatisfaction),
      skills,
      certifications,
      socialLinks: {
        linkedin: founderForm.socialLinkedin,
        github: founderForm.socialGithub,
        instagram: founderForm.socialInstagram,
        whatsapp: founderForm.socialWhatsapp,
        email: founderForm.socialEmail
      }
    });
  };

  // Export DB as downloadable JSON
  const handleDownloadDbJson = () => {
    const dataStr = exportDatabaseJson();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `toriq_store_database_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Backup database JSON berhasil diunduh!', 'success');
  };

  // Import DB from JSON
  const handleExecuteImport = async () => {
    if (!jsonImportText.trim()) return;
    const success = await importDatabaseJson(jsonImportText);
    if (success) {
      setShowJsonImportModal(false);
      setJsonImportText('');
    }
  };

  // ==========================================
  // VIEW: AUTHENTICATION SCREEN (FULL PAGE)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col justify-between p-6 selection:bg-emerald-600 selection:text-white">
        
        {/* Top Header */}
        <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-black flex items-center justify-center text-sm shadow-md">
              T
            </div>
            <div>
              <span className="font-mono font-bold tracking-tight text-sm text-neutral-200">
                TORIQ_ENTERPRISE_CONSOLE
              </span>
              <span className="text-[10px] text-neutral-500 block font-mono">
                SECURE ACCESS GATEWAY · v2.4
              </span>
            </div>
          </div>

          <button
            onClick={() => setCurrentView('store')}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-xl text-xs font-semibold border border-neutral-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Website Toko</span>
          </button>
        </div>

        {/* Center Auth Card */}
        <div className="max-w-md w-full mx-auto bg-neutral-900/90 border border-neutral-800 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black tracking-tight text-white">
              {authMode === 'unclaimed'
                ? 'Atur Kata Sandi Administrator'
                : 'Autentikasi Pengelola Sistem'}
            </h1>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {authMode === 'unclaimed'
                ? 'Buat kata sandi administrator pertama untuk mengamankan panel pengelolaan toko.'
                : 'Masuk untuk mengelola basis data, katalog produk, transaksi, dan pengaturan toko.'}
            </p>
          </div>

          {authMode === 'checking' ? (
            <div className="py-8 text-center text-xs font-mono text-neutral-400">
              Memeriksa status keamanan gateway...
            </div>
          ) : authMode === 'unclaimed' ? (
            <form onSubmit={handleInitialSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-400 mb-1.5 uppercase">
                  Kata Sandi Administrator Baru
                </label>
                <div className="relative">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    placeholder="Minimal 6 karakter..."
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      setAuthError('');
                    }}
                    className="w-full pl-4 pr-11 py-3 bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl text-sm font-mono text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer"
                    aria-label={showPasscode ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-400 mb-1.5 uppercase">
                  Konfirmasi Kata Sandi
                </label>
                <input
                  type={showPasscode ? 'text' : 'password'}
                  placeholder="Ulangi kata sandi..."
                  value={confirmPasscode}
                  onChange={(e) => {
                    setConfirmPasscode(e.target.value);
                    setAuthError('');
                  }}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl text-sm font-mono text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {authError && (
                <div className="p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthSubmitting}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-950 cursor-pointer"
              >
                {isAuthSubmitting ? 'Menyimpan...' : 'Simpan & Masuk ke Console'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-400 mb-1.5 uppercase">
                  Kata Sandi Akses Administrator
                </label>
                <div className="relative">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi..."
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      setAuthError('');
                    }}
                    className="w-full pl-4 pr-11 py-3 bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl text-sm font-mono text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer"
                    aria-label={showPasscode ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthSubmitting}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-950 cursor-pointer"
              >
                {isAuthSubmitting ? 'Memverifikasi...' : 'Masuk ke Console Pengelola'}
              </button>
            </form>
          )}
        </div>

        {/* Bottom Status */}
        <div className="text-center text-xs text-neutral-600 font-mono">
          Toriq Digital Store Management Infrastructure · 256-bit Encrypted Session
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: FULL DEDICATED ADMIN CONSOLE
  // ==========================================
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-emerald-600 selection:text-white">
      
      {/* Console Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-neutral-900/95 backdrop-blur-md border-b border-neutral-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        
        {/* Left: Branding & Status */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md">
            T
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm text-white tracking-tight uppercase">
                TORIQ ADMIN CONSOLE
              </span>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono px-2 py-0.2 rounded-md font-semibold">
                DATABASE LIVE
              </span>
            </div>
            <span className="text-[10px] text-neutral-400 hidden sm:block">
              Sistem Manajemen Komponen & Basis Data Terpadu
            </span>
          </div>
        </div>

        {/* Right: Actions (View Website, Logout) */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setCurrentView('store')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white rounded-xl text-xs font-semibold border border-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lihat Tampilan Toko Pengunjung</span>
            <span className="sm:hidden">Toko</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded-xl text-xs font-semibold border border-rose-900 transition-colors"
            title="Keluar dari sesi admin"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* Main Console Workspace Layout (Sidebar + Content Area) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 shrink-0 flex flex-col justify-between space-y-4">
          
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500 px-3 py-1">
              Menu Pengelola
            </div>

            <button
              onClick={() => setActiveSection('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'dashboard'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Ringkasan Bisnis</span>
            </button>

            <button
              onClick={() => setActiveSection('database')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'database'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4" />
                <span>Database Studio</span>
              </div>
              <span className="font-mono text-[10px] bg-neutral-800 px-1.5 py-0.5 rounded text-neutral-300">
                SQL / JSON
              </span>
            </button>

            <button
              onClick={() => setActiveSection('components')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'components'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Kelola Komponen Web</span>
            </button>

            <button
              onClick={() => setActiveSection('products')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'products'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Katalog Produk</span>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">{products.length}</span>
            </button>

            <button
              onClick={() => setActiveSection('orders')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'orders'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Pesanan & Transaksi</span>
              </div>
              {pendingAdminOrders.length > 0 ? (
                <span className="font-mono text-[10px] bg-blue-500 text-white font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                  {pendingAdminOrders.length} Baru
                </span>
              ) : pendingPaymentOrders.length > 0 ? (
                <span className="font-mono text-[10px] bg-amber-500 text-neutral-950 font-bold px-1.5 py-0.2 rounded-full">
                  {pendingPaymentOrders.length}
                </span>
              ) : (
                <span className="font-mono text-[10px] text-neutral-400">{orders.length}</span>
              )}
            </button>

            <button
              onClick={() => setActiveSection('portfolio')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'portfolio'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4" />
                <span>Profil & Portofolio</span>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">{portfolio.length}</span>
            </button>

            <button
              onClick={() => setActiveSection('coupons')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'coupons'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4" />
                <span>Kupon & Diskon</span>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">{coupons.length}</span>
            </button>

            <button
              onClick={() => setActiveSection('faqs')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'faqs'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4" />
                <span>Kelola FAQ</span>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">{faqs.length}</span>
            </button>

            <button
              onClick={() => setActiveSection('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'settings'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Pengaturan & Gateway</span>
            </button>

            <button
              onClick={() => setActiveSection('logs')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'logs'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4" />
                <span>Log Audit Sistem</span>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">{auditLogs.length}</span>
            </button>
          </div>

          {/* Quick Database Backup widget in sidebar */}
          <div className="bg-neutral-950 p-3 rounded-2xl border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-400">
              <span>Database Snapshot</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                onClick={handleDownloadDbJson}
                className="py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-colors"
                title="Download JSON Dump"
              >
                <Download className="w-3 h-3" />
                <span>Backup</span>
              </button>
              <button
                onClick={() => setShowJsonImportModal(true)}
                className="py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-colors"
                title="Restore from JSON"
              >
                <Upload className="w-3 h-3" />
                <span>Restore</span>
              </button>
            </div>
          </div>

        </aside>

        {/* Main Content Workspace Body */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto bg-neutral-950">
          
          {/* ======================================================== */}
          {/* SECTION 1: DASHBOARD OVERVIEW */}
          {/* ======================================================== */}
          {activeSection === 'dashboard' && (
            <div className="space-y-8 max-w-6xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Dashboard Analisis & Ringkasan Penjualan
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Pantau omzet pendapatan toko digital, konversi pesanan, dan status sinkronisasi katalog secara real-time.
                </p>
              </div>

              {/* 4 Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Total Omzet Bersih</span>
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-emerald-400">
                    {formatIDR(totalRevenue)}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    {paidOrders.length} transaksi berstatus LUNAS
                  </div>
                </div>

                <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Total Pesanan</span>
                    <ShoppingBag className="w-4 h-4 text-neutral-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-white">
                    {orders.length}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    Semua kanal pembayaran digital
                  </div>
                </div>

                <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Menunggu Pembayaran</span>
                    <Clock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-400">
                    {pendingOrders.length}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    QRIS atau VA yang belum terkonfirmasi
                  </div>
                </div>

                <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Produk Siap Unduh</span>
                    <Package className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-white">
                    {products.filter((p) => p.status === 'published').length}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    Dari total {products.length} item di database
                  </div>
                </div>
              </div>

              {/* Recent Orders and Live Feed Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Orders Feed */}
                <div className="lg:col-span-8 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      <span>Transaksi Masuk Terbaru</span>
                    </h3>
                    <button
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      Buka Semua Pesanan &rarr;
                    </button>
                  </div>

                  <div className="divide-y divide-neutral-800/80 text-xs">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white">{order.orderNumber}</span>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              order.paymentStatus === 'paid' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                            }`}>
                              {order.paymentStatus.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-neutral-400 mt-0.5 truncate">
                            {order.customerName} · {order.customerEmail}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono font-bold text-white">{formatIDR(order.totalAmount)}</div>
                          <div className="text-[10px] text-neutral-500 font-mono">{order.paymentMethod.toUpperCase()}</div>
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <div className="py-8 text-center text-xs text-neutral-500">
                        Belum ada transaksi pesanan yang masuk ke database.
                      </div>
                    )}
                  </div>
                </div>

                {/* System Activity Stream */}
                <div className="lg:col-span-4 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <span>Aktivitas Sistem Terakhir</span>
                  </h3>

                  <div className="space-y-3">
                    {auditLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="p-3 bg-neutral-950 rounded-2xl border border-neutral-800/80 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-emerald-400 font-bold">{log.action}</span>
                          <span className="text-neutral-500">
                            {new Date(log.timestamp).toLocaleTimeString('id-ID')}
                          </span>
                        </div>
                        <div className="text-neutral-200 font-medium truncate">{log.target}</div>
                        <div className="text-[11px] text-neutral-400 leading-relaxed">{log.details}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 2: DATABASE STUDIO & RAW TABLES */}
          {/* ======================================================== */}
          {activeSection === 'database' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
                    <Database className="w-6 h-6 text-emerald-400" />
                    <span>Database Studio & Data Inspector</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Kelola dan periksa seluruh entitas tabel database relasional (Products, Orders, Coupons, Portfolio, FAQs).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadDbJson}
                    className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold border border-neutral-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Dump JSON</span>
                  </button>

                  <button
                    onClick={() => setShowJsonImportModal(true)}
                    className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold border border-neutral-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5 text-blue-400" />
                    <span>Import JSON</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm('PERINGATAN: Yakin ingin mereset seluruh database ke data bawaan awal pabrik? Tindakan ini akan mengembalikan data produk, portofolio, dan menghapus riwayat pesanan.')) {
                        resetDatabaseToDefaults();
                      }
                    }}
                    className="px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-xl text-xs font-semibold border border-rose-900 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Data</span>
                  </button>
                </div>
              </div>

              {/* Permanent Backend Storage Active Status Banner */}
              <div className="p-4 bg-emerald-950/30 border border-emerald-800/60 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></div>
                  <div>
                    <span className="font-bold text-emerald-300">Penyimpanan Database Backend Permanen Aktif</span>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Semua perubahan produk, portofolio, kupon, dan pengaturan disimpan ke backend server (/data/store_database.json). Data tidak akan kembali ke demo saat website di-refresh atau dibuka lewat tautan baru.
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-900 border border-neutral-800 rounded-lg font-mono text-[10px] text-emerald-400 shrink-0">
                  <Server className="w-3 h-3 text-emerald-400" />
                  <span>Permanent Mode: Active</span>
                </div>
              </div>

              {/* Table Switcher Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-neutral-800 text-xs font-mono">
                {[
                  { id: 'products', label: 'TABLE: products', count: products.length },
                  { id: 'orders', label: 'TABLE: orders', count: orders.length },
                  { id: 'coupons', label: 'TABLE: coupons', count: coupons.length },
                  { id: 'portfolio', label: 'TABLE: portfolio', count: portfolio.length },
                  { id: 'faqs', label: 'TABLE: faqs', count: faqs.length },
                  { id: 'logs', label: 'TABLE: audit_logs', count: auditLogs.length }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedDbTable(t.id as any);
                      setDbSearchQuery('');
                    }}
                    className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap font-bold cursor-pointer ${
                      selectedDbTable === t.id
                        ? 'bg-neutral-800 text-emerald-400 border border-neutral-700'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                    }`}
                  >
                    {t.label} ({t.count})
                  </button>
                ))}
              </div>

              {/* Table Toolbar & Search */}
              <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder={`Cari data dalam ${selectedDbTable}...`}
                    value={dbSearchQuery}
                    onChange={(e) => setDbSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <span className="text-xs font-mono text-neutral-400">
                  Total Entri: <strong className="text-white">{selectedDbTable === 'products' ? products.length : selectedDbTable === 'orders' ? orders.length : selectedDbTable === 'coupons' ? coupons.length : selectedDbTable === 'portfolio' ? portfolio.length : selectedDbTable === 'faqs' ? faqs.length : auditLogs.length}</strong>
                </span>
              </div>

              {/* Interactive Raw Table Data Grid */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto max-h-[550px]">
                  
                  {/* Table: Products */}
                  {selectedDbTable === 'products' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">ID / Slug</th>
                          <th className="p-3">Judul Produk</th>
                          <th className="p-3">Kategori</th>
                          <th className="p-3">Harga Normal</th>
                          <th className="p-3">Harga Promo</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {products
                          .filter((p) => !dbSearchQuery || p.title.toLowerCase().includes(dbSearchQuery.toLowerCase()) || p.category.includes(dbSearchQuery.toLowerCase()))
                          .map((p) => (
                            <tr key={p.id} className="hover:bg-neutral-800/50">
                              <td className="p-3 text-neutral-400 text-[11px]">{p.id}</td>
                              <td className="p-3 font-bold text-white max-w-xs truncate">{p.title}</td>
                              <td className="p-3 text-emerald-400">{p.category}</td>
                              <td className="p-3">{formatIDR(p.price)}</td>
                              <td className="p-3 text-amber-300">{p.promoPrice ? formatIDR(p.promoPrice) : '-'}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === 'published' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-neutral-800 text-neutral-400'}`}>
                                  {p.status}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => openEditProduct(p)}
                                  className="text-neutral-400 hover:text-white px-2 py-1 bg-neutral-800 rounded mr-1"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus "${p.title}" dari database?`)) deleteProduct(p.id);
                                  }}
                                  className="text-rose-400 hover:text-rose-300 px-2 py-1 bg-rose-950/40 rounded"
                                >
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  )}

                  {/* Table: Orders */}
                  {selectedDbTable === 'orders' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">Order Number</th>
                          <th className="p-3">Nama Customer</th>
                          <th className="p-3">Email & WA</th>
                          <th className="p-3">Total Amount</th>
                          <th className="p-3">Payment Method</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {orders
                          .filter((o) => !dbSearchQuery || o.orderNumber.toLowerCase().includes(dbSearchQuery.toLowerCase()) || o.customerName.toLowerCase().includes(dbSearchQuery.toLowerCase()) || o.customerEmail.toLowerCase().includes(dbSearchQuery.toLowerCase()))
                          .map((o) => (
                            <tr key={o.id} className="hover:bg-neutral-800/50">
                              <td className="p-3 font-bold text-white">{o.orderNumber}</td>
                              <td className="p-3">{o.customerName}</td>
                              <td className="p-3 text-neutral-400">{o.customerEmail}</td>
                              <td className="p-3 font-bold text-emerald-400">{formatIDR(o.totalAmount)}</td>
                              <td className="p-3 text-neutral-300 uppercase">{o.paymentMethod}</td>
                              <td className="p-3">
                                <select
                                  value={o.paymentStatus}
                                  onChange={(e) => updateOrderStatus(o.id, e.target.value as PaymentStatus)}
                                  className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-[11px] font-bold text-white"
                                >
                                  <option value="pending">PENDING</option>
                                  <option value="paid">PAID</option>
                                  <option value="failed">FAILED</option>
                                  <option value="cancelled">CANCELLED</option>
                                </select>
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => alert(`Detail Pesanan: ${o.orderNumber}\nProduk: ${o.items.map(i => i.productTitle).join(', ')}\nCatatan: ${o.notes || 'Tidak ada'}`)}
                                  className="text-neutral-300 hover:text-white px-2 py-1 bg-neutral-800 rounded"
                                >
                                  Detail
                                </button>
                              </td>
                            </tr>
                          ))}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-6 text-center text-neutral-500">
                              Tidak ada rekaman pesanan di database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* Table: Coupons */}
                  {selectedDbTable === 'coupons' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">Kode Voucher</th>
                          <th className="p-3">Nilai Diskon</th>
                          <th className="p-3">Min. Belanja</th>
                          <th className="p-3">Masa Berlaku</th>
                          <th className="p-3">Penggunaan</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {coupons.map((c) => (
                          <tr key={c.code} className="hover:bg-neutral-800/50">
                            <td className="p-3 font-bold text-white">{c.code}</td>
                            <td className="p-3 text-emerald-400 font-bold">
                              {c.discountPercent ? `${c.discountPercent}%` : formatIDR(c.discountNominal || 0)}
                            </td>
                            <td className="p-3">{formatIDR(c.minPurchase)}</td>
                            <td className="p-3">{c.validUntil}</td>
                            <td className="p-3">{c.usageCount}x</td>
                            <td className="p-3">
                              <button
                                onClick={() => toggleCouponStatus(c.code)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.isActive ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-neutral-800 text-neutral-400'}`}
                              >
                                {c.isActive ? 'AKTIF' : 'NONAKTIF'}
                              </button>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => deleteCoupon(c.code)}
                                className="text-rose-400 hover:text-rose-300 px-2 py-1 bg-rose-950/40 rounded"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Table: Portfolio */}
                  {selectedDbTable === 'portfolio' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">ID</th>
                          <th className="p-3">Nama Proyek</th>
                          <th className="p-3">Kategori</th>
                          <th className="p-3">Klien</th>
                          <th className="p-3">Tahun</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {portfolio.map((proj) => (
                          <tr key={proj.id} className="hover:bg-neutral-800/50">
                            <td className="p-3 text-neutral-500">{proj.id}</td>
                            <td className="p-3 font-bold text-white max-w-xs truncate">{proj.title}</td>
                            <td className="p-3 text-emerald-400">{proj.category}</td>
                            <td className="p-3">{proj.client}</td>
                            <td className="p-3">{proj.year}</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => openEditPortfolio(proj)}
                                className="text-neutral-400 hover:text-white px-2 py-1 bg-neutral-800 rounded mr-1"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Hapus proyek ${proj.title}?`)) deletePortfolioProject(proj.id);
                                }}
                                className="text-rose-400 hover:text-rose-300 px-2 py-1 bg-rose-950/40 rounded"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Table: FAQs */}
                  {selectedDbTable === 'faqs' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">ID</th>
                          <th className="p-3">Pertanyaan</th>
                          <th className="p-3">Jawaban</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {faqs.map((f) => (
                          <tr key={f.id} className="hover:bg-neutral-800/50">
                            <td className="p-3 text-neutral-500">{f.id}</td>
                            <td className="p-3 font-bold text-white max-w-xs">{f.question}</td>
                            <td className="p-3 text-neutral-400 max-w-md line-clamp-2">{f.answer}</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => deleteFaq(f.id)}
                                className="text-rose-400 hover:text-rose-300 px-2 py-1 bg-rose-950/40 rounded"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Table: Logs */}
                  {selectedDbTable === 'logs' && (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800 sticky top-0">
                        <tr>
                          <th className="p-3">Waktu (UTC/WIB)</th>
                          <th className="p-3">Action</th>
                          <th className="p-3">Target Entitas</th>
                          <th className="p-3">Detail Event</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-neutral-300">
                        {auditLogs.map((l) => (
                          <tr key={l.id} className="hover:bg-neutral-800/50">
                            <td className="p-3 text-neutral-400">{new Date(l.timestamp).toLocaleString('id-ID')}</td>
                            <td className="p-3 text-emerald-400 font-bold">{l.action}</td>
                            <td className="p-3 text-white">{l.target}</td>
                            <td className="p-3 text-neutral-400">{l.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 3: SITE COMPONENTS & CONTENT CUSTOMIZER */}
          {/* ======================================================== */}
          {activeSection === 'components' && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Layers className="w-6 h-6 text-emerald-400" />
                  <span>Kustomisasi Komponen Tampilan Website</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Ubah teks judul utama (Hero), teks CTA, poin kepercayaan (Trust points), dan pertanyaan cepat WhatsApp secara langsung tanpa menyentuh kode.
                </p>
              </div>

              <form onSubmit={handleSaveSiteComponents} className="space-y-6 bg-neutral-900 border border-neutral-800 p-6 sm:p-8 rounded-3xl">
                
                {/* Hero Section Texts */}
                <div className="space-y-4">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    01. Banner Utama & Hero Section
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Badge Pengumuman Atas (Kicker)</label>
                      <input
                        type="text"
                        value={componentForm.announcementBadge}
                        onChange={(e) => setComponentForm({ ...componentForm, announcementBadge: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Judul Utama H1 (Hero Title)</label>
                      <input
                        type="text"
                        value={componentForm.heroTitle}
                        onChange={(e) => setComponentForm({ ...componentForm, heroTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Teks Sorotan Berwarna (Highlight Phrase)</label>
                      <input
                        type="text"
                        value={componentForm.heroHighlight}
                        onChange={(e) => setComponentForm({ ...componentForm, heroHighlight: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-emerald-400 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Subjudul / Paragraf Penjelas (Hero Subtitle)</label>
                      <textarea
                        rows={2}
                        value={componentForm.heroSubtitle}
                        onChange={(e) => setComponentForm({ ...componentForm, heroSubtitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-neutral-300 mb-1">Label Tombol Utama (Primary CTA)</label>
                        <input
                          type="text"
                          value={componentForm.primaryCtaText}
                          onChange={(e) => setComponentForm({ ...componentForm, primaryCtaText: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-neutral-300 mb-1">Label Tombol Sekunder (WhatsApp CTA)</label>
                        <input
                          type="text"
                          value={componentForm.secondaryCtaText}
                          onChange={(e) => setComponentForm({ ...componentForm, secondaryCtaText: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                        />
                      </div>
                    </div>

                    {/* Hero Showcase Banner Image Uploader */}
                    <div className="pt-2">
                      <ImageUploadField
                        label="Gambar Banner & Mockup Visual Hero (Kanan Atas)"
                        value={componentForm.heroImage || '/images/hero_digital_showcase_1790414729855.jpg'}
                        onChange={(val) => setComponentForm({ ...componentForm, heroImage: val })}
                        helperText="Gambar ilustrasi produk digital yang tampil di sisi kanan banner utama hero."
                        recommendedSize="Rasio 16:10, min. 1000x625px (WebP/JPG)"
                        aspectRatio="video"
                        presets={PRODUCT_IMAGE_PRESETS}
                      />
                    </div>
                  </div>
                </div>

                {/* Floating Chat Quick Replies */}
                <div className="space-y-4 pt-4 border-t border-neutral-800">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    02. Tombol Pertanyaan Cepat (Quick Reply Chips WhatsApp)
                  </h3>

                  <div className="space-y-3">
                    {componentForm.quickReplies.map((qr, idx) => (
                      <div key={qr.id} className="p-3 bg-neutral-950 rounded-2xl border border-neutral-800 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-neutral-500 uppercase">Label Tombol</label>
                          <input
                            type="text"
                            value={qr.label}
                            onChange={(e) => {
                              const updated = [...componentForm.quickReplies];
                              updated[idx].label = e.target.value;
                              setComponentForm({ ...componentForm, quickReplies: updated });
                            }}
                            className="w-full p-2 bg-neutral-900 border border-neutral-700 rounded-lg text-white font-bold"
                          />
                        </div>
                        <div className="sm:col-span-8">
                          <label className="block text-[10px] text-neutral-500 uppercase">Teks Pesan Otomatis WhatsApp</label>
                          <input
                            type="text"
                            value={qr.text}
                            onChange={(e) => {
                              const updated = [...componentForm.quickReplies];
                              updated[idx].text = e.target.value;
                              setComponentForm({ ...componentForm, quickReplies: updated });
                            }}
                            className="w-full p-2 bg-neutral-900 border border-neutral-700 rounded-lg text-neutral-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button
                    type="submit"
                    className="py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Terapkan Perubahan Komponen Website</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 4: PRODUCTS CRUD */}
          {/* ======================================================== */}
          {activeSection === 'products' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                    <Package className="w-6 h-6 text-emerald-400" />
                    <span>Manajemen Katalog Produk Digital</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Tambah produk baru, modifikasi harga promo, dan ganti link file Google Drive / Canva.
                  </p>
                </div>

                <button
                  onClick={openNewProduct}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Produk Baru</span>
                </button>
              </div>

              {/* Products Cards List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-3xl flex gap-4 items-start justify-between">
                    <div className="flex gap-3 min-w-0">
                      <img
                        src={p.thumbnail}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover shrink-0 bg-neutral-800 border border-neutral-700"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono">
                          <span className="text-emerald-400 font-bold uppercase">{p.category}</span>
                          <span className="text-neutral-500">·</span>
                          <span className="text-neutral-400">{p.deliveryMethod.toUpperCase()}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white truncate max-w-xs sm:max-w-sm mt-0.5">
                          {p.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs font-mono mt-1">
                          <span className="font-bold text-white">{formatIDR(p.promoPrice ?? p.price)}</span>
                          {p.promoPrice && <span className="line-through text-neutral-500 text-[11px]">{formatIDR(p.price)}</span>}
                          <span className="text-neutral-500 text-[10px]">({p.soldCount} terjual)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditProduct(p)}
                        className="p-2 text-neutral-400 hover:text-white bg-neutral-800 rounded-xl"
                        title="Edit Produk"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Yakin hapus produk "${p.title}"?`)) deleteProduct(p.id);
                        }}
                        className="p-2 text-rose-400 hover:text-rose-300 bg-rose-950/40 rounded-xl"
                        title="Hapus Produk"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 5: ORDERS & TRANSACTIONS */}
          {/* ======================================================== */}
          {activeSection === 'orders' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                    <ShoppingBag className="w-6 h-6 text-emerald-400" />
                    <span>Verifikasi Pembayaran & Kelola Pesanan</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Pastikan dana pembeli telah benar-benar masuk ke mutasi rekening bank/e-wallet sebelum mengubah status ke "Pembayaran Terverifikasi".
                  </p>
                </div>

                {/* Quick Search */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari order / nama / email..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Strict Security Principle Banner */}
              <div className="p-4 bg-gradient-to-r from-amber-950/60 to-neutral-900 border border-amber-500/40 rounded-2xl flex items-start gap-3 shadow-lg">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <span className="font-bold text-amber-300">
                    SOP Verifikasi Finansial (Anti-Penipuan Struk Palsu):
                  </span>
                  <p className="text-neutral-300 leading-relaxed">
                    Jangan menganggap tangkapan layar (screenshot) sebagai bukti pembayaran yang valid. Status <strong>"Pembayaran Terverifikasi"</strong> hanya boleh diberikan setelah Anda membuka aplikasi m-Banking/e-wallet dan memastikan dana sejumlah tagihan benar-benar telah masuk ke rekening. Tautan unduh produk otomatis terbuka untuk pembeli begitu Anda menekan tombol verifikasi.
                  </p>
                </div>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`py-2 px-3 rounded-xl border transition-all cursor-pointer ${
                    orderFilter === 'all'
                      ? 'bg-neutral-800 text-white border-neutral-600 shadow-sm'
                      : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                  }`}
                >
                  Semua ({orders.length})
                </button>

                <button
                  onClick={() => setOrderFilter('menunggu_admin')}
                  className={`py-2 px-3 rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
                    orderFilter === 'menunggu_admin'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                      : 'bg-neutral-950 text-blue-400 border-neutral-800 hover:text-blue-300'
                  }`}
                >
                  <span>Perlu Verifikasi Mutasi</span>
                  {pendingAdminOrders.length > 0 && (
                    <span className="bg-blue-500 text-white font-bold px-1.5 py-0.2 rounded-full text-[10px]">
                      {pendingAdminOrders.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setOrderFilter('menunggu_bayar')}
                  className={`py-2 px-3 rounded-xl border transition-all cursor-pointer ${
                    orderFilter === 'menunggu_bayar'
                      ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                      : 'bg-neutral-950 text-amber-400 border-neutral-800 hover:text-amber-300'
                  }`}
                >
                  Menunggu Pembayaran ({pendingPaymentOrders.length})
                </button>

                <button
                  onClick={() => setOrderFilter('terverifikasi')}
                  className={`py-2 px-3 rounded-xl border transition-all cursor-pointer ${
                    orderFilter === 'terverifikasi'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-neutral-950 text-emerald-400 border-neutral-800 hover:text-emerald-300'
                  }`}
                >
                  Pembayaran Terverifikasi ({verifiedOrders.length})
                </button>

                <button
                  onClick={() => setOrderFilter('ditolak')}
                  className={`py-2 px-3 rounded-xl border transition-all cursor-pointer ${
                    orderFilter === 'ditolak'
                      ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                      : 'bg-neutral-950 text-rose-400 border-neutral-800 hover:text-rose-300'
                  }`}
                >
                  Ditolak ({rejectedOrders.length})
                </button>
              </div>

              {/* Filtered Orders List */}
              <div className="space-y-4">
                {orders
                  .filter((ord) => {
                    const norm = normalizeOrderStatus(ord.paymentStatus);
                    if (orderFilter === 'menunggu_admin') return norm === 'Menunggu Konfirmasi Admin';
                    if (orderFilter === 'menunggu_bayar') return norm === 'Menunggu Pembayaran';
                    if (orderFilter === 'terverifikasi') return norm === 'Pembayaran Terverifikasi' || norm === 'Selesai';
                    if (orderFilter === 'ditolak') return norm === 'Ditolak';
                    return true;
                  })
                  .filter((ord) => {
                    if (!orderSearchQuery.trim()) return true;
                    const q = orderSearchQuery.toLowerCase();
                    return (
                      ord.orderNumber.toLowerCase().includes(q) ||
                      ord.customerName.toLowerCase().includes(q) ||
                      ord.customerEmail.toLowerCase().includes(q) ||
                      ord.customerWhatsapp.includes(q)
                    );
                  })
                  .map((ord) => {
                    const normalized = normalizeOrderStatus(ord.paymentStatus);
                    const badge = getOrderStatusBadgeInfo(ord.paymentStatus);
                    const isPendingAdmin = normalized === 'Menunggu Konfirmasi Admin';
                    const isVerified = normalized === 'Pembayaran Terverifikasi' || normalized === 'Selesai';

                    const buyerWaLink = buildWhatsAppLink(
                      ord.customerWhatsapp,
                      `Halo Kak ${ord.customerName}, kami dari Admin ${settings.storeName} terkait pesanan Anda (${ord.orderNumber}).`
                    );

                    return (
                      <div 
                        key={ord.id} 
                        className={`p-5 rounded-3xl border transition-all space-y-4 text-xs ${
                          isPendingAdmin
                            ? 'bg-gradient-to-br from-neutral-900 to-blue-950/20 border-blue-500/50 shadow-lg'
                            : 'bg-neutral-900 border-neutral-800'
                        }`}
                      >
                        {/* Header Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-white text-sm sm:text-base">
                              {ord.orderNumber}
                            </span>

                            <span className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-full border ${badge.badgeBg}`}>
                              {badge.label.toUpperCase()}
                            </span>

                            {isPendingAdmin && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/30 animate-pulse">
                                <span>Perlu Tindakan Verifikasi Mutasi</span>
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-neutral-400 font-mono">
                            {new Date(ord.createdAt).toLocaleString('id-ID')} · via {ord.paymentMethod.replace(/_/g, ' ').toUpperCase()}
                          </div>
                        </div>

                        {/* Customer & Payment Summary Grid */}
                        <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800/80 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="text-[10px] text-neutral-500 uppercase font-semibold">Nama Pembeli</span>
                            <div className="font-bold text-white mt-0.5">{ord.customerName}</div>
                          </div>

                          <div>
                            <span className="text-[10px] text-neutral-500 uppercase font-semibold">Email File</span>
                            <div className="font-mono text-neutral-300 mt-0.5 truncate">{ord.customerEmail}</div>
                          </div>

                          <div>
                            <span className="text-[10px] text-neutral-500 uppercase font-semibold">Nomor WhatsApp</span>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span className="font-mono text-emerald-400">{ord.customerWhatsapp}</span>
                              <a
                                href={buyerWaLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 transition-colors"
                                title="Chat Pembeli via WhatsApp"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-neutral-500 uppercase font-semibold">Total Tagihan</span>
                            <div className="font-mono font-black text-emerald-400 text-sm mt-0.5">
                              {formatIDR(ord.totalAmount)}
                            </div>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-1.5 px-1">
                          <span className="text-[10px] text-neutral-500 uppercase font-semibold">Daftar Produk:</span>
                          <div className="space-y-1">
                            {ord.items.map((it, i) => (
                              <div key={i} className="flex justify-between items-center text-neutral-300 bg-neutral-950/40 p-2 rounded-xl border border-neutral-800/40">
                                <span className="font-medium">• {it.productTitle}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-[11px] text-neutral-400">
                                    Metode: {it.deliveryMethod.toUpperCase()}
                                  </span>
                                  <span className="font-mono font-bold text-white">{formatIDR(it.price)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Proof Screenshot (If Uploaded) */}
                        {ord.proofImageUrl && (
                          <div className="p-3 bg-neutral-950 rounded-2xl border border-neutral-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-neutral-400" />
                              <span className="text-neutral-300">Pembeli Mengunggah Lampiran Bukti Transfer</span>
                            </div>
                            <button
                              onClick={() => setPreviewProofUrl(ord.proofImageUrl || null)}
                              className="py-1 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Lihat Bukti Foto
                            </button>
                          </div>
                        )}

                        {/* Rejection Note (If Rejected) */}
                        {ord.rejectionReason && (
                          <div className="p-3 bg-rose-950/30 border border-rose-800/60 rounded-xl text-rose-300 text-xs">
                            <strong>Alasan Penolakan:</strong> {ord.rejectionReason}
                          </div>
                        )}

                        {/* Admin Action Bar */}
                        <div className="pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                          {/* Left: Quick Decision Action Buttons */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Verify Button (Primary Action) */}
                            {!isVerified && (
                              <button
                                onClick={() => {
                                  if (confirm(`Apakah Anda sudah mengecek mutasi rekening dan memastikan dana ${formatIDR(ord.totalAmount)} benar-benar masuk?\n\nKlik OK untuk mengubah status menjadi 'Pembayaran Terverifikasi' dan membuka akses produk.`)) {
                                    updateOrderStatus(ord.id, 'Pembayaran Terverifikasi');
                                    addToast(`Pesanan ${ord.orderNumber} berhasil diverifikasi! Tautan produk kini aktif.`, 'success');
                                  }
                                }}
                                className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Verifikasi & Buka Akses Produk</span>
                              </button>
                            )}

                            {/* Mark Finished Button */}
                            {normalized === 'Pembayaran Terverifikasi' && (
                              <button
                                onClick={() => {
                                  updateOrderStatus(ord.id, 'Selesai');
                                  addToast(`Pesanan ${ord.orderNumber} ditandai sebagai Selesai.`, 'info');
                                }}
                                className="py-2 px-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Tandai Selesai</span>
                              </button>
                            )}

                            {/* Reject Button */}
                            {normalized !== 'Ditolak' && (
                              <button
                                onClick={() => {
                                  setRejectOrderModal({
                                    isOpen: true,
                                    orderId: ord.id,
                                    orderNumber: ord.orderNumber,
                                    reason: 'Dana belum masuk ke mutasi rekening setelah 24 jam'
                                  });
                                }}
                                className="py-2 px-3 bg-neutral-800 hover:bg-rose-900/60 text-rose-300 hover:text-white rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-neutral-700 hover:border-rose-700"
                              >
                                <XCircle className="w-4 h-4" />
                                <span>Tolak Pesanan</span>
                              </button>
                            )}

                            {/* Preview Buyer Confirmation Page */}
                            <button
                              onClick={() => openPaymentConfirmation(ord)}
                              className="py-2 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                              title="Buka halaman konfirmasi yang dilihat pembeli"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Lihat Tampilan Pembeli</span>
                            </button>
                          </div>

                          {/* Right: Manual Status Dropdown */}
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-neutral-400">Ubah Status Manual:</span>
                            <select
                              value={ord.paymentStatus}
                              onChange={(e) => {
                                const newStat = e.target.value as PaymentStatus;
                                updateOrderStatus(ord.id, newStat);
                                addToast(`Status ${ord.orderNumber} diubah ke ${newStat}`, 'info');
                              }}
                              className="bg-neutral-950 border border-neutral-700 text-white rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer focus:outline-none focus:border-emerald-500"
                            >
                              <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                              <option value="Menunggu Konfirmasi Admin">Menunggu Konfirmasi Admin</option>
                              <option value="Pembayaran Terverifikasi">Pembayaran Terverifikasi</option>
                              <option value="Selesai">Selesai</option>
                              <option value="Ditolak">Ditolak</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                {orders.length === 0 && (
                  <div className="p-12 text-center text-xs text-neutral-500 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                    <Package className="w-8 h-8 text-neutral-600 mx-auto" />
                    <p className="font-bold text-neutral-400 text-sm">Belum Ada Transaksi</p>
                    <p>Pesanan yang dibuat pembeli saat checkout akan otomatis muncul di halaman ini.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Modal Reject Order */}
          {rejectOrderModal.isOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs animate-in fade-in">
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 max-w-md w-full space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-rose-500" />
                    <span>Tolak Pesanan ({rejectOrderModal.orderNumber})</span>
                  </h3>
                  <button
                    onClick={() => setRejectOrderModal({ ...rejectOrderModal, isOpen: false })}
                    className="p-1 text-neutral-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <p className="text-xs text-neutral-400">
                  Tuliskan alasan penolakan yang jelas untuk pembeli (misal: dana belum masuk mutasi, bukti transfer tidak sah, nominal kurang):
                </p>

                <textarea
                  rows={3}
                  value={rejectOrderModal.reason}
                  onChange={(e) => setRejectOrderModal({ ...rejectOrderModal, reason: e.target.value })}
                  className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setRejectOrderModal({ ...rejectOrderModal, isOpen: false })}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={() => {
                      updateOrderStatus(rejectOrderModal.orderId, 'Ditolak', rejectOrderModal.reason);
                      setRejectOrderModal({ ...rejectOrderModal, isOpen: false });
                      addToast(`Pesanan ${rejectOrderModal.orderNumber} ditolak.`, 'error');
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Tolak Pesanan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal Preview Proof Image */}
          {previewProofUrl && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs animate-in fade-in">
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 max-w-lg w-full space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Pratinjau Bukti Pembayaran</h3>
                  <button
                    onClick={() => setPreviewProofUrl(null)}
                    className="p-1 text-neutral-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="max-h-[60vh] overflow-auto rounded-xl border border-neutral-800 bg-neutral-950 p-2">
                  <img
                    src={previewProofUrl}
                    alt="Bukti Transfer Pembeli"
                    className="w-full h-auto object-contain mx-auto"
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-neutral-400">
                  <span>Pastikan mencocokkan nominal dengan mutasi bank Anda.</span>
                  <button
                    onClick={() => setPreviewProofUrl(null)}
                    className="py-1.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 6: FOUNDER PROFILE & PORTFOLIO */}
          {/* ======================================================== */}
          {activeSection === 'portfolio' && (
            <div className="space-y-8 max-w-4xl">
              
              {/* Founder Profile Customizer */}
              <div className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-emerald-400" />
                  <span>Kustomisasi Profil Founder (Toriq)</span>
                </h2>
                <p className="text-xs text-neutral-400">
                  Ubah data riwayat hidup, gelar, foto profil, dan kredensial profesional yang tampil di landing page.
                </p>

                <form onSubmit={handleSaveFounder} className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4 text-xs">
                  {/* Founder Photo Uploader */}
                  <div className="pb-2">
                    <ImageUploadField
                      label="Foto Profil Resmi Founder"
                      value={founderForm.photo}
                      onChange={(val) => setFounderForm({ ...founderForm, photo: val })}
                      helperText="Foto formal portrait atau headshot profesional pendiri/arsitek sistem."
                      recommendedSize="Rasio 1:1 persegi/bulat, min. 400x400px"
                      aspectRatio="avatar"
                      presets={FOUNDER_PHOTO_PRESETS}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Nama Lengkap & Gelar</label>
                      <input
                        type="text"
                        value={founderForm.name}
                        onChange={(e) => setFounderForm({ ...founderForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Jabatan / Role</label>
                      <input
                        type="text"
                        value={founderForm.role}
                        onChange={(e) => setFounderForm({ ...founderForm, role: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-300 mb-1">Tagline Founder</label>
                    <input
                      type="text"
                      value={founderForm.tagline}
                      onChange={(e) => setFounderForm({ ...founderForm, tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-300 mb-1">Biografi Profesional</label>
                    <textarea
                      rows={3}
                      value={founderForm.bio}
                      onChange={(e) => setFounderForm({ ...founderForm, bio: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Tahun Pengalaman</label>
                      <input
                        type="number"
                        value={founderForm.experienceYears}
                        onChange={(e) => setFounderForm({ ...founderForm, experienceYears: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Proyek Selesai</label>
                      <input
                        type="number"
                        value={founderForm.completedProjects}
                        onChange={(e) => setFounderForm({ ...founderForm, completedProjects: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Kepuasan Klien (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={founderForm.clientSatisfaction}
                        onChange={(e) => setFounderForm({ ...founderForm, clientSatisfaction: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Skills and Certifications */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Keahlian & Domain Teknis (1 baris per item)</label>
                      <textarea
                        rows={4}
                        value={founderForm.skillsText}
                        onChange={(e) => setFounderForm({ ...founderForm, skillsText: e.target.value })}
                        placeholder="React & Next.js Ecosystem&#10;TypeScript & Node.js&#10;Tailwind CSS"
                        className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-neutral-300 mb-1">Sertifikasi & Kredensial Resmi (1 baris per item)</label>
                      <textarea
                        rows={4}
                        value={founderForm.certificationsText}
                        onChange={(e) => setFounderForm({ ...founderForm, certificationsText: e.target.value })}
                        placeholder="Certified Solutions Architect&#10;Professional Web Engineering BNSP"
                        className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Social & Contact Links */}
                  <div className="space-y-2 pt-2 border-t border-neutral-800/80">
                    <span className="block font-bold text-emerald-400 text-xs uppercase tracking-wider">Tautan Profil & Kontak Resmi Founder</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">LinkedIn URL</label>
                        <input
                          type="text"
                          value={founderForm.socialLinkedin}
                          onChange={(e) => setFounderForm({ ...founderForm, socialLinkedin: e.target.value })}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">GitHub URL</label>
                        <input
                          type="text"
                          value={founderForm.socialGithub}
                          onChange={(e) => setFounderForm({ ...founderForm, socialGithub: e.target.value })}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Instagram URL</label>
                        <input
                          type="text"
                          value={founderForm.socialInstagram}
                          onChange={(e) => setFounderForm({ ...founderForm, socialInstagram: e.target.value })}
                          placeholder="https://instagram.com/..."
                          className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Profil Founder</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Portfolio Showcase Manager */}
              <div className="space-y-4 pt-6 border-t border-neutral-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">Daftar Proyek Portofolio</h3>
                    <p className="text-xs text-neutral-400">Proyek-proyek yang dipamerkan di bagian portofolio.</p>
                  </div>

                  <button
                    onClick={openNewPortfolio}
                    className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Proyek</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {portfolio.map((proj) => (
                    <div key={proj.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={proj.image}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover shrink-0 bg-neutral-800 border border-neutral-700/60"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-white truncate">{proj.title}</span>
                            <span className="text-[10px] font-mono px-2 py-0.2 bg-neutral-800 rounded text-emerald-400">{proj.category}</span>
                          </div>
                          <div className="text-[11px] text-neutral-400 mt-1">
                            Klien: {proj.client} ({proj.year}) · {proj.techStack.join(', ')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditPortfolio(proj)}
                          className="p-2 text-neutral-400 hover:text-white bg-neutral-800 rounded-xl"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus proyek ${proj.title}?`)) deletePortfolioProject(proj.id);
                          }}
                          className="p-2 text-rose-400 hover:text-rose-300 bg-rose-950/40 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 7: COUPONS */}
          {/* ======================================================== */}
          {activeSection === 'coupons' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                    <Tag className="w-6 h-6 text-emerald-400" />
                    <span>Kupon & Diskon Promo</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Buat kode voucher untuk kampanye promosi dan diskon khusus pembeli.
                  </p>
                </div>

                <button
                  onClick={() => setIsCouponModalOpen(true)}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Kupon Baru</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons.map((c) => (
                  <div key={c.code} className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-black text-white">{c.code}</span>
                      <button
                        onClick={() => toggleCouponStatus(c.code)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                          c.isActive ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {c.isActive ? 'AKTIF' : 'NONAKTIF'}
                      </button>
                    </div>

                    <div className="text-xs text-neutral-400 space-y-1">
                      <div>Diskon: <strong className="text-emerald-400">{c.discountPercent ? `${c.discountPercent}%` : formatIDR(c.discountNominal || 0)}</strong></div>
                      <div>Min. Pembelian: <strong>{formatIDR(c.minPurchase)}</strong></div>
                      <div>Digunakan: <strong className="font-mono text-white">{c.usageCount} kali</strong></div>
                      <div>Berlaku Sampai: {c.validUntil}</div>
                    </div>

                    <div className="pt-2 border-t border-neutral-800 flex justify-end">
                      <button
                        onClick={() => deleteCoupon(c.code)}
                        className="text-rose-400 hover:text-rose-300 text-xs font-semibold"
                      >
                        Hapus Kupon
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 8: FAQ MANAGER */}
          {/* ======================================================== */}
          {activeSection === 'faqs' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                    <HelpCircle className="w-6 h-6 text-emerald-400" />
                    <span>Kelola Pertanyaan Umum (FAQ)</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Tambah atau perbarui pertanyaan umum seputar pembelian dan pengiriman produk digital.
                  </p>
                </div>

                <button
                  onClick={() => setIsFaqModalOpen(true)}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah FAQ Baru</span>
                </button>
              </div>

              <div className="space-y-3">
                {faqs.map((faq) => (
                  <div key={faq.id} className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {faq.question}
                      </h4>
                      <button
                        onClick={() => deleteFaq(faq.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 9: STORE SETTINGS & GATEWAY CONFIG */}
          {/* ======================================================== */}
          {activeSection === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Settings className="w-6 h-6 text-emerald-400" />
                  <span>Pengaturan Toko & Gateway Pembayaran</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Atur nomor kontak WhatsApp hotline resmi dan status mode demo payment simulator.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(settingsForm);
                }}
                className="p-6 sm:p-8 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4 text-xs"
              >
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Nama Toko Digital</label>
                  <input
                    type="text"
                    value={settingsForm.storeName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Nomor WhatsApp Resmi (tanpa +)</label>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-emerald-400 font-mono font-bold"
                  />
                  <p className="text-[10px] text-neutral-500 mt-1">Format Indonesia: 6281234567890</p>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Alamat Email Layanan Bantuan</label>
                  <input
                    type="email"
                    value={settingsForm.supportEmail}
                    onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                  />
                </div>

                {/* Rekening Bank Resmi Tujuan */}
                <div className="pt-2 border-t border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                        Rekening Bank Tujuan Pembayaran Resmi
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        Nomor rekening yang ditampilkan kepada pembeli pada halaman Konfirmasi Pembayaran.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(settingsForm.bankAccounts || [
                      { bankName: 'BCA (Bank Central Asia)', accountNumber: '8831293819', accountHolder: 'Toriq Al-Fathir' },
                      { bankName: 'Bank Mandiri', accountNumber: '1370019283912', accountHolder: 'Toriq Al-Fathir' },
                      { bankName: 'BRI (Bank Rakyat Indonesia)', accountNumber: '020601002938194', accountHolder: 'Toriq Al-Fathir' },
                      { bankName: 'GoPay / OVO / Dana', accountNumber: '081234567890', accountHolder: 'Toriq Al-Fathir' }
                    ]).map((acc, idx) => (
                      <div key={idx} className="p-3 bg-neutral-950 rounded-2xl border border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-neutral-500 uppercase">Nama Bank / E-Wallet</label>
                          <input
                            type="text"
                            value={acc.bankName}
                            onChange={(e) => {
                              const list = [...(settingsForm.bankAccounts || [])];
                              if (!list[idx]) list[idx] = { ...acc };
                              list[idx].bankName = e.target.value;
                              setSettingsForm({ ...settingsForm, bankAccounts: list });
                            }}
                            className="w-full p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-neutral-500 uppercase">Nomor Rekening / HP</label>
                          <input
                            type="text"
                            value={acc.accountNumber}
                            onChange={(e) => {
                              const list = [...(settingsForm.bankAccounts || [])];
                              if (!list[idx]) list[idx] = { ...acc };
                              list[idx].accountNumber = e.target.value;
                              setSettingsForm({ ...settingsForm, bankAccounts: list });
                            }}
                            className="w-full p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-emerald-400 font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-neutral-500 uppercase">Atas Nama Pemilik Rekening</label>
                          <input
                            type="text"
                            value={acc.accountHolder}
                            onChange={(e) => {
                              const list = [...(settingsForm.bankAccounts || [])];
                              if (!list[idx]) list[idx] = { ...acc };
                              list[idx].accountHolder = e.target.value;
                              setSettingsForm({ ...settingsForm, bankAccounts: list });
                            }}
                            className="w-full p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-200"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upload Logo & QRIS Section */}
                <div className="pt-2 border-t border-neutral-800 space-y-4">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Aset Visual Toko & Pembayaran
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ImageUploadField
                      label="Logo Resmi Toko (Opsional)"
                      value={settingsForm.logoUrl || ''}
                      onChange={(val) => setSettingsForm({ ...settingsForm, logoUrl: val })}
                      helperText="Logo brand yang tampil di navigasi bar dan footer website."
                      recommendedSize="Format PNG/SVG transparan, min. 200x200px"
                      aspectRatio="square"
                    />

                    <ImageUploadField
                      label="Gambar Barcode QRIS Resmi Merchant (Opsional)"
                      value={settingsForm.qrisImageUrl || ''}
                      onChange={(val) => setSettingsForm({ ...settingsForm, qrisImageUrl: val })}
                      helperText="Scan barcode QRIS asli toko Anda yang tampil ke pelanggan saat checkout."
                      recommendedSize="Rasio 1:1 persegi, min. 400x400px"
                      aspectRatio="square"
                    />
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/40 border border-emerald-800/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-300">Mode Simulator Pembayaran Demo (Sandbox)</span>
                    <input
                      type="checkbox"
                      checked={settingsForm.isDemoPaymentMode}
                      onChange={(e) => setSettingsForm({ ...settingsForm, isDemoPaymentMode: e.target.checked })}
                      className="h-4 w-4 text-emerald-600 rounded bg-neutral-900 border-neutral-700"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Saat mode ini aktif, seluruh pengunjung dan penguji toko dapat mengklik &ldquo;Simulasi Bayar Berhasil&rdquo; untuk langsung memperoleh link unduhan tanpa perlu memotong saldo rekening asli.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 10: AUDIT LOGS */}
          {/* ======================================================== */}
          {activeSection === 'logs' && (
            <div className="space-y-6 max-w-5xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Terminal className="w-6 h-6 text-emerald-400" />
                  <span>Log Audit & Jejak Rekam Sistem</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Seluruh perubahan katalog, status pesanan, kupon, dan update basis data tercatat secara kronologis.
                </p>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden divide-y divide-neutral-800 text-xs font-mono">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-neutral-800/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">{log.action}</span>
                        <span className="text-neutral-500">·</span>
                        <span className="text-white font-semibold">{log.target}</span>
                      </div>
                      <div className="text-neutral-400 text-[11px] mt-0.5">{log.details}</div>
                    </div>
                    <span className="text-[10px] text-neutral-500 shrink-0">
                      {new Date(log.timestamp).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ======================================================== */}
      {/* MODAL: PRODUCT ADD / EDIT */}
      {/* ======================================================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold text-white">
                {editingProductId ? 'Edit Data Produk Digital' : 'Tambah Produk Digital Baru'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Nama Produk *</label>
                <input
                  type="text"
                  required
                  value={productForm.title}
                  onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                />
              </div>

              {/* Product Thumbnail Uploader */}
              <div className="pt-1">
                <ImageUploadField
                  label="Foto Thumbnail Utama Produk *"
                  value={productForm.thumbnail}
                  onChange={(val) => setProductForm({ ...productForm, thumbnail: val })}
                  helperText="Gambar kartu utama produk yang tampil di etalase, katalog, dan keranjang belanja."
                  recommendedSize="Rasio 16:9 atau 16:10, min. 800x500px"
                  aspectRatio="video"
                  presets={PRODUCT_IMAGE_PRESETS}
                  required
                />
              </div>

              {/* Product Additional Gallery Images */}
              <div className="pt-1">
                <GalleryUploadField
                  label="Galeri Foto Preview / Screenshot Tambahan"
                  images={productForm.gallery}
                  onChange={(newGallery) => setProductForm({ ...productForm, gallery: newGallery })}
                  helperText="Tambahkan tangkapan layar antarmuka, lembar slide modul, atau preview isi produk."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Kategori Produk</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value as ProductCategory })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                  >
                    <option value="website">🌐 Website & Source Code</option>
                    <option value="game-edukasi">🎮 Game Edukasi Anak</option>
                    <option value="canva">🎨 Template Canva Guru</option>
                    <option value="powerpoint">📊 Template PPT Presentasi</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Badge</label>
                  <select
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value as ProductBadge })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Terlaris">Terlaris</option>
                    <option value="Pilihan">Pilihan</option>
                    <option value="Promo Spesial">Promo Spesial</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Harga Asli (Rp)</label>
                  <input
                    type="number"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Harga Promo (Rp)</label>
                  <input
                    type="number"
                    required
                    value={productForm.promoPrice}
                    onChange={(e) => setProductForm({ ...productForm, promoPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-emerald-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={productForm.shortDescription}
                  onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  value={productForm.fullDescription}
                  onChange={(e) => setProductForm({ ...productForm, fullDescription: e.target.value })}
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Metode Akses / Pengiriman</label>
                  <select
                    value={productForm.deliveryMethod}
                    onChange={(e) => setProductForm({ ...productForm, deliveryMethod: e.target.value as DeliveryMethod })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white"
                  >
                    <option value="zip">File Master ZIP</option>
                    <option value="canva">Tautan Template Canva</option>
                    <option value="pdf">File PDF / Dokumen</option>
                    <option value="link">Tautan Google Drive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">URL Unduhan / Akses</label>
                  <input
                    type="text"
                    required
                    value={productForm.downloadUrl}
                    onChange={(e) => setProductForm({ ...productForm, downloadUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Fitur Utama (1 per baris)</label>
                <textarea
                  rows={2}
                  value={productForm.featuresText}
                  onChange={(e) => setProductForm({ ...productForm, featuresText: e.target.value })}
                  className="w-full px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="text-neutral-400">Status:</span>
                  <select
                    value={productForm.status}
                    onChange={(e) => setProductForm({ ...productForm, status: e.target.value as any })}
                    className="bg-neutral-950 border border-neutral-700 px-2 py-1 rounded"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                  >
                    Simpan Produk
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: PORTFOLIO ADD / EDIT */}
      {/* ======================================================== */}
      {isPortfolioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 space-y-4 text-white">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-white">
                {editingPortfolioId ? 'Edit Proyek Portofolio' : 'Tambah Portofolio Baru'}
              </h3>
              <button onClick={() => setIsPortfolioModalOpen(false)} className="text-neutral-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Judul Proyek</label>
                <input
                  type="text"
                  required
                  value={portfolioForm.title}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>

              {/* Portfolio Project Image Uploader */}
              <div className="pt-1">
                <ImageUploadField
                  label="Foto / Mockup Screenshot Proyek *"
                  value={portfolioForm.image}
                  onChange={(val) => setPortfolioForm({ ...portfolioForm, image: val })}
                  helperText="Tangkapan layar antarmuka sistem atau display visual karya proyek."
                  recommendedSize="Rasio 16:9, min. 800x450px"
                  aspectRatio="video"
                  presets={PRODUCT_IMAGE_PRESETS}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Kategori</label>
                  <select
                    value={portfolioForm.category}
                    onChange={(e) => setPortfolioForm({ ...portfolioForm, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                  >
                    <option value="Web App">Web App</option>
                    <option value="Edu Game">Edu Game</option>
                    <option value="Canva Design">Canva Design</option>
                    <option value="Presentation">Presentation</option>
                    <option value="Bespoke">Bespoke</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Tahun Rilis</label>
                  <input
                    type="text"
                    value={portfolioForm.year}
                    onChange={(e) => setPortfolioForm({ ...portfolioForm, year: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Nama Klien / Institusi</label>
                <input
                  type="text"
                  required
                  value={portfolioForm.client}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, client: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Deskripsi Proyek</label>
                <textarea
                  rows={2}
                  value={portfolioForm.description}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Dampak Nyata / Hasil Proyek</label>
                <input
                  type="text"
                  value={portfolioForm.impact}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, impact: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Tech Stack (pisahkan koma)</label>
                <input
                  type="text"
                  value={portfolioForm.techStackText}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, techStackText: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPortfolioModalOpen(false)}
                  className="px-4 py-2 bg-neutral-800 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 font-bold rounded-xl"
                >
                  Simpan Proyek
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: COUPON ADD */}
      {/* ======================================================== */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-sm w-full p-6 space-y-4 text-white">
            <h3 className="text-sm font-bold">Buat Kupon Diskon Baru</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addCoupon({
                  code: couponForm.code.toUpperCase().trim(),
                  discountPercent: Number(couponForm.discountPercent),
                  minPurchase: Number(couponForm.minPurchase),
                  isActive: true,
                  validUntil: couponForm.validUntil,
                  usageCount: 0
                });
                setIsCouponModalOpen(false);
                setCouponForm({ code: '', discountPercent: 15, minPurchase: 50000, validUntil: '2026-12-31' });
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Kode Voucher</label>
                <input
                  type="text"
                  required
                  placeholder="HEMAT50"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl font-mono uppercase font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Diskon (%)</label>
                <input
                  type="number"
                  required
                  value={couponForm.discountPercent}
                  onChange={(e) => setCouponForm({ ...couponForm, discountPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Min. Belanja (Rp)</label>
                <input
                  type="number"
                  required
                  value={couponForm.minPurchase}
                  onChange={(e) => setCouponForm({ ...couponForm, minPurchase: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-3 py-2 bg-neutral-800 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 font-bold rounded-xl"
                >
                  Simpan Kupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: FAQ ADD */}
      {/* ======================================================== */}
      {isFaqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-md w-full p-6 space-y-4 text-white">
            <h3 className="text-sm font-bold">Tambah Pertanyaan FAQ Baru</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addFaq(faqForm);
                setIsFaqModalOpen(false);
                setFaqForm({ question: '', answer: '' });
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Pertanyaan</label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Jawaban</label>
                <textarea
                  rows={3}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFaqModalOpen(false)}
                  className="px-3 py-2 bg-neutral-800 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 font-bold rounded-xl"
                >
                  Simpan FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: RESTORE / IMPORT JSON */}
      {/* ======================================================== */}
      {showJsonImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-xs">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 space-y-4 text-white">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Import & Pulihkan Database dari Berkas JSON</span>
              </h3>
              <button onClick={() => setShowJsonImportModal(false)} className="text-neutral-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed">
              Tempelkan (paste) teks JSON snapshot database Toriq Digital Store yang telah Anda cadangkan sebelumnya.
            </p>

            <textarea
              rows={8}
              value={jsonImportText}
              onChange={(e) => setJsonImportText(e.target.value)}
              placeholder="Tempelkan data JSON di sini..."
              className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl font-mono text-[11px] text-neutral-200"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowJsonImportModal(false)}
                className="px-4 py-2 bg-neutral-800 rounded-xl text-xs"
              >
                Batal
              </button>
              <button
                onClick={handleExecuteImport}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl text-xs text-white"
              >
                Eksekusi Import Data
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
