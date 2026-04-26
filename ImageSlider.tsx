import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ImageSliderProps {
  images: string[];
  className?: string;
  onHoverPause?: boolean;
}

// Global timer for synchronized transitions across all product cards
let globalInterval: NodeJS.Timeout | null = null;
let globalSubscribers: Set<(index: number) => void> = new Set();
let currentIndex = 0;

export function ImageSlider({ images, className = '', onHoverPause = true }: ImageSliderProps) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!images || images.length <= 1) return;

    const updateIndex = () => {
      if (!isPaused) {
        // Use global index logic but scoped to local image array length
        setIndex(prev => (prev + 1) % images.length);
      }
    };

    // Initialize global horizontal sync if not present
    if (globalSubscribers.size === 0) {
      globalInterval = setInterval(() => {
        currentIndex++;
        globalSubscribers.forEach(sub => sub(currentIndex));
      }, 6500); // 6.5 seconds delay for a balanced premium feel
    }

    const subscriber = (globalIdx: number) => {
      if (!isPaused) {
        setIndex(globalIdx % images.length);
      }
    };

    globalSubscribers.add(subscriber);

    return () => {
      globalSubscribers.delete(subscriber);
      if (globalSubscribers.size === 0 && globalInterval) {
        clearInterval(globalInterval);
        globalInterval = null;
      }
    };
  }, [images, isPaused]);

  if (!images || images.length === 0) return null;

  return (
    <div 
      className={`relative w-full h-full overflow-hidden bg-slate-100 ${className}`}
      onMouseEnter={() => onHoverPause && setIsPaused(true)}
      onMouseLeave={() => onHoverPause && setIsPaused(false)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.img
          key={images[index]}
          src={images[index]}
          initial={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
          transition={{ 
            duration: 0.8, 
            ease: [0.4, 0, 0.2, 1] // Custom cubic-bezier for high-end feel
          }}
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>
      
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {images.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1 rounded-full transition-all duration-700 ${
                idx === index ? 'w-6 bg-amber-500 shadow-sm shadow-amber-500/50' : 'w-1.5 bg-white/40 backdrop-blur-md'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
