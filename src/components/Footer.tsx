import React from 'react';
import { MessageCircle, Mail, Globe, Shield, Lock, FileText, ArrowUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const Footer: React.FC = () => {
  const { settings, setSelectedCategory, setCurrentView, setIsDeploymentGuideOpen } = useStore();

  const handleNavClick = (sectionId: string, categoryFilter?: string) => {
    if (categoryFilter) {
      setSelectedCategory(categoryFilter);
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const footerWa = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin menanyakan informasi seputar produk digital.`
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-neutral-900 text-white border-t border-neutral-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-neutral-800">
          
          {/* Brand Col */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  className="w-8 h-8 rounded-lg object-contain bg-white p-0.5"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-base">
                  T
                </div>
              )}
              <span className="font-extrabold text-base sm:text-lg tracking-tight uppercase">
                {settings.storeName}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm">
              &ldquo;{settings.tagline}&rdquo;
            </p>

            <p className="text-xs text-neutral-500 leading-relaxed max-w-sm">
              Penyedia produk digital siap pakai terpercaya untuk institusi pendidikan, guru, akademisi, mahasiswa, dan pelaku UMKM di seluruh Indonesia.
            </p>
          </div>

          {/* Nav: Kategori Produk */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Kategori Produk
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'website')}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Website & Source Code
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'game-edukasi')}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Game Edukasi Interaktif
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'canva')}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Template Canva Pembelajaran
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'powerpoint')}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Template PowerPoint Skripsi & Bisnis
                </button>
              </li>
            </ul>
          </div>

          {/* Nav: Bantuan & Kebijakan */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Menu & Kebijakan
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => handleNavClick('profil-portofolio')}
                  className="hover:text-emerald-400 transition-colors text-left"
                >
                  Profil & Portofolio Pengembang
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('faq')}
                  className="hover:text-emerald-400 transition-colors text-left"
                >
                  Tanya Jawab (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('admin')}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Halaman Khusus Admin</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsDeploymentGuideOpen(true)}
                  className="text-neutral-400 hover:text-emerald-300 transition-colors text-left"
                >
                  Panduan Deploy (Rp0)
                </button>
              </li>
              <li>
                <span className="text-neutral-500 hover:text-neutral-400 cursor-pointer">
                  Syarat & Ketentuan Lisensi
                </span>
              </li>
            </ul>
          </div>

          {/* Nav: Kontak & Bantuan */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Layanan Pelanggan
            </h4>
            <div className="space-y-2.5 text-xs text-neutral-400">
              <a
                href={footerWa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp: +{settings.whatsappNumber}</span>
              </a>

              <div className="flex items-center gap-2 text-neutral-400">
                <Mail className="w-4 h-4 text-neutral-500" />
                <span>{settings.supportEmail}</span>
              </div>

              <div className="pt-2 text-[11px] text-neutral-500">
                Jam Operasional Customer Care:<br />
                Senin - Minggu: 08.00 - 22.00 WIB
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 Toriq Digital Store. All Rights Reserved.</p>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('admin')}
              className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-[11px] text-neutral-400"
            >
              <Lock className="w-3 h-3 text-emerald-500" />
              <span>Halaman Khusus Admin</span>
            </button>

            <span aria-hidden="true" className="text-neutral-800">·</span>

            <button
              onClick={scrollToTop}
              className="hover:text-neutral-300 transition-colors flex items-center gap-1 text-[11px]"
            >
              <span>Kembali ke Atas</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
