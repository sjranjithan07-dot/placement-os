import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ArrowRight, Globe, Search } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../components/common/CapgeminiBrand';
import { CorporateFooter } from '../components/common/CorporateFooter';
import CosmicParticleField from '../components/animation/CosmicParticleField';

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Features', path: '/#features' },
    { label: 'Companies', path: '/#companies' },
    { label: 'FAQ', path: '/#faq' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#050811] text-[#1A1A1A] dark:text-[#F3F4F6] flex flex-col font-sans transition-colors duration-200 relative overflow-x-hidden">
      {/* ── BACKGROUND COSMIC PARTICLE CONSTELLATION ANIMATION (Bright & Dark Mode) ── */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-65 dark:opacity-80 transition-opacity">
        <CosmicParticleField particleCount={50} />
      </div>
      {/* ── FIXED MAIN HEADER NAVBAR ── */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-white/95 dark:bg-[#050811]/90 backdrop-blur-md border-b border-[#E5E7EB] dark:border-white/[0.08] shadow-sm transition-all">
        {/* Main Nav Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center group shrink-0">
            <PlacementOSBrandLogo />
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-6 text-[12.5px] xl:text-[13.5px] shrink-0">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`whitespace-nowrap transition-colors relative py-1 font-medium ${
                    isActive
                      ? 'text-[#0070AD] dark:text-[#00C2FF] font-semibold'
                      : 'text-[#374151] dark:text-[#D1D5DB] hover:text-[#0070AD] dark:hover:text-[#00C2FF]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0070AD] dark:bg-[#00C2FF] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action CTAs */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <CapgeminiThemeToggle />

            {isAuthenticated ? (
              <Link
                to="/app/dashboard"
                className="cg-btn-primary !py-2 !px-4 text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs font-semibold text-[#374151] dark:text-white hover:text-[#0070AD] px-2.5 py-1.5 transition-colors hidden sm:inline-block whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
                <Link
                  to="/login"
                  className="cg-btn-primary !py-2 !px-4 text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <span>Start Free Diagnostic</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Spacer to prevent content jump under fixed navbar */}
      <div className="h-16 shrink-0" aria-hidden="true" />

      {/* Main Page Outlet */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* ── CORPORATE FOOTER (PlacementOS) ── */}
      <CorporateFooter />
    </div>
  );
};

export default PublicLayout;
