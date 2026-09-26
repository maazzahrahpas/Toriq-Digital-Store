import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Palette, 
  Tag, 
  RefreshCw, 
  MessageCircle, 
  ShieldCheck 
} from 'lucide-react';

export const TrustSection: React.FC = () => {
  const points = [
    {
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      title: 'Produk Siap Pakai',
      description: 'Langsung pakai tanpa perlu mulai dari lembar kosong. Source code bersih dan template Canva/PPT mudah diedit.'
    },
    {
      icon: <Palette className="w-5 h-5 text-blue-600" />,
      title: 'Desain Profesional',
      description: 'Dirancang dengan visual proporsional, tipografi nyaman dibaca, serta hierarki yang terbukti efektif memikat audiens.'
    },
    {
      icon: <Clock className="w-5 h-5 text-amber-600" />,
      title: 'Hemat Waktu & Tenaga',
      description: 'Bebaskan diri Anda dari pusing desain berjam-jam sehingga bisa fokus mengajar, presentasi, atau mengembangkan bisnis.'
    },
    {
      icon: <Tag className="w-5 h-5 text-purple-600" />,
      title: 'Harga Terjangkau',
      description: 'Investasi hemat dengan lisensi pakai selamanya (lifetime access) tanpa langganan bulanan yang memberatkan.'
    },
    {
      icon: <RefreshCw className="w-5 h-5 text-teal-600" />,
      title: 'Update & Kompatibilitas',
      description: 'File selalu disesuaikan dengan standar software terkini (PowerPoint, Canva Gratis/Pro, & Browser modern).'
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-emerald-600" />,
      title: 'Dukungan Konsultasi WhatsApp',
      description: 'Ada kendala saat membuka file? Tim Toriq Digital Store siap memandu dan mendampingi Anda via chat WhatsApp.'
    }
  ];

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
            Kami hadir untuk memberikan solusi praktis agar siapapun—baik pendidik, pelajar, maupun pemilik usaha—dapat berkarya secara profesional dengan cepat.
          </p>
        </div>

        {/* 6 Value Points Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="p-6 bg-white rounded-2xl border border-neutral-200/80 shadow-2xs hover:shadow-md transition-shadow duration-200 space-y-3"
            >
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
          ))}
        </div>

      </div>
    </section>
  );
};
