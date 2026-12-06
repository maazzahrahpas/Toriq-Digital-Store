import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PromoSection } from './components/PromoSection';
import { CategorySection } from './components/CategorySection';
import { FeaturedProducts } from './components/FeaturedProducts';
import { ProductCatalog } from './components/ProductCatalog';
import { FounderPortfolioSection } from './components/FounderPortfolioSection';
import { TrustSection } from './components/TrustSection';
import { TestimonialSection } from './components/TestimonialSection';
import { FAQSection } from './components/FAQSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { PaymentProcessingModal } from './components/PaymentProcessingModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { OrderFailedModal } from './components/OrderFailedModal';
import { MyOrdersModal } from './components/MyOrdersModal';
import { DeploymentGuideModal } from './components/DeploymentGuideModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ToastContainer } from './components/ToastContainer';
import { AdminPage } from './pages/AdminPage';
import { PaymentConfirmationPage } from './pages/PaymentConfirmationPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loader2, Database, ShieldCheck } from 'lucide-react';

function AppContent() {
  const { currentView, setCurrentView, isInitialLoading, settings } = useStore();

  // Loading Screen: Prevent flashing demo data before authoritative database is retrieved
  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-6 selection:bg-emerald-600 selection:text-white">
        <div className="flex flex-col items-center max-w-sm text-center space-y-5">
          {/* Animated Logo Container */}
          <div className="relative flex items-center justify-center">
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName || 'Toriq Digital Store'}
                className="w-16 h-16 rounded-2xl object-cover object-top border-2 border-emerald-500/60 shadow-2xl shadow-emerald-500/20"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-2xl shadow-emerald-500/20">
                <Database className="w-8 h-8 text-white animate-pulse" />
              </div>
            )}
            <div className="absolute -inset-1.5 rounded-2xl bg-emerald-500/30 blur-md -z-10 animate-ping opacity-40"></div>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-black tracking-tight text-white">
              {settings.storeName || 'Toriq Digital Store'}
            </h1>
            <p className="text-xs text-neutral-400">
              Mengambil data produk & pengaturan terbaru dari database...
            </p>
          </div>

          {/* Sync indicator */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-[11px] font-mono text-emerald-400 shadow-inner">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
            <span>Sinkronisasi Data Real-Time</span>
          </div>

          <div className="pt-4 flex items-center gap-1.5 text-[10px] text-neutral-500 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Penyimpanan Permanen Aktif (Anti-Reset)</span>
          </div>
        </div>
      </div>
    );
  }

  // Mode Halaman Khusus Pengelola/Admin
  if (currentView === 'admin') {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-emerald-600 selection:text-white">
        <AdminPage />
        <ToastContainer />
      </div>
    );
  }

  // Mode Halaman Konfirmasi Pembayaran
  if (currentView === 'confirmation') {
    return (
      <div className="min-h-screen bg-neutral-900 text-neutral-100 selection:bg-emerald-600 selection:text-white">
        <PaymentConfirmationPage onBackToStore={() => setCurrentView('store')} />
        <ToastContainer />
      </div>
    );
  }

  // Mode Pengunjung / Toko Online
  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-emerald-600 selection:text-white">
      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Promo, Bundles & Limited-time Deals */}
        <PromoSection />

        {/* 4 Main Categories */}
        <CategorySection />

        {/* Featured / Choice Products */}
        <FeaturedProducts />

        {/* Search, Filter & Catalog */}
        <ProductCatalog />

        {/* Founder Profile & Portfolio Showcase */}
        <FounderPortfolioSection />

        {/* Value Proposition / Trust Section */}
        <TrustSection />

        {/* Authentic Testimonials */}
        <TestimonialSection />

        {/* Frequently Asked Questions */}
        <FAQSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Overlays */}
      <ProductDetailModal />
      <CartDrawer />
      <CheckoutModal />
      <PaymentProcessingModal />
      <OrderSuccessModal />
      <OrderFailedModal />
      <MyOrdersModal />
      <DeploymentGuideModal />

      {/* Floating Widgets */}
      <FloatingWhatsApp />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </ErrorBoundary>
  );
}
