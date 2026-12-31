import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface BrandItem {
  name: string;
  renderLogo: () => React.ReactNode;
}

const ALL_BRANDS: BrandItem[] = [
  {
    name: 'Cobra',
    renderLogo: () => (
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-red-600 shrink-0" />
        <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-red-700">
          COBRA
        </span>
      </div>
    ),
  },
  {
    name: 'Grohe',
    renderLogo: () => (
      <div className="flex flex-col items-center leading-none">
        <svg viewBox="0 0 64 10" className="w-20 h-3 text-blue-800 mb-0.5" fill="none" aria-hidden="true">
          <path d="M4 8C20 1 44 1 60 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span className="font-display font-black text-xl sm:text-2xl tracking-[0.16em] text-blue-900">
          GROHE
        </span>
      </div>
    ),
  },
  {
    name: 'Hansgrohe',
    renderLogo: () => (
      <div className="flex items-center gap-1.5">
        <span className="font-sans font-semibold text-2xl sm:text-3xl tracking-tight text-slate-900">
          hansgrohe
        </span>
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 -mt-3 shrink-0" />
      </div>
    ),
  },
  {
    name: 'Geberit',
    renderLogo: () => (
      <div className="flex items-center gap-2">
        <span className="w-3.5 h-7 bg-sky-700 rounded-[3px] shrink-0" />
        <span className="font-display font-extrabold text-xl sm:text-2xl tracking-[0.1em] text-sky-800">
          GEBERIT
        </span>
      </div>
    ),
  },
  {
    name: 'Duravit',
    renderLogo: () => (
      <span className="font-display font-bold text-xl sm:text-2xl tracking-[0.26em] text-slate-900">
        DURAVIT
      </span>
    ),
  },
  {
    name: 'Kwikot',
    renderLogo: () => (
      <div className="flex items-baseline">
        <span className="font-display font-black italic text-2xl sm:text-3xl tracking-tight text-blue-950">
          Kwikot
        </span>
        <span className="ml-1 h-2 w-2 rounded-full bg-red-600 inline-block" />
      </div>
    ),
  },
  {
    name: 'Franke',
    renderLogo: () => (
      <span className="bg-red-600 text-white font-display font-black text-lg sm:text-xl tracking-[0.18em] px-4 py-1.5 rounded-md">
        FRANKE
      </span>
    ),
  },
  {
    name: 'Plumblink',
    renderLogo: () => (
      <div className="flex items-center gap-1">
        <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-blue-900">
          PLUMB
        </span>
        <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-red-600">
          LINK
        </span>
      </div>
    ),
  },
  {
    name: 'Plumline',
    renderLogo: () => (
      <div className="flex items-center gap-2">
        <span className="h-6 w-1.5 bg-blue-600 rounded-full shrink-0" />
        <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-slate-800">
          Plumline
        </span>
      </div>
    ),
  },
  {
    name: 'Copperman',
    renderLogo: () => (
      <div className="flex items-center gap-2">
        <span className="h-3.5 w-6 rounded-sm bg-gradient-to-r from-amber-700 to-orange-500 shrink-0" />
        <span className="font-display font-black text-xl sm:text-2xl tracking-[0.08em] text-amber-800 uppercase">
          Copperman
        </span>
      </div>
    ),
  },
  {
    name: 'Brassman',
    renderLogo: () => (
      <div className="flex items-center gap-2">
        <span className="h-3.5 w-3.5 rotate-45 bg-yellow-600 shrink-0" />
        <span className="font-display font-black text-xl sm:text-2xl tracking-[0.1em] text-yellow-800 uppercase">
          Brassman
        </span>
      </div>
    ),
  },
];

export default function BrandsBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ALL_BRANDS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentBrand = ALL_BRANDS[activeIndex];

  return (
    <div
      className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm h-24 sm:h-28 overflow-hidden relative flex items-center justify-center px-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Plumbing brand logos"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentBrand.name}
          initial={{ x: '60%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '-60%', opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center select-none"
          title={currentBrand.name}
          aria-label={currentBrand.name}
        >
          {currentBrand.renderLogo()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
