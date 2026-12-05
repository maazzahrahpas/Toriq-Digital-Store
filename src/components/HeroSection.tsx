import React from 'react';
import { ArrowRight, Flame, MessageCircle, Sparkles, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const HeroSection: React.FC = () => {
  const { settings, setSelectedCategory, setSortOption, siteConfig } = useStore();

  const handleExploreProducts = () => {
    setSelectedCategory('all');
    const catalog = document.getElementById('katalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBestSellers = () => {
    setSelectedCategory('all');
    setSortOption('terlaris');
    const catalog = document.getElementById('katalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const heroWaUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya tertarik untuk konsultasi produk digital siap pakai.`
  );

  return (
    <section id="hero" className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-hidden bg-radial-[at_top_right] from-emerald-50/70 via-white to-neutral-50/90 border-b border-neutral-100">
      {/* Subtle background ambient blur */}
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Headline and Call To Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Value Proposition Kicker (Unboxed clean metadata, anti-pill) */}
            <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{siteConfig?.announcementBadge || 'Toko Produk Digital Terpercaya · Akses Instan 24/7'}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-black tracking-tight text-neutral-900 leading-[1.14] text-balance">
              {siteConfig?.heroTitle ? (
                siteConfig.heroTitle
              ) : (
                <>
                  Produk Digital Siap Pakai untuk{' '}
                  <span className="text-emerald-700 underline decoration-emerald-300/80 decoration-wavy decoration-2 underline-offset-4">
                    Mempermudah Pekerjaan Anda
                  </span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
              {siteConfig?.heroSubtitle || 'Temukan website, game edukasi, template Canva, dan template PowerPoint siap pakai dengan desain profesional dan mudah digunakan untuk guru, mahasiswa, dan UMKM.'}
            </p>

            {/* CTAs as requested: "Jelajahi Produk" & "Produk Terlaris" */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={handleExploreProducts}
                className="w-full sm:w-auto px-7 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Jelajahi Produk</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleBestSellers}
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-emerald-50 text-neutral-900 hover:text-emerald-900 font-bold text-sm sm:text-base rounded-xl border border-neutral-300 hover:border-emerald-300 transition-all shadow-2xs hover:shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Produk Terlaris</span>
              </button>

              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 py-3.5 text-neutral-600 hover:text-emerald-800 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Konsultasi Gratis</span>
              </a>
            </div>

            {/* Trust Markers Bar (Clean unboxed inline metadata) */}
            <div className="pt-4 border-t border-neutral-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-neutral-500 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Download Otomatis & Cepat</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Garansi Akses Selamanya</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Panduan Lengkap Pemakaian</span>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Showcase Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              
              {/* Decorative subtle backdrop halo */}
              <div className="absolute -inset-2 bg-gradient-to-tr from-emerald-500/20 to-teal-500/10 rounded-3xl blur-2xl -z-10 animate-pulse-glow" />

              {/* Main Showcase Image Frame */}
              <div className="relative rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-200/90 shadow-2xl">
                <img
                  src={siteConfig?.heroImage || "/src/assets/images/hero_digital_showcase_1790414729855.jpg"}
                  alt="Toriq Digital Store Showcase Produk Siap Pakai"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto aspect-16/10 object-cover object-center transform hover:scale-[1.02] transition-transform duration-500"
                />

                {/* Subtle scrim bottom overlay */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-neutral-950/90 via-neutral-900/60 to-transparent flex items-center justify-between text-white text-xs">
                  <div>
                    <p className="font-semibold tracking-wide">Koleksi Produk Terpilih</p>
                    <p className="text-neutral-300 text-[11px]">Website · Edu-Game · Canva · PowerPoint</p>
                  </div>
                  <span className="font-mono text-emerald-400 font-semibold bg-neutral-800/80 px-2.5 py-1 rounded-md text-[11px]">
                    Siap Pakai
                  </span>
                </div>
              </div>

              {/* Floating Mini Highlight Card */}
              <div className="absolute -bottom-5 -left-4 sm:-bottom-6 sm:-left-6 bg-white p-3.5 sm:p-4 rounded-xl shadow-xl border border-neutral-100 flex items-center gap-3 max-w-xs">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-neutral-900">1.200+ Pembeli Terverifikasi</div>
                  <div className="text-[11px] text-neutral-500">Guru, Dosen, Mahasiswa, & UMKM</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
