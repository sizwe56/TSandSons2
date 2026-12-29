import React from 'react';
import { X, ShieldCheck, Clock, MapPin, Wrench } from 'lucide-react';
import Logo from './Logo';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto z-10 border-2 border-slate-200 flex flex-col">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-20">
          <div className="flex items-center space-x-3">
            <Logo size="sm" className="text-slate-900" />
            <div>
              <h3
                id="about-modal-title"
                className="font-display font-bold text-lg sm:text-xl text-slate-900"
              >
                About Plumb TS &amp; Sons
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Your Plumbing. Our Priority.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About Us dialog"
            className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-slate-600 leading-relaxed">
          <p>
            Plumb TS &amp; Sons is a dedicated 24/7 emergency and general
            plumbing team based in Pretoria, Gauteng. We connect households and
            businesses with verified master plumbers and supervised crew teams
            for fast, transparent, and compliant service.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-900 font-bold">
                <Clock className="h-4 w-4 text-red-600 shrink-0" />
                <span>24/7 Emergency Call-Outs</span>
              </div>
              <p className="text-slate-500">
                Rapid response around the clock for bursts, leaks, blockages,
                and urgent geyser faults.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-900 font-bold">
                <MapPin className="h-4 w-4 text-red-600 shrink-0" />
                <span>Pretoria &amp; Nationwide</span>
              </div>
              <p className="text-slate-500">
                Flat R1,000 call-out in Pretoria, Gauteng, with national
                dispatch available across South Africa.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-900 font-bold">
                <ShieldCheck className="h-4 w-4 text-red-600 shrink-0" />
                <span>Verified &amp; POPIA Compliant</span>
              </div>
              <p className="text-slate-500">
                Client details remain protected until dispatch acceptance, with
                clear invoicing and documentation.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-900 font-bold">
                <Wrench className="h-4 w-4 text-red-600 shrink-0" />
                <span>Skilled Teams</span>
              </div>
              <p className="text-slate-500">
                Active master plumbers lead supervised crews to ensure reliable
                workmanship on every job.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
