import { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Search, 
  ShoppingBag, 
  Crown, 
  ArrowRight, 
  Star, 
  Trash2, 
  Plus, 
  Minus, 
  X, 
  ShoppingCart,
  Smartphone, 
  Headset, 
  Shirt, 
  Home as HomeIcon, 
  Sparkles, 
  Baby,
  Gem,
  Watch,
  CheckCircle2,
  Phone,
  MapPin,
  MessageSquare,
  ChevronRight,
  Zap,
  Bot,
  Heart,
  ShieldCheck,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { products } from './data/products';
import { Product, CartItem, OrderFormData } from './types';
import { AIChatPortal } from './components/AIChatPortal';
import { ProductModal } from './components/ProductModal';
import { ProductCard } from './components/ProductCard';
import { LuxuryToast, ToastType } from './components/LuxuryToast';
import { SupportPortal } from './components/SupportPortal';
import { quotes } from './data/quotes';

// Constants
const WHATSAPP_NUMBER = '923297249027';

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isBudgetMode, setIsBudgetMode] = useState(false);
  const [isAIChannelOpen, setIsAIChannelOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [supportPage, setSupportPage] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; message: string; type: ToastType }[]>([]);

  // Toast System
  const addToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Back to Top visibility
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Quote rotation timer
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Load cart from local storage
  useEffect(() => {
    const savedCart = localStorage.getItem('rehmanCart');
    const savedWishlist = localStorage.getItem('rehmanWishlist');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error('Failed to parse wishlist', e);
      }
    }
  }, []);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('rehmanCart', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist to local storage
  useEffect(() => {
    localStorage.setItem('rehmanWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesBudget = !isBudgetMode || p.price < 10000; // Define budget as under 10k
      return matchesSearch && matchesCategory && matchesBudget;
    });
  }, [searchTerm, activeCategory, isBudgetMode]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        addToast(`Increased quantity of ${product.name}`, 'cart');
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      addToast(`Added ${product.name} to bag`, 'cart');
      return [...prev, { ...product, quantity: 1 }];
    });
  }, [addToast]);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        addToast(`Removed ${product.name} from wishlist`, 'wishlist');
        return prev.filter(p => p.id !== product.id);
      }
      addToast(`Added ${product.name} to wishlist`, 'wishlist');
      return [...prev, product];
    });
  }, [addToast]);

  const isInWishlist = useCallback((id: number) => wishlist.some(p => p.id === id), [wishlist]);

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeItem = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
    addToast('Item removed from bag', 'info');
  };

  const clearCart = () => {
    setCart([]);
    addToast('Shopping bag cleared', 'info');
  };
  
  const handleAIOrder = (aiCollectedInfo: string) => {
    const itemsText = cart.map(item => `• ${item.name} (x${item.quantity}) - Rs. ${(item.price * item.quantity).toLocaleString()}`).join('\n');
    const dateTime = new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' });

    const message = `🤖 *AI VERIFIED ORDER - REHMAN HUB* 🤖\n\n` +
      `📅 *Date:* ${dateTime}\n\n` +
      `👤 *Customer Details:*\n${aiCollectedInfo}\n\n` +
      `🛍️ *Order Summary:*\n${itemsText}\n\n` +
      `💰 *Total Amount:* Rs. ${cartTotal.toLocaleString()}\n\n` +
      `✅ _This order was verified via AI Assistant._`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    
    setIsAIChannelOpen(false);
    clearCart();
  };

  const handleCheckout = (formData: OrderFormData) => {
    const itemsText = cart.map(item => `• ${item.name} (x${item.quantity}) - Rs. ${(item.price * item.quantity).toLocaleString()}`).join('\n');
    const dateTime = new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' });

    const message = `🛒 *NEW ORDER - REHMAN HUB* 🛒\n\n` +
      `📅 Date/Time: ${dateTime}\n` +
      `👤 Customer: ${formData.name}\n` +
      `📞 Phone: ${formData.phone}\n` +
      `📧 Email: ${formData.email || 'Not provided'}\n` +
      `📍 Address: ${formData.address}\n` +
      `🚩 Landmark: ${formData.landmark || 'N/A'}\n` +
      `💬 Message: ${formData.confirmationMessage || 'None'}\n\n` +
      `🛍️ *Order Items:*\n${itemsText}\n\n` +
      `💰 *Total:* Rs. ${cartTotal.toLocaleString()}\n\n` +
      `_Thank you for shopping with Rehman Hub!_`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    
    setIsCheckoutOpen(false);
    clearCart();
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50/30">

      <div className="bg-slate-950 text-white py-2 overflow-hidden border-b border-white/5 relative z-[60]">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-[1px] bg-amber-500/50 hidden xs:block"></div>
            <span className="text-xl sm:text-3xl font-serif italic text-amber-500 tracking-[0.1em] drop-shadow-[0_0_15px_rgba(245,158,11,0.4)] whitespace-nowrap">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </span>
            <div className="w-8 h-[1px] bg-amber-500/50 hidden xs:block"></div>
          </motion.div>

          <div className="flex items-center gap-4 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-slate-500">
            <div className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-amber-500" /> <span className="hidden sm:inline">Priority Shipping</span></div>
            <div className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> <span className="hidden sm:inline">Authentic Only</span></div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-50 w-full transition-all duration-300">
        {/* Navigation Bar */}
        <nav className="bg-white/90 backdrop-blur-2xl border-b border-slate-100 shadow-sm transition-all h-20 sm:h-24 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex justify-between items-center gap-4">
            {/* Logo */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0" 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="p-2 sm:p-2.5 bg-slate-950 rounded-2xl shadow-xl shadow-slate-900/10">
                <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-amber-500 fill-amber-500" />
              </div>
              <div className="flex flex-col -gap-1">
                <span className="text-xl sm:text-3xl font-black tracking-tighter text-slate-950 luxury-heading">REHMAN</span>
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.4em] text-amber-500 leading-none">The Hub</span>
              </div>
            </motion.div>

            {/* Desktop Search */}
            <div className="hidden lg:flex flex-1 max-w-2xl mx-8 gap-3">
              <div className="relative w-full group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Explore the extraordinary..."
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900 shadow-inner"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button 
                onClick={() => setIsBudgetMode(!isBudgetMode)}
                className={`flex items-center gap-2.5 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 ${
                  isBudgetMode 
                    ? 'bg-amber-500 text-slate-950 shadow-xl shadow-amber-500/30' 
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <Zap className={`w-4 h-4 ${isBudgetMode ? 'fill-current' : ''}`} />
                Budget
              </button>
            </div>

            {/* Global Actions */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsWishlistOpen(true)}
                className="hidden sm:flex items-center gap-2.5 bg-slate-50 text-slate-900 px-5 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white border border-slate-100 transition-all shadow-sm active:scale-95"
              >
                <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />
                <span className="hidden xl:inline">Wishlist</span>
                {wishlist.length > 0 && <span className="text-amber-600">({wishlist.length})</span>}
              </button>

              <button 
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-3 bg-slate-950 text-white px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl sm:rounded-3xl font-black text-xs sm:text-sm uppercase tracking-widest hover:bg-slate-900 transition-all shadow-2xl active:scale-95 group"
              >
                <ShoppingBag className="w-5 h-5 group-hover:rotate-12 transition-transform text-amber-500" />
                <span className="hidden sm:inline">Bag</span>
                <span className="bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded-full min-w-[20px] font-black h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile Search Overlay Sub-nav */}
        <div className="lg:hidden bg-white/90 backdrop-blur-xl border-b border-slate-50 px-4 py-3">
          <div className="flex gap-2 max-w-7xl mx-auto">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search Collection..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-amber-500 transition-all font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setIsBudgetMode(!isBudgetMode)}
              className={`p-3 rounded-xl transition-all shadow-lg ${isBudgetMode ? 'bg-amber-500 text-slate-950 shadow-amber-500/20' : 'bg-slate-100 text-slate-400'}`}
            >
              <Zap className={`w-5 h-5 ${isBudgetMode ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navigation - Luxury Mobile Refinement */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-sm pointer-events-none">
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-[3rem] px-8 py-5 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-visible pointer-events-auto ring-1 ring-white/5"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
          
          <button 
            onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setActiveCategory('All'); }}
            className={`flex flex-col items-center gap-1.5 transition-all relative ${activeCategory === 'All' ? 'text-amber-500' : 'text-slate-400 opacity-50'}`}
          >
            <HomeIcon className="w-6 h-6" />
            <span className="text-[9px] font-black uppercase tracking-widest leading-none">Home</span>
          </button>

          <button 
            onClick={() => { document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="flex flex-col items-center gap-1.5 text-slate-400 opacity-50 transition-all active:scale-95"
          >
            <ShoppingBag className="w-6 h-6" />
            <span className="text-[9px] font-black uppercase tracking-widest leading-none">Shop</span>
          </button>

          <button 
            onClick={() => setIsAIChannelOpen(true)}
            className="relative -top-10 transition-all active:scale-90 group"
          >
            <div className="p-5 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 rounded-full shadow-[0_0_40px_rgba(245,158,11,0.5)] ring-4 ring-slate-950 animate-peaceful">
              <Bot className="w-9 h-9 text-slate-950" />
            </div>
          </button>

          <button 
            onClick={() => setIsCartOpen(true)}
            className={`flex flex-col items-center gap-1.5 transition-all relative ${cartCount > 0 ? 'text-amber-500' : 'text-slate-400 opacity-50'}`}
          >
            <div className="relative">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-slate-950 text-[9px] px-1 rounded-full font-black min-w-[18px]">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest leading-none">Bag</span>
          </button>

          <button 
            onClick={() => setIsWishlistOpen(true)}
            className={`flex flex-col items-center gap-1.5 transition-all relative ${wishlist.length > 0 ? 'text-red-500' : 'text-slate-400 opacity-50'}`}
          >
            <Heart className={`w-6 h-6 ${wishlist.length > 0 ? 'fill-current' : ''}`} />
            <span className="text-[9px] font-black uppercase tracking-widest leading-none">Best</span>
          </button>
        </motion.div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-16">

        {/* Hero Section - Elevated Top 1 Design */}
        <section className="relative overflow-hidden bg-slate-950 rounded-[3rem] sm:rounded-[5rem] p-6 pt-20 pb-20 sm:p-32 mb-16 sm:mb-32 min-h-[500px] sm:min-h-[850px] flex items-center group/hero shadow-[0_50px_100px_rgba(0,0,0,0.4)] border border-white/5">
          {/* Enhanced Animated Canvas-like Background */}
          <div className="absolute inset-0">
            <motion.div 
              animate={{ 
                scale: [1, 1.3, 1],
                rotate: [0, 90, 0],
                opacity: [0.15, 0.4, 0.15] 
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-[20%] -left-[20%] w-[100%] h-[100%] bg-amber-500 rounded-full blur-[150px]" 
            />
            <motion.div 
              animate={{ 
                scale: [1.3, 1, 1.3],
                rotate: [0, -90, 0],
                opacity: [0.1, 0.3, 0.1] 
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute -bottom-[20%] -right-[20%] w-[100%] h-[100%] bg-orange-600 rounded-full blur-[150px]" 
            />
          </div>
          
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]"></div>

          <div className="relative z-10 w-full max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center sm:items-start"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-3 px-5 py-2.5 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-full mb-10 shadow-xl"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.8)]" />
                <span className="text-amber-500 font-black uppercase tracking-[0.4em] text-[10px] sm:text-xs">
                  Next-Gen Shopping Experience
                </span>
              </motion.div>

              <h1 className="text-6xl sm:text-8xl lg:text-[11rem] font-black text-white leading-[0.85] mb-6 sm:mb-10 tracking-tighter text-center sm:text-left luxury-heading underline decoration-amber-500/30 underline-offset-[12px]">
                Rehman <br className="hidden sm:block" />
                <motion.span 
                  animate={{ 
                    backgroundPosition: ['0% center', '100% center', '0% center'],
                  }}
                  transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                  className="bg-gradient-to-r from-amber-400 via-white to-amber-600 bg-[length:200%_auto] bg-clip-text text-transparent italic py-1 sm:py-2 inline-block px-1 drop-shadow-[0_0_30px_rgba(245,158,11,0.3)]"
                >
                  Hub
                </motion.span> <br />
                <span className="opacity-40 font-black tracking-tight text-4xl sm:text-6xl uppercase">Essentials</span>
              </h1>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 w-full sm:w-auto mb-8 sm:mb-12">
                <motion.button 
                  whileHover={{ scale: 1.05, y: -2, boxShadow: "0 20px 40px rgba(245, 158, 11, 0.4)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-6 sm:px-10 py-5 bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 rounded-2xl sm:rounded-[2rem] font-black text-base sm:text-xl shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all flex items-center justify-center gap-3 group/btn relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
                  <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 group-hover/btn:rotate-12 transition-transform" />
                  Shop Collection
                </motion.button>
                
                <motion.button 
                  whileHover={{ scale: 1.05, y: -2, border: "1px solid rgba(245, 158, 11, 0.5)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAIChannelOpen(true)}
                  className="px-6 sm:px-10 py-5 bg-white/5 backdrop-blur-3xl text-white border border-white/10 rounded-2xl sm:rounded-[2rem] font-black text-base sm:text-xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 relative group/ai"
                >
                  <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover/ai:opacity-100 transition-opacity rounded-2xl sm:rounded-[2rem]"></div>
                  <Bot className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 group-hover/ai:animate-bounce" />
                  Ask AI Agent
                </motion.button>
              </div>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1.5 }}
                className="text-base sm:text-3xl text-slate-400 max-w-2xl font-medium leading-relaxed text-center sm:text-left mx-auto sm:mx-0 pr-0 sm:pr-10"
              >
                Curating the <span className="text-white">finest technology</span> and <span className="text-white">lifestyle gadgets</span> for the modern visionary.
              </motion.p>
            </motion.div>
          </div>

          {/* Luxury Floating Background Decoration */}
          <div className="absolute right-[-10%] top-[-10%] w-[600px] h-[600px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none animate-pulse"></div>
          <div className="absolute left-[-5%] bottom-[-5%] w-[400px] h-[400px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none"></div>

          {/* Large Background Text Decoration */}
          <div className="absolute right-[-5%] bottom-[-5%] opacity-[0.05] font-black text-[20rem] sm:text-[30rem] text-white select-none pointer-events-none italic leading-none whitespace-nowrap overflow-hidden">
            REHMAN HUB
          </div>

          {/* Floating Luxury Elements */}
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 right-20 hidden lg:block"
          >
            <div className="w-24 h-24 rounded-full border border-amber-500/20 flex items-center justify-center backdrop-blur-md">
               <Sparkles className="w-10 h-10 text-amber-500/40" />
            </div>
          </motion.div>
        </section>

        {/* Specialized Collections Header - Luxury Pass */}
        <section className="mb-14 sm:mb-28 overflow-hidden px-1">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-[2px] bg-amber-500"></div>
                <span className="text-amber-600 font-black uppercase tracking-[0.3em] text-[10px]">Curated Selection</span>
              </div>
              <h2 className="luxury-heading text-4xl sm:text-7xl text-slate-900 flex items-center gap-4">
                <Sparkles className="text-amber-500 animate-pulse w-8 h-8 sm:w-14 sm:h-14" />
                Top <span className="text-amber-600">Collections</span>
              </h2>
            </div>
            <div className="hidden sm:block text-slate-400 text-lg font-medium max-w-xs text-right">
              Discover the most advanced technology curated for modern life.
            </div>
          </div>
          
          <div className="relative">
            <div className="flex overflow-x-auto pb-10 pt-4 no-scrollbar -mx-4 px-6 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-5 sm:gap-8 items-stretch">
              {[
                { name: 'Electronics', icon: Smartphone, count: '120+', color: 'bg-blue-500/10 text-blue-600' },
                { name: 'Audio', icon: Headset, count: '80+', color: 'bg-purple-500/10 text-purple-600' },
                { name: 'Wearables', icon: Watch, count: '65+', color: 'bg-amber-500/10 text-amber-600' },
                { name: 'Creator', icon: Sparkles, count: '40+', color: 'bg-green-500/10 text-green-600' },
                { name: 'Accessories', icon: Zap, count: '150+', color: 'bg-red-500/10 text-red-600' },
                { name: 'Lifestyle', icon: Gem, count: '90+', color: 'bg-cyan-500/10 text-cyan-600' },
              ].map((cat, idx) => (
                <motion.button 
                  key={cat.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, type: "spring", stiffness: 100 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(activeCategory === cat.name ? 'All' : cat.name)}
                  className={`flex flex-col items-center justify-center p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] border transition-all shrink-0 w-[140px] sm:w-auto h-full relative overflow-hidden group/cat ${
                    activeCategory === cat.name 
                      ? 'bg-slate-900 border-amber-500 shadow-[0_20px_40px_-15px_rgba(245,158,11,0.4)] text-white' 
                      : 'bg-white border-slate-100 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/10 text-slate-900'
                  }`}
                >
                  {/* Floating Background Glow */}
                  <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover/cat:opacity-20 transition-opacity ${cat.color.split(' ')[0]}`}></div>

                  <div className={`p-5 sm:p-7 rounded-[2.5rem] mb-6 transition-all duration-500 ring-4 ring-transparent group-hover/cat:ring-amber-500/10 ${
                    activeCategory === cat.name 
                      ? 'bg-amber-500 text-slate-950 scale-110 shadow-xl' 
                      : `${cat.color} group-hover/cat:scale-110 group-hover/cat:rotate-12`
                  }`}>
                    <cat.icon className="w-8 h-8 sm:w-11 sm:h-11" />
                  </div>
                  
                  <span className={`font-black text-base sm:text-xl text-center transition-colors mb-1.5 ${
                    activeCategory === cat.name ? 'text-white' : 'text-slate-900'
                  }`}>
                    {cat.name}
                  </span>
                  
                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ${
                    activeCategory === cat.name ? 'text-amber-500 opacity-100' : 'text-slate-500'
                  }`}>
                    {cat.count} ITEMS
                  </span>

                  {/* Glass Highlight */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section id="products">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {searchTerm ? `Search Results for "${searchTerm}"` : 'Featured Products'}
            </h2>
            <span className="text-slate-500 font-medium">{filteredProducts.length} items</span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isInWishlist={isInWishlist(p.id)}
                    onSelect={setSelectedProduct}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 sm:py-32 text-center px-6 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-10 bg-white rounded-full mb-8 shadow-2xl shadow-slate-200"
              >
                <Search className="w-16 h-16 sm:w-20 sm:h-20 text-slate-200" />
              </motion.div>
              <h3 className="text-2xl sm:text-4xl font-black text-slate-900 mb-4 luxury-heading italic">Mysterious Selection</h3>
              <p className="text-slate-400 max-w-md mx-auto text-lg leading-relaxed mb-10">
                It seems our curators haven't found exactly what you're looking for. Try a different path of exploration.
              </p>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setSearchTerm(''); setActiveCategory('All'); }}
                className="px-10 py-5 bg-slate-950 text-white rounded-full font-black text-sm uppercase tracking-[0.2em] shadow-2xl"
              >
                Reset Discovery
              </motion.button>
            </div>
          )}
        </section>
      </main>

      {/* Toast Manager */}
      <LuxuryToast toasts={toasts} removeToast={removeToast} />

      {/* Back to Top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-32 right-6 z-[101] w-14 h-14 bg-white/90 backdrop-blur-xl border border-slate-100 rounded-full flex items-center justify-center text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.1)] hover:bg-slate-950 hover:text-white transition-all active:scale-90"
          >
            <ChevronUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-slate-900" />
                  <h2 className="text-xl font-bold">Your Bag</h2>
                  <span className="bg-slate-100 text-slate-500 text-xs px-2 py-1 rounded-full font-bold ml-2">
                    {cartCount} items
                  </span>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {cart.length > 0 ? (
                  <div className="space-y-6">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-4 group">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-slate-900 leading-tight">{item.name}</h4>
                              <button onClick={() => removeItem(item.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-black text-slate-900">Rs. {item.price.toLocaleString()}</span>
                            <div className="flex items-center gap-3 bg-slate-50 px-2 py-1 rounded-xl">
                              <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded-lg transition-colors shadow-sm">
                                <Minus className="w-3 h-3 text-slate-500" />
                              </button>
                              <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded-lg transition-colors shadow-sm">
                                <Plus className="w-3 h-3 text-slate-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <ShoppingBag className="w-20 h-20 mb-4" />
                    <p className="font-bold text-lg">Your bag is empty</p>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="mt-4 text-amber-600 font-bold hover:underline"
                    >
                      Start Shopping
                    </button>
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-slate-500 font-medium">Subtotal</span>
                    <span className="text-3xl font-black text-slate-900">Rs. {cartTotal.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
                    className="w-full py-5 bg-green-500 text-white rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 hover:bg-green-600 transition-all shadow-xl shadow-green-500/20 active:scale-95"
                  >
                    <MessageSquare className="w-6 h-6 fill-white" />
                    Confirm Order
                  </button>
                  <button 
                    onClick={clearCart}
                    className="w-full mt-4 py-3 text-slate-400 font-semibold hover:text-red-500 transition-colors"
                  >
                    Clear Entire Cart
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Wishlist Drawer */}
      <AnimatePresence>
        {isWishlistOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWishlistOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500 fill-red-500" />
                  <h2 className="text-xl font-bold">Your Wishlist</h2>
                  <span className="bg-slate-100 text-slate-500 text-xs px-2 py-1 rounded-full font-bold ml-2">
                    {wishlist.length} products
                  </span>
                </div>
                <button onClick={() => setIsWishlistOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {wishlist.length > 0 ? (
                  <div className="space-y-6">
                    {wishlist.map((item) => (
                      <div key={item.id} className="flex gap-4 group">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 cursor-pointer" onClick={() => { setSelectedProduct(item); setIsWishlistOpen(false); }}>
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div onClick={() => { setSelectedProduct(item); setIsWishlistOpen(false); }} className="cursor-pointer">
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-slate-900 leading-tight group-hover:text-amber-600 transition-colors">{item.name}</h4>
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-black text-slate-900">Rs. {item.price.toLocaleString()}</span>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => addToCart(item)}
                                className="p-2 bg-slate-100 text-slate-900 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-95"
                                title="Add to Cart"
                              >
                                <ShoppingBag className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => toggleWishlist(item)}
                                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <Heart className="w-20 h-20 mb-4" />
                    <p className="font-bold text-lg">Wishlist is empty</p>
                    <button 
                      onClick={() => setIsWishlistOpen(false)}
                      className="mt-4 text-amber-600 font-bold hover:underline"
                    >
                      Find something you love
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-[3rem] p-8 sm:p-12 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setIsCheckoutOpen(false)}
                className="absolute right-6 top-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
              
              <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Confirm Your Order</h2>
                <p className="text-slate-500 font-medium tracking-tight">Please review your details and provide a confirmation message.</p>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleCheckout({
                  name: formData.get('name') as string,
                  phone: formData.get('phone') as string,
                  email: formData.get('email') as string,
                  address: formData.get('address') as string,
                  landmark: formData.get('landmark') as string,
                  confirmationMessage: formData.get('confirmationMessage') as string,
                });
              }} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Full Name *</label>
                    <input 
                      required name="name" type="text" placeholder="John Doe"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Phone Number *</label>
                    <input 
                      required name="phone" type="tel" defaultValue="+92 "
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Email (Optional)</label>
                  <input 
                    name="email" type="email" placeholder="john@example.com"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Delivery Address *</label>
                  <textarea 
                    required name="address" rows={3} placeholder="Street, House No, Sector..."
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all resize-none"
                  ></textarea>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Near Landmark</label>
                    <input 
                      name="landmark" type="text" placeholder="Opposite Blue Mall"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Confirmation Message</label>
                    <input 
                      name="confirmationMessage" type="text" placeholder="I confirm this order..."
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <button 
                    type="submit"
                    className="w-full py-5 bg-green-500 text-white rounded-[2rem] font-bold text-xl flex items-center justify-center gap-3 hover:bg-green-600 transition-all shadow-xl shadow-green-500/20 active:scale-95"
                  >
                    <MessageSquare className="w-6 h-6 fill-white" />
                    Confirm & Send to WhatsApp
                  </button>
                  
                  <button 
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-full py-4 bg-slate-100 text-slate-500 rounded-[2rem] font-bold text-sm hover:bg-slate-200 transition-all active:scale-95"
                  >
                    Cancel Order
                  </button>
                  <p className="text-center text-xs text-slate-400 mt-4 font-medium italic">
                    By clicking, you will be redirected to WhatsApp with your order details pre-filled.
                  </p>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating AI Button - Draggable & Enhanced - Hidden on mobile as it is in bottom nav */}
      <motion.div 
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.1}
        whileDrag={{ scale: 1.1, cursor: 'grabbing' }}
        className="fixed bottom-10 left-10 z-50 hidden md:flex items-center gap-4 cursor-grab active:cursor-grabbing"
      >
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: 2, duration: 0.8 }}
           className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-slate-800 hidden md:block relative group shadow-amber-500/10"
        >
          <div className="text-sm font-bold whitespace-nowrap flex items-center gap-2">
             <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
             <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Ask anything about Rehman Hub!</span>
          </div>
          {/* Tooltip arrow */}
          <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 border-y-[6px] border-y-transparent border-l-[6px] border-l-slate-900"></div>
          
          {/* Animated glow background */}
          <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>
        </motion.div>

        <motion.button 
          onClick={() => setIsAIChannelOpen(true)}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          className="relative w-20 h-20 bg-slate-900 text-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-center group overflow-hidden border border-slate-800/50"
        >
          {/* Internal animated ring */}
          <div className="absolute inset-0 border-2 border-amber-500/20 rounded-[2.5rem] animate-[ping_3s_infinite]"></div>
          
          {/* Background gradient flare */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-amber-500/10 to-transparent"></div>
          
          <Bot className="w-10 h-10 group-hover:scale-110 transition-all duration-500 text-amber-500 relative z-10" />
          
          {/* Active notification dot */}
          <div className="absolute top-5 right-5 w-4 h-4 bg-amber-500 border-2 border-slate-900 rounded-full z-20 shadow-lg shadow-amber-500/50">
            <div className="absolute inset-0 bg-amber-400 rounded-full animate-ping opacity-75"></div>
          </div>
          
          {/* Animated scan line */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-amber-500/30 blur-[1px] animate-[scan_2s_ease-in-out_infinite] opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </motion.button>
      </motion.div>

      {/* AI Chat Portal */}
      <AnimatePresence>
        {isAIChannelOpen && (
          <AIChatPortal 
            products={products}
            cart={cart}
            cartTotal={cartTotal}
            onAddToCart={addToCart}
            onPlaceOrder={handleAIOrder}
            onClose={() => setIsAIChannelOpen(false)}
          />
        )}
      </AnimatePresence>

      <SupportPortal 
        page={supportPage} 
        onClose={() => setSupportPage(null)} 
      />

      <ProductModal 
        isOpen={selectedProduct !== null}
        product={selectedProduct as Product}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
        onAskAgent={() => { setIsAIChannelOpen(true); setSelectedProduct(null); }}
        isInWishlist={selectedProduct ? isInWishlist(selectedProduct.id) : false}
      />

      {/* Footer */}
      <footer className="mt-20 pt-20 pb-10 bg-slate-950 text-slate-400 rounded-t-[3rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 mb-16">
              <div className="col-span-2 md:col-span-1">
                <div className="flex items-center gap-2 mb-6">
                  <Crown className="w-8 h-8 text-amber-500 fill-amber-500" />
                  <span className="text-2xl font-bold tracking-tight text-white">Rehman Hub</span>
                </div>
                <p className="text-slate-500 leading-relaxed max-w-xs text-sm sm:text-base">
                  Premium shopping destination for the latest technology and lifestyle products in Pakistan.
                </p>
              <div className="flex gap-4 mt-8">
                {/* Social placeholders */}
                <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-amber-500 hover:text-slate-900 transition-all cursor-pointer">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-amber-500 hover:text-slate-900 transition-all cursor-pointer">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-amber-500 hover:text-slate-900 transition-all cursor-pointer">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Shop</h4>
              <ul className="space-y-4">
                {['Electronics', 'Fashion', 'New Arrivals', 'Sale Items'].map(cat => (
                  <li 
                    key={cat}
                    onClick={() => {
                      setActiveCategory(cat);
                      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-amber-500 transition-colors cursor-pointer capitalize"
                  >
                    {cat}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Support</h4>
              <ul className="space-y-4">
                {['Track Order', 'Shipping Policy', 'Refund Policy', 'FAQs'].map(page => (
                  <li 
                    key={page}
                    onClick={() => setSupportPage(page)}
                    className="hover:text-amber-500 transition-colors cursor-pointer capitalize"
                  >
                    {page}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Contact Us</h4>
              <div className="space-y-6">
                <a 
                  href={`https://wa.me/${WHATSAPP_NUMBER}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex gap-4 group"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500/20 transition-all">
                    <Phone className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">WhatsApp/Call</div>
                    <div className="text-white font-semibold group-hover:text-amber-500 transition-colors">+92 329 7249027</div>
                  </div>
                </a>
                <a 
                  href="mailto:support@rehmanhub.pk" 
                  className="flex gap-4 group"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500/20 transition-all">
                    <MessageSquare className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Email Support</div>
                    <div className="text-white font-semibold lowercase group-hover:text-amber-500 transition-colors">support@rehmanhub.pk</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
          
          <div className="pt-10 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-6">
            <p className="text-slate-600 text-sm font-medium">
              © {new Date().getFullYear()} Rehman Hub. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm font-bold uppercase tracking-widest">
              <span className="cursor-pointer hover:text-white transition-all">Privacy</span>
              <span className="cursor-pointer hover:text-white transition-all">Terms</span>
              <span className="cursor-pointer hover:text-white transition-all">Cookies</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
