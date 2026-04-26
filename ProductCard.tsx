import React from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Heart, Star } from 'lucide-react';
import { Product } from '../types';
import { ImageSlider } from './ImageSlider';

interface ProductCardProps {
  product: Product;
  isInWishlist: boolean;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
}

export const ProductCard = React.memo(({ 
  product, 
  isInWishlist, 
  onSelect, 
  onAddToCart, 
  onToggleWishlist 
}: ProductCardProps) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -10 }}
      onClick={() => onSelect(product)}
      className="group bg-white rounded-[2.5rem] p-5 border border-slate-100 hover:border-amber-200 transition-all hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)] relative overflow-hidden cursor-pointer flex flex-col h-full ring-1 ring-slate-900/5"
    >
      {product.badge && (
        <div className="absolute top-6 left-6 z-10 bg-slate-950 text-amber-500 text-[10px] uppercase font-black px-3 py-1.5 rounded-xl shadow-2xl tracking-widest border border-amber-500/30">
          {product.badge}
        </div>
      )}
      
      <button 
        onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
        className={`absolute top-6 right-6 z-10 p-3 rounded-2xl shadow-xl transition-all active:scale-90 border backdrop-blur-xl ${
          isInWishlist 
            ? 'bg-red-500 border-red-400 text-white shadow-red-500/20' 
            : 'bg-white/90 border-slate-100 text-slate-400 hover:text-red-500'
        }`}
      >
        <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-white' : ''}`} />
      </button>

      <div className="relative aspect-square mb-6 overflow-hidden rounded-[2rem] bg-slate-50 border border-slate-100">
        <ImageSlider 
          images={product.images && product.images.length > 0 ? product.images : [product.image]} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-black text-amber-600 uppercase tracking-[0.2em]">{product.category}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-slate-900">{product.rating}</span>
          </div>
        </div>

        <h3 className="font-bold text-lg text-slate-900 mb-4 line-clamp-2 min-h-[3.5rem] group-hover:text-amber-600 transition-colors leading-[1.3] italic font-serif">
          {product.name}
        </h3>

        <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-black text-slate-950 tracking-tighter">
              <span className="text-sm font-medium text-slate-400 mr-1">Rs.</span>
              {product.price.toLocaleString()}
            </span>
            {product.oldPrice && (
              <span className="text-xs text-slate-400 line-through font-medium opacity-60">
                Rs. {product.oldPrice.toLocaleString()}
              </span>
            )}
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
            className="w-14 h-14 bg-slate-950 text-white rounded-[1.5rem] flex items-center justify-center hover:bg-amber-500 hover:text-slate-950 transition-all shadow-xl active:scale-95 group/bag"
          >
            <ShoppingBag className="w-6 h-6 group-hover/bag:rotate-12 transition-transform" />
          </button>
        </div>
      </div>

      {/* Luxury Border Animation on Hover */}
      <div className="absolute inset-0 border-2 border-amber-500/0 group-hover:border-amber-500/10 transition-colors pointer-events-none rounded-[2.5rem]" />
    </motion.div>
  );
});
