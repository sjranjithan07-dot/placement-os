import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';

// Countdown: 14d 8h 32m 11s from now
function useCountdown(initialSeconds: number) {
  const [secs, setSecs] = useState(initialSeconds);
  useEffect(() => {
    const id = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`;
}

export const CTASection: React.FC = () => {
  const countdown = useCountdown(14 * 86400 + 8 * 3600 + 32 * 60 + 11);
  const { isAuthenticated } = useAuthStore();

  return (
    <section className="w-full my-space-2xl rounded-3xl p-space-xl lg:p-space-2xl relative overflow-hidden bg-surface-container-lowest shadow-2xl">
      {/* Aurora background */}
      <div className="absolute -top-40 -left-40 right-0 h-96 bg-gradient-to-r from-secondary-container via-primary-container/40 to-tertiary-container/30 blur-[120px] pointer-events-none opacity-60" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-tertiary-container/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto space-y-space-lg">
        {/* Countdown pill */}
        <div className="inline-flex items-center gap-space-sm px-space-md py-space-xs rounded-full bg-surface-container-low shadow-sm">
          <span className="w-2 h-2 rounded-full bg-error animate-ping" />
          <span className="font-label-caps text-label-caps uppercase text-on-surface font-semibold tracking-wider">
            FALL 2025 CAMPUS DRIVES OPEN IN:{' '}
            <span className="text-tertiary font-telemetry-sm">{countdown}</span>
          </span>
        </div>

        {/* Headline */}
        <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg font-bold text-on-surface tracking-tight">
          Your placement journey starts today.
        </h2>

        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Stop grinding blind question lists. Switch to telemetry-guided preparation and walk into your
          dream placement drive with complete computational confidence.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-space-md pt-space-xs">
          <Link
            to={isAuthenticated ? "/app/dashboard" : "/login"}
            className="px-space-xl py-space-md rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm shadow-xl hover:shadow-[0_0_32px_rgba(192,193,255,0.5)] transition-all"
          >
            {isAuthenticated ? "Go to Dashboard" : "Initialize Free Account"}
          </Link>
          <button className="px-space-lg py-space-md rounded-full bg-surface-container-high text-on-surface font-headline-sm text-headline-sm hover:bg-surface-container-highest transition-colors">
            Browse College Leaderboards
          </button>
        </div>

        {/* Trust footer */}
        <div className="flex flex-wrap items-center justify-center gap-space-md pt-space-sm text-on-surface-variant font-telemetry-sm text-telemetry-sm">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-tertiary text-[16px]">bolt</span>
            <span>Instant setup (45s)</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-tertiary text-[16px]">credit_card_off</span>
            <span>No credit card required</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-tertiary text-[16px]">verified_user</span>
            <span>SOC2 Type II Certified</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
