import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export const PlacementOSAceIcon: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-6 h-6',
  color = '#0070AD',
}) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Precision Ace Spade & Circuit Geometry */}
      <path
        d="M24 4C19.2 4 14.8 7.6 13.1 12.2C10.7 18.8 15.6 25.4 20.8 29.5C21.8 30.3 22.3 31.6 22 32.8L20.5 39C20.3 39.7 20.9 40.4 21.6 40.3C23.1 40 24.9 40 26.4 40.3C27.1 40.4 27.7 39.7 27.5 39L26 32.8C25.7 31.6 26.2 30.3 27.2 29.5C32.4 25.4 37.3 18.8 34.9 12.2C33.2 7.6 28.8 4 24 4Z"
        fill={color}
      />
      <circle cx="24" cy="18" r="5" fill="#00C2FF" opacity="0.9" />
      <path
        d="M24 14V22M20 18H28"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const PlacementOSBrandLogo: React.FC<{
  variant?: 'light' | 'dark' | 'auto';
  className?: string;
  showSubtitle?: boolean;
}> = ({ className = '', showSubtitle = true }) => {
  return (
    <div className={`flex items-center gap-2.5 select-none shrink-0 whitespace-nowrap ${className}`}>
      {/* Sleek Ace Spade Emblem */}
      <div className="relative shrink-0 flex items-center justify-center">
        <div className="w-9 h-9 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 flex items-center justify-center shadow-sm">
          <PlacementOSAceIcon className="w-6 h-6" color="#0070AD" />
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="font-sans font-extrabold text-[20px] tracking-tight text-[#111827] dark:text-white leading-none">
            Placement<span className="text-[#0070AD] dark:text-[#00C2FF]">OS</span>
          </span>
          <span className="text-[10px] font-bold text-[#0070AD] dark:text-[#00C2FF] px-1.5 py-0.5 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 uppercase tracking-wider font-mono leading-none">
            AI PREP
          </span>
        </div>
        {showSubtitle && (
          <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] font-sans tracking-wide whitespace-nowrap">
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
      title={isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"}
      aria-label="Toggle Light / Dark Mode"
      className={`flex items-center justify-between w-14 h-7 p-1 rounded-full bg-[#E5E7EB] dark:bg-[#1E293B] border border-[#D1D5DB] dark:border-white/20 transition-all cursor-pointer shadow-inner shrink-0 ${className}`}
    >
      <div
        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
          !isDark
            ? 'bg-white text-[#F59E0B] shadow-sm transform translate-x-0'
            : 'text-[#94A3B8] opacity-50'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </div>
      <div
        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
          isDark
            ? 'bg-[#0070AD] text-white shadow-sm transform translate-x-0'
            : 'text-[#94A3B8] opacity-50'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </div>
    </button>
  );
};
