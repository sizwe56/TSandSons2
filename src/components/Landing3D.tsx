import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, RotateCcw, RefreshCw } from 'lucide-react';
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

const FINISH_OPTIONS: Array<{ id: FinishMode; label: string; swatch: string }> = [
  { id: 'steel', label: 'Steel', swatch: '#94a3b8' },
  { id: 'brass', label: 'Brass', swatch: '#d4a34a' },
  { id: 'obsidian', label: 'Obsidian', swatch: '#3f3f46' },
];

export default function Landing3D({ onEnter, onOpenAuth }: Landing3DProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<Landing3DController | null>(null);

  const [introReady, setIntroReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [finish, setFinish] = useState<FinishMode>('steel');
  const [autoSpin, setAutoSpin] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);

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
        onIntroComplete: () => setIntroReady(true),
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

  const handleSelectFinish = (mode: FinishMode) => {
    setFinish(mode);
    controllerRef.current?.setFinish(mode);
  };

  const handleToggleSpin = () => {
    setAutoSpin((prev) => {
      const next = !prev;
      controllerRef.current?.setAutoSpin(next);
      return next;
    });
  };

  const handleResetView = () => {
    controllerRef.current?.resetView();
  };

  const triggerExitTo = (callback: () => void) => {
    if (isExiting) return;
    setIsExiting(true);
    controllerRef.current?.triggerExit();
    window.setTimeout(() => {
      callback();
    }, 440);
  };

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
          aria-hidden="true"
        />
      )}

      {/* Graceful 2D Fallback (WebGL unavailable or reduced motion) */}
      {webglFallback && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="flex flex-col items-center">
            <Logo size="xl" className="text-slate-100" />
          </div>
        </div>
      )}

      {/* Minimal Top Bar */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 z-10 flex items-center justify-between px-6 sm:px-10 py-6"
        style={{
          opacity: introReady ? 1 : 0,
          transition: 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <span className="font-display font-bold text-sm tracking-wider text-slate-300 whitespace-nowrap shrink-0">
          Plumb TS &amp; Sons
        </span>
        <button
          id="landing-skip-btn"
          type="button"
          onClick={() => triggerExitTo(onEnter)}
          className="pointer-events-auto text-xs font-medium text-slate-400 hover:text-white transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip intro
        </button>
      </div>

      {/* Minimal Bottom Entry Overlay & Collapsible Finish Dock */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 z-10 flex flex-col items-center px-4 pb-6 sm:pb-8 gap-3"
        style={{
          opacity: introReady ? 1 : 0,
          transform: introReady ? 'translateY(0)' : 'translateY(14px)',
          transition:
            'opacity 560ms cubic-bezier(0.16, 1, 0.3, 1), transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <p className="text-xs sm:text-sm text-slate-400 tracking-wide text-center">
          <span>24/7 Emergency Plumbing</span>
          <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
          <span>Pretoria, Gauteng</span>
        </p>

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          <button
            id="landing-enter-btn"
            type="button"
            onClick={() => triggerExitTo(onEnter)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display font-semibold text-sm tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-red-950/60"
          >
            <span>Enter App</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            id="landing-login-btn"
            type="button"
            onClick={() => triggerExitTo(() => onOpenAuth('login'))}
            className="inline-flex items-center px-5 py-3 rounded-full border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'rgba(10, 12, 16, 0.78)' }}
          >
            Log In
          </button>
        </div>

        {/* Collapsible 3D Inspector Dock (solid tinted surface, no backdrop-filter over WebGL) */}
        {!webglFallback && (
          <div className="pointer-events-auto flex flex-col items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => setControlsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{controlsOpen ? 'Hide controls' : 'Drag to rotate · Customize finish'}</span>
              {controlsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>

            {controlsOpen && (
              <div
                className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-full border border-slate-800"
                style={{ backgroundColor: 'rgba(10, 12, 16, 0.88)' }}
              >
                <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
                  {FINISH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectFinish(opt.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        finish === opt.id
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/20"
                        style={{ backgroundColor: opt.swatch }}
                        aria-hidden="true"
                      />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleToggleSpin}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    autoSpin
                      ? 'bg-red-600/20 text-red-300 border border-red-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{autoSpin ? 'Spinning' : 'Auto-spin'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
