import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Truck, RefreshCcw, HelpCircle, Package, ShieldCheck, MapPin, Phone, MessageSquare } from 'lucide-react';

interface SupportPortalProps {
  page: string | null;
  onClose: () => void;
}

export function SupportPortal({ page, onClose }: SupportPortalProps) {
  if (!page) return null;

  const content: Record<string, { title: string; icon: any; body: ReactNode }> = {
    'Track Order': {
      title: 'Track Your Order',
      icon: Package,
      body: (
        <div className="space-y-6">
          <p className="text-slate-600 leading-relaxed">
            Order tracking currently WhatsApp base hai. Apne order ka status janne ke liye nichay diye gaye box mein apna Order ID likhein aur hamain WhatsApp karen.
          </p>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Order ID / Phone Number</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="e.g. RH-1234"
                className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-mono"
              />
              <button className="bg-amber-500 text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-amber-400 transition-all active:scale-95">
                Track
              </button>
            </div>
          </div>
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
             <Truck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
             <p className="text-xs text-amber-800 font-medium">
               Hamari delivery service pooray Pakistan mein 2-4 working days mein orders deliver karti hai.
             </p>
          </div>
        </div>
      )
    },
    'Shipping Policy': {
      title: 'Shipping Policy',
      icon: Truck,
      body: (
        <div className="space-y-6 text-slate-600 leading-relaxed">
          <section>
            <h4 className="text-slate-900 font-bold mb-2">Delivery Charges</h4>
            <p>Pakistan bhar mein delivery charges Rs. 250 hain. Agar aapka order Rs. 5000 se upar hai, toh delivery bilkul **FREE** hai.</p>
          </section>
          <section>
            <h4 className="text-slate-900 font-bold mb-2">Delivery Time</h4>
            <p>Lahore ke liye 1-2 din, aur baaqi shehron ke liye 2-4 working days lagte hain.</p>
          </section>
          <section>
             <h4 className="text-slate-900 font-bold mb-2">Order Confirmation</h4>
             <p>Order place karne ke baad hamari team aapko WhatsApp par confirm karegi. Confirmation ke baghair order dispatch nahi kiya jata.</p>
          </section>
        </div>
      )
    },
    'Refund Policy': {
      title: 'Refund & Returns',
      icon: RefreshCcw,
      body: (
        <div className="space-y-6 text-slate-600 leading-relaxed">
          <section>
            <h4 className="text-slate-900 font-bold mb-2">7 Days Return Policy</h4>
            <p>Agar product mein koi fault ho ya aap satisfy na hon, toh aap 7 din ke andar return kar sakte hain. Item original packing mein honi chahiye.</p>
          </section>
          <section>
            <h4 className="text-slate-900 font-bold mb-2">Process</h4>
            <p>Return process shuru karne ke liye hamain WhatsApp (+92 329 7249027) par message karen aur apni video proof send karen (agar damage ho).</p>
          </section>
          <section>
             <h4 className="text-slate-900 font-bold mb-2">Refund Method</h4>
             <p>Check karne ke baad hum aapka refund JazzCash, EasyPaisa ya Bank Transfer ke zariye 48 hours mein process kar denge.</p>
          </section>
        </div>
      )
    },
    'FAQs': {
      title: 'Frequently Asked Questions',
      icon: HelpCircle,
      body: (
        <div className="space-y-4">
          {[
            { q: "Kya aap cash on delivery provide karte hain?", a: "Ji bilkul, pooray Pakistan mein Cash on Delivery (COD) available hai." },
            { q: "Aapka office kahan hai?", a: "Hamara main hub Lahore mein waqaye hai magar hum sirf online order deliver karte hain." },
            { q: "Product original hai?", a: "Ji, Rehman Hub sirf 100% original aur checked quality gadgets hi deliver karta hai." },
            { q: "Order cancel kaise karen?", a: "Order dispatch hone se pehle aap hamain WhatsApp par message kar ke cancel karwa sakte hain." }
          ].map((faq, i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
               <h4 className="text-slate-900 font-bold mb-1">{faq.q}</h4>
               <p className="text-sm text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>
      )
    }
  };

  const currentPage = content[page] || content['FAQs'];
  const Icon = currentPage.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
      />
      <motion.div
        layoutId={`support-${page}`}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-6 sm:p-8 pb-4 flex items-center justify-between border-b border-slate-50">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center">
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{currentPage.title}</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rehman Hub Official Support</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-100">
           {currentPage.body}
        </div>

        <div className="p-6 sm:p-8 pt-4 bg-slate-50 flex flex-col items-center gap-4">
           <div className="flex items-center gap-2 text-slate-400">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Secure & Trusted Support Channel</span>
           </div>
           <button 
             onClick={onClose}
             className="w-full py-3 sm:py-4 bg-slate-900 text-white rounded-xl sm:rounded-2xl font-bold text-sm tracking-wide hover:bg-slate-800 transition-all active:scale-95"
           >
             Close Support Portal
           </button>
        </div>
      </motion.div>
    </div>
  );
}
