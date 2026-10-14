import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import CosmicParticleField from '../components/animation/CosmicParticleField';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../components/common/CapgeminiBrand';

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isRegister = location.pathname.includes('register');
  const isForgotPassword = location.pathname.includes('forgot-password');
  const isResetPassword = location.pathname.includes('reset-password');

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#06060A] font-body-md text-[#0F172A] dark:text-white flex flex-col justify-between items-center px-4 py-6 selection:bg-[#0070AD]/20 dark:selection:bg-[#0070AD]/30 selection:text-[#0070AD] dark:selection:text-white relative overflow-hidden antialiased transition-colors duration-200">
      {/* Background Cosmic Particle & Ambient Glow */}
      <div className="opacity-65 dark:opacity-90 transition-opacity pointer-events-none">
        <CosmicParticleField particleCount={35} />
      </div>
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[55%] h-[55%] bg-[#0070AD]/10 dark:bg-[#0070AD]/15 blur-[140px] rounded-full animate-ambient-1"></div>
        <div className="absolute top-[60%] -right-[10%] w-[45%] h-[45%] bg-[#00C2FF]/10 dark:bg-[#00C2FF]/10 blur-[140px] rounded-full animate-ambient-2"></div>
        {/* Pattern for bright mode / cyber grid for dark mode */}
        <div className="absolute inset-0 bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] dark:hidden [background-size:24px_24px] opacity-70"></div>
        <div className="absolute inset-0 cyber-grid-bg hidden dark:block opacity-30"></div>
      </div>

      {/* ── OUTSIDE TOP BRAND NAVBAR ── */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            onClick={(e) => {
              if (window.location.pathname.includes('/login')) {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open-admin-key-modal'));
              }
            }}
            className="flex items-center group cursor-pointer"
            title="PlacementOS (Click to access Admin Portal)"
          >
            <PlacementOSBrandLogo showSubtitle={true} />
          </Link>
        </div>
        <div className="flex items-center gap-3">
          {/* Light / Dark Mode Toggle */}
          <CapgeminiThemeToggle />

          <Link
            to="/"
            className="text-xs font-semibold text-[#4B5563] dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all"
          >
            <span>← Back to Platform</span>
          </Link>
        </div>
      </header>

      {/* ── CENTER AUTH CARD CONTAINER ── */}
      <main className="w-full max-w-md z-10 my-auto py-6">
        <div className="p-6 md:p-8 rounded-3xl border border-[#E2E8F0] dark:border-white/[0.08] bg-white/95 dark:bg-[#0D0D18]/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.06)] dark:shadow-2xl transition-all">
          {/* Quick tab switcher between login & register if on login/register */}
          {!isForgotPassword && !isResetPassword && (
            <div className="flex p-1 bg-[#F1F5F9] dark:bg-[#121220] border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl mb-6">
              <Link
                to="/login"
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                  !isRegister
                    ? 'bg-white dark:bg-[#1C1C2E] text-[#0F172A] dark:text-white shadow-sm border border-slate-200/80 dark:border-white/10'
                    : 'text-[#64748B] dark:text-[#8E8EA0] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                  isRegister
                    ? 'bg-white dark:bg-[#1C1C2E] text-[#0F172A] dark:text-white shadow-sm border border-slate-200/80 dark:border-white/10'
                    : 'text-[#64748B] dark:text-[#8E8EA0] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                Create Account
              </Link>
            </div>
          )}

          <Outlet />
        </div>
      </main>

      {/* ── FOOTER LINKS ── */}
      <footer className="flex items-center justify-center gap-4 text-xs text-[#64748B] dark:text-gray-500 z-10 shrink-0 py-2">
        <Link to="/" className="hover:text-[#0F172A] dark:hover:text-gray-300 transition-colors">Home</Link>
        <span>•</span>
        <a href="/#features" className="hover:text-[#0F172A] dark:hover:text-gray-300 transition-colors">Features</a>
        <span>•</span>
        <a href="/#faq" className="hover:text-[#0F172A] dark:hover:text-gray-300 transition-colors">FAQ</a>
      </footer>
    </div>
  );
};

export default AuthLayout;
