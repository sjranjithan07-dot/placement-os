import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowLeft,
  LogOut,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import CosmicParticleField from '../../components/animation/CosmicParticleField';
import { PlacementOSAceIcon } from '../../components/common/CapgeminiBrand';

export const AccessDeniedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] dark:bg-[#050811] text-[#0F172A] dark:text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-60 dark:opacity-80 transition-opacity overflow-hidden" aria-hidden="true">
        <CosmicParticleField particleCount={30} />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-rose-500/10 dark:bg-rose-500/15 blur-[140px] pointer-events-none" />
        <div className="absolute inset-0 cyber-grid-bg opacity-20 dark:opacity-20 pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-lg w-full bg-white/95 dark:bg-[#070D18]/95 backdrop-blur-xl border border-rose-500/30 dark:border-rose-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
        {/* Brand & Security Badge */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-rose-500/30 flex items-center justify-center text-rose-500 shadow-lg">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs shadow-md">
              <Lock className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-mono font-semibold">
            <span>HTTP 403: FORBIDDEN</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Access Denied
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Administrative Clearance Required
          </p>
        </div>

        {/* Informative Security Context Box */}
        <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-left space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-2">
            <span className="text-slate-500 dark:text-slate-400">Authenticated Account:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono truncate max-w-[200px]">
              {user?.email || 'Authenticated User'}
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-2">
            <span className="text-slate-500 dark:text-slate-400">Verified Role:</span>
            <span className="px-2 py-0.5 rounded font-mono font-bold text-[11px] bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white uppercase">
              {user?.role || 'STUDENT'}
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed pt-1">
            The PlacementOS Administration Dashboard is isolated and restricted to authorized Placement Officers and Faculty Administrators. Normal student accounts cannot view or modify administrative telemetry, student cohorts, or question banks.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/app/dashboard', { replace: true })}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0070AD] to-blue-600 hover:from-[#005A8C] hover:to-blue-700 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Student Workbench</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all border border-slate-200 dark:border-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* College / System Footer */}
        <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
          <PlacementOSAceIcon className="w-4 h-4" color="#0070AD" />
          <span>PlacementOS — Role-Based Access Control Active</span>
        </div>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
