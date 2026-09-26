import React from 'react';
import { Star, Quote } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const TestimonialSection: React.FC = () => {
  const { reviews } = useStore();

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-12 sm:mb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Ulasan Pembeli
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Apa Kata Mereka yang Sudah Menggunakan?
          </h2>
          <p className="text-sm sm:text-base text-neutral-500 leading-relaxed">
            Pengalaman nyata dari guru, dosen, mahasiswa, dan pemilik UMKM yang telah merasakan kemudahan produk digital kami.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 sm:p-7 bg-neutral-50/80 rounded-2xl border border-neutral-200/80 flex flex-col justify-between space-y-4 hover:border-neutral-300 transition-colors"
            >
              <div className="space-y-3">
                {/* Rating & Product Tag */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200/80">
                    {rev.productName}
                  </span>
                </div>

                {/* Comment */}
                <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-3 border-t border-neutral-200/60 flex items-center justify-between">
                <div>
                  <div className="text-xs sm:text-sm font-bold text-neutral-900">
                    {rev.authorName}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    {rev.role}
                  </div>
                </div>

                <span className="text-[10px] font-mono text-neutral-400">
                  {rev.date}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
