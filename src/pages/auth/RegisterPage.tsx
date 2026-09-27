import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../../store';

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

export const RegisterPage: React.FC = () => {
  useEffect(() => {
    // Clear out old mock/local storage state automatically so the user starts completely fresh!
    localStorage.removeItem('career_os_auth');
    localStorage.removeItem('career_os_user');
    localStorage.removeItem('placement_os_token');
  }, []);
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
        navigate('/onboarding', { replace: true });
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
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <h2 className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface">Create an Account</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant">Start your adaptive placement journey today</p>
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 p-3 rounded-xl bg-error-container/20 border border-error/30 text-error text-label-md font-label-md"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-label-md font-label-md"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Account created successfully! Preparing your onboarding...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="space-y-2">
          <label className="font-label-md text-label-md text-on-surface-variant">Full Name</label>
          <div className="relative flex items-center">
            <User className="w-5 h-5 text-outline absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={name}
              disabled={isLoading || isSuccess}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rohith Kumar"
              className="w-full bg-surface-container-low border border-outline/20 rounded-xl py-2.5 pl-10 pr-4 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body-md"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-label-md text-label-md text-on-surface-variant">Email Address</label>
          <div className="relative flex items-center">
            <Mail className="w-5 h-5 text-outline absolute left-3 pointer-events-none" />
            <input
              type="email"
              value={email}
              disabled={isLoading || isSuccess}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rohith@college.edu"
              className="w-full bg-surface-container-low border border-outline/20 rounded-xl py-2.5 pl-10 pr-4 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body-md"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant">Password</label>
            <div className="relative flex items-center">
              <Lock className="w-5 h-5 text-outline absolute left-3 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                disabled={isLoading || isSuccess}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-container-low border border-outline/20 rounded-xl py-2.5 pl-10 pr-10 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body-md"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-outline hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant">Confirm Password</label>
            <div className="relative flex items-center">
              <Lock className="w-5 h-5 text-outline absolute left-3 pointer-events-none" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                disabled={isLoading || isSuccess}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-container-low border border-outline/20 rounded-xl py-2.5 pl-10 pr-10 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body-md"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 text-outline hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showConfirmPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || isSuccess}
          className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg py-3 rounded-xl transition-all shadow-[0_4px_12px_rgba(53,37,205,0.2)] disabled:opacity-70 disabled:cursor-not-allowed mt-2"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
              <span>Creating Account...</span>
            </div>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      <div className="relative flex items-center py-2">
        <div className="flex-grow border-t border-outline/10"></div>
        <span className="flex-shrink-0 mx-4 font-label-md text-label-md text-on-surface-variant">OR CONTINUE WITH</span>
        <div className="flex-grow border-t border-outline/10"></div>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading || isSuccess}
        className="w-full flex items-center justify-center gap-3 bg-surface border border-outline/20 hover:bg-surface-container-low text-on-surface font-label-lg text-label-lg py-3 rounded-xl transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <GoogleIcon />
        Sign up with Google
      </button>
    </motion.div>
  );
};

export default RegisterPage;
