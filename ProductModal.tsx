import { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, CheckCircle2, ShieldCheck, Zap, Heart, PlayCircle, ChevronLeft, ChevronRight, Gem, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import { ImageSlider } from './ImageSlider';

interface ProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onAskAgent: (product: Product) => void;
  isInWishlist: boolean;
}

function getYoutubeEmbedUrl(url: string) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
}

export function ProductModal({ product, isOpen, onClose, onAddToCart, onToggleWishlist, onAskAgent, isInWishlist }: ProductModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'features'>('overview');
  const [activeImage, setActiveImage] = useState(product?.image);
  
  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      setActiveTab('overview');
    }
  }, [product]);

  useEffect(() => {
    if (!isOpen || !product || !product.images || product.images.length <= 1) return;

    const interval = setInterval(() => {
      const allImages = [product.image, ...(product.images || [])];
      // Filter out duplicates if main image is in the gallery
      const uniqueImages = Array.from(new Set(allImages));
      
      setActiveImage(current => {
        const idx = uniqueImages.indexOf(current);
        const nextIdx = (idx + 1) % uniqueImages.length;
        return uniqueImages[nextIdx];
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isOpen, product]);

  if (!isOpen) return null;

  const videoUrl = getYoutubeEmbedUrl(product.video || '');
  const allImages = product.images && product.images.length > 0 ? product.images : [product.image];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        />
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-5xl bg-white rounded-[1.5rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[95vh] md:max-h-[85vh]"
        >
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2 bg-white/80 backdrop-blur-md hover:bg-white rounded-full text-slate-900 transition-all shadow-lg active:scale-90"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Media Section */}
          <div className="md:w-1/2 relative bg-slate-100 flex flex-col h-[350px] sm:h-[450px] md:h-auto">
            <div className="flex-1 relative overflow-hidden group/media">
              <AnimatePresence mode="wait">
                <motion.img 
                  key={activeImage}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  src={activeImage} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              
              {allImages.length > 1 && (
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 opacity-0 group-hover/media:opacity-100 transition-opacity">
                   <button 
                    onClick={() => {
                      const idx = allImages.indexOf(activeImage);
                      const prevIdx = (idx - 1 + allImages.length) % allImages.length;
                      setActiveImage(allImages[prevIdx]);
                    }}
                    className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg hover:bg-white text-slate-900"
                   >
                     <ChevronLeft className="w-6 h-6" />
                   </button>
                   <button 
                    onClick={() => {
                      const idx = allImages.indexOf(activeImage);
                      const nextIdx = (idx + 1) % allImages.length;
                      setActiveImage(allImages[nextIdx]);
                    }}
                    className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg hover:bg-white text-slate-900"
                   >
                     <ChevronRight className="w-6 h-6" />
                   </button>
                </div>
              )}

              {product.badge && (
                <div className="absolute top-6 left-6 bg-red-600 text-white text-[10px] uppercase font-bold px-4 py-1.5 rounded-full shadow-xl">
                  {product.badge}
                </div>
              )}
            </div>
            
            {/* Gallery Thumbnails */}
            {allImages.length > 1 && (
              <div className="p-4 bg-white/50 backdrop-blur-sm border-t border-slate-200 flex gap-3 overflow-x-auto no-scrollbar">
                {allImages.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      activeImage === img ? 'border-amber-500 scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Content Section */}
          <div className="md:w-1/2 p-5 sm:p-8 md:p-12 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="mb-4 sm:mb-6">
              <span className="text-amber-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest mb-1 sm:mb-2 block">{product.category}</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight mb-2 sm:mb-4">{product.name}</h2>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3 h-3 sm:w-4 sm:h-4 ${i < Math.floor(product.rating) ? 'text-amber-500 fill-amber-500' : 'text-slate-200 fill-slate-200'}`} />
                  ))}
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-500">{product.rating} (1.2k Reviews)</span>
              </div>
            </div>

            {videoUrl && (
              <div className="mb-6 sm:mb-8 group">
                <h4 className="text-slate-900 font-bold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                  <PlayCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" /> Video Preview
                </h4>
                <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 shadow-xl border-2 sm:border-4 border-slate-100 transform transition-transform hover:scale-[1.02]">
                  <iframe 
                    src={videoUrl}
                    title="Product Video"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}

            <div className="flex items-baseline gap-3 sm:gap-4 mb-6 sm:mb-8 p-4 sm:p-6 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">Rs. {product.price.toLocaleString()}</span>
              {product.oldPrice && (
                <span className="text-base sm:text-lg text-slate-400 line-through font-medium">Rs. {product.oldPrice.toLocaleString()}</span>
              )}
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-1 sm:gap-2 p-1 bg-slate-100 rounded-xl sm:rounded-2xl mb-6 sm:mb-8">
              {(['overview', 'specs', 'features'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold transition-all capitalize ${
                    activeTab === tab 
                      ? 'bg-white text-slate-900 shadow-md scale-100' 
                      : 'text-slate-500 hover:text-slate-700 scale-95 opacity-70'
                  }`}
                >
                  {tab === 'specs' ? 'Specs' : tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1"
              >
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    <div className="prose prose-slate prose-sm">
                      <h4 className="text-slate-900 font-black mb-3 text-lg">Product Description</h4>
                      <p className="text-slate-600 leading-relaxed text-base">{product.description}</p>
                    </div>
                    
                    {/* Visual Highlights (Small cards) */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                        <ShieldCheck className="w-6 h-6 text-amber-600 mb-2" />
                        <div className="text-xs font-black text-amber-900 uppercase">Durability</div>
                        <div className="text-[10px] text-amber-700">Premium Grade Build</div>
                      </div>
                      <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                        <Zap className="w-6 h-6 text-blue-600 mb-2" />
                        <div className="text-xs font-black text-blue-900 uppercase">Performance</div>
                        <div className="text-[10px] text-blue-700">Turbo Efficiency</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'specs' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                       <Gem className="w-5 h-5 text-amber-500" />
                       <h4 className="text-slate-900 font-black text-lg">Technical Data</h4>
                    </div>
                    
                    {product.detailedSpecs ? (
                      <div className="rounded-xl sm:rounded-2xl border border-slate-100 overflow-hidden shadow-sm bg-white overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[300px]">
                          <tbody>
                            {Object.entries(product.detailedSpecs).map(([key, value], idx) => (
                              <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'}>
                                <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-tight w-1/3 border-r border-slate-100 whitespace-nowrap">{key}</td>
                                <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold text-slate-800">{value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {product.specs?.map((spec, index) => (
                          <div key={index} className="flex items-center gap-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors">
                            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                            <span className="text-sm font-bold text-slate-700">{spec}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'features' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                       <Zap className="w-5 h-5 text-amber-500" />
                       <h4 className="text-slate-900 font-black text-lg">Key Highlights</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {product.features?.map((feature, index) => (
                        <div key={index} className="flex items-start gap-4 p-5 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Zap className="w-12 h-12" />
                          </div>
                          <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                            <CheckCircle2 className="w-6 h-6 text-slate-900" />
                          </div>
                          <div>
                            <span className="text-base font-black leading-tight block mb-1">{feature}</span>
                            <span className="text-xs text-slate-400">Optimized for premium performance</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Sticky Action Footer - Luxury Pass */}
            <div className="mt-auto px-6 py-8 border-t border-slate-100 bg-white/95 backdrop-blur-3xl sticky bottom-0 left-0 right-0 z-30 sm:relative sm:px-0 sm:py-0 sm:border-0 sm:bg-transparent">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">
                 <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                   In Stock
                 </div>
                 <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Authenticity Verified</div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { onAddToCart(product); onClose(); }}
                  className="flex-1 py-5 bg-slate-950 text-white rounded-[2rem] font-black text-sm sm:text-xl flex items-center justify-center gap-3 hover:bg-slate-900 transition-all shadow-[0_20px_40px_rgba(0,0,0,0.1)] group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
                  <ShoppingBag className="w-5 h-5 sm:w-7 sm:h-7 group-hover:rotate-12 transition-transform text-amber-500" />
                  ADD TO COLLECTION
                </motion.button>
                <div className="flex gap-3 h-16 sm:h-auto">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onAskAgent(product)}
                    className="flex-1 sm:flex-none px-6 sm:px-10 flex items-center justify-center rounded-[2rem] bg-white border-2 border-slate-100 text-slate-900 font-black text-xs sm:text-base hover:border-amber-200 transition-all gap-2 shadow-xl group/ai"
                  >
                    <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500 group-hover/ai:animate-bounce" />
                    <span>CONSULT AI</span>
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onToggleWishlist(product)}
                    className={`aspect-square w-16 sm:w-20 flex items-center justify-center rounded-[2rem] border-2 transition-all ${
                      isInWishlist 
                        ? 'bg-red-50 border-red-100 text-red-500 shadow-xl shadow-red-500/10' 
                        : 'bg-white border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-100 shadow-xl'
                    }`}
                  >
                    <Heart className={`w-6 h-6 sm:w-8 sm:h-8 ${isInWishlist ? 'fill-red-500' : ''}`} />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
