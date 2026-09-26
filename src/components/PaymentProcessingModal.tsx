import React, { useState, useEffect } from 'react';
import { 
  X, 
  QrCode, 
  Copy, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  RefreshCw,
  ExternalLink,
  MessageCircle,
  HelpCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR, buildWhatsAppLink } from '../lib/utils';

export const PaymentProcessingModal: React.FC = () => {
  const { 
    currentOrder, 
    paymentModalState, 
    setPaymentModalState, 
    updateOrderStatus,
    settings,
    addToast 
  } = useStore();

  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes timer
  const [copiedVA, setCopiedVA] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (paymentModalState !== 'processing') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paymentModalState]);

  if (paymentModalState !== 'processing' || !currentOrder) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleCopyVA = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVA(true);
    addToast('Nomor Virtual Account berhasil disalin!', 'success');
    setTimeout(() => setCopiedVA(false), 3000);
  };

  const handleSimulateSuccess = () => {
    setIsChecking(true);
    setTimeout(() => {
      updateOrderStatus(currentOrder.id, 'paid');
      setIsChecking(false);
      setPaymentModalState('success');
      addToast('Pembayaran berhasil terverifikasi!', 'success');
    }, 700);
  };

  const handleSimulateFailed = () => {
    setIsChecking(true);
    setTimeout(() => {
      updateOrderStatus(currentOrder.id, 'failed');
      setIsChecking(false);
      setPaymentModalState('failed');
    }, 600);
  };

  const paymentHelpWa = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya sedang melakukan pembayaran untuk nomor pesanan ${currentOrder.orderNumber} sebesar ${formatIDR(currentOrder.totalAmount)}. Mohon bantuan konfirmasi.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-neutral-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold">Instruksi Pembayaran Aman</h2>
              <p className="text-[11px] text-neutral-300 font-mono">
                Order ID: {currentOrder.orderNumber}
              </p>
            </div>
          </div>

          <button
            onClick={() => setPaymentModalState(null)}
            className="p-1 rounded-full text-neutral-400 hover:text-white transition-colors"
            title="Tutup (Pesanan tetap tersimpan di Pesanan Saya)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6">
          
          {/* Amount & Timer Row */}
          <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-center justify-between">
            <div>
              <div className="text-[11px] text-emerald-800 font-semibold uppercase tracking-wider">
                Total Tagihan Resmi
              </div>
              <div className="text-2xl font-black text-neutral-900 font-mono tracking-tight">
                {formatIDR(currentOrder.totalAmount)}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-neutral-500 font-medium flex items-center gap-1 justify-end">
                <Clock className="w-3 h-3 text-amber-600" />
                <span>Sisa Waktu Bayar</span>
              </div>
              <div className="font-mono text-base font-extrabold text-amber-600 tabular-nums">
                {timeFormatted}
              </div>
            </div>
          </div>

          {/* Payment Specific Channel Box */}
          {currentOrder.paymentMethod === 'qris' || currentOrder.paymentMethod === 'gopay' ? (
            <div className="text-center space-y-4">
              <div className="text-xs font-semibold text-neutral-700">
                Scan kode QRIS di bawah ini dengan aplikasi pembayaran favorit Anda:
              </div>

              {/* QRIS Code Box */}
              <div className="inline-block p-4 bg-white rounded-2xl border-2 border-neutral-900 shadow-md">
                {settings?.qrisImageUrl ? (
                  <div className="w-52 h-52 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-neutral-200">
                    <img
                      src={settings.qrisImageUrl}
                      alt="QRIS Merchant Resmi"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-52 h-52 bg-neutral-950 p-2 rounded-xl flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Visual QR Code Mock Pattern */}
                    <div className="w-full h-full bg-white p-2 flex flex-col justify-between items-center rounded-lg">
                      <div className="flex justify-between w-full">
                        <div className="w-10 h-10 border-4 border-neutral-900 rounded flex items-center justify-center">
                          <div className="w-4 h-4 bg-neutral-900 rounded-xs" />
                        </div>
                        <div className="text-[8px] font-black tracking-tighter text-neutral-900 uppercase">
                          QRIS STANDAR
                        </div>
                        <div className="w-10 h-10 border-4 border-neutral-900 rounded flex items-center justify-center">
                          <div className="w-4 h-4 bg-neutral-900 rounded-xs" />
                        </div>
                      </div>

                      <div className="text-center py-2">
                        <QrCode className="w-16 h-16 text-neutral-900 mx-auto" />
                        <span className="text-[8px] font-mono font-bold text-neutral-500">
                          {currentOrder.orderNumber}
                        </span>
                      </div>

                      <div className="flex justify-between w-full items-end">
                        <div className="w-10 h-10 border-4 border-neutral-900 rounded flex items-center justify-center">
                          <div className="w-4 h-4 bg-neutral-900 rounded-xs" />
                        </div>
                        <span className="text-[9px] font-bold text-emerald-800">
                          TORIQ DIGITAL
                        </span>
                        <div className="w-7 h-7 bg-neutral-900 rounded-sm" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-2 text-[10px] text-neutral-500 font-medium">
                  Mendukung BCA, Mandiri, BRI, BNI, GoPay, OVO, Dana, LinkAja, ShopeePay
                </div>
              </div>

              <p className="text-[11px] text-neutral-500 max-w-xs mx-auto">
                Setelah Anda menyelesaikan scan dan pembayaran di aplikasi Anda, sistem akan mendeteksi otomatis dalam beberapa detik.
              </p>
            </div>
          ) : (
            /* Virtual Account Box */
            <div className="space-y-4">
              <div className="text-xs font-semibold text-neutral-700">
                Transfer ke Nomor Virtual Account resmi:
              </div>

              <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-800 uppercase">
                    {currentOrder.paymentMethod.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md font-bold">
                    OTOMATIS VERIFIKASI
                  </span>
                </div>

                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-neutral-300">
                  <span className="font-mono text-lg font-black tracking-wider text-neutral-900">
                    {currentOrder.vaNumber || '880193489201948'}
                  </span>
                  <button
                    onClick={() => handleCopyVA(currentOrder.vaNumber || '880193489201948')}
                    className="p-1.5 text-neutral-600 hover:text-emerald-700 hover:bg-neutral-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
                  >
                    {copiedVA ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin VA</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-neutral-500">
                  Nama Penerima:{' '}
                  <span className="font-semibold text-neutral-800">TORIQ DIGITAL STORE</span>
                </p>
              </div>

              <div className="text-xs text-neutral-600 space-y-1 pl-1">
                <p>1. Buka m-Banking atau ATM bank Anda.</p>
                <p>2. Pilih menu Transfer Virtual Account / Bayar Tagihan.</p>
                <p>3. Masukkan nomor VA di atas dan pastikan nominal tepat Rp {currentOrder.totalAmount.toLocaleString('id-ID')}.</p>
              </div>
            </div>
          )}

          {/* Demo Sandbox Interactive Controller (Mandatory per User Requirement) */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-amber-700" />
                <span>Mode Simulasi Pembayaran (Demo Tester)</span>
              </span>
              <span className="text-[10px] font-mono font-bold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
                DEMO READY
              </span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Anda sedang menguji alur toko dalam mode prototipe / evaluasi. Silakan klik tombol di bawah untuk menguji respon sistem saat pembayaran berhasil atau gagal:
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={handleSimulateSuccess}
                disabled={isChecking}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isChecking ? 'Verifikasi...' : 'Simulasi Bayar Berhasil'}</span>
              </button>

              <button
                onClick={handleSimulateFailed}
                disabled={isChecking}
                className="py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Simulasi Bayar Gagal</span>
              </button>
            </div>
          </div>

          {/* Footer help & status check */}
          <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs text-neutral-500">
            <a
              href={paymentHelpWa}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-medium"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Konfirmasi via WhatsApp</span>
            </a>

            <button
              onClick={handleSimulateSuccess}
              className="flex items-center gap-1 text-neutral-600 hover:text-neutral-900 font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Cek Status Otomatis</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
