import React, { useState } from 'react';
import { 
  Award, 
  CheckCircle2, 
  ExternalLink, 
  Github, 
  Linkedin, 
  Instagram, 
  MessageCircle, 
  Code2, 
  Sparkles, 
  Briefcase, 
  GraduationCap, 
  TrendingUp, 
  Eye,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/utils';
import { PortfolioProject } from '../types';

export const FounderPortfolioSection: React.FC = () => {
  const { 
    founder, 
    portfolio, 
    selectedPortfolio, 
    setSelectedPortfolio, 
    settings 
  } = useStore();

  const [activeFilter, setActiveFilter] = useState<string>('All');

  const filterTabs = ['All', 'Web App', 'Edu Game', 'Canva Design', 'Presentation'];

  const filteredPortfolio = activeFilter === 'All'
    ? portfolio
    : portfolio.filter((p) => (p.category || '').toLowerCase() === activeFilter.toLowerCase());

  const customOrderWa = buildWhatsAppLink(
    settings.whatsappNumber,
    `Halo Mas Toriq, saya melihat profil dan portofolio Anda di Toriq Digital Store. Saya ingin konsultasi pembuatan proyek kustom (custom development / desain).`
  );

  return (
    <section id="profil-portofolio" className="py-16 sm:py-24 bg-white border-t border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-16">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Profil Pengembang & Rekam Jejak</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-900 tracking-tight">
            Di Balik Karya & Kualitas Toriq Digital Store
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Dibuat dan dirancang langsung oleh praktisi teknologi pendidikan dan senior web engineer berpengalaman untuk menjamin standar kualitas tinggi di setiap baris kode dan elemen visual.
          </p>
        </div>

        {/* Founder Bio Card (Two Column Architectural Layout) */}
        <div className="bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl mb-16 border border-neutral-800 relative overflow-hidden">
          
          {/* Subtle background ambient light */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* Left: Founder Photo & Stats */}
            <div className="lg:col-span-5 flex flex-col items-center text-center lg:items-start lg:text-left space-y-6">
              <div className="relative">
                <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border-2 border-emerald-500/40 shadow-2xl bg-neutral-800">
                  <img
                    src={founder.photo}
                    alt={founder.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="absolute -bottom-3 -right-3 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-xl shadow-lg flex items-center gap-1.5 border border-emerald-400/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Creator</span>
                </div>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {founder.name}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-emerald-400 mt-1">
                  {founder.role}
                </p>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  {founder.tagline}
                </p>
              </div>

              {/* Founder Key Metrics */}
              <div className="grid grid-cols-3 gap-3 w-full pt-4 border-t border-neutral-800">
                <div className="bg-neutral-800/80 p-3 rounded-2xl border border-neutral-700/60 text-center">
                  <div className="text-lg sm:text-xl font-mono font-black text-white">
                    {founder.experienceYears}+ Thn
                  </div>
                  <div className="text-[10px] text-neutral-400 font-medium">Pengalaman</div>
                </div>
                <div className="bg-neutral-800/80 p-3 rounded-2xl border border-neutral-700/60 text-center">
                  <div className="text-lg sm:text-xl font-mono font-black text-emerald-400">
                    {founder.completedProjects}+
                  </div>
                  <div className="text-[10px] text-neutral-400 font-medium">Proyek Rilis</div>
                </div>
                <div className="bg-neutral-800/80 p-3 rounded-2xl border border-neutral-700/60 text-center">
                  <div className="text-lg sm:text-xl font-mono font-black text-amber-400">
                    {founder.clientSatisfaction}%
                  </div>
                  <div className="text-[10px] text-neutral-400 font-medium">Kepuasan</div>
                </div>
              </div>

              {/* Social and Hotline CTAs */}
              <div className="flex items-center gap-2 pt-2">
                <a
                  href={customOrderWa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Diskusi Proyek Kustom</span>
                </a>
                {founder?.socialLinks?.linkedin && (
                  <a
                    href={founder.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl transition-colors"
                    title="LinkedIn Profil"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {founder?.socialLinks?.github && (
                  <a
                    href={founder.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl transition-colors"
                    title="GitHub Profil"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {founder?.socialLinks?.instagram && (
                  <a
                    href={founder.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl transition-colors"
                    title="Instagram Profil"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Right: Bio & Competencies */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  <span>Dedikasi & Filosofi Karya</span>
                </h4>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {founder.bio}
                </p>
              </div>

              {/* Core Skill Pills */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <span>Keahlian & Domain Rekayasa Teknis</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(founder?.skills || []).map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-neutral-800/90 text-neutral-200 border border-neutral-700/80 rounded-xl text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Certifications and Accreditations */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Sertifikasi & Kualifikasi Resmi</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300">
                  {(founder?.certifications || []).map((cert, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-neutral-800/40 p-2.5 rounded-xl border border-neutral-700/50">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Portfolio Showcase Grid */}
        <div className="space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span>Portofolio & Studi Kasus Unggulan</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
                Karya Pilihan yang Telah Diimplementasikan
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500">
                Berikut adalah rekam jejak sistem web, media interaktif, dan materi presentasi yang telah digunakan oleh mitra sekolah, lembaga, dan klien.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {filterTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeFilter === tab
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {tab === 'All' ? 'Semua Proyek' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPortfolio.map((project) => (
              <div
                key={project.id}
                onClick={() => setSelectedPortfolio(project)}
                className="group bg-neutral-50/80 hover:bg-white rounded-3xl border border-neutral-200/90 hover:border-neutral-300 hover:shadow-xl transition-all duration-300 p-6 flex flex-col justify-between cursor-pointer space-y-5"
              >
                <div className="space-y-4">
                  {/* Image Frame */}
                  <div className="relative aspect-16/9 rounded-2xl overflow-hidden bg-neutral-200 border border-neutral-200/80 shadow-xs">
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-neutral-900/90 text-white font-semibold text-[11px] px-2.5 py-1 rounded-md shadow-xs">
                        {project.category}
                      </span>
                      <span className="bg-white/95 text-neutral-800 font-mono text-[11px] font-bold px-2 py-1 rounded-md shadow-xs">
                        {project.year}
                      </span>
                    </div>

                    <div className="absolute inset-0 bg-neutral-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-4 py-2 bg-white text-neutral-900 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat Studi Kasus</span>
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Klien: {project.client}
                    </span>
                    <h4 className="text-base sm:text-lg font-black text-neutral-900 group-hover:text-emerald-700 transition-colors mt-0.5 leading-snug">
                      {project.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2 mt-2 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Impact Highlight Box */}
                  <div className="p-3 bg-emerald-50/80 border border-emerald-200/80 rounded-xl flex items-start gap-2.5 text-xs text-emerald-900">
                    <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[11px] uppercase tracking-wider text-emerald-800 block">Dampak Nyata Proyek:</span>
                      <span className="text-[11px] leading-relaxed text-emerald-800/90">{project.impact}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-200/80 flex flex-wrap items-center justify-between gap-3">
                  {/* Tech stack tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech, i) => (
                      <span key={i} className="text-[10px] font-mono font-medium px-2 py-0.5 bg-white border border-neutral-200 rounded-md text-neutral-600">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <span className="text-xs font-bold text-neutral-900 group-hover:text-emerald-700 flex items-center gap-1">
                    <span>Detail Kasus</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Portfolio Detail Modal */}
      {selectedPortfolio && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedPortfolio(null)}
        >
          <div 
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-neutral-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {selectedPortfolio.category} · {selectedPortfolio.year}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-neutral-900 mt-0.5">
                  {selectedPortfolio.title}
                </h3>
                <p className="text-xs text-neutral-500 font-medium">Klien / Institusi: {selectedPortfolio.client}</p>
              </div>

              <button
                onClick={() => setSelectedPortfolio(null)}
                className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-16/9 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200">
              <img
                src={selectedPortfolio.image}
                alt={selectedPortfolio.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-neutral-900">Deskripsi & Ruang Lingkup Proyek</h4>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                {selectedPortfolio.description}
              </p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>Hasil & Dampak yang Dicapai</span>
              </h4>
              <p className="text-xs text-emerald-800 leading-relaxed">
                {selectedPortfolio.impact}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Teknologi & Tools yang Digunakan</h4>
              <div className="flex flex-wrap gap-2">
                {selectedPortfolio.techStack.map((tech, i) => (
                  <span key={i} className="px-3 py-1 bg-neutral-100 font-mono text-xs text-neutral-800 rounded-lg">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              {selectedPortfolio.liveUrl ? (
                <a
                  href={selectedPortfolio.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Kunjungi Live Preview / Tautan Terkait</span>
                </a>
              ) : <div />}

              <a
                href={customOrderWa}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Konsultasikan Kebutuhan Serupa</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
