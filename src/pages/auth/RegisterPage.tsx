import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuthStore, isAdminUser } from '../../store';
import Button from '../../components/ui/Button';

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const navigate = useNavigate();
  const { register, loginWithGoogle, isLoading } = useAuthStore();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please provide your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setErrorMsg('Please provide a valid college or personal email.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-check.');
      return;
    }

    const res = await register(name, email, password);
    if (res.success) {
      setIsSuccess(true);
      setTimeout(() => {
        const loggedUser = useAuthStore.getState().user;
        if (isAdminUser(loggedUser)) {
          navigate('/app/admin', { replace: true });
        } else {
          navigate('/onboarding', { replace: true });
        }
      }, 500);
    } else {
      setErrorMsg(res.error || 'Failed to create account. Please try again.');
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
      className="space-y-5"
    >
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">Create Candidate Profile</h2>
        <p className="text-xs text-[#64748B] dark:text-gray-400">Start your intelligent, adaptive placement preparation</p>
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>Account initialized! Transferring to 6-step calibration...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleRegister} className="space-y-3.5">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Full Name</label>
          <div className="relative flex items-center">
            <User className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={name}
              disabled={isLoading || isSuccess}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Arjun Sharma"
              className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Email Address</label>
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
            <input
              type="email"
              value={email}
              disabled={isLoading || isSuccess}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arjun@college.edu"
              className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Password</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                disabled={isLoading || isSuccess}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A] dark:text-gray-500 dark:hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Confirm</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3.5 pointer-events-none" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                disabled={isLoading || isSuccess}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A] dark:text-gray-500 dark:hover:text-white transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || isSuccess}
          className="w-full bg-[#0070AD] hover:bg-[#005A8C] text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-[0_4px_12px_rgba(0,112,173,0.25)] hover:shadow-[0_6px_16px_rgba(0,112,173,0.35)] disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <span>Creating Account...</span>
          ) : (
            <>
              <span>Create Account & Start Drills</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
        <span className="flex-shrink-0 mx-3 text-[10px] font-mono tracking-wider text-[#94A3B8] dark:text-gray-400 uppercase">
          OR CONTINUE WITH
        </span>
        <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10"></div>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading || isSuccess}
        className="w-full flex items-center justify-center gap-2.5 bg-white dark:bg-[#1C1C2E] border border-[#CBD5E1] dark:border-white/10 hover:bg-[#F8FAFC] dark:hover:bg-white/5 text-[#334155] dark:text-white text-xs font-medium py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      <div className="text-center pt-2 text-xs text-[#64748B] dark:text-gray-400">
        Already have a candidate profile?{' '}
        <Link to="/login" className="text-[#0070AD] dark:text-[#00C2FF] font-semibold underline underline-offset-4">
          Sign In
        </Link>
      </div>
    </motion.div>
  );
};

export default RegisterPage;
