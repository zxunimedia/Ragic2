'use client';

"use client";

import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  label: string;
  image: string;
  cta_text: string;
  cta_link: string;
}

export function HeroCarousel() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [progress, setProgress] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setProgress(0); // Reset progress on manual change
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    
    // Auto-play logic
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);

    // Progress bar logic
    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2)); // 5000ms / 100ms = 50 steps, 100 / 50 = 2% per step
    }, 100);

    return () => {
      emblaApi.off("select", onSelect);
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const res = await fetch("/api/carousel");
        const data = await res.json();
        if (data.success) {
          setSlides(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch slides:", error);
      }
    };
    fetchSlides();
  }, []);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  if (slides.length === 0) return <div className="h-screen bg-bg-primary" />;

  return (
    <section className="relative h-screen min-h-[600px] max-h-[900px] overflow-hidden">
      <div className="overflow-hidden h-full" ref={emblaRef}>
        <div className="flex h-full">
          {slides.map((slide, index) => (
            <div className="relative flex-[0_0_100%] h-full" key={slide.id}>
              <div className="absolute inset-0 z-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-bg-primary/95 via-bg-primary/60 to-transparent z-[1]" />
              
              <div className="relative z-[2] h-full flex flex-col justify-center px-6 md:px-24 pt-[72px]">
                <div className="max-w-[700px]">
                  <AnimatePresence mode="wait">
                    {selectedIndex === index && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                      >
                        <span className="inline-block text-[0.875rem] font-semibold text-gold-primary uppercase tracking-[3px] mb-4">
                          {slide.label}
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-wider leading-tight">
                          {slide.title}
                        </h1>
                        <p className="text-lg md:text-xl text-text-secondary leading-relaxed mb-10 max-w-[600px]">
                          {slide.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-4">
                          <Link
                            href={slide.cta_link}
                            className="inline-flex items-center gap-2 px-8 py-4 bg-gold-primary text-bg-primary font-bold rounded-full hover:bg-gold-light hover:-translate-y-0.5 transition-all shadow-lg shadow-gold-primary/20"
                          >
                            {slide.cta_text}
                            <ArrowRight size={20} />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div 
        className="absolute bottom-0 left-0 h-[3px] bg-gold-primary z-10 transition-all duration-100 ease-linear" 
        style={{ width: `${progress}%` }}
      />

      {/* Controls */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex items-center gap-6">
        <div className="flex gap-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "h-3 rounded-full transition-all duration-300",
                selectedIndex === index ? "w-10 bg-gold-primary" : "w-3 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
        
        <div className="hidden md:flex gap-2">
          <button
            onClick={scrollPrev}
            className="w-12 h-12 flex items-center justify-center bg-white/10 border border-white/20 rounded-full hover:bg-gold-primary hover:border-gold-primary hover:text-bg-primary transition-all"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={scrollNext}
            className="w-12 h-12 flex items-center justify-center bg-white/10 border border-white/20 rounded-full hover:bg-gold-primary hover:border-gold-primary hover:text-bg-primary transition-all"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    </section>
  );
}
