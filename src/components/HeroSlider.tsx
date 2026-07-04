/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { SliderItem } from '../types';

interface HeroSliderProps {
  slides: SliderItem[];
  setView: (view: string) => void;
}

export default function HeroSlider({ slides, setView }: HeroSliderProps) {
  const [current, setCurrent] = React.useState(0);
  const [direction, setDirection] = React.useState(0); // -1 for left, 1 for right

  const effectiveSlides = (!slides || slides.length === 0) ? [{
    Id: 0,
    Title: "AEK YAYINCILIK",
    Subtitle: "Akademik derinliğe, edebi zarafete ve bilimsel disipline kapı açan prestijli yayın dünyası.",
    ButtonText: "Kataloğu Keşfet",
    ButtonLink: "/kitaplar",
    Image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=1200",
    SortOrder: 1
  }] : slides;

  React.useEffect(() => {
    if (effectiveSlides.length <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 8000);
    return () => clearInterval(timer);
  }, [current, effectiveSlides]);

  const handleNext = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % effectiveSlides.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + effectiveSlides.length) % effectiveSlides.length);
  };

  const currentSlide = effectiveSlides[current];

  // Animation variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 1.05
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.6 },
        scale: { duration: 0.8 }
      }
    },
    exit: (dir: number) => ({
      x: dir < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.95,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.4 }
      }
    })
  };

  const textVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (custom: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: custom * 0.15,
        duration: 0.6,
        ease: 'easeOut'
      }
    })
  };

  const handleActionClick = (link: string) => {
    if (link.startsWith('/')) {
      setView(link.substring(1));
    } else {
      window.open(link, '_blank');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative h-[480px] sm:h-[580px] w-full overflow-hidden bg-stone-950 border-b border-stone-900">
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 w-full h-full"
        >
          {/* Slide Image with dark overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
            style={{ backgroundImage: `url(${currentSlide.Image})` }}
          />
          <div className="absolute inset-0 bg-linear-to-r from-stone-950/95 via-stone-950/80 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-t from-stone-950/90 via-transparent to-transparent" />

          {/* Slide Content */}
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl text-left">
                <motion.div
                  variants={textVariants}
                  initial="hidden"
                  animate="visible"
                  custom={1}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-mono tracking-[0.2em] uppercase mb-5 font-bold"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Akademik ve Kültürel Seçki</span>
                </motion.div>

                <motion.h1
                  variants={textVariants}
                  initial="hidden"
                  animate="visible"
                  custom={2}
                  className="font-serif text-3xl sm:text-5xl font-extrabold text-white leading-tight mb-4 tracking-tight uppercase"
                >
                  {currentSlide.Title}
                </motion.h1>

                <motion.p
                  variants={textVariants}
                  initial="hidden"
                  animate="visible"
                  custom={3}
                  className="text-white/70 text-sm sm:text-base leading-relaxed mb-8 text-pretty"
                >
                  {currentSlide.Subtitle}
                </motion.p>

                <motion.div
                  variants={textVariants}
                  initial="hidden"
                  animate="visible"
                  custom={4}
                >
                  <button
                    id={`slider-action-btn-${current}`}
                    onClick={() => handleActionClick(currentSlide.ButtonLink)}
                    className="inline-flex items-center justify-center px-8 py-4 border border-amber-500 bg-amber-500 text-black font-extrabold text-xs uppercase tracking-widest rounded-none shadow-2xl hover:bg-amber-400 hover:border-amber-400 transition-all duration-300 cursor-pointer"
                  >
                    {currentSlide.ButtonText}
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Control Navigation Arrows */}
      {effectiveSlides.length > 1 && (
        <>
          <button
            id="slider-prev-btn"
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-none bg-black/50 border border-white/10 hover:bg-amber-500 hover:text-black hover:border-amber-500 flex items-center justify-center text-white transition-all duration-300 cursor-pointer focus:outline-none"
            aria-label="Önceki slayt"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            id="slider-next-btn"
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-none bg-black/50 border border-white/10 hover:bg-amber-500 hover:text-black hover:border-amber-500 flex items-center justify-center text-white transition-all duration-300 cursor-pointer focus:outline-none"
            aria-label="Sonraki Slayt"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dots Indicators */}
      {effectiveSlides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {effectiveSlides.map((_, idx) => (
            <button
              id={`slider-dot-btn-${idx}`}
              key={idx}
              onClick={() => {
                setDirection(idx > current ? 1 : -1);
                setCurrent(idx);
              }}
              className={`h-1 transition-all duration-300 cursor-pointer focus:outline-none ${
                idx === current ? 'w-8 bg-amber-500' : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Slayt ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
