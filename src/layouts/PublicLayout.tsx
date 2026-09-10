import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import Button from '../components/ui/Button';

export const PublicLayout: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { label: 'Landing', path: '/' },
    { label: 'Features', path: '/features' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
    { label: 'Showcase', path: '/showcase' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex flex-col selection:bg-primary-500/30 selection:text-white relative">
      {/* Top ambient glow banner - restrained Linear/Apple dark style */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[850px] h-[280px] bg-gradient-radial from-primary-600/10 via-transparent to-transparent blur-3xl -z-10" />

      {/* Public Header */}
      <header className="sticky top-0 z-40 w-full bg-[#050505]/80 backdrop-blur-md border-b border-[#222228]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary group-hover:scale-105 transition-transform">
              OS
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-white text-sm tracking-tight">Placement OS</span>
              <span className="text-[10px] text-[#8E8EA0] font-mono tracking-wider uppercase">Placement Preparation OS</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                    ${isActive ? 'text-white bg-[#16161B] border border-[#2E2E38]' : 'text-[#8E8EA0] hover:text-white hover:bg-[#111114]'}
                  `}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="ghost" size="xs">
                Sign In
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="primary" size="xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Launch OS
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Outlet */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="border-t border-[#222228] bg-[#070709] py-12 text-xs text-[#8E8EA0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-[10px] text-white">
              OS
            </div>
            <span>© 2026 Placement OS. AI-Powered Placement Preparation.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/features" className="hover:text-white transition-colors">Features</Link>
            <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link to="/faq" className="hover:text-white transition-colors">FAQ</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Platform 100% Operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
