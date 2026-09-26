import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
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

function AppContent() {
  const { currentView } = useStore();

  // Mode Halaman Khusus Pengelola/Admin (terpisah total dari pengunjung biasa)
  if (currentView === 'admin') {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-emerald-600 selection:text-white">
        <AdminPage />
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
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

