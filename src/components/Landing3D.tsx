import React, { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import {
  createPlumbLogoScene,
  FinishMode,
  Landing3DController,
} from '../lib/landing3dScene';

interface Landing3DProps {
  onEnter: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const FINISH_MODES: FinishMode[] = ['steel', 'brass', 'obsidian'];

function pickRandomFinish(): FinishMode {
  const index = Math.floor(Math.random() * FINISH_MODES.length);
  return FINISH_MODES[index];
}

export default function Landing3D({ onEnter, onOpenAuth }: Landing3DProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<Landing3DController | null>(null);
  const initialFinishRef = useRef<FinishMode>(pickRandomFinish());
  const exitingRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  const [introReady, setIntroReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const triggerExitTo = (callback: () => void) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setIsExiting(true);
    controllerRef.current?.triggerExit();
    window.setTimeout(() => {
      callback();
    }, 440);
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setWebglFallback(true);
      setIntroReady(true);
      return;
    }

    const mount = canvasMountRef.current;
    if (!mount) return;

    let controller: Landing3DController | null = null;
    try {
      controller = createPlumbLogoScene({
        container: mount,
        initialFinish: initialFinishRef.current,
        onIntroComplete: () => setIntroReady(true),
        onLogoClick: () => triggerExitTo(() => onEnterRef.current()),
        onContextLost: () => setWebglFallback(true),
        onContextRestored: () => setWebglFallback(false),
      });
      controllerRef.current = controller;
    } catch (err) {
      console.warn('3D WebGL unavailable, using 2D logo fallback:', err);
      setWebglFallback(true);
      setIntroReady(true);
    }

    const fallbackTimer = window.setTimeout(() => setIntroReady(true), 1600);

    return () => {
      window.clearTimeout(fallbackTimer);
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black text-white overflow-hidden select-none"
      style={{
        opacity: isExiting ? 0 : 1,
        transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      role="region"
      aria-label="Plumb TS and Sons 3D Introduction"
    >
      {/* Dedicated WebGL Canvas Container */}
      {!webglFallback && (
        <div
          ref={canvasMountRef}
          className="absolute inset-0 w-full h-full"
          aria-label="Click the spinning logo to enter app"
        />
      )}

      {/* Graceful 2D Fallback (WebGL unavailable or reduced motion) */}
      {webglFallback && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <button
            type="button"
            onClick={() => triggerExitTo(onEnter)}
            className="flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-2xl p-4"
            aria-label="Enter App"
          >
            <Logo size="xl" className="text-slate-100" interactive={false} />
          </button>
        </div>
      )}

      {/* Top Bar: Enter App (left) and Log In (right) */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-10 py-5 sm:py-6"
        style={{
          opacity: introReady ? 1 : 0,
          transition: 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <button
          id="landing-enter-btn"
          type="button"
          onClick={() => triggerExitTo(onEnter)}
          className="pointer-events-auto inline-flex items-center justify-center px-5 sm:px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display font-semibold text-xs sm:text-sm tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-red-950/60"
        >
          Enter App
        </button>

        <button
          id="landing-login-btn"
          type="button"
          onClick={() => triggerExitTo(() => onOpenAuth('login'))}
          className="pointer-events-auto inline-flex items-center justify-center px-5 sm:px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display font-semibold text-xs sm:text-sm tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-red-950/60"
        >
          Log In
        </button>
      </div>

      {/* Minimal Bottom Text */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 z-10 flex flex-col items-center px-4 pb-6 sm:pb-8"
        style={{
          opacity: introReady ? 1 : 0,
          transform: introReady ? 'translateY(0)' : 'translateY(14px)',
          transition:
            'opacity 560ms cubic-bezier(0.16, 1, 0.3, 1), transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="text-center space-y-0.5">
          <p className="text-xs sm:text-sm text-slate-300 tracking-wide">
            24/7 Emergency Plumbing
          </p>
          <p className="text-xs sm:text-sm text-slate-400 font-medium tracking-wide">
            Your Plumbing. Our Priority.
          </p>
        </div>
      </div>
    </div>
  );
}
