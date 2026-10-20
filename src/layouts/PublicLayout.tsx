import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ArrowRight, Globe, Search } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../components/common/CapgeminiBrand';
import { CorporateFooter } from '../components/common/CorporateFooter';
import CosmicParticleField from '../components/animation/CosmicParticleField';

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  React.useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollY / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Features', path: '/features' },
    { label: 'Companies', path: '/#companies' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#050811] text-[#1A1A1A] dark:text-[#F3F4F6] flex flex-col font-sans transition-colors duration-200 relative overflow-x-hidden">
      {/* ── BACKGROUND COSMIC PARTICLE CONSTELLATION ANIMATION (Bright & Dark Mode) ── */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-65 dark:opacity-80 transition-opacity">
        <CosmicParticleField particleCount={50} />
      </div>

      {/* ── FLOATING GLASS HEADER NAVBAR (Dynamic elevation, capsule geometry, and embedded scroll telemetry) ── */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none transition-all duration-300">
        <div
          className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl transition-all duration-300 ease-out relative overflow-hidden ${
            isScrolled
              ? 'bg-white/90 dark:bg-[#060D1E]/90 backdrop-blur-2xl border border-slate-200/90 dark:border-white/[0.12] shadow-[0_12px_40px_rgba(0,112,173,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.6),0_0_30px_rgba(0,194,255,0.08)] py-2 sm:py-2.5 px-4 sm:px-6'
              : 'bg-white/80 dark:bg-[#071326]/80 backdrop-blur-xl border border-slate-200/70 dark:border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.4)] py-2.5 sm:py-3.5 px-4 sm:px-6'
          }`}
        >
          {/* Subtle top specular highlight on floating capsule */}
          <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 dark:via-cyan-400/40 to-transparent pointer-events-none" />

          {/* Main Nav Bar */}
          <div className="w-full flex items-center justify-between gap-3 sm:gap-4">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center group shrink-0 transition-transform duration-300 hover:opacity-95">
              <PlacementOSBrandLogo
                className={`transition-transform duration-300 ${isScrolled ? 'scale-95 origin-left' : 'scale-100'}`}
              />
            </Link>

            {/* Center Navigation Links — Glass Dock */}
            <nav className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/0.06 backdrop-blur-md">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative px-3 py-1.5 rounded-lg whitespace-nowrap text-xs xl:text-[13px] font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-[#0070AD] dark:text-[#00C2FF] font-semibold bg-white dark:bg-white/[0.12] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action CTAs */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <CapgeminiThemeToggle />

              {isAuthenticated ? (
                <Link
                  to="/app/dashboard"
                  className="relative group overflow-hidden px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-[13px] font-bold text-white whitespace-nowrap shrink-0 flex items-center gap-2 shadow-[0_4px_16px_rgba(0,112,173,0.35)] dark:shadow-[0_4px_20px_rgba(0,194,255,0.28)] bg-gradient-to-r from-[#0070AD] via-[#0086CE] to-[#00C2FF] hover:shadow-[0_6px_26px_rgba(0,194,255,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="whitespace-nowrap shrink-0 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0070AD] dark:hover:text-[#00C2FF] px-3 py-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/[0.08] transition-all hidden sm:inline-flex items-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/login"
                    className="relative group overflow-hidden px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-[13px] font-bold text-white whitespace-nowrap shrink-0 flex items-center gap-2 shadow-[0_4px_16px_rgba(0,112,173,0.35)] dark:shadow-[0_4px_20px_rgba(0,194,255,0.28)] bg-gradient-to-r from-[#0070AD] via-[#0086CE] to-[#00C2FF] hover:shadow-[0_6px_26px_rgba(0,194,255,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                  >
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                    <span>Start Free Diagnostic</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Animated Scroll Progress Bar at the base of floating capsule */}
          <div className="absolute bottom-0 inset-x-3 h-[2px] rounded-full overflow-hidden bg-slate-200/40 dark:bg-white/5 pointer-events-none">
            <div
              className="h-full bg-gradient-to-r from-[#0070AD] via-[#00C2FF] to-sky-400 shadow-[0_0_10px_rgba(0,194,255,0.8)] transition-all duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Spacer to prevent content jump under fixed navbar */}
      <div className="h-20 sm:h-24 shrink-0" aria-hidden="true" />

      {/* Main Page Outlet with consistent container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Outlet />
      </main>

      {/* ── CORPORATE FOOTER (PlacementOS) ── */}
      <CorporateFooter />
    </div>
  );
};

export default PublicLayout;
