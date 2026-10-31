import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuthStore, isAdminUser, isCandidateOnboarded, useUserStore } from '../../store';
import { PlacementOSAceIcon } from '../../components/common/CapgeminiBrand';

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

  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || (location.state as any)?.from || '/app/dashboard';
  const { login, loginWithGoogle, isLoading } = useAuthStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setErrorMsg(decodeURIComponent(err));
    }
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

  const handleGoogleLogin = () => {
    setErrorMsg('');
    loginWithGoogle();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Top Logo Emblem */}
      <div className="flex flex-col items-center justify-center -mt-2">
        <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#0070AD]/10 via-[#00C2FF]/10 to-blue-500/10 dark:from-white/5 dark:to-white/10 border border-[#0070AD]/30 dark:border-white/15 shadow-sm">
          <PlacementOSAceIcon className="w-8 h-8" color="#0070AD" />
        </div>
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
        onClick={() => { setEmail('student@placementos.ai'); setPassword('student123'); }}
        className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#0070AD]/25 bg-[#0070AD]/5 hover:bg-[#0070AD]/10 dark:border-primary/30 dark:bg-primary/5 dark:hover:bg-primary/10 transition-all text-left group cursor-pointer"
      >
        <div className="w-8 h-8 rounded-lg bg-[#0070AD]/15 dark:bg-primary/15 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[#0070AD] dark:text-[#00C2FF] text-base">school</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF]">Try Candidate Demo</p>
          <p className="text-[11px] text-[#64748B] dark:text-gray-400">student@placementos.ai / student123 <span className="text-[#0070AD] dark:text-[#00C2FF] group-hover:underline">→ Click to autofill</span></p>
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
            <span>Authentication successful! Launching workbench...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Form */}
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
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              disabled={isLoading || isSuccess}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
          className="w-full bg-gradient-to-r from-[#0070AD] to-blue-600 hover:from-[#005a8c] hover:to-blue-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              <span>Signing in...</span>
            </div>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
        <span className="flex-shrink mx-4 text-[10px] uppercase font-mono tracking-wider text-[#94A3B8] dark:text-gray-500">
          Or continue with
        </span>
        <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading || isSuccess}
          className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#1C1C2E] border border-[#CBD5E1] dark:border-white/10 hover:bg-[#F8FAFC] dark:hover:bg-white/5 text-[#334155] dark:text-white font-medium text-xs py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setErrorMsg('');
            window.location.assign('/api/auth/google/demo');
          }}
          disabled={isLoading || isSuccess}
          className="w-full flex items-center justify-center gap-2 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 font-medium text-[11px] py-1.5 rounded-xl transition-all border border-slate-200/70 dark:border-white/[0.06] cursor-pointer"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF] animate-pulse" />
          <span>Quick Google Test Login (s.j.ranjithan.07@gmail.com)</span>
        </button>
      </div>
    </motion.div>
  );
};

export default LoginPage;
