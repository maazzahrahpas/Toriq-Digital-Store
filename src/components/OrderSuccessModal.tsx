import React from 'react';
import { 
  CheckCircle2, 
  Download, 
  ExternalLink, 
  FileText, 
  Printer, 
  MessageCircle, 
  X, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR, buildWhatsAppLink } from '../lib/utils';

export const OrderSuccessModal: React.FC = () => {
  const { 
    currentOrder, 
    paymentModalState, 
    setPaymentModalState, 
    settings,
    addToast 
  } = useStore();

  if (paymentModalState !== 'success' || !currentOrder) return null;

  const handleDownload = (productTitle: string, url: string) => {
    // If it's a Canva or Google Drive preview link, open in new tab
    if (url.startsWith('http')) {
      window.open(url, '_blank');
      addToast(`Membuka akses untuk "${productTitle}"`, 'info');
    } else {
      // Direct file trigger
      const link = document.createElement('a');
      link.href = url;
      link.download = `${productTitle}.zip`;
      link.click();
      addToast(`Mengunduh berkas "${productTitle}"...`, 'success');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const successWa = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya sudah berhasil menyelesaikan pembayaran untuk order ${currentOrder.orderNumber}. Terima kasih!`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/80 backdrop-blur-xs animate-in zoom-in-95 duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Celebration Banner */}
        <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white text-center rounded-t-3xl relative overflow-hidden">
          <button
            onClick={() => setPaymentModalState(null)}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 bg-white/20 backdrop-blur-xs rounded-2xl flex items-center justify-center mx-auto mb-3 text-white border border-white/30">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Pembayaran Berhasil!
          </h2>
          <p className="text-xs text-emerald-100 max-w-sm mx-auto mt-1">
            Terima kasih! Pesanan Anda telah diverifikasi secara otomatis dan akses produk digital telah aktif selamanya.
          </p>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Order Details Badge Row */}
          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-neutral-500">Nomor Pesanan:</span>
              <span className="font-mono font-bold text-neutral-900">{currentOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-500">Status Pembayaran:</span>
              <span className="font-mono text-emerald-700 font-bold bg-emerald-100/80 px-2 py-0.5 rounded-md">
                LUNAS (PAID)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-500">Nama Pembeli:</span>
              <span className="font-semibold text-neutral-800">{currentOrder.customerName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-500">Email Penerima:</span>
              <span className="font-mono text-neutral-800">{currentOrder.customerEmail}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-neutral-200 font-bold text-sm">
              <span className="text-neutral-900">Total Dibayar:</span>
              <span className="font-mono text-emerald-700">{formatIDR(currentOrder.totalAmount)}</span>
            </div>
          </div>

          {/* Digital Products Download Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Akses & Unduh Produk Anda</span>
              </h3>
              <span className="text-[11px] text-emerald-700 font-medium">Link Aman</span>
            </div>

            <div className="space-y-2.5">
              {currentOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-white rounded-2xl border-2 border-emerald-500/30 hover:border-emerald-500 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.thumbnail}
                      alt={item.productTitle}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 bg-neutral-100"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-neutral-900 line-clamp-1">
                        {item.productTitle}
                      </div>
                      <div className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                        Metode: {item.deliveryMethod === 'canva' ? 'Template Link Canva' : item.deliveryMethod === 'zip' ? 'File ZIP Source' : 'Akses Google Drive'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(item.productTitle, item.downloadUrl)}
                    className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    {item.deliveryMethod === 'canva' || item.deliveryMethod === 'link' ? (
                      <>
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Buka Template</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download File</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Guarantee Note */}
          <div className="p-3.5 bg-neutral-50 rounded-xl text-xs text-neutral-600 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              Bukti pembelian serta tautan unduh produk telah dikirimkan ke alamat email Anda ({currentOrder.customerEmail}). Anda juga dapat memeriksa kapan saja melalui menu <strong>Pesanan Saya</strong> di navbar.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handlePrint}
              className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Bukti</span>
            </button>

            <a
              href={successWa}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Dukungan WhatsApp</span>
            </a>
          </div>

        </div>
      </div>
    </div>
  );
};
