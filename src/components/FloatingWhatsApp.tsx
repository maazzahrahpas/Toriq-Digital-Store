import React, { useState } from 'react';
import { MessageCircle, X, Send, CheckCircle2, ShieldCheck, Headphones } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';
import founderPhoto from '../assets/images/founder_toriq_profile_1790415750455.jpg';

export const FloatingWhatsApp: React.FC = () => {
  const { settings, founder } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const defaultMsg = `Halo ${settings.storeName}, saya butuh bantuan konsultasi produk digital.`;

  const quickReplies = [
    { label: 'Cek Harga & Promo', text: `Halo ${settings.storeName}, saya ingin tanya daftar harga promo produk digital terbaru.` },
    { label: 'Cara Bayar', text: `Halo ${settings.storeName}, bagaimana cara bayar via QRIS atau Virtual Account?` },
    { label: 'Konsultasi Website', text: `Halo ${settings.storeName}, saya tertarik konsultasi source code website sekolah / UMKM.` },
    { label: 'Template Canva Guru', text: `Halo ${settings.storeName}, apakah template Canva guru bisa diedit di akun Canva gratis?` },
    { label: 'Template PPT Sidang', text: `Halo ${settings.storeName}, saya ingin tanya format template presentasi PPT untuk sidang.` },
  ];

  const handleSelectQuickReply = (text: string) => {
    setCustomMsg(text);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const finalMsg = customMsg.trim() || defaultMsg;
    const url = buildWhatsAppLink(settings.whatsappNumber, finalMsg);
    window.open(url, '_blank');
    setIsOpen(false);
    setCustomMsg('');
  };

  const handleDirectClick = () => {
    const url = buildWhatsAppLink(settings.whatsappNumber, defaultMsg);
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Popover Bubble */}
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden animate-in slide-in-from-bottom-2 duration-200">
          <div className="bg-emerald-600 p-4 text-white">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-emerald-500/40">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-700/80 border border-emerald-400/40 text-[10px] font-semibold text-emerald-100 shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300"></span>
                </span>
                <span>Live Support • Agent Active</span>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Tutup chat popup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {/* High-Quality Circular Avatar Image */}
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/80 shadow-md bg-emerald-700/50 flex items-center justify-center ring-2 ring-emerald-400/30">
                  {!avatarError ? (
                    <img
                      src={founder?.photo || founderPhoto}
                      alt="Toriq Al-Fathir - Customer Care & Support Specialist"
                      onError={() => setAvatarError(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full bg-emerald-800 flex items-center justify-center text-white">
                      <Headphones className="w-5 h-5 text-emerald-200" />
                    </div>
                  )}
                </div>
                {/* Active Status Pip */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-300 border-2 border-emerald-700 rounded-full ring-1 ring-white/60" />
              </div>

              {/* Personalized Representative Details */}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="text-xs font-bold text-white tracking-tight">Customer Care</h4>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-800/90 text-[9px] font-semibold text-emerald-200 border border-emerald-400/40 shadow-2xs">
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-300" />
                    <span>Official Rep</span>
                  </span>
                </div>
                <p className="text-[10px] text-emerald-100 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
                  <span>Toriq Al-Fathir • Online Siap Bantu</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSend} className="p-4 space-y-3 bg-neutral-50/50">
            <div className="p-2.5 bg-white rounded-xl border border-neutral-200/80 text-xs text-neutral-600 shadow-2xs">
              Halo! Ada yang bisa kami bantu mengenai website, game edukasi, atau template Canva & PPT?
            </div>

            {/* Quick Reply Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block">
                Pertanyaan Cepat:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickReplies.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuickReply(chip.text)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                      customMsg === chip.text
                        ? 'bg-emerald-600 text-white border-emerald-600 font-semibold shadow-2xs'
                        : 'bg-white hover:bg-emerald-50 text-neutral-700 hover:text-emerald-800 border-neutral-200 hover:border-emerald-300'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <input
                type="text"
                placeholder="Ketik pertanyaan Anda di sini..."
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Mulai Chat WhatsApp</span>
            </button>
          </form>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl hover:shadow-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 cursor-pointer relative group"
        aria-label="Konsultasi WhatsApp"
        title="Chat WhatsApp Toriq Digital Store"
      >
        <MessageCircle className="w-7 h-7 fill-white/10" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full animate-ping" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full" />
      </button>
    </div>
  );
};
