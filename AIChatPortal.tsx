import { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, Loader2, Sparkles, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIChatPortalProps {
  products: Product[];
  cart: CartItem[];
  cartTotal: number;
  onAddToCart: (product: Product) => void;
  onPlaceOrder: (details: string) => void;
  onClose: () => void;
}

export function AIChatPortal({ products, cart, cartTotal, onAddToCart, onPlaceOrder, onClose }: AIChatPortalProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I am your Rehman Hub AI Assistant. I see you have ' + (cart.length > 0 ? `${cart.length} items` : 'nothing') + ' in your bag. Before we proceed with your order, I need to collect a few details from you: Your Name, Age, Location, if you are Near a Checkpoint, and the Reason for your purchase. How would you like to start?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { 
              role: 'system', 
              content: `You are the official AI assistant for Rehman Hub, a premium e-commerce store in Pakistan. 
              Website Context:
              - Owner: Rehman Hub Team
              - WhatsApp: +92 329 7249027
              - Categories: Electronics, Audio, Fashion, Home, Sports, Accessories, Gaming.
              - Delivery: All over Pakistan.
              - Budget Mode: We have a curated list of budget-friendly items.

              Cart Status:
              Current Cart Items: ${JSON.stringify(cart.map(i => ({ name: i.name, qty: i.quantity, price: i.price })))}
              Total: Rs. ${cartTotal.toLocaleString()}

              Product Catalog Data:
              ${JSON.stringify(products.slice(0, 50).map(p => ({ id: p.id, name: p.name, price: p.price, cat: p.category })))}
              ...and many more (100+ items available).

              Role:
              - Answer questions about products.
              - Recommend low-budget tech items if asked.
              - Help users with ordering. 
              - If a user wants to buy something, describe the item.
              - MANDATORY ORDER FLOW (CONVERSATIONAL): 
                1. Ask for Full Name.
                2. Once received, ask for Age.
                3. Once received, ask for Accurate Location/Address.
                4. Once received, ask if they are Near a Checkpoint (Yes/No).
                5. Once received, ask Why they are buying this (Reason).
              
              - IMPORTANT: Be conversational. Do not ask all questions in one message. Ask them one by one.
              - FINAL RECAP: Once all 5 details are collected, PROVIDE A CLEAR SUMMARY of their details and ask them to verify.
              - TRIGGER: When (and only when) you have all 5 details AND you are providing the summary, you MUST include the secret code "[READY_TO_SHIP]" at the very bottom of your response to enable the "Place Order" button.
              - The summary should look professional.
              - Be professional, premium, and helpful. Use English only.
              `
            },
            ...messages,
            userMsg
          ]
        })
      });

      if (!response.ok) throw new Error('Chat failed');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = '';

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices[0].delta?.content || '';
              assistantMsg += content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1].content = assistantMsg;
                return updated;
              });
            } catch (e) {
              // Ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Background Overlay for closing */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-[55]"
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:max-w-[400px] h-[100dvh] sm:h-[600px] bg-white sm:rounded-[2.5rem] shadow-2xl z-[60] border border-slate-100 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-slate-950 p-7 flex justify-between items-center shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2.5 rounded-2xl shadow-lg animate-peaceful">
              <Bot className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h3 className="text-white font-medium italic font-serif leading-none mb-1.5 text-lg">Hub Concierge</h3>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,1)]"></div>
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Private AI Session</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-3 -mr-2 bg-white/5 text-slate-400 hover:text-white rounded-2xl transition-all active:scale-95 border border-white/5 relative z-10"
            aria-label="Close Chat"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 bg-luxury-gradient custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <motion.div 
              initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`max-w-[90%] flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg border-2 ${
                m.role === 'user' 
                  ? 'bg-slate-950 border-slate-900' 
                  : 'bg-white border-amber-100'
              }`}>
                {m.role === 'user' ? <User className="w-5 h-5 text-amber-500" /> : <Sparkles className="w-5 h-5 text-amber-600" />}
              </div>
              <div className={`p-5 rounded-3xl text-[13px] sm:text-sm leading-relaxed shadow-[0_10px_30px_rgba(0,0,0,0.03)] border transition-all ${
                m.role === 'user' 
                  ? 'bg-slate-950 text-white border-slate-900 rounded-tr-none font-medium' 
                  : 'bg-white text-slate-800 border-slate-100 rounded-tl-none italic font-serif text-lg leading-relaxed'
              }`}>
                {m.content.replace('[READY_TO_SHIP]', '')}
                {m.role === 'assistant' && m.content.includes('[READY_TO_SHIP]') && cart.length > 0 && (
                  <div className="mt-6 p-1 bg-amber-50 rounded-[2rem] border border-amber-100">
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => {
                        const cleanSummary = m.content.replace('[READY_TO_SHIP]', '').trim();
                        onPlaceOrder(cleanSummary);
                      }}
                      className="w-full py-4 bg-slate-950 text-white rounded-[1.8rem] font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-900 transition-all shadow-2xl active:scale-95"
                    >
                      <ShoppingBag className="w-5 h-5 text-amber-500" />
                      Dispatch Order
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1].role === 'user' && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
              <span className="text-sm text-slate-400 font-medium">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-slate-100 italic">
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
           {['Budget phones', 'Best audio', 'How to order?'].map(tag => (
             <button 
               key={tag}
               onClick={() => setInput(tag)}
               className="shrink-0 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-bold text-slate-500 hover:border-amber-500 hover:text-amber-600 transition-all"
             >
               {tag}
             </button>
           ))}
        </div>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Ask me anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="w-full pl-6 pr-14 py-4 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-amber-500/20 text-sm font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-slate-900 text-white rounded-xl hover:bg-amber-500 hover:text-slate-900 transition-all disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
    </>
  );
}
