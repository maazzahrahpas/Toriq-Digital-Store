import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Palette, 
  Tag, 
  RefreshCw, 
  MessageCircle, 
  ShieldCheck,
  Download,
  Lock,
  Zap,
  Repeat
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';

export const TrustSection: React.FC = () => {
  const { settings, products } = useStore();

  const points = [
    {
      icon: <Download className="w-5 h-5 text-emerald-600" />,
      title: 'Produk Siap Pakai & Download Instan',
      description: 'Langsung pakai tanpa perlu mulai dari lembar kosong. Begitu pembayaran berhasil, tautan unduh file ZIP dan link template Canva terbuka seketika.'
    },
    {
      icon: <Zap className="w-5 h-5 text-amber-600" />,
      title: 'Proses Pembelian Mudah & Cepat',
      description: 'Cukup 3 langkah mudah: pilih produk, isi data pemesan, dan selesaikan pembayaran. Tanpa registrasi akun yang berbelit-belit.'
    },
    {
      icon: <Lock className="w-5 h-5 text-blue-600" />,
      title: 'Pembayaran Aman QRIS & Virtual Account',
      description: 'Sistem pembayaran terhubung standar QRIS nasional dan Virtual Account bank resmi yang terverifikasi otomatis dalam hitungan detik.'
    },
    {
      icon: <Repeat className="w-5 h-5 text-purple-600" />,
      title: 'Dapat Digunakan Berulang Kali (Lifetime)',
      description: 'Investasi sekali dengan lisensi pakai selamanya. Tidak ada biaya langganan bulanan atau tahunan yang memberatkan Anda.'
    },
    {
      icon: <Palette className="w-5 h-5 text-teal-600" />,
      title: 'Desain Standar Profesional',
      description: 'Dirancang dengan visual proporsional, tipografi nyaman dibaca, dan hierarki terstruktur yang terbukti memikat siswa, dosen, dan klien.'
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-emerald-600" />,
      title: 'Dukungan Konsultasi WhatsApp Ramah',
      description: 'Mengalami kendala membuka atau mengedit file? Tim Toriq Digital Store siap mendampingi dan memandu Anda via chat WhatsApp.'
    }
  ];

  const waConsultUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin konsultasi sebelum membeli produk digital.`
  );

  return (
    <section id="tentang" className="py-14 sm:py-20 bg-neutral-50/70 border-t border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-12 sm:mb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Kualitas & Kepercayaan
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Kenapa Memilih Toriq Digital Store?
          </h2>
          <p className="text-sm sm:text-base text-neutral-500 leading-relaxed">
            Kami hadir untuk memberikan solusi praktis agar siapapun—baik guru, dosen, mahasiswa, maupun pemilik usaha—dapat berkarya secara profesional dengan cepat.
          </p>
        </div>

        {/* 6 Value Points Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 bg-white rounded-2xl border border-neutral-200/80 shadow-2xs hover:shadow-md hover:border-neutral-300 transition-all duration-200 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-center">
                  {pt.icon}
                </div>
                <h3 className="text-base font-bold text-neutral-900">
                  {pt.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                  {pt.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Reassurance Banner */}
        <div className="mt-12 p-6 sm:p-8 bg-white rounded-3xl border border-neutral-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-neutral-900">
                Punya Pertanyaan Sebelum Membeli?
              </h4>
              <p className="text-xs text-neutral-500 mt-0.5">
                Konsultasikan kebutuhan Anda langsung dengan kami. Kami siap memberikan rekomendasi yang paling tepat.
              </p>
            </div>
          </div>

          <a
            href={waConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat WhatsApp Sekarang</span>
          </a>
        </div>

      </div>
    </section>
  );
};
