import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const FeaturedProducts: React.FC = () => {
  const { products, setSelectedCategory } = useStore();

  const featuredList = React.useMemo(() => {
    const published = products.filter((p) => p.status === 'published' || !p.status);
    const withBadges = published.filter((p) => p.badge === 'Terlaris' || p.badge === 'Pilihan');
    if (withBadges.length >= 4) {
      return withBadges.slice(0, 4);
    }
    const others = published.filter((p) => p.badge !== 'Terlaris' && p.badge !== 'Pilihan');
    return [...withBadges, ...others].slice(0, 4);
  }, [products]);

  const handleViewAll = () => {
    setSelectedCategory('all');
    const catalog = document.getElementById('katalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-14 sm:py-20 bg-neutral-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Rekomendasi Utama</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Produk Pilihan & Terlaris
            </h2>
            <p className="text-sm text-neutral-500 max-w-xl">
              Produk digital paling banyak diunduh dan terbukti membantu ribuan pendidik, mahasiswa, serta praktisi.
            </p>
          </div>

          <button
            onClick={handleViewAll}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer group whitespace-nowrap"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

      </div>
    </section>
  );
};
