import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
} from 'lucide-react';

export const PlacementOSAceIcon: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-6 h-6',
  color,
}) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="aceSpadeGradient" x1="12" y1="4" x2="36" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0070AD" />
          <stop offset="0.6" stopColor="#009BD6" />
          <stop offset="1" stopColor="#00C2FF" />
        </linearGradient>
      </defs>
      {/* Precision Ace Spade & Circuit Geometry */}
      <path
        d="M24 4C19.2 4 14.8 7.6 13.1 12.2C10.7 18.8 15.6 25.4 20.8 29.5C21.8 30.3 22.3 31.6 22 32.8L20.5 39C20.3 39.7 20.9 40.4 21.6 40.3C23.1 40 24.9 40 26.4 40.3C27.1 40.4 27.7 39.7 27.5 39L26 32.8C25.7 31.6 26.2 30.3 27.2 29.5C32.4 25.4 37.3 18.8 34.9 12.2C33.2 7.6 28.8 4 24 4Z"
        fill={color || "url(#aceSpadeGradient)"}
      />
      <circle cx="24" cy="18" r="5" fill="#00C2FF" opacity="0.9" />
      <path
        d="M24 14V22M20 18H28"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const PlacementOSBrandLogo: React.FC<{
  variant?: 'light' | 'dark' | 'auto';
  className?: string;
  showSubtitle?: boolean;
  compact?: boolean;
}> = ({ className = '', showSubtitle = true, compact = false }) => {
  return (
    <div className={`flex items-center ${compact ? 'gap-2' : 'gap-2.5'} select-none min-w-0 whitespace-nowrap group ${className}`}>
      {/* Sleek Ace Spade Emblem */}
      <div className="relative shrink-0 flex items-center justify-center">
        <div className={`${compact ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl'} bg-gradient-to-br from-[#0070AD]/15 via-[#00C2FF]/10 to-transparent dark:from-[#0070AD]/30 dark:via-[#00C2FF]/20 dark:to-white/5 border border-[#0070AD]/25 dark:border-[#00C2FF]/40 flex items-center justify-center shadow-xs dark:shadow-[0_0_16px_rgba(0,194,255,0.2)] group-hover:shadow-[0_0_22px_rgba(0,194,255,0.35)] group-hover:scale-105 transition-all duration-300`}>
          <PlacementOSAceIcon className={compact ? 'w-5 h-5' : 'w-5.5 h-5.5'} />
        </div>
      </div>

      <div className="flex flex-col min-w-0">
        <div className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2'} whitespace-nowrap`}>
          <span className={`font-sans font-black ${compact ? 'text-[17px]' : 'text-[20px]'} tracking-tight text-[#0F172A] dark:text-white leading-none`}>
            Placement<span className="bg-gradient-to-r from-[#0070AD] via-[#009BD6] to-[#00C2FF] bg-clip-text text-transparent">OS</span>
          </span>
          <span className={`inline-flex items-center ${compact ? 'gap-1 text-[8.5px] px-1.5 py-0.5' : 'gap-1.5 text-[9.5px] px-2 py-0.5'} font-bold text-[#0070AD] dark:text-[#00C2FF] rounded-full bg-gradient-to-r from-[#0070AD]/10 to-[#00C2FF]/15 dark:from-[#0070AD]/20 dark:to-[#00C2FF]/20 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 tracking-wider font-mono shadow-xs shrink-0`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF] animate-pulse" />
            AI PREP
          </span>
        </div>
        {showSubtitle && (
          <span className={`${compact ? 'text-[9px] tracking-normal' : 'text-[10px] tracking-wide'} text-[#64748B] dark:text-[#94A3B8] font-sans whitespace-nowrap mt-0.5 truncate`}>
            Placement Intelligence • Make It Real.
          </span>
        )}
      </div>
    </div>
  );
};

// Backwards compatibility alias
export const CapgeminiBrandLogo = PlacementOSBrandLogo;
export const CapgeminiAceIcon = PlacementOSAceIcon;

export const CapgeminiThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  useEffect(() => {
    const handleSync = () => {
      const hasDark = document.documentElement.classList.contains('dark');
      setIsDark(hasDark);
    };
    window.addEventListener('theme-changed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('theme-changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      localStorage.setItem('theme', 'light');
    }
    window.dispatchEvent(new Event('theme-changed'));
  };

  return (
    <button
      onClick={toggleTheme}
      type="button"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label="Toggle Light / Dark Mode"
      className={`relative flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 transition-all duration-200 active:scale-95 shrink-0 group ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 group-hover:scale-110 transition-all duration-300" />
        ) : (
          <Moon className="w-4 h-4 text-[#0070AD] group-hover:-rotate-12 group-hover:scale-110 transition-all duration-300" />
        )}
      </div>
    </button>
  );
};
