import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../lib/utils';

export const CartDrawer: React.FC = () => {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    removeFromCart, 
    clearCart,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    setIsCheckoutOpen,
    addToast
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setCouponError('');
    const res = await applyCoupon(couponInput);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      addToast(res.message, 'success');
      setCouponInput('');
    }
  };

  const handleApplyQuickCoupon = async (code: string) => {
    setCouponError('');
    const res = await applyCoupon(code);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      addToast(res.message, 'success');
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-950/60 backdrop-blur-2xs transition-opacity animate-in fade-in duration-200"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-neutral-200 animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-neutral-800" />
              <h2 className="text-base font-extrabold text-neutral-900">
                Keranjang Belanja
              </h2>
              <span className="font-mono text-xs bg-neutral-100 text-neutral-600 px-2.5 py-0.5 rounded-full font-bold">
                {cart.length} item
              </span>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
              aria-label="Tutup keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <div className="w-16 h-16 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1">
                  Keranjang Masih Kosong
                </h3>
                <p className="text-xs text-neutral-500 max-w-xs mb-6 leading-relaxed">
                  Pilih website, game edukasi, template Canva, atau PPT siap pakai favorit Anda untuk mulai belajar dan berkarya.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition-colors shadow-2xs cursor-pointer"
                >
                  Jelajahi Produk
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-neutral-500 pb-2 border-b border-neutral-100">
                  <span>Daftar Lisensi Produk Digital</span>
                  <button 
                    onClick={clearCart} 
                    className="text-neutral-400 hover:text-rose-600 text-[11px] cursor-pointer"
                  >
                    Kosongkan Semua
                  </button>
                </div>

                <div className="space-y-3">
                  {cart.map((item) => {
                    const price = item.product.promoPrice ?? item.product.price;
                    return (
                      <div
                        key={item.product.id}
                        className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80 flex gap-3 items-start relative group hover:border-neutral-300 transition-colors"
                      >
                        <img
                          src={item.product.thumbnail}
                          alt={item.product.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-neutral-200"
                        />

                        <div className="flex-1 min-w-0 pr-6">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {item.product.category}
                          </span>
                          <h4 className="text-xs font-bold text-neutral-900 line-clamp-2 leading-snug">
                            {item.product.title}
                          </h4>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-mono text-xs font-bold text-neutral-900 tabular-nums">
                              {formatIDR(price)}
                            </span>
                            {item.product.promoPrice && (
                              <span className="text-[10px] text-neutral-400 line-through font-mono tabular-nums">
                                {formatIDR(item.product.price)}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="absolute top-3 right-3 text-neutral-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                          title="Hapus produk"
                          aria-label="Hapus produk"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Digital Notice */}
                <div className="p-3 bg-neutral-100 rounded-xl text-[11px] text-neutral-600 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Produk digital 1 lisensi per transaksi. Link download instan langsung aktif selamanya.</span>
                </div>

                {/* Coupon Box */}
                <div className="pt-2">
                  {appliedCoupon ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs">
                        <Tag className="w-4 h-4 text-emerald-600" />
                        <div>
                          <span className="font-bold text-emerald-900 font-mono">{appliedCoupon.code}</span>
                          <span className="text-[11px] text-emerald-700 ml-1.5 font-medium">
                            (-{appliedCoupon.discountPercent ? `${appliedCoupon.discountPercent}%` : formatIDR(appliedCoupon.discountNominal || 0)})
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <input
                              type="text"
                              placeholder="Kode kupon diskon..."
                              value={couponInput}
                              onChange={(e) => {
                                setCouponInput(e.target.value.toUpperCase());
                                setCouponError('');
                              }}
                              className="w-full pl-3 pr-2 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs uppercase font-mono tracking-wider focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Terapkan
                          </button>
                        </div>
                        {couponError && (
                          <p className="text-[11px] text-rose-600 pl-1">{couponError}</p>
                        )}
                      </form>

                      {/* Quick Coupon Suggestions */}
                      <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 pl-1">
                        <span>Pilihan:</span>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickCoupon('TORIQHEMAT15')}
                          className="font-mono text-emerald-700 font-bold hover:underline cursor-pointer"
                        >
                          TORIQHEMAT15 (-15%)
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickCoupon('GURUJUARA')}
                          className="font-mono text-emerald-700 font-bold hover:underline cursor-pointer"
                        >
                          GURUJUARA (-25k)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Footer Totals & Checkout */}
          {cart.length > 0 && (
            <div className="p-6 bg-neutral-50 border-t border-neutral-200 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium tabular-nums">{formatIDR(cartSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Diskon Kupon</span>
                    <span className="font-mono tabular-nums">-{formatIDR(cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-900 font-extrabold text-sm pt-2 border-t border-neutral-200/80">
                  <span>Total Pembayaran</span>
                  <span className="font-mono text-base text-emerald-700 tabular-nums">{formatIDR(cartTotal)}</span>
                </div>
              </div>

              <button
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
