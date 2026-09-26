import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Package, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Download, 
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../lib/utils';
import { Order } from '../types';

export const MyOrdersModal: React.FC = () => {
  const { 
    isMyOrdersOpen, 
    setIsMyOrdersOpen, 
    orders, 
    setCurrentOrder, 
    setPaymentModalState,
    addToast 
  } = useStore();

  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  if (!isMyOrdersOpen) return null;

  // Filter orders by query or show recent if blank
  const filteredOrders = query.trim()
    ? orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(query.toLowerCase().trim()) ||
          o.customerEmail.toLowerCase().includes(query.toLowerCase().trim()) ||
          o.customerWhatsapp.includes(query.trim())
      )
    : orders.slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const handleOpenPayment = (order: Order) => {
    setCurrentOrder(order);
    setIsMyOrdersOpen(false);
    setPaymentModalState('processing');
  };

  const handleOpenSuccess = (order: Order) => {
    setCurrentOrder(order);
    setIsMyOrdersOpen(false);
    setPaymentModalState('success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-md border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-700" />
            <div>
              <h2 className="text-base font-extrabold text-neutral-900">
                Lacak Pesanan Saya
              </h2>
              <p className="text-[11px] text-neutral-500">
                Akses ulang file unduhan dan cek status pesanan Anda
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsMyOrdersOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Search Box */}
          <form onSubmit={handleSearch} className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-700">
              Cari Berdasarkan Email atau Nomor Pesanan:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Contoh: nama@gmail.com atau TDS-2026..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                Cari
              </button>
            </div>
            <p className="text-[11px] text-neutral-400">
              Tidak perlu kata sandi. Cukup masukkan email yang Anda gunakan saat checkout.
            </p>
          </form>

          {/* Results List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-neutral-500 pb-1 border-b border-neutral-100">
              <span>Riwayat Transaksi Ditemukan ({filteredOrders.length})</span>
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="text-emerald-700 hover:text-emerald-900 font-semibold"
                >
                  Tampilkan Semua
                </button>
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="text-center py-10 px-4 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300">
                <Package className="w-10 h-10 text-neutral-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-neutral-800">
                  Tidak Ada Pesanan Ditemukan
                </h4>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1">
                  Pastikan alamat email atau nomor pesanan Anda sudah diketik dengan tepat.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const isPaid = order.paymentStatus === 'paid';
                  const isPending = order.paymentStatus === 'pending';

                  return (
                    <div
                      key={order.id}
                      className="p-4 bg-neutral-50/80 rounded-2xl border border-neutral-200/90 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-neutral-900">
                            {order.orderNumber}
                          </span>
                          <span className="text-neutral-400">·</span>
                          <span className="text-neutral-500">
                            {new Date(order.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>

                        <span
                          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : isPending
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isPaid ? 'LUNAS (PAID)' : isPending ? 'MENUNGGU PEMBAYARAN' : 'GAGAL / BATAL'}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="space-y-1.5 pl-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <span className="text-neutral-700 truncate max-w-xs sm:max-w-sm">
                              • {item.productTitle}
                            </span>
                            <span className="font-mono text-neutral-500 text-[11px]">
                              {formatIDR(item.price)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-2 border-t border-neutral-200/80 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-neutral-500 text-[11px]">Total Tagihan: </span>
                          <span className="font-mono font-bold text-neutral-900">
                            {formatIDR(order.totalAmount)}
                          </span>
                        </div>

                        {isPaid ? (
                          <button
                            onClick={() => handleOpenSuccess(order)}
                            className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh File Produk</span>
                          </button>
                        ) : isPending ? (
                          <button
                            onClick={() => handleOpenPayment(order)}
                            className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Selesaikan Pembayaran</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenPayment(order)}
                            className="py-1.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold transition-colors"
                          >
                            <span>Coba Lagi</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
