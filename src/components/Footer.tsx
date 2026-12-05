import React from 'react';
import { MessageCircle, Mail, Globe, Shield, Lock, FileText, ArrowUp, Instagram, Linkedin, Github } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const Footer: React.FC = () => {
  const { settings, setSelectedCategory, setCurrentView, setIsDeploymentGuideOpen, founder } = useStore();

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
              Toko produk digital resmi penyedia Website, Game Edukasi, Template Canva, dan Template PowerPoint siap pakai dengan lisensi resmi dan download instan untuk seluruh Indonesia.
            </p>

            {/* Social Links */}
            {founder?.socialLinks && (
              <div className="flex items-center gap-3 pt-2 text-neutral-400">
                {founder.socialLinks.instagram && (
                  <a
                    href={founder.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 hover:text-white transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {founder.socialLinks.linkedin && (
                  <a
                    href={founder.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 hover:text-white transition-colors"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {founder.socialLinks.github && (
                  <a
                    href={founder.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 hover:text-white transition-colors"
                    aria-label="GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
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
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Website & Source Code Siap Pakai
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'game-edukasi')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Game Edukasi Interaktif HTML5
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'canva')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Template Canva Pembelajaran Guru
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('katalog', 'powerpoint')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Template PowerPoint Sidang & Bisnis
                </button>
              </li>
            </ul>
          </div>

          {/* Nav: Menu & Kebijakan */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Menu & Bantuan
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => handleNavClick('promo')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Promo & Paket Bundle
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('profil-portofolio')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Portofolio & Pengembang
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('faq')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Tanya Jawab (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsDeploymentGuideOpen(true)}
                  className="text-neutral-400 hover:text-emerald-300 transition-colors cursor-pointer text-left"
                >
                  Panduan Deploy (Rp0)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('admin')}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin Dashboard</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Nav: Kontak & Customer Support */}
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
                <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>WhatsApp: +{settings.whatsappNumber}</span>
              </a>

              <div className="flex items-center gap-2 text-neutral-400">
                <Mail className="w-4 h-4 text-neutral-500 shrink-0" />
                <span>{settings.supportEmail}</span>
              </div>

              <div className="pt-2 text-[11px] text-neutral-500 leading-relaxed">
                Jam Operasional Customer Care:<br />
                Senin – Minggu: 08.00 – 22.00 WIB<br />
                <span className="text-emerald-400">Verifikasi QRIS & Unduh: Otomatis 24 Jam</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Payments & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 {settings.storeName || 'Toriq Digital Store'}. Seluruh Hak Cipta Dilindungi.</p>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('admin')}
              className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-[11px] text-neutral-400 cursor-pointer"
            >
              <Lock className="w-3 h-3 text-emerald-500" />
              <span>Admin Toko</span>
            </button>

            <span aria-hidden="true" className="text-neutral-800">·</span>

            <button
              onClick={scrollToTop}
              className="hover:text-neutral-300 transition-colors flex items-center gap-1 text-[11px] cursor-pointer"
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
