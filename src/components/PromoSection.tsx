import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Clock, 
  Tag, 
  Copy, 
  Check, 
  ArrowRight, 
  CheckCircle2, 
  PackageCheck
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../lib/utils';

export const PromoSection: React.FC = () => {
  const { products, addToCart, setIsCartOpen, applyCoupon, addToast } = useStore();
  
  // Real countdown timer to end of today (or rolling 12-hour flash deal)
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 8,
    minutes: 42,
    seconds: 15
  });

  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Reset loop for promo continuity
          return { hours: 11, minutes: 59, seconds: 59 };
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCopyVoucher = async (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    const res = await applyCoupon(code);
    if (res.success) {
      addToast(`Kode kupon "${code}" berhasil disalin & diterapkan ke keranjang!`, 'success');
    } else {
      addToast(`Kode kupon "${code}" berhasil disalin! ${res.message}`, 'info');
    }
    setTimeout(() => setCopiedCode(null), 3000);
  };

  // Find products for bundles
  const canvaProduct = products.find((p) => p.category === 'canva');
  const gameProduct = products.find((p) => p.category === 'game-edukasi');
  const webProduct = products.find((p) => p.category === 'website');
  const pptProduct = products.find((p) => p.category === 'powerpoint');

  const handleAddBundleEducator = async () => {
    let addedCount = 0;
    let bundleTotal = 0;
    if (canvaProduct) {
      addToCart(canvaProduct, false);
      bundleTotal += canvaProduct.promoPrice ?? canvaProduct.price;
      addedCount++;
    }
    if (gameProduct) {
      addToCart(gameProduct, false);
      bundleTotal += gameProduct.promoPrice ?? gameProduct.price;
      addedCount++;
    }
    await applyCoupon('GURUJUARA', bundleTotal);
    addToast(`Paket Pendidik Kreatif (${addedCount} produk) berhasil masuk ke keranjang dengan diskon kupon!`, 'success');
    setIsCartOpen(true);
  };

  const handleAddBundleBusiness = async () => {
    let addedCount = 0;
    let bundleTotal = 0;
    if (webProduct) {
      addToCart(webProduct, false);
      bundleTotal += webProduct.promoPrice ?? webProduct.price;
      addedCount++;
    }
    if (pptProduct) {
      addToCart(pptProduct, false);
      bundleTotal += pptProduct.promoPrice ?? pptProduct.price;
      addedCount++;
    }
    await applyCoupon('TORIQHEMAT15', bundleTotal);
    addToast(`Paket Digital Pro (${addedCount} produk) berhasil masuk ke keranjang dengan diskon 15%!`, 'success');
    setIsCartOpen(true);
  };

  const vouchers = [
    {
      code: 'TORIQHEMAT15',
      label: 'Diskon 15%',
      desc: 'Tanpa min. belanja produk',
      badge: 'Semua Produk'
    },
    {
      code: 'GURUJUARA',
      label: 'Potongan Rp 25.000',
      desc: 'Khusus Canva & Edukasi',
      badge: 'Paling Populer'
    },
    {
      code: 'MAHASISWA20',
      label: 'Diskon 20%',
      desc: 'Presentasi PPT & Skripsi',
      badge: 'Khusus Akademik'
    }
  ];

  return (
    <section id="promo" className="py-14 sm:py-20 bg-neutral-900 text-white relative overflow-hidden">
      {/* Subtle ambient lighting */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header with Live Countdown */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 pb-10 border-b border-neutral-800">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Flame className="w-4 h-4 text-emerald-400 fill-emerald-400/30" />
              <span>Promo Spesial & Paket Bundle Hemat</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
              Penawaran Terbatas Hari Ini
            </h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Dapatkan produk digital berkualitas tinggi dengan harga paket istimewa. Klaim kupon langsung untuk potongan harga instan.
            </p>
          </div>

          {/* Countdown Clock Box */}
          <div className="bg-neutral-800/80 border border-neutral-700/80 rounded-2xl p-4 sm:p-5 flex items-center gap-4 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Berakhir dalam:</span>
            </div>
            
            <div className="flex items-center gap-2 font-mono text-sm sm:text-base font-extrabold">
              <div className="bg-neutral-900 border border-neutral-700 text-emerald-400 px-2.5 py-1.5 rounded-lg text-center min-w-10">
                {String(timeLeft.hours).padStart(2, '0')}
                <span className="block text-[9px] font-sans font-medium text-neutral-400">Jam</span>
              </div>
              <span className="text-neutral-500 font-bold">:</span>
              <div className="bg-neutral-900 border border-neutral-700 text-emerald-400 px-2.5 py-1.5 rounded-lg text-center min-w-10">
                {String(timeLeft.minutes).padStart(2, '0')}
                <span className="block text-[9px] font-sans font-medium text-neutral-400">Menit</span>
              </div>
              <span className="text-neutral-500 font-bold">:</span>
              <div className="bg-neutral-900 border border-neutral-700 text-amber-400 px-2.5 py-1.5 rounded-lg text-center min-w-10">
                {String(timeLeft.seconds).padStart(2, '0')}
                <span className="block text-[9px] font-sans font-medium text-neutral-400">Detik</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2 Curated Bundle Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-10">
          
          {/* Bundle 1: Paket Pendidik Kreatif */}
          <div className="bg-neutral-800/60 rounded-3xl p-6 sm:p-8 border border-neutral-700/80 hover:border-emerald-500/50 transition-all flex flex-col justify-between space-y-6 relative group shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono tracking-wider text-emerald-400 uppercase bg-emerald-950/80 border border-emerald-800/80 px-3 py-1 rounded-full">
                  PAKET GURU & PENDIDIK
                </span>
                <span className="text-xs font-extrabold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-md">
                  HEMAT 55%
                </span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-400 transition-colors">
                  Paket Pendidik Kreatif Nusantara
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1 leading-relaxed">
                  Gabungan 150+ Template Canva Kurikulum Merdeka + Game Edukasi Interaktif Anak. Solusi lengkap agar siswa antusias belajar.
                </p>
              </div>

              {/* What's included */}
              <div className="space-y-2.5 pt-2">
                <div className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wider">
                  Isi Paket Bundle:
                </div>
                <div className="space-y-2 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Template Canva Media Pembelajaran & RPP (150+ Slide Siap Edit)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Game Edukasi HTML5 Mengenal Huruf, Angka & Hewan Interaktif</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Akses Selamanya + Video Panduan Edit Canva di Smartphone & Laptop</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price & CTA */}
            <div className="pt-6 border-t border-neutral-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-neutral-400 line-through font-mono">
                  {formatIDR(335000)}
                </div>
                <div className="text-2xl font-black font-mono text-white tracking-tight">
                  {formatIDR(149000)}
                </div>
              </div>

              <button
                onClick={handleAddBundleEducator}
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer group/btn"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Klaim Paket Pendidik</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Bundle 2: Paket Digital Pro */}
          <div className="bg-neutral-800/60 rounded-3xl p-6 sm:p-8 border border-neutral-700/80 hover:border-emerald-500/50 transition-all flex flex-col justify-between space-y-6 relative group shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono tracking-wider text-teal-400 uppercase bg-teal-950/80 border border-teal-800/80 px-3 py-1 rounded-full">
                  PAKET DEVELOPER & BISNIS
                </span>
                <span className="text-xs font-extrabold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-md">
                  HEMAT 51%
                </span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-400 transition-colors">
                  Paket Digital Pro: Web & Master Deck
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1 leading-relaxed">
                  Source code website profil terpadu sekolah / UMKM ditambah 90+ slide presentasi PowerPoint eksekutif siap pakai.
                </p>
              </div>

              {/* What's included */}
              <div className="space-y-2.5 pt-2">
                <div className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wider">
                  Isi Paket Bundle:
                </div>
                <div className="space-y-2 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Source Code Website Profil Lengkap dengan Modul Berita & Kontak</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Template PPT Sidang Skripsi & Bisnis Eksekutif (90+ Slide HD)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Panduan Deploy Gratis Tanpa Biaya Bulanan & Dukungan Konsultasi</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price & CTA */}
            <div className="pt-6 border-t border-neutral-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-neutral-400 line-through font-mono">
                  {formatIDR(510000)}
                </div>
                <div className="text-2xl font-black font-mono text-white tracking-tight">
                  {formatIDR(249000)}
                </div>
              </div>

              <button
                onClick={handleAddBundleBusiness}
                className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer group/btn"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Klaim Paket Digital Pro</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

        </div>

        {/* Voucher Cards Strip */}
        <div className="mt-12 pt-8 border-t border-neutral-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-400" />
                <span>Kupon Diskon Aktif Siap Pakai</span>
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                Klik tombol salin pada kupon untuk langsung menerapkannya pada keranjang Anda:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {vouchers.map((v) => (
              <div
                key={v.code}
                className="bg-neutral-800/80 border border-neutral-700 hover:border-neutral-600 rounded-2xl p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase font-semibold block">
                    {v.badge}
                  </span>
                  <div className="font-mono font-black text-sm text-white tracking-wider mt-0.5">
                    {v.code}
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {v.label} · {v.desc}
                  </div>
                </div>

                <button
                  onClick={() => handleCopyVoucher(v.code)}
                  className="px-3 py-1.5 bg-neutral-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1 cursor-pointer"
                  title="Salin dan gunakan kupon"
                >
                  {copiedCode === v.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-200" />
                      <span className="text-emerald-200">Aktif</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Pakai</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
