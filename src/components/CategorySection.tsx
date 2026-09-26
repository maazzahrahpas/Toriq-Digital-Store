import React from 'react';
import { Globe, Gamepad2, Palette, Presentation, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES_META } from '../data/initialData';

export const CategorySection: React.FC = () => {
  const { products, setSelectedCategory } = useStore();

  const getProductCount = (categoryId: string) => {
    return products.filter((p) => p.category === categoryId && p.status === 'published').length;
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    const catalog = document.getElementById('katalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Globe':
        return <Globe className="w-6 h-6 text-blue-600" />;
      case 'Gamepad2':
        return <Gamepad2 className="w-6 h-6 text-emerald-600" />;
      case 'Palette':
        return <Palette className="w-6 h-6 text-purple-600" />;
      case 'BarChart3':
      default:
        return <Presentation className="w-6 h-6 text-amber-600" />;
    }
  };

  return (
    <section id="kategori" className="py-14 sm:py-20 bg-white border-y border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10 sm:mb-14">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Kategori Pilihan
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Pilihan Produk Sesuai Kebutuhan Anda
          </h2>
          <p className="text-sm sm:text-base text-neutral-500 leading-relaxed">
            Mulai dari source code website sekolah, game edukasi interaktif anak, template Canva materi ajar guru, hingga slide presentasi PowerPoint profesional.
          </p>
        </div>

        {/* 4 Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES_META.map((cat) => {
            const count = getProductCount(cat.id);
            return (
              <div
                key={cat.id}
                className="group relative bg-neutral-50/80 hover:bg-white rounded-2xl p-6 border border-neutral-200/80 hover:border-neutral-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-white border border-neutral-200/80 shadow-2xs flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    {renderIcon(cat.icon)}
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-neutral-900 group-hover:text-emerald-700 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-mono font-medium text-neutral-400">
                      {count} Produk
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed mb-6">
                    {cat.description}
                  </p>
                </div>

                <button
                  onClick={() => handleSelectCategory(cat.id)}
                  className="w-full py-2.5 px-4 bg-white hover:bg-neutral-900 text-neutral-800 hover:text-white border border-neutral-200 hover:border-neutral-900 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 group/btn cursor-pointer shadow-2xs"
                >
                  <span>Lihat Produk</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
