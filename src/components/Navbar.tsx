import React, { useState } from 'react';
import { ShoppingBag, Search, MessageCircle, Menu, X, ShieldCheck, Package, Flame } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const Navbar: React.FC = () => {
  const { 
    cart, 
    setIsCartOpen, 
    settings, 
    setIsMyOrdersOpen, 
    setCurrentView,
    searchQuery,
    setSearchQuery,
    setSelectedCategory
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  const cartItemCount = cart.length;

  const handleNavClick = (sectionId: string, categoryFilter?: string) => {
    setMobileMenuOpen(false);
    if (categoryFilter) {
      setSelectedCategory(categoryFilter);
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const defaultWaMessage = `Halo ${settings.storeName}, saya ingin konsultasi produk digital siap pakai.`;
  const waUrl = buildWhatsAppLink(settings.whatsappNumber, defaultWaMessage);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Zone 1: Brand Wordmark (Single text element with logo) */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName || 'Toriq Digital Store'}
                className="w-9 h-9 rounded-xl object-contain bg-white p-1 border border-neutral-200 shadow-xs"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-extrabold text-lg tracking-wider group-hover:bg-emerald-600 transition-colors shadow-sm">
                T
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-neutral-900 text-base sm:text-lg uppercase">
                {settings.storeName || 'TORIQ DIGITAL STORE'}
              </span>
              <span className="hidden sm:inline text-[10px] font-medium tracking-wide text-neutral-500 uppercase -mt-0.5">
                {settings.tagline || 'Solusi Digital Kreatif'}
              </span>
            </div>
          </a>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-neutral-600">
            <button 
              onClick={() => handleNavClick('hero')} 
              className="hover:text-neutral-950 transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <button 
              onClick={() => handleNavClick('promo')} 
              className="hover:text-emerald-700 transition-colors cursor-pointer flex items-center gap-1 font-semibold text-neutral-800"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>Promo & Bundle</span>
            </button>
            <button 
              onClick={() => { setSelectedCategory('all'); handleNavClick('katalog'); }} 
              className="hover:text-neutral-950 transition-colors cursor-pointer"
            >
              Katalog Produk
            </button>
            <button 
              onClick={() => handleNavClick('kategori')} 
              className="hover:text-neutral-950 transition-colors cursor-pointer"
            >
              Kategori
            </button>
            <button 
              onClick={() => handleNavClick('profil-portofolio')} 
              className="hover:text-neutral-950 transition-colors cursor-pointer"
            >
              Portofolio & Profil
            </button>
            <button 
              onClick={() => handleNavClick('faq')} 
              className="hover:text-neutral-950 transition-colors cursor-pointer"
            >
              FAQ
            </button>
            <button 
              onClick={() => setIsMyOrdersOpen(true)} 
              className="flex items-center gap-1.5 text-neutral-600 hover:text-emerald-700 font-medium transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Pesanan Saya</span>
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200/80 px-2.5 py-1.5 rounded-lg border border-neutral-200 transition-colors cursor-pointer"
              title="Masuk ke Halaman Pengelola & Database"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Admin</span>
            </button>
          </nav>

          {/* Zone 3: Primary Actions (Search, Cart, WhatsApp CTA) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Inline search bar toggle */}
            <div className="relative">
              {showSearchInput ? (
                <div className="flex items-center bg-neutral-100 rounded-full pl-3 pr-2 py-1 border border-neutral-300 w-44 sm:w-60 transition-all">
                  <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="Cari produk digital..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm focus:outline-none text-neutral-800 placeholder-neutral-400"
                    autoFocus
                  />
                  <button 
                    onClick={() => setShowSearchInput(false)}
                    className="p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label="Tutup pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowSearchInput(true)}
                  className="p-2 sm:p-2.5 rounded-full text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                  title="Cari Produk"
                  aria-label="Cari Produk"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 sm:p-2.5 rounded-full text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer flex items-center justify-center group"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-600 text-white font-bold text-[11px] w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-cart-bounce tabular-nums">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* WhatsApp Contact Button (Desktop) */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 rounded-xl hover:bg-emerald-100 transition-colors shadow-2xs whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 fill-emerald-500/20" />
              <span>WhatsApp</span>
            </a>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
              aria-label="Menu navigasi"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-neutral-200 px-5 pt-3 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="space-y-1">
            <button
              onClick={() => handleNavClick('hero')}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 rounded-lg cursor-pointer"
            >
              Beranda
            </button>
            <button
              onClick={() => handleNavClick('promo')}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-emerald-800 bg-emerald-50/60 hover:bg-emerald-100/60 rounded-lg flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Promo Spesial & Bundle</span>
              </span>
              <span className="text-[10px] bg-rose-600 text-white font-bold px-2 py-0.5 rounded-full">
                Diskon
              </span>
            </button>
            <button
              onClick={() => { setSelectedCategory('all'); handleNavClick('katalog'); }}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 rounded-lg cursor-pointer"
            >
              Katalog Produk
            </button>
            <div className="pl-3 py-1 space-y-1 text-xs text-neutral-600">
              <button 
                onClick={() => handleNavClick('katalog', 'website')}
                className="w-full text-left py-1.5 px-2 hover:text-emerald-700 cursor-pointer"
              >
                🌐 Website & Source Code
              </button>
              <button 
                onClick={() => handleNavClick('katalog', 'game-edukasi')}
                className="w-full text-left py-1.5 px-2 hover:text-emerald-700 cursor-pointer"
              >
                🎮 Game Edukasi Interaktif
              </button>
              <button 
                onClick={() => handleNavClick('katalog', 'canva')}
                className="w-full text-left py-1.5 px-2 hover:text-emerald-700 cursor-pointer"
              >
                🎨 Template Canva Guru
              </button>
              <button 
                onClick={() => handleNavClick('katalog', 'powerpoint')}
                className="w-full text-left py-1.5 px-2 hover:text-emerald-700 cursor-pointer"
              >
                📊 Template PPT Sidang & Bisnis
              </button>
            </div>
            <button
              onClick={() => handleNavClick('profil-portofolio')}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 rounded-lg flex items-center justify-between cursor-pointer"
            >
              <span>Portofolio & Profil Pengembang</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Resmi</span>
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 rounded-lg cursor-pointer"
            >
              Pertanyaan Umum (FAQ)
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); setIsMyOrdersOpen(true); }}
              className="w-full text-left py-2.5 px-3 text-sm font-semibold text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100/70 rounded-lg flex items-center justify-between cursor-pointer"
            >
              <span>Pesanan Saya</span>
              <Package className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-2 border-t border-neutral-100 flex flex-col gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat WhatsApp Customer Care</span>
            </a>

            <button
              onClick={() => { setMobileMenuOpen(false); setCurrentView('admin'); }}
              className="w-full text-center py-2.5 px-4 bg-neutral-900 text-neutral-100 hover:bg-neutral-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Buka Halaman Khusus Admin & Database</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
