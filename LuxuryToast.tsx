import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, ShoppingBag, Heart, X } from 'lucide-react';

export type ToastType = 'cart' | 'wishlist' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface LuxuryToastProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

export const LuxuryToast = ({ toasts, removeToast }: LuxuryToastProps) => {
  return (
    <div className="fixed top-24 right-4 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, x: 20 }}
            className="pointer-events-auto bg-white/95 backdrop-blur-2xl border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-[2rem] p-4 pr-12 flex items-center gap-4 min-w-[280px] relative overflow-hidden group"
          >
            <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${
              toast.type === 'cart' ? 'bg-amber-500/10 text-amber-600' : 
              toast.type === 'wishlist' ? 'bg-red-500/10 text-red-600' : 
              'bg-blue-500/10 text-blue-600'
            }`}>
              {toast.type === 'cart' && <ShoppingBag className="w-6 h-6" />}
              {toast.type === 'wishlist' && <Heart className="w-6 h-6 fill-current" />}
              {toast.type === 'info' && <CheckCircle2 className="w-6 h-6" />}
            </div>
            
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-0.5">Notification</p>
              <p className="text-sm font-bold text-slate-900 leading-tight">{toast.message}</p>
            </div>

            <button 
              onClick={() => removeToast(toast.id)}
              className="absolute top-1/2 -translate-y-1/2 right-4 p-1 rounded-full text-slate-300 hover:text-slate-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Auto-progress bar */}
            <motion.div 
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 4, ease: "linear" }}
              className={`absolute bottom-0 left-0 right-0 h-[3px] origin-left ${
                toast.type === 'cart' ? 'bg-amber-500' : 
                toast.type === 'wishlist' ? 'bg-red-500' : 
                'bg-blue-500'
              }`}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
