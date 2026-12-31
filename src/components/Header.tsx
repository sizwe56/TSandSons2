import React, { useState, useEffect, useRef } from 'react';
import { User, AppPage } from '../types';
import {
  User as UserIcon,
  LogOut,
  ShieldAlert,
  CheckCircle,
  MapPin,
  Menu,
  X,
  FileText,
  Lock,
  Info,
  ShieldCheck,
} from 'lucide-react';
import Logo from './Logo';

interface HeaderProps {
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  onOpenLanding?: () => void;
  onNavigate: (page: AppPage) => void;
  activePage: AppPage;
  completedJobNotices?: string[];
}

const DEFAULT_COMPLETED_JOB_NOTICES = [
  'COMPLETED: Burst Pipe Repair • Pretoria, Gauteng • 29 Dec 2026 • Duration: 1 hr 45 min',
  'COMPLETED: Blocked Toilet Clearance • Centurion, Gauteng • 27 Dec 2026 • Duration: 55 min',
  'COMPLETED: Geyser Valve Replacement • Pretoria East, Gauteng • 24 Dec 2026 • Duration: 2 hrs 10 min',
  'COMPLETED: Kitchen Mixer & Leak Fix • Hatfield, Pretoria • 21 Dec 2026 • Duration: 40 min',
  'COMPLETED: Water Pump Inspection • Midrand, Gauteng • 18 Dec 2026 • Duration: 1 hr 20 min',
];

export default function Header({
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  onOpenLanding,
  onNavigate,
  activePage,
  completedJobNotices = [],
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelectPage = (page: AppPage) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const menuItems: { id: AppPage; label: string; description: string; icon: React.ReactNode }[] = [
    {
      id: 'terms',
      label: 'Terms & Conditions',
      description: 'Service terms, call-out fees & warranties',
      icon: <FileText className="h-4 w-4 text-red-600 shrink-0" />,
    },
    {
      id: 'privacy',
      label: 'Privacy Policy',
      description: 'POPIA data protection & privacy rights',
      icon: <Lock className="h-4 w-4 text-red-600 shrink-0" />,
    },
    {
      id: 'about',
      label: 'About us',
      description: 'Our founder & story since 2000',
      icon: <Info className="h-4 w-4 text-red-600 shrink-0" />,
    },
    {
      id: 'compliance',
      label: 'Compliance',
      description: 'Request a Plumbing CoC inspection',
      icon: <ShieldCheck className="h-4 w-4 text-red-600 shrink-0" />,
    },
  ];

  const tickerItems =
    completedJobNotices.length > 0
      ? completedJobNotices
      : DEFAULT_COMPLETED_JOB_NOTICES;
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-sm backdrop-blur-md bg-white/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          className="flex items-center space-x-2.5 cursor-pointer group" 
          onClick={() => (onOpenLanding ? onOpenLanding() : window.scrollTo({ top: 0, behavior: 'smooth' }))}
          title="Go to landing page"
        >
          {/* Custom Logo Component */}
          <Logo size="sm" className="text-slate-900 group-hover:scale-105 transition-transform duration-200" />
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-display font-black tracking-tight text-slate-800 leading-none">
              PLUMB TS &amp; SONS
            </span>
          </div>
        </div>

        {/* Dynamic Area Indicator & User Actions */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {currentUser ? (
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Coverage Badge */}
              <div
                className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  currentUser.isPretoriaGauteng
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {currentUser.isPretoriaGauteng ? (
                  <>
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Pretoria Central (R1000 Call-out)</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                    <span>Out-of-Area ({currentUser.province} R4000 Call-out)</span>
                  </>
                )}
              </div>

              {/* User Button */}
              <button
                id="header-profile-btn"
                onClick={onOpenProfile}
                className="flex items-center space-x-2 text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 transition text-sm font-medium"
              >
                <UserIcon className="h-4 w-4 text-slate-500" />
                <span className="max-w-[100px] truncate mr-1">{currentUser.fullName.split(' ')[0]}</span>
                {currentUser.role === 'plumber' ? (
                  <span className="bg-red-100 text-red-700 text-[9px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide leading-none shrink-0">
                    Plumber
                  </span>
                ) : currentUser.role === 'crew' ? (
                  <span className="bg-blue-100 text-blue-700 text-[9px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide leading-none shrink-0">
                    Crew
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-600 text-[9px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide leading-none shrink-0">
                    Client
                  </span>
                )}
              </button>

              {/* Logout Button */}
              <button
                id="header-logout-btn"
                onClick={onLogout}
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                id="header-login-btn"
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 border-2 border-slate-800 rounded-full text-xs sm:text-sm font-bold text-slate-800 hover:bg-red-600 hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                Log In
              </button>
              <button
                id="header-register-btn"
                onClick={() => onOpenAuth('register')}
                className="px-4 py-2 border-2 border-slate-800 rounded-full text-xs sm:text-sm font-bold text-slate-800 hover:bg-red-600 hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          {/* Hamburger Navigation Menu */}
          <div className="relative" ref={menuContainerRef}>
            <button
              id="header-hamburger-btn"
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="header-nav-menu"
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 hover:text-red-600 transition cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {menuOpen && (
              <nav
                id="header-nav-menu"
                aria-label="Site pages"
                className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border-2 border-slate-200 shadow-2xl p-2 z-50"
              >
                <div className="space-y-1">
                  {menuItems.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        id={`nav-item-${item.id}`}
                        type="button"
                        onClick={() => handleSelectPage(item.id)}
                        className={`w-full text-left flex items-start gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${
                          isActive
                            ? 'bg-red-50 border border-red-200 text-red-700'
                            : 'hover:bg-slate-50 border border-transparent text-slate-800'
                        }`}
                      >
                        <span className="mt-0.5">{item.icon}</span>
                        <span className="flex flex-col leading-tight">
                          <span className="text-sm font-bold">{item.label}</span>
                          <span className="text-[11px] text-slate-500 mt-0.5">
                            {item.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Completed Job News Banner (right-to-left scrolling, POPIA-safe) */}
      <div
        className="w-full bg-red-600 text-white border-t border-red-700/60 overflow-hidden py-1.5"
        role="status"
        aria-live="polite"
      >
        <div className="animate-ticker-rtl items-center text-xs sm:text-sm font-bold tracking-wide">
          {tickerItems.map((notice, index) => (
            <span key={index} className="inline-flex items-center gap-2">
              <CheckCircle className="h-3.5 w-3.5 shrink-0 text-white" />
              <span>{notice}</span>
              {index < tickerItems.length - 1 && (
                <span className="mx-6 text-red-200/80" aria-hidden="true">|</span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Mobile Location Alert Banner */}
      {currentUser && (
        <div
          className={`md:hidden flex items-center justify-center space-x-1.5 px-4 py-1 text-[11px] font-medium border-t ${
            currentUser.isPretoriaGauteng
              ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
              : 'bg-amber-50 text-amber-800 border-amber-100'
          }`}
        >
          <MapPin className="h-3 w-3" />
          <span>
            {currentUser.isPretoriaGauteng
              ? 'Pretoria, GP: Standard R1,000 call-out'
              : `${currentUser.city}, ${currentUser.province}: R4,000 out-of-area call-out`}
          </span>
        </div>
      )}
    </header>
  );
}
