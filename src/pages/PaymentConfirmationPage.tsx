import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  MessageCircle, 
  Copy, 
  Download, 
  RefreshCw, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  ArrowLeft, 
  FileText, 
  Building2, 
  QrCode, 
  Upload,
  AlertCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { 
  formatIDR, 
  buildWhatsAppLink, 
  buildOrderConfirmationWAMessage, 
  normalizeOrderStatus, 
  getOrderStatusBadgeInfo, 
  CanonicalOrderStatus 
} from '../lib/utils';
import { Order } from '../types';

interface PaymentConfirmationPageProps {
  order?: Order | null;
  onBackToStore?: () => void;
}

export const PaymentConfirmationPage: React.FC<PaymentConfirmationPageProps> = ({ 
  order: propOrder, 
  onBackToStore 
}) => {
  const { 
    currentOrder, 
    setCurrentView, 
    isAdminVerified,
    updateOrderStatus, 
    submitPaymentConfirmation, 
    fetchOrderById, 
    settings, 
    addToast 
  } = useStore();

  const activeOrder = propOrder || currentOrder;

  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showProofUpload, setShowProofUpload] = useState(false);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [senderBankNote, setSenderBankNote] = useState('');
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const showDemoToolbar = isAdminVerified;
  const [rejectReasonInput, setRejectReasonInput] = useState('Dana belum masuk ke mutasi rekening setelah 24 jam');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  // Auto-polling for status updates every 6 seconds if waiting
  useEffect(() => {
    if (!activeOrder) return;
    const currentStatus = normalizeOrderStatus(activeOrder.paymentStatus);
    
    // Only poll if waiting for payment or waiting for admin confirmation
    if (currentStatus === 'Menunggu Pembayaran' || currentStatus === 'Menunggu Konfirmasi Admin') {
      const interval = setInterval(async () => {
        try {
          const fresh = await fetchOrderById(activeOrder.orderNumber);
          if (fresh) {
            const freshStatus = normalizeOrderStatus(fresh.paymentStatus);
            if (freshStatus !== currentStatus) {
              if (freshStatus === 'Pembayaran Terverifikasi') {
                addToast('🎉 Pembayaran Anda telah terverifikasi oleh Admin! Akses produk terbuka.', 'success');
              } else if (freshStatus === 'Ditolak') {
                addToast('⚠️ Pesanan Anda ditolak oleh Admin.', 'error');
              }
            }
          }
        } catch (e) {
          // ignore background polling errors
        }
      }, 6000);

      return () => clearInterval(interval);
    }
  }, [activeOrder?.orderNumber, activeOrder?.paymentStatus, fetchOrderById, addToast]);

  if (!activeOrder) {
    return (
      <div className="min-h-screen bg-neutral-900 text-white flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-neutral-950 p-8 rounded-3xl border border-neutral-800 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-xl font-bold">Data Pesanan Tidak Ditemukan</h2>
          <p className="text-xs text-neutral-400">
            Tidak ada pesanan aktif yang sedang dibuka. Silakan kembali ke katalog atau cari nomor pesanan Anda di menu "Pesanan Saya".
          </p>
          <button
            onClick={() => {
              if (onBackToStore) onBackToStore();
              else setCurrentView('store');
            }}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Kembali ke Toko
          </button>
        </div>
      </div>
    );
  }

  const normalizedStatus = normalizeOrderStatus(activeOrder.paymentStatus);
  const statusBadge = getOrderStatusBadgeInfo(activeOrder.paymentStatus);

  const isVerified = normalizedStatus === 'Pembayaran Terverifikasi' || normalizedStatus === 'Selesai';
  const isPendingConfirmation = normalizedStatus === 'Menunggu Konfirmasi Admin';
  const isPendingPayment = normalizedStatus === 'Menunggu Pembayaran';
  const isRejected = normalizedStatus === 'Ditolak';

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    addToast(`${label} berhasil disalin!`, 'success');
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const fresh = await fetchOrderById(activeOrder.orderNumber);
      if (fresh) {
        addToast(`Status pesanan terbaru: ${normalizeOrderStatus(fresh.paymentStatus)}`, 'info');
      } else {
        addToast('Status pesanan telah dimuat ulang.', 'info');
      }
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  // WhatsApp link with prefilled automated message
  const waConfirmationMessage = buildOrderConfirmationWAMessage(activeOrder, settings.storeName);
  const waAdminLink = buildWhatsAppLink(settings.whatsappNumber, waConfirmationMessage);

  const handleWhatsAppConfirmationClick = async () => {
    // If order was in 'Menunggu Pembayaran', move to 'Menunggu Konfirmasi Admin'
    if (isPendingPayment) {
      await updateOrderStatus(activeOrder.id, 'Menunggu Konfirmasi Admin');
      addToast('Status pesanan diperbarui menjadi: Menunggu Konfirmasi Admin', 'info');
    }
    // Open WhatsApp
    window.open(waAdminLink, '_blank');
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Berkas bukti harus berupa gambar (JPG, PNG, WEBP).', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      addToast('Ukuran foto terlalu besar. Maksimal 8MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDimension = 850;
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);
        let compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 420000) {
          compressed = canvas.toDataURL('image/jpeg', 0.54);
        }
        if (compressed.length > 420000) {
          addToast('Ukuran foto bukti terlalu besar setelah kompresi. Gunakan foto lain.', 'error');
          return;
        }
        setProofPreview(compressed);
      };
      img.onerror = () => addToast('Gagal memproses file gambar bukti.', 'error');
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofPreview && !senderBankNote.trim()) {
      addToast('Mohon lampirkan foto bukti transfer atau catatan rekening pengirim.', 'error');
      return;
    }

    setIsSubmittingProof(true);
    try {
      await submitPaymentConfirmation(
        activeOrder.id, 
        proofPreview || undefined, 
        senderBankNote.trim() || undefined
      );
      setShowProofUpload(false);
      addToast('Bukti pembayaran berhasil dikirim! Admin akan memeriksa mutasi dana.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Gagal mengirimkan bukti pembayaran.', 'error');
    } finally {
      setIsSubmittingProof(false);
    }
  };

  // Stepper status index
  const getStepIndex = (status: CanonicalOrderStatus): number => {
    switch (status) {
      case 'Menunggu Pembayaran': return 1;
      case 'Menunggu Konfirmasi Admin': return 2;
      case 'Pembayaran Terverifikasi': return 3;
      case 'Selesai': return 4;
      case 'Ditolak': return -1;
    }
  };

  const currentStep = getStepIndex(normalizedStatus);

  // Bank accounts list from settings or defaults
  const bankAccounts = settings.bankAccounts && settings.bankAccounts.length > 0 ? settings.bankAccounts : [
    { bankName: 'BCA (Bank Central Asia)', accountNumber: '8831293819', accountHolder: 'Toriq Al-Fathir' },
    { bankName: 'Bank Mandiri', accountNumber: '1370019283912', accountHolder: 'Toriq Al-Fathir' },
    { bankName: 'BRI (Bank Rakyat Indonesia)', accountNumber: '020601002938194', accountHolder: 'Toriq Al-Fathir' },
    { bankName: 'GoPay / OVO / Dana', accountNumber: '081234567890', accountHolder: 'Toriq Al-Fathir' }
  ];

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 selection:bg-emerald-600 selection:text-white pb-20">
      
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-30 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (onBackToStore) onBackToStore();
              else setCurrentView('store');
            }}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            title="Kembali ke Beranda Toko"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali ke Toko</span>
          </button>
          
          <div className="h-5 w-px bg-neutral-800 hidden sm:block" />

          <div>
            <h1 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>Konfirmasi Pembayaran</span>
              <span className="font-mono text-xs font-normal text-neutral-400 hidden md:inline">
                ({activeOrder.orderNumber})
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="py-1.5 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Segarkan status pesanan dari database server"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Periksa Status</span>
          </button>

          <a
            href={waAdminLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppConfirmationClick}
            className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Chat WhatsApp</span>
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">

        {/* 1. Status Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-neutral-950 border border-neutral-800 p-6 sm:p-8 shadow-xl">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800/80">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wide mb-2.5 shadow-inner border border-neutral-700/60 bg-neutral-900">
                <span className={`w-2.5 h-2.5 rounded-full ${statusBadge.dotColor} ${isPendingConfirmation ? 'animate-ping' : ''}`} />
                <span className="text-white">{statusBadge.label.toUpperCase()}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {isVerified && 'Pembayaran Terverifikasi & Akses Produk Terbuka'}
                {isPendingConfirmation && 'Menunggu Verifikasi Mutasi Rekening oleh Admin'}
                {isPendingPayment && 'Pesanan Berhasil Dibuat – Silakan Selesaikan Pembayaran'}
                {isRejected && 'Pesanan Ditolak oleh Admin'}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-xl">
                {isVerified && 'Dana pembayaran Anda telah dipastikan masuk ke rekening. Seluruh produk digital di bawah ini dapat diakses & diunduh seumur hidup.'}
                {isPendingConfirmation && 'Admin kami sedang memeriksa mutasi dana masuk ke rekening bank/e-wallet. Akses produk otomatis terbuka segera setelah diverifikasi.'}
                {isPendingPayment && 'Mohon transfer sesuai nominal tagihan dan klik tombol "Konfirmasi via WhatsApp" agar admin segera memeriksa rekening.'}
                {isRejected && (activeOrder.rejectionReason || 'Pembayaran belum masuk ke mutasi rekening bank atau bukti tidak sesuai. Hubungi WhatsApp admin untuk bantuan.')}
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0 bg-neutral-900/80 p-3.5 rounded-2xl border border-neutral-800">
              <span className="text-[11px] text-neutral-400 font-medium block">Total Pembayaran</span>
              <span className="text-2xl font-black font-mono text-emerald-400 tracking-tight block">
                {formatIDR(activeOrder.totalAmount)}
              </span>
              <button
                onClick={() => copyToClipboard(String(activeOrder.totalAmount), 'Nominal')}
                className="mt-1 text-[11px] font-semibold text-neutral-300 hover:text-white flex items-center gap-1 sm:justify-end cursor-pointer"
              >
                <Copy className="w-3 h-3 text-emerald-400" />
                <span>{copiedText === 'Nominal' ? 'Tersalin!' : 'Salin Nominal'}</span>
              </button>
            </div>
          </div>

          {/* Stepper Progress Bar (Unless Rejected) */}
          {!isRejected ? (
            <div className="pt-6">
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                {/* Step 1 */}
                <div className="space-y-1.5">
                  <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    currentStep >= 1 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' : 'bg-neutral-800 text-neutral-500'
                  }`}>
                    {currentStep > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                  </div>
                  <div className="font-semibold text-neutral-200 text-[11px]">
                    Menunggu Bayar
                  </div>
                </div>

                {/* Step 2 */}
                <div className="space-y-1.5">
                  <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    currentStep >= 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 animate-pulse' : 'bg-neutral-800 text-neutral-500'
                  }`}>
                    {currentStep > 2 ? <CheckCircle2 className="w-4 h-4" /> : '2'}
                  </div>
                  <div className={`font-semibold text-[11px] ${currentStep >= 2 ? 'text-blue-300' : 'text-neutral-500'}`}>
                    Verifikasi Admin
                  </div>
                </div>

                {/* Step 3 */}
                <div className="space-y-1.5">
                  <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    currentStep >= 3 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' : 'bg-neutral-800 text-neutral-500'
                  }`}>
                    {currentStep > 3 ? <CheckCircle2 className="w-4 h-4" /> : '3'}
                  </div>
                  <div className={`font-semibold text-[11px] ${currentStep >= 3 ? 'text-emerald-300' : 'text-neutral-500'}`}>
                    Terverifikasi
                  </div>
                </div>

                {/* Step 4 */}
                <div className="space-y-1.5">
                  <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    currentStep >= 4 ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'bg-neutral-800 text-neutral-500'
                  }`}>
                    {currentStep >= 4 ? <CheckCircle2 className="w-4 h-4" /> : '4'}
                  </div>
                  <div className={`font-semibold text-[11px] ${currentStep >= 4 ? 'text-purple-300' : 'text-neutral-500'}`}>
                    Selesai
                  </div>
                </div>
              </div>

              {/* Progress Line */}
              <div className="relative mt-2.5 mx-6 h-1 bg-neutral-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, ((currentStep - 1) / 3) * 100 + 12)}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="pt-4 p-4 mt-4 bg-rose-950/40 border border-rose-800/80 rounded-2xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-bold text-rose-300">Catatan Penolakan Admin:</span>
                <p className="text-neutral-300">
                  {activeOrder.rejectionReason || 'Dana belum terdeteksi di mutasi rekening tujuan atau bukti pembayaran tidak sah.'}
                </p>
                <p className="text-neutral-400 pt-1">
                  Jika Anda merasa sudah mentransfer ke rekening resmi kami, silakan klik tombol WhatsApp untuk konfirmasi manual dengan menyertakan bukti mutasi asli dari m-Banking.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 2. Prominent WhatsApp Confirmation Card (Strict Requirement) */}
        <div className="p-6 sm:p-7 bg-gradient-to-br from-emerald-950/80 via-neutral-950 to-neutral-950 border-2 border-emerald-500/40 rounded-3xl shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px] tracking-wider uppercase">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                Langkah Wajib Verifikasi
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white">
                Konfirmasi Pembayaran via WhatsApp
              </h3>
              <p className="text-xs text-neutral-300 max-w-lg leading-relaxed">
                Kirim pesan otomatis ini ke WhatsApp Admin beserta foto/tangkapan layar bukti transfer agar pesanan Anda segera dicek di mutasi rekening:
              </p>
            </div>

            <a
              href={waAdminLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppConfirmationClick}
              className="py-3.5 px-6 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black rounded-2xl text-sm transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2.5 shrink-0 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-neutral-950" />
              <span>Konfirmasi via WhatsApp</span>
            </a>
          </div>

          {/* Pre-filled Message Preview Box */}
          <div className="p-4 bg-neutral-900/90 rounded-2xl border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-neutral-400 font-medium">
              <span>Isi Pesan Otomatis WhatsApp (Siap Dikirim):</span>
              <button
                onClick={() => copyToClipboard(waConfirmationMessage, 'Teks Pesan WA')}
                className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedText === 'Teks Pesan WA' ? 'Tersalin!' : 'Salin Pesan'}</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-neutral-200 whitespace-pre-wrap bg-neutral-950 p-3 rounded-xl border border-neutral-800/80 leading-relaxed select-all">
              {waConfirmationMessage}
            </pre>
          </div>

          {/* Verification Security Principle Warning Box */}
          <div className="p-3.5 bg-neutral-900/60 rounded-xl border border-neutral-800 text-[11px] text-neutral-400 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-neutral-200">Prinsip Keamanan Transaksi:</strong> Admin memeriksa mutasi rekening secara langsung untuk memastikan dana benar-benar masuk. Screenshot bukti pembayaran digunakan untuk mempermudah pencocokan rekening pengirim.
            </p>
          </div>
        </div>

        {/* 3. Strict Download & Product Access Section (Strict Requirement: Locked until Verified) */}
        <div className="p-6 sm:p-7 bg-neutral-950 border border-neutral-800 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {isVerified ? (
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Unlock className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
              )}
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                  <span>Akses File & Tautan Unduh Produk Digital</span>
                  {isVerified ? (
                    <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
                      TERBUKA
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded-full">
                      TERKUNCI
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-neutral-400">
                  {isVerified
                    ? 'Pembayaran telah terverifikasi. Silakan unduh file atau buka tautan di bawah ini.'
                    : 'Tautan unduhan hanya akan aktif setelah status pesanan berubah menjadi "Pembayaran Terverifikasi".'}
                </p>
              </div>
            </div>

            {isVerified && (
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 hidden sm:flex">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Lisensi Aktif</span>
              </span>
            )}
          </div>

          {/* Locked Notice if Not Verified */}
          {!isVerified && (
            <div className="p-4 bg-amber-950/20 border border-amber-800/40 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200/90 leading-relaxed space-y-1">
                <p className="font-semibold text-amber-300">
                  Akses produk belum dapat dibuka (Menunggu Verifikasi Admin).
                </p>
                <p className="text-[11px] text-neutral-400">
                  Sesuai kebijakan toko kami, produk tidak langsung diberikan sebelum dana terkonfirmasi masuk ke rekening pemilik. Segera klik tombol <strong>"Konfirmasi via WhatsApp"</strong> di atas agar Admin dapat mencocokkan mutasi bank Anda.
                </p>
              </div>
            </div>
          )}

          {/* Items List */}
          <div className="space-y-3">
            {activeOrder.items.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isVerified
                    ? 'bg-neutral-900 border-emerald-500/30 hover:border-emerald-500/60'
                    : 'bg-neutral-900/60 border-neutral-800 opacity-90'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.thumbnail}
                    alt={item.productTitle}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-neutral-800 border border-neutral-700"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                      {item.productTitle}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-400">
                      <span className="capitalize">
                        Tipe: {item.deliveryMethod === 'canva' ? 'Template Canva' : item.deliveryMethod === 'zip' ? 'Source Code ZIP' : 'Akses Google Drive'}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-emerald-400 font-semibold">
                        {formatIDR(item.price)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Download / Access Button */}
                <div className="shrink-0 flex items-center gap-2">
                  {isVerified ? (
                    <a
                      href={item.downloadUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{item.deliveryMethod === 'canva' ? 'Buka Canva' : 'Unduh Berkas'}</span>
                    </a>
                  ) : (
                    <div className="w-full sm:w-auto py-2.5 px-4 bg-neutral-800 text-neutral-500 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-not-allowed">
                      <Lock className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Terkunci (Belum Terverifikasi)</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* When verified, mark as finished button */}
          {isVerified && isAdminVerified && normalizedStatus === 'Pembayaran Terverifikasi' && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Selesai');
                  addToast('Pesanan telah ditandai sebagai Selesai. Terima kasih!', 'success');
                }}
                className="text-xs text-neutral-400 hover:text-white font-medium flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tandai Semua Berkas Telah Berhasil Diunduh</span>
              </button>
            </div>
          )}
        </div>

        {/* 4. Official Bank & Destination Accounts (For Buyer Transfer Reference) */}
        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>Rekening Tujuan Resmi Toriq Digital Store</span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                Pastikan mentransfer hanya ke nomor rekening resmi berikut atas nama <strong>Toriq Al-Fathir</strong>:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bankAccounts.map((b, i) => (
              <div 
                key={i} 
                className="p-4 bg-neutral-900 rounded-2xl border border-neutral-800 space-y-2 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{b.bankName}</span>
                  <span className="text-[10px] text-neutral-400 uppercase font-mono">Resmi</span>
                </div>

                <div className="flex items-center justify-between bg-neutral-950 p-2.5 rounded-xl border border-neutral-800">
                  <span className="font-mono font-bold text-sm text-emerald-400 tracking-wider">
                    {b.accountNumber}
                  </span>
                  <button
                    onClick={() => copyToClipboard(b.accountNumber, b.bankName)}
                    className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedText === b.bankName ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>

                <div className="text-[11px] text-neutral-400 flex items-center justify-between">
                  <span>Atas Nama:</span>
                  <span className="font-semibold text-neutral-200">{b.accountHolder}</span>
                </div>
              </div>
            ))}
          </div>

          {/* QRIS Code Merchant If Available */}
          {settings.qrisImageUrl && (
            <div className="pt-2 flex flex-col items-center p-4 bg-neutral-900 rounded-2xl border border-neutral-800">
              <span className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>QRIS Merchant Resmi (Semua Bank & E-Wallet)</span>
              </span>
              <img
                src={settings.qrisImageUrl}
                alt="QRIS Resmi"
                className="w-44 h-44 object-contain rounded-xl bg-white p-2 border border-neutral-700"
              />
              <span className="text-[10px] text-neutral-400 mt-2">
                Buka aplikasi BCA, Mandiri, BRI, GoPay, OVO, atau Dana lalu scan QR di atas.
              </span>
            </div>
          )}
        </div>

        {/* 5. Complete Order Summary Table */}
        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl shadow-xl space-y-4">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Rincian Informasi Pesanan</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Nomor Pesanan / Order ID</span>
              <div className="font-mono font-bold text-white flex items-center justify-between">
                <span>{activeOrder.orderNumber}</span>
                <button
                  onClick={() => copyToClipboard(activeOrder.orderNumber, 'Order ID')}
                  className="text-emerald-400 hover:text-emerald-300 text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedText === 'Order ID' ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Waktu Pembayaran / Checkout</span>
              <div className="font-mono font-semibold text-neutral-200">
                {new Date(activeOrder.createdAt).toLocaleString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>

            <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Nama Pembeli</span>
              <div className="font-semibold text-white">{activeOrder.customerName}</div>
            </div>

            <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Email & WhatsApp</span>
              <div className="text-neutral-200 font-mono">
                {activeOrder.customerEmail} · {activeOrder.customerWhatsapp}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
            <span>Metode: <strong className="text-white uppercase">{activeOrder.paymentMethod.replace(/_/g, ' ')}</strong></span>
            {activeOrder.couponCode && (
              <span>Kupon Terpasang: <strong className="text-emerald-400">{activeOrder.couponCode}</strong></span>
            )}
            <span className="font-bold text-white">
              Total Tagihan: <span className="font-mono text-emerald-400 text-sm">{formatIDR(activeOrder.totalAmount)}</span>
            </span>
          </div>
        </div>

        {/* 6. Upload Bukti Transfer (Opsional pendukung) */}
        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Unggah Bukti Transfer (Opsional Pelengkap)</span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                Anda juga dapat melampirkan foto struk / tangkapan layar m-Banking di sini agar tersimpan di sistem.
              </p>
            </div>
            
            <button
              onClick={() => setShowProofUpload(!showProofUpload)}
              className="py-1 px-3 text-xs font-semibold text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded-xl transition-colors cursor-pointer"
            >
              {showProofUpload ? 'Tutup Formulir' : 'Buka Formulir Bukti'}
            </button>
          </div>

          {showProofUpload && (
            <form onSubmit={handleSubmitProof} className="pt-3 border-t border-neutral-800 space-y-3">
              <div className="space-y-1 text-xs">
                <label className="block text-neutral-300 font-medium">
                  Catatan Pengirim (Nama Pemilik Rekening / Bank Pengirim):
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Transfer dari BCA a.n Budi Santoso"
                  value={senderBankNote}
                  onChange={(e) => setSenderBankNote(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-white text-xs"
                />
              </div>

              <div className="space-y-1 text-xs">
                <label className="block text-neutral-300 font-medium">Foto Bukti Struk / Screenshot Transfer:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofFileChange}
                  className="w-full text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-neutral-800 file:text-neutral-200 hover:file:bg-neutral-700 cursor-pointer"
                />
              </div>

              {proofPreview && (
                <div className="pt-2">
                  <span className="text-[11px] text-neutral-400 block mb-1">Pratinjau Bukti:</span>
                  <img
                    src={proofPreview}
                    alt="Pratinjau Bukti Transfer"
                    className="max-h-48 rounded-xl border border-neutral-700 object-contain bg-neutral-900"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmittingProof}
                  className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isSubmittingProof ? 'Mengirimkan...' : 'Kirim Bukti Pembayaran'}</span>
                </button>
              </div>
            </form>
          )}

          {activeOrder.proofImageUrl && !showProofUpload && (
            <div className="text-[11px] text-neutral-400 flex items-center gap-2 pt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bukti pembayaran sudah terlampir pada pesanan ini.</span>
            </div>
          )}
        </div>

        {/* 7. Interactive Evaluator / Demo Simulator Bar (Helps test all 5 statuses instantly) */}
        {showDemoToolbar && (
          <div className="p-4 sm:p-5 bg-neutral-950 border border-amber-500/40 rounded-3xl shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>Panel Simulasi Status (Penguji Alur 5 Status)</span>
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Uji langsung respon halaman saat admin mengubah status pesanan
              </span>
            </div>

            <p className="text-[11px] text-neutral-300">
              Sesuai instruksi: Produk hanya boleh diunduh setelah status menjadi <strong>"Pembayaran Terverifikasi"</strong>. Silakan klik tombol simulasi di bawah untuk menguji tiap status:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-xs font-bold">
              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Menunggu Pembayaran');
                  addToast('Status diubah ke: Menunggu Pembayaran', 'info');
                }}
                className={`py-2 px-2.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  normalizedStatus === 'Menunggu Pembayaran'
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                1. Menunggu Bayar
              </button>

              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Menunggu Konfirmasi Admin');
                  addToast('Status diubah ke: Menunggu Konfirmasi Admin', 'info');
                }}
                className={`py-2 px-2.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  normalizedStatus === 'Menunggu Konfirmasi Admin'
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                2. Menunggu Konfirmasi
              </button>

              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Pembayaran Terverifikasi');
                  addToast('Status diubah ke: Pembayaran Terverifikasi (Akses Produk Aktif)', 'success');
                }}
                className={`py-2 px-2.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  normalizedStatus === 'Pembayaran Terverifikasi'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-neutral-900 text-emerald-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                3. Terverifikasi ✅
              </button>

              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Selesai');
                  addToast('Status diubah ke: Selesai', 'success');
                }}
                className={`py-2 px-2.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  normalizedStatus === 'Selesai'
                    ? 'bg-purple-600 text-white border-purple-500'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                4. Selesai
              </button>

              <button
                onClick={() => setIsRejectModalOpen(true)}
                className={`py-2 px-2.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  normalizedStatus === 'Ditolak'
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-neutral-900 text-rose-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                5. Tolak Pesanan ❌
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Reject Modal for Demonstration / Admin Simulation */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <span>Tolak Pesanan Ini</span>
            </h3>
            <p className="text-xs text-neutral-400">
              Masukkan alasan penolakan (misal: dana belum masuk mutasi, jumlah transfer kurang, bukti terindikasi palsu):
            </p>
            <textarea
              rows={3}
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsRejectModalOpen(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  updateOrderStatus(activeOrder.id, 'Ditolak', rejectReasonInput);
                  setIsRejectModalOpen(false);
                  addToast('Pesanan telah ditolak dengan catatan alasan.', 'error');
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Tolak Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
