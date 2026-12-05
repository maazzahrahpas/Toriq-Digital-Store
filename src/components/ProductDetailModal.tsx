import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  MessageCircle, 
  ShieldCheck, 
  CheckCircle2, 
  ExternalLink, 
  Sparkles,
  Zap,
  HelpCircle,
  FileCheck,
  ChevronRight,
  Clock,
  Layers,
  FileCode2,
  Quote
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR, buildWhatsAppLink } from '../lib/utils';
import { Product } from '../types';

export const ProductDetailModal: React.FC = () => {
  const { 
    selectedProduct, 
    setSelectedProduct, 
    addToCart, 
    cart, 
    setIsCheckoutOpen,
    settings,
    products,
    reviews
  } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
    // Lock body scroll when modal is open
    if (selectedProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const product = selectedProduct;
  const isAlreadyInCart = cart.some((item) => item.product.id === product.id);
  const effectivePrice = product.promoPrice ?? product.price;

  const handleBuyNow = () => {
    if (!isAlreadyInCart) {
      addToCart(product, false);
    }
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleAddToCart = () => {
    addToCart(product, true);
  };

  const productWaUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya tertarik dengan produk "${product.title}". Apakah ada promo atau panduan khusus sebelum saya order?`
  );

  // Related products
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id && p.status === 'published')
    .slice(0, 3);

  // Relevant reviews
  const relevantReviews = reviews.filter((r) => 
    r.productName.toLowerCase().includes(product.title.split(' ')[0].toLowerCase()) ||
    r.productName.toLowerCase().includes(product.category)
  );
  const displayReview = relevantReviews.length > 0 ? relevantReviews[0] : reviews[0];

  const images = product.gallery && product.gallery.length > 0 
    ? product.gallery 
    : [product.thumbnail];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/75 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={() => setSelectedProduct(null)}
    >
      <div 
        className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Close Button Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-md border-b border-neutral-100">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <span>Detail Produk Resmi</span>
            <span aria-hidden="true" className="text-neutral-300">/</span>
            <span className="text-neutral-500 capitalize">{product.category.replace('-', ' ')}</span>
          </div>

          <button
            onClick={() => setSelectedProduct(null)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Tutup Detail"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          
          {/* Top Two-Column Grid: Gallery (Left) & Contiguous Purchase Box (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left: Gallery Images */}
            <div className="md:col-span-6 space-y-3">
              <div className="relative aspect-4/3 w-full bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200/90 shadow-xs">
                <img
                  src={images[activeImageIndex] || product.thumbnail}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-all duration-300"
                />

                {product.badge && (
                  <span className="absolute top-3 left-3 bg-neutral-900/90 text-white font-semibold text-[11px] px-2.5 py-1 rounded-md shadow-xs">
                    {product.badge}
                  </span>
                )}
                {product.discountPercentage && (
                  <span className="absolute top-3 right-3 bg-rose-600 text-white font-bold text-[11px] px-2.5 py-1 rounded-md shadow-xs">
                    Hemat {product.discountPercentage}%
                  </span>
                )}
              </div>

              {/* Thumbnails row */}
              {images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'border-neutral-200 hover:border-neutral-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Preview ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Live Demo Link (If available) */}
              {product.demoUrl && (
                <a
                  href={product.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200/80 text-neutral-800 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-neutral-600" />
                  <span>Lihat Demo Interaktif Langsung</span>
                </a>
              )}
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="md:col-span-6 space-y-5">
              
              {/* Rating and Sold */}
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <div className="flex items-center gap-1 font-mono text-neutral-800 font-semibold">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span className="font-bold">{product.rating}</span>
                </div>
                <span aria-hidden="true" className="text-neutral-300">·</span>
                <span className="font-mono tabular-nums">{product.soldCount} pembeli puas</span>
                <span aria-hidden="true" className="text-neutral-300">·</span>
                <span className="text-emerald-700 font-semibold">Akses Instan 24 Jam</span>
              </div>

              {/* Product Title */}
              <h1 className="text-xl sm:text-2xl font-black text-neutral-900 leading-snug">
                {product.title}
              </h1>

              {/* Short Description */}
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {product.shortDescription}
              </p>

              {/* Pricing Box */}
              <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/90 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  Harga Penawaran Resmi
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-neutral-900 font-mono tracking-tight tabular-nums">
                    {formatIDR(effectivePrice)}
                  </span>
                  {product.promoPrice && (
                    <>
                      <span className="text-sm text-neutral-400 line-through font-mono tabular-nums">
                        {formatIDR(product.price)}
                      </span>
                      <span className="bg-rose-50 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-md border border-rose-200">
                        Diskon {product.discountPercentage}%
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Primary Actions: Prominent Beli Sekarang Button */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-6 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Beli Sekarang (Download Instan)</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={handleAddToCart}
                    className={`py-3 px-3 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border ${
                      isAlreadyInCart
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{isAlreadyInCart ? 'Sudah di Keranjang' : '+ Keranjang'}</span>
                  </button>

                  <a
                    href={productWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-3 bg-white hover:bg-emerald-50 text-neutral-800 hover:text-emerald-900 border border-neutral-300 hover:border-emerald-300 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Tanya via WA</span>
                  </a>
                </div>
              </div>

              {/* Digital Product Guarantee Box */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex items-start gap-3 text-xs text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Jaminan Lisensi Resmi & Download Langsung</div>
                  <div className="text-emerald-800/90 text-[11px] leading-relaxed">
                    Produk digital dikirim seketika begitu pembayaran terkonfirmasi otomatis. Tautan unduh file & template aktif selamanya tanpa biaya langganan.
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Section: Comprehensive Details, Specifications & Guidance */}
          <div className="border-t border-neutral-200 pt-8 space-y-8">
            
            {/* Full Prose Description */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-neutral-900">
                Deskripsi Lengkap Produk
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                {product.fullDescription}
              </p>
            </div>

            {/* Benefits & Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Benefits */}
              <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-3">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Manfaat Utama Produk</span>
                </h3>
                <ul className="space-y-2 text-xs text-neutral-600">
                  {(product.benefits || []).map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Features */}
              <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-3">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>Fitur & Keunggulan</span>
                </h3>
                <ul className="space-y-2 text-xs text-neutral-600">
                  {(product.features || []).map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* Package Content & Technical Specifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Package Content (Apa Saja yang Didapatkan) */}
              <div className="p-5 bg-white rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-600" />
                  <span>Apa Saja yang Anda Dapatkan? (Isi Paket)</span>
                </h3>
                <ul className="space-y-2 text-xs text-neutral-600">
                  {(product.packageContent || []).map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-emerald-700 font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Specifications Table (Format file, compatibility, license) */}
              <div className="p-5 bg-white rounded-2xl border border-neutral-200/80 space-y-3 shadow-2xs">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-neutral-700" />
                  <span>Spesifikasi Teknis & Lisensi</span>
                </h3>
                <div className="divide-y divide-neutral-100 text-xs">
                  {Object.entries(product.specifications || {}).map(([key, val]) => (
                    <div key={key} className="py-2.5 flex items-center justify-between">
                      <span className="text-neutral-500">{key}</span>
                      <span className="font-semibold text-neutral-900">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Cara Memperoleh & Menggunakan (Alur Transaksi Jelas) */}
            <div className="p-6 bg-neutral-900 text-white rounded-2xl space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Alur Pembelian & Penggunaan Produk (Sangat Mudah)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-neutral-300">
                <div className="space-y-1.5 p-3 rounded-xl bg-neutral-800/80 border border-neutral-700/60">
                  <div className="font-mono text-emerald-400 font-bold text-sm">01. Checkout Cepat</div>
                  <p className="leading-relaxed">Klik &ldquo;Beli Sekarang&rdquo; lalu isi nama, email, dan WhatsApp aktif Anda.</p>
                </div>
                <div className="space-y-1.5 p-3 rounded-xl bg-neutral-800/80 border border-neutral-700/60">
                  <div className="font-mono text-emerald-400 font-bold text-sm">02. Pembayaran Otomatis</div>
                  <p className="leading-relaxed">Scan QRIS dari aplikasi bank/e-wallet mana saja atau transfer Virtual Account.</p>
                </div>
                <div className="space-y-1.5 p-3 rounded-xl bg-neutral-800/80 border border-neutral-700/60">
                  <div className="font-mono text-emerald-400 font-bold text-sm">03. Download & Gunakan</div>
                  <p className="leading-relaxed">Link unduh file atau copy template Canva langsung terbuka dan tersimpan ke email.</p>
                </div>
              </div>
            </div>

            {/* Testimonial Highlight for this Product */}
            {displayReview && (
              <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Ulasan Pembeli Terverifikasi</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {[...Array(displayReview.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-neutral-700 italic leading-relaxed">
                  &ldquo;{displayReview.comment}&rdquo;
                </p>
                <div className="text-[11px] text-neutral-500 font-medium">
                  — <span className="font-bold text-neutral-800">{displayReview.authorName}</span> ({displayReview.role}) · {displayReview.date}
                </div>
              </div>
            )}

            {/* Related Products Section */}
            {relatedProducts.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-neutral-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-neutral-900">
                    Produk Terkait Lainnya
                  </h3>
                  <span className="text-xs text-neutral-500">Kategori serupa</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => {
                        setSelectedProduct(rel);
                      }}
                      className="p-3 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200/80 cursor-pointer transition-all flex items-center gap-3 group"
                    >
                      <img
                        src={rel.thumbnail}
                        alt={rel.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-neutral-900 truncate group-hover:text-emerald-700">
                          {rel.title}
                        </div>
                        <div className="text-[11px] text-neutral-500 font-mono tabular-nums">
                          {formatIDR(rel.promoPrice ?? rel.price)}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-700 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
