import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  QrCode, 
  CreditCard, 
  Wallet, 
  MessageCircle, 
  ArrowLeft,
  AlertCircle,
  FileCheck2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR, validateEmail, validateIndonesianPhone, buildWhatsAppLink } from '../lib/utils';
import { PaymentMethod } from '../types';

export const CheckoutModal: React.FC = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartSubtotal, 
    cartDiscount, 
    cartTotal,
    appliedCoupon,
    createOrder,
    openPaymentConfirmation,
    settings,
    clearCart
  } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  const paymentOptions: Array<{ id: PaymentMethod; label: string; icon: string; desc: string }> = [
    { 
      id: 'qris', 
      label: 'QRIS Instan (Semua E-Wallet & Bank)', 
      icon: 'qris', 
      desc: 'BCA, Mandiri, BRI, BNI, GoPay, OVO, Dana, ShopeePay & LinkAja' 
    },
    { 
      id: 'gopay', 
      label: 'GoPay / E-Wallet', 
      icon: 'wallet', 
      desc: 'Scan QR barcode GoPay instan dari smartphone' 
    },
    { 
      id: 'bca_va', 
      label: 'BCA Virtual Account', 
      icon: 'bank', 
      desc: 'Nomor VA otomatis terverifikasi 24/7' 
    },
    { 
      id: 'bri_va', 
      label: 'BRI Virtual Account (BRIVA)', 
      icon: 'bank', 
      desc: 'Transfer via BRImo, ATM BRI, atau Internet Banking' 
    },
    { 
      id: 'mandiri_va', 
      label: 'Mandiri Virtual Account', 
      icon: 'bank', 
      desc: 'Transfer via Livin by Mandiri atau ATM' 
    }
  ];

  const handleValidation = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Nama lengkap wajib diisi.';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Nama minimal 3 karakter.';
    }

    if (!email.trim()) {
      newErrors.email = 'Alamat email wajib diisi untuk pengiriman file produk.';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Format alamat email tidak valid (contoh: nama@gmail.com).';
    }

    if (!whatsapp.trim()) {
      newErrors.whatsapp = 'Nomor WhatsApp aktif wajib diisi.';
    } else if (!validateIndonesianPhone(whatsapp)) {
      newErrors.whatsapp = 'Nomor WhatsApp minimal 10 digit (contoh: 081234567890).';
    }

    if (cart.length === 0) {
      newErrors.cart = 'Keranjang belanja kosong. Silakan pilih produk terlebih dahulu.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleValidation()) return;

    setIsSubmitting(true);
    try {
      const order = await createOrder({
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerWhatsapp: whatsapp.trim(),
        notes: notes.trim(),
        paymentMethod
      });

      // Clear shopping cart
      clearCart();

      // Close checkout modal and navigate immediately to the dedicated Payment Confirmation Page
      setIsCheckoutOpen(false);
      openPaymentConfirmation(order);
    } catch (err) {
      console.error(err);
      setErrors({ form: 'Maaf, terjadi kendala saat memproses pesanan. Silakan coba kembali beberapa saat lagi.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkoutWaUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya sedang di halaman checkout dan butuh bantuan pemesanan.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-md border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-extrabold text-neutral-900">
              Checkout & Konfirmasi Pesanan
            </span>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Tutup checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 space-y-6">
          
          {errors.form && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errors.form}</span>
            </div>
          )}

          {/* Customer Information Form */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              01. Data Pembeli Produk Digital
            </h3>

            <div className="space-y-3">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 ${
                    errors.name ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30' : 'border-neutral-300 focus:ring-emerald-500/20'
                  }`}
                />
                {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Alamat Email Aktif <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com (link produk & invoice dikirim ke sini)"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 ${
                    errors.email ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30' : 'border-neutral-300 focus:ring-emerald-500/20'
                  }`}
                />
                {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Pastikan email benar karena file digital & bukti transaksi akan dikirim otomatis.
                </p>
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Nomor WhatsApp <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="081234567890"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.value);
                    if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 ${
                    errors.whatsapp ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30' : 'border-neutral-300 focus:ring-emerald-500/20'
                  }`}
                />
                {errors.whatsapp && <p className="text-[11px] text-rose-600 mt-1">{errors.whatsapp}</p>}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Mohon dibantu panduan edit Canva untuk pemula"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              02. Pilih Metode Pembayaran Resmi
            </h3>

            <div className="space-y-2">
              {paymentOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === opt.id
                      ? 'border-emerald-600 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-500/20'
                      : 'border-neutral-200 hover:border-neutral-300 bg-neutral-50/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_method"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-neutral-900">
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {opt.desc}
                      </div>
                    </div>
                  </div>

                  <span className="font-mono text-[10px] text-neutral-400 font-semibold uppercase">
                    Otomatis
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Order Summary Box */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              03. Ringkasan Pesanan ({cart.length} Produk)
            </h3>

            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80 space-y-3">
              <div className="space-y-2 max-h-36 overflow-y-auto divide-y divide-neutral-200/60 pr-1">
                {cart.map((item) => {
                  const price = item.product.promoPrice ?? item.product.price;
                  return (
                    <div key={item.product.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                      <span className="text-neutral-800 font-medium truncate max-w-xs sm:max-w-sm">
                        {item.product.title}
                      </span>
                      <span className="font-mono font-bold text-neutral-900 shrink-0 ml-2 tabular-nums">
                        {formatIDR(price)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-neutral-200/80 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatIDR(cartSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Diskon Kupon ({appliedCoupon?.code})</span>
                    <span className="font-mono tabular-nums">-{formatIDR(cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-900 font-extrabold text-sm pt-2 border-t border-neutral-200">
                  <span>Total Tagihan</span>
                  <span className="font-mono text-emerald-700 text-base tabular-nums">{formatIDR(cartTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>
                {isSubmitting ? 'Memproses Pesanan...' : `Bayar Sekarang ${formatIDR(cartTotal)}`}
              </span>
            </button>

            <div className="flex items-center justify-between text-xs text-neutral-500 pt-2">
              <a
                href={checkoutWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-emerald-700 hover:text-emerald-900 font-medium"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Butuh bantuan? Chat WhatsApp</span>
              </a>

              <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                <Lock className="w-3 h-3 text-neutral-400" />
                <span>Enkripsi Aman 256-bit</span>
              </span>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
