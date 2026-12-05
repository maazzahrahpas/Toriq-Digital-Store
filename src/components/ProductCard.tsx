import React, { useState } from 'react';
import { Star, ShoppingBag, Eye, Check, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { formatIDR } from '../lib/utils';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { setSelectedProduct, addToCart, cart, setIsCheckoutOpen, addToast } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const isAlreadyInCart = cart.some((item) => item.product.id === product.id);
  const effectivePrice = product.promoPrice ?? product.price;

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAlreadyInCart) {
      addToCart(product, false);
    }
    setIsCheckoutOpen(true);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'website': return 'Website';
      case 'game-edukasi': return 'Game Edukasi';
      case 'canva': return 'Template Canva';
      case 'powerpoint': return 'Template PPT';
      default: return category;
    }
  };

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group bg-white rounded-2xl border border-neutral-200/90 hover:border-neutral-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer hover:-translate-y-1"
    >
      <div>
        {/* Product Image Frame */}
        <div className="relative aspect-4/3 w-full bg-neutral-100 overflow-hidden">
          <img
            src={product.thumbnail}
            alt={product.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          {/* Clean Unboxed Tags Overlay */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
            {product.badge && (
              <span className="bg-neutral-900/90 text-white backdrop-blur-xs font-semibold text-[10px] px-2.5 py-1 rounded-md shadow-xs">
                {product.badge}
              </span>
            )}
            {product.discountPercentage && (
              <span className="bg-rose-600 text-white font-bold text-[10px] px-2 py-1 rounded-md shadow-xs">
                -{product.discountPercentage}%
              </span>
            )}
          </div>

          {/* Quick Action Overlay (Desktop) */}
          <div className="absolute inset-0 bg-neutral-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedProduct(product);
              }}
              className="p-2.5 bg-white text-neutral-800 hover:text-emerald-700 rounded-xl shadow-md transform translate-y-2 group-hover:translate-y-0 transition-all cursor-pointer"
              title="Lihat Detail Produk"
              aria-label="Lihat Detail Produk"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={handleAddToCart}
              className={`p-2.5 rounded-xl shadow-md transform translate-y-2 group-hover:translate-y-0 transition-all cursor-pointer ${
                isAlreadyInCart || justAdded
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-white text-neutral-800 hover:text-emerald-700'
              }`}
              title={isAlreadyInCart ? 'Sudah di Keranjang' : 'Tambah ke Keranjang'}
              aria-label="Tambah ke Keranjang"
            >
              {isAlreadyInCart || justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5">
          {/* Metadata Row: Category & Rating (Clean unboxed inline text) */}
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span className="font-semibold uppercase tracking-wider text-emerald-800 text-[11px]">
              {getCategoryLabel(product.category)}
            </span>
            <div className="flex items-center gap-1 font-mono text-neutral-700 text-xs">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span className="font-bold">{product.rating}</span>
              <span className="text-neutral-300">·</span>
              <span className="text-neutral-400 text-[11px] tabular-nums">{product.soldCount} terjual</span>
            </div>
          </div>

          {/* Product Title */}
          <h3 className="font-bold text-neutral-900 text-base line-clamp-2 mb-2 group-hover:text-emerald-700 transition-colors leading-snug">
            {product.title}
          </h3>

          {/* Short Description */}
          <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed mb-4">
            {product.shortDescription}
          </p>
        </div>
      </div>

      {/* Footer Area: Price & Action Buttons */}
      <div className="p-5 pt-0 border-t border-neutral-100 mt-auto">
        <div className="pt-3 mb-4">
          <div className="text-[11px] text-neutral-400 font-medium">Harga Resmi Siap Pakai</div>
          <div className="flex items-baseline gap-2">
            <span className="font-extrabold text-neutral-900 text-lg font-mono tracking-tight tabular-nums">
              {formatIDR(effectivePrice)}
            </span>
            {product.promoPrice && (
              <span className="text-xs text-neutral-400 line-through font-mono tabular-nums">
                {formatIDR(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Two Action Buttons: Lihat Detail & Beli Sekarang */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedProduct(product);
            }}
            className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Lihat Detail</span>
          </button>
          <button
            onClick={handleBuyNow}
            className="py-2.5 px-3 bg-neutral-900 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-2xs hover:shadow-xs"
          >
            <span>Beli Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
};
