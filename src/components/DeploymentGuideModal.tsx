import React from 'react';
import { X, Server, Copy, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const DeploymentGuideModal: React.FC = () => {
  const { isDeploymentGuideOpen, setIsDeploymentGuideOpen, addToast } = useStore();

  if (!isDeploymentGuideOpen) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addToast(`${label} berhasil disalin ke clipboard!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-neutral-950/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-neutral-900 text-white rounded-t-3xl border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-extrabold">Panduan Deployment Gratis (Biaya Hosting Rp0)</h2>
              <p className="text-[11px] text-neutral-300">Langkah demi langkah live ke Vercel, Supabase, & Midtrans</p>
            </div>
          </div>

          <button
            onClick={() => setIsDeploymentGuideOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-8 text-neutral-800 text-xs sm:text-sm leading-relaxed">
          
          {/* Introduction Card */}
          <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-1.5">
            <div className="font-bold text-emerald-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Arsitektur Siap Produksi Real-Time 100% Free Tier</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Website <strong>Toriq Digital Store</strong> dirancang menggunakan stack modern (Vite, React, TypeScript, Tailwind CSS) yang di-hosting di Vercel dengan sinkronisasi database real-time menggunakan <strong>Firebase Live (Cloud Firestore &amp; Google Auth)</strong>.
            </p>
          </div>

          {/* Steps List */}
          <div className="space-y-6">
            
            {/* STEP 1 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 1: Siapkan Repository GitHub
              </h3>
              <p className="text-xs text-neutral-600">
                Push seluruh folder project ini ke repository GitHub pribadi Anda:
              </p>
              <div className="bg-neutral-950 text-neutral-200 p-3 rounded-xl font-mono text-xs space-y-1 relative">
                <button
                  onClick={() => copyToClipboard('git init\ngit add .\ngit commit -m "feat: initial commit toriq digital store"\ngit remote add origin https://github.com/username/toriq-digital-store.git\ngit push -u origin main', 'Perintah Git')}
                  className="absolute top-2 right-2 text-neutral-400 hover:text-white p-1"
                  title="Salin"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <div>git init</div>
                <div>git add .</div>
                <div>git commit -m &quot;feat: initial commit toriq digital store&quot;</div>
                <div>git push -u origin main</div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 2: Deploy ke Vercel (Gratis Rp0)
              </h3>
              <ol className="list-decimal list-inside text-xs text-neutral-600 space-y-1">
                <li>Buka <a href="https://vercel.com" target="_blank" rel="noreferrer" className="text-emerald-700 underline font-semibold">vercel.com</a> dan masuk menggunakan akun GitHub Anda.</li>
                <li>Klik tombol <strong>&ldquo;Add New...&rdquo; &rarr; &ldquo;Project&rdquo;</strong>.</li>
                <li>Pilih repository <strong>toriq-digital-store</strong> yang baru saja Anda buat.</li>
                <li>Framework Preset otomatis terdeteksi sebagai <strong>Vite</strong> dengan Output Directory <code>dist</code>.</li>
              </ol>
            </div>

            {/* STEP 3 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 3: Daftarkan Domain Vercel di Firebase Authentication
              </h3>
              <p className="text-xs text-neutral-600">
                Agar login Google Admin melalui rute tersembunyi <code>/admin</code> berfungsi di domain <code>vercel.app</code>, buka <strong>Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized domains</strong> lalu tambahkan domain Vercel Anda (misal <code>nama-toko.vercel.app</code>).
              </p>
              <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 font-mono text-xs space-y-1">
                <div>VITE_WHATSAPP_NUMBER=6281234567890</div>
                <div>SITE_URL=https://domain-vercel-anda.vercel.app</div>
              </div>
              <p className="text-[11px] text-neutral-500">
                Database Cloud Firestore menyimpan seluruh perubahan katalog, profil founder, portofolio, kupon, dan transaksi secara permanen &amp; real-time.
              </p>
            </div>

            {/* STEP 4 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 4: Setup Payment Gateway (Midtrans Snap / QRIS)
              </h3>
              <ol className="list-decimal list-inside text-xs text-neutral-600 space-y-1">
                <li>Daftar akun gratis di <a href="https://midtrans.com" target="_blank" rel="noreferrer" className="text-emerald-700 underline font-semibold">dashboard.midtrans.com</a>.</li>
                <li>Pilih mode <strong>Sandbox</strong> untuk pengujian awal.</li>
                <li>Salin <strong>Client Key</strong> dan <strong>Server Key</strong> dari menu <em>Settings &rarr; Access Keys</em>.</li>
                <li>Masukkan URL webhook aplikasi Anda di menu <em>Settings &rarr; Configuration &rarr; Payment Notification URL</em>: <code className="bg-neutral-100 px-1 py-0.5 rounded font-mono">https://domain-anda.com/api/payment-webhook</code></li>
              </ol>
            </div>

            {/* STEP 5 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 5: Hubungkan Custom Domain (.com / .id)
              </h3>
              <p className="text-xs text-neutral-600">
                Di Vercel, buka menu <strong>Settings &rarr; Domains</strong>, masukkan domain Anda (misal <code>toriqdigitalstore.com</code>). Tambahkan record CNAME di DNS registrar domain Anda sesuai panduan otomatis dari Vercel. SSL HTTPS disediakan gratis selamanya.
              </p>
            </div>

            {/* STEP 6 */}
            <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
              <h3 className="text-sm font-bold text-neutral-900">
                Langkah 6: Submit Sitemap ke Google Search Console
              </h3>
              <p className="text-xs text-neutral-600">
                Website ini sudah memiliki meta SEO lengkap, OpenGraph, dan Schema.org JSON-LD. Daftarkan URL website ke <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="text-emerald-700 underline font-semibold">Google Search Console</a> dan kirimkan sitemap agar seluruh halaman terindeks cepat di Google.
              </p>
            </div>

          </div>

          <div className="pt-4 border-t border-neutral-200 flex justify-end">
            <button
              onClick={() => setIsDeploymentGuideOpen(false)}
              className="py-2.5 px-5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Saya Mengerti & Siap Deploy
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
