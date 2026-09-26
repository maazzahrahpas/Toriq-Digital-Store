import React from 'react';
import { AlertCircle, RefreshCw, MessageCircle, X, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const OrderFailedModal: React.FC = () => {
  const { 
    currentOrder, 
    paymentModalState, 
    setPaymentModalState, 
    settings 
  } = useStore();

  if (paymentModalState !== 'failed' || !currentOrder) return null;

  const handleRetry = () => {
    // Return to processing/payment screen
    setPaymentModalState('processing');
  };

  const failedWa = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya mengalami kendala pada pembayaran pesanan ${currentOrder.orderNumber}. Mohon dibantu.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/80 backdrop-blur-xs animate-in zoom-in-95 duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 bg-rose-50 text-center border-b border-rose-100 relative">
          <button
            onClick={() => setPaymentModalState(null)}
            className="absolute top-4 right-4 p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-rose-200">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-extrabold text-neutral-900">
            Pembayaran Tidak Berhasil
          </h2>
          <p className="text-xs text-neutral-600 max-w-xs mx-auto mt-1">
            Maaf, kami belum dapat memverifikasi pembayaran untuk pesanan Anda.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-500">Nomor Pesanan:</span>
              <span className="font-mono font-bold text-neutral-800">{currentOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Kemungkinan Penyebab:</span>
              <span className="text-neutral-800 text-right">Waktu sesi habis / Transaksi dibatalkan</span>
            </div>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed text-center">
            Jangan khawatir, saldo Anda tidak akan terpotong jika transaksi belum berhasil. Silakan coba kembali atau hubungi kami melalui WhatsApp jika Anda telah mentransfer dana.
          </p>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleRetry}
              className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Coba Bayar Lagi</span>
            </button>

            <a
              href={failedWa}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Bantuan Konfirmasi via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
