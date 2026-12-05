import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, PackageOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const ProductCatalog: React.FC = () => {
  const { 
    products, 
    searchQuery, 
    setSearchQuery, 
    selectedCategory, 
    setSelectedCategory, 
    sortOption, 
    setSortOption 
  } = useStore();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filterTabs = [
    { id: 'all', label: 'Semua Produk' },
    { id: 'website', label: '🌐 Website' },
    { id: 'game-edukasi', label: '🎮 Game Edukasi' },
    { id: 'canva', label: '🎨 Canva' },
    { id: 'powerpoint', label: '📊 PowerPoint' }
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.status === 'published' || !p.status)
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = (p.title || '').toLowerCase().includes(q);
          const matchDesc = (p.shortDescription || '').toLowerCase().includes(q) || (p.fullDescription || '').toLowerCase().includes(q);
          const matchCat = (p.category || '').toLowerCase().includes(q);
          const matchFeatures = Array.isArray(p.features) && p.features.some((f) => f.toLowerCase().includes(q));
          return matchTitle || matchDesc || matchCat || matchFeatures;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA = a.promoPrice ?? a.price;
        const priceB = b.promoPrice ?? b.price;

        switch (sortOption) {
          case 'terlaris':
            return (b.soldCount || 0) - (a.soldCount || 0);
          case 'termurah':
            return priceA - priceB;
          case 'tertinggi':
            return priceB - priceA;
          case 'terbaru':
          default:
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [products, selectedCategory, searchQuery, sortOption]);

  // Reset page when category or search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortOption]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortOption('terbaru');
    setCurrentPage(1);
  };

  return (
    <section id="katalog" className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-8">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
            Katalog Lengkap
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Eksplorasi Produk Digital Siap Pakai
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Gunakan fitur pencarian, filter kategori, dan sorting harga untuk menemukan produk yang pas dengan kebutuhan Anda.
          </p>
        </div>

        {/* Controls Toolbar: Search, Category Tabs, Sorting */}
        <div className="space-y-4 mb-8">
          
          {/* Top row: Search input & Sorting */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Cari berdasarkan nama, kata kunci, fitur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-200/90 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 transition-all text-neutral-800 placeholder-neutral-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-700 font-medium cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sorting Dropdown (Terbaru, Populer/Terlaris, Termurah, Tertinggi) */}
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <span className="text-xs text-neutral-500 font-medium flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Urutkan:</span>
              </span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer font-medium"
              >
                <option value="terbaru">Terbaru</option>
                <option value="terlaris">Paling Laris (Populer)</option>
                <option value="termurah">Harga Termurah</option>
                <option value="tertinggi">Harga Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Bottom row: Interactive Category Filter Tabs (Segmented control) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none pt-1">
            {filterTabs.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

        </div>

        {/* Count Bar */}
        <div className="flex items-center justify-between text-xs text-neutral-500 mb-6 pb-3 border-b border-neutral-100">
          <div>
            Menampilkan <span className="font-mono font-bold text-neutral-800 tabular-nums">{filteredProducts.length}</span> produk
            {selectedCategory !== 'all' && <span> dalam kategori terpilih</span>}
            {searchQuery && <span> dengan kata kunci &quot;{searchQuery}&quot;</span>}
          </div>
          {(searchQuery || selectedCategory !== 'all' || sortOption !== 'terbaru') && (
            <button
              onClick={handleReset}
              className="text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* Products Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {currentItems.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination Controls (Only if items exceed page size or multiple pages) */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2 pt-6 border-t border-neutral-100">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1 text-xs font-semibold">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                        currentPage === page
                          ? 'bg-neutral-900 text-white font-bold shadow-xs'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 px-4 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300 max-w-lg mx-auto">
            <PackageOpen className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-neutral-900 mb-1">
              Produk Tidak Ditemukan
            </h3>
            <p className="text-xs text-neutral-500 max-w-xs mx-auto mb-5 leading-relaxed">
              Maaf, tidak ada produk digital yang sesuai dengan kata kunci atau filter saat ini.
            </p>
            <button
              onClick={handleReset}
              className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
