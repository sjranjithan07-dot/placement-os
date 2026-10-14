import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, AlertCircle, CheckCircle2, KeyRound, ShieldCheck, ArrowRight, X } from 'lucide-react';
import { useAuthStore, isAdminUser, isCandidateOnboarded, useUserStore } from '../../store';
import { PlacementOSAceIcon } from '../../components/common/CapgeminiBrand';
import Modal from '../../components/ui/Modal';

const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Admin Passkey Modal State
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [adminErrorMsg, setAdminErrorMsg] = useState('');
  const [isAdminSuccess, setIsAdminSuccess] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || (location.state as any)?.from || '/app/dashboard';
  const { login, loginWithGoogle, loginWithAdminKey, isLoading } = useAuthStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setErrorMsg(decodeURIComponent(err));
    }
    if (params.get('admin') === 'true') {
      setIsAdminModalOpen(true);
    }

    const handleOpenAdminModal = () => {
      setIsAdminModalOpen(true);
    };

    window.addEventListener('open-admin-key-modal', handleOpenAdminModal);
    return () => {
      window.removeEventListener('open-admin-key-modal', handleOpenAdminModal);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Email is required.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Please provide a valid email format.');
      return;
    }
    if (!password) {
      setErrorMsg('Password is required.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      setIsSuccess(true);
      setTimeout(() => {
        const loggedUser = useAuthStore.getState().user;
        if (isAdminUser(loggedUser)) {
          navigate('/app/admin', { replace: true });
          return;
        }

        const userProfile = useUserStore.getState().profile;
        const hasCompletedOnboarding = isCandidateOnboarded(loggedUser, userProfile);

        if (from && from !== '/app/dashboard' && from !== '/app') {
          navigate(from, { replace: true });
        } else if (!hasCompletedOnboarding) {
          navigate('/onboarding', { replace: true });
        } else {
          navigate('/app/dashboard', { replace: true });
        }
      }, 500);
    } else {
      setErrorMsg(res.error || 'Invalid credentials. Please try again.');
    }
  };

  const handleAdminKeyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminErrorMsg('');

    if (!adminKey.trim()) {
      setAdminErrorMsg('Please enter an authorized Admin Secret Key.');
      return;
    }

    const res = await loginWithAdminKey(adminKey);
    if (res.success) {
      setIsAdminSuccess(true);
      setTimeout(() => {
        setIsAdminModalOpen(false);
        navigate('/app/admin', { replace: true });
      }, 600);
    } else {
      setAdminErrorMsg(res.error || 'Invalid Admin Secret Key. Access denied.');
    }
  };

  const handleGoogleLogin = () => {
    setErrorMsg('');
    loginWithGoogle();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="space-y-6"
      >
        {/* Top Logo Emblem & Secret Admin Trigger */}
        <div className="flex flex-col items-center justify-center -mt-2">
          <button
            type="button"
            onClick={() => setIsAdminModalOpen(true)}
            className="group relative p-2.5 rounded-2xl bg-gradient-to-br from-[#0070AD]/10 via-[#00C2FF]/10 to-amber-500/10 dark:from-white/5 dark:to-white/10 hover:from-[#0070AD]/25 hover:to-amber-500/25 border border-[#0070AD]/30 dark:border-white/15 transition-all shadow-sm hover:shadow-[0_0_20px_rgba(0,194,255,0.3)] hover:scale-105 cursor-pointer"
            title="Click logo for Admin Passkey Login"
          >
            <PlacementOSAceIcon className="w-8 h-8 transition-transform group-hover:rotate-6" color="#0070AD" />
            <span
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white dark:border-[#0D0D18] flex items-center justify-center text-white shadow-sm"
              title="Admin Key Available"
            >
              <KeyRound className="w-2.5 h-2.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsAdminModalOpen(true)}
            className="text-[11px] font-mono text-slate-500 hover:text-[#0070AD] dark:text-slate-400 dark:hover:text-[#00C2FF] mt-2 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <KeyRound className="w-3 h-3 text-amber-500" />
            <span>Click logo for Admin Key Login</span>
          </button>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Welcome Back
          </h2>
          <p className="text-xs text-[#64748B] dark:text-gray-400">
            Sign in to resume your adaptive placement training
          </p>
        </div>

        {/* Demo credentials banner */}
        <button
          type="button"
          onClick={() => { setEmail('demo@placementos.ai'); setPassword('demo123'); }}
          className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#0070AD]/25 bg-[#0070AD]/5 hover:bg-[#0070AD]/10 dark:border-primary/30 dark:bg-primary/5 dark:hover:bg-primary/10 transition-all text-left group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0070AD]/15 dark:bg-primary/15 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[#0070AD] dark:text-[#00C2FF] text-base">bolt</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF]">Try Demo Mode</p>
            <p className="text-[11px] text-[#64748B] dark:text-gray-400">demo@placementos.ai / demo123 <span className="text-[#0070AD] dark:text-[#00C2FF] group-hover:underline">→ Click to autofill</span></p>
          </div>
        </button>

        {/* Error Alert State */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-300 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success State */}
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>Authentication successful! Launching cockpit...</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Student Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
              <input
                type="email"
                value={email}
                disabled={isLoading || isSuccess}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@college.edu"
                className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all font-normal"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#0070AD] dark:text-[#00C2FF] hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                disabled={isLoading || isSuccess}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all font-normal"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A] dark:text-gray-500 dark:hover:text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || isSuccess}
            className="w-full bg-[#0070AD] hover:bg-[#005A8C] text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-[0_4px_12px_rgba(0,112,173,0.25)] hover:shadow-[0_6px_16px_rgba(0,112,173,0.35)] disabled:opacity-70 disabled:cursor-not-allowed mt-2 cursor-pointer"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                <span>Authenticating...</span>
              </div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
          <span className="flex-shrink-0 mx-4 text-[10px] font-mono tracking-wider text-[#94A3B8] dark:text-gray-400 uppercase">OR CONTINUE WITH</span>
          <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading || isSuccess}
          className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#1C1C2E] border border-[#CBD5E1] dark:border-white/10 hover:bg-[#F8FAFC] dark:hover:bg-white/5 text-[#334155] dark:text-white font-medium text-xs py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          <GoogleIcon />
          <span>Sign in with Google</span>
        </button>
      </motion.div>

      {/* ── MODAL: ADMIN PASSKEY LOGIN (TRIGGERED BY CLICKING LOGO) ── */}
      <Modal
        isOpen={isAdminModalOpen}
        onClose={() => {
          setIsAdminModalOpen(false);
          setAdminErrorMsg('');
        }}
        maxWidth="md"
      >
        <div className="p-6 space-y-5">
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0070AD]/20 to-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0 shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Admin Key Authentication</h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold">
                    Faculty Portal
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  No email or password required. Enter authorized passkey.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAdminModalOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Autofill Helper */}
          <button
            type="button"
            onClick={() => { setAdminKey('admin2026'); setAdminErrorMsg(''); }}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/40 transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <span>Default Admin Passkey</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 font-mono">admin2026</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Click to autofill authorized admin key →
              </p>
            </div>
          </button>

          {/* Admin Error Alert */}
          <AnimatePresence>
            {adminErrorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{adminErrorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Admin Success Alert */}
          <AnimatePresence>
            {isAdminSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>Admin Key verified! Opening Institutional Admin Center...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Key Form */}
          <form onSubmit={handleAdminKeyLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-gray-300">
                Authorized Admin Passkey
              </label>
              <div className="relative flex items-center">
                <KeyRound className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
                <input
                  type={showAdminKey ? 'text' : 'password'}
                  value={adminKey}
                  disabled={isLoading || isAdminSuccess}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter secret passkey (e.g. admin2026)..."
                  className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all font-mono"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowAdminKey(!showAdminKey)}
                  className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A] dark:text-gray-500 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showAdminKey ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || isAdminSuccess}
                className="px-5 py-2.5 bg-gradient-to-r from-[#0070AD] to-blue-600 hover:from-[#005A8C] hover:to-blue-700 text-white font-semibold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-60 transition-all"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                    <span>Verifying Key...</span>
                  </div>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Authorize Admin Access</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
};

export default LoginPage;
