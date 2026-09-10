import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store';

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

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('candidate@placement-os.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/app/dashboard';
  const { login, loginWithGoogle, isLoading } = useAuthStore();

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
        navigate(from, { replace: true });
      }, 500);
    } else {
      setErrorMsg(res.error || 'Invalid credentials. Please try again.');
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    const res = await loginWithGoogle();
    if (res.success) {
      setIsSuccess(true);
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 500);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-5"
    >
      <div className="text-center space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-white">Sign In to Placement OS</h2>
        <p className="text-xs text-[#8E8EA0]">Resume your adaptive placement training and diagnostics</p>
      </div>

      {/* Error Alert State */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 p-3 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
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
            className="flex items-center gap-2 p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-xs shadow-glow-score"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Authentication successful! Launching cockpit...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#8E8EA0]">Email Address</label>
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-[#636375] absolute left-3 pointer-events-none" />
            <input
              type="email"
              value={email}
              disabled={isLoading || isSuccess}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="candidate@college.edu"
              className="os-input pl-9"
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#8E8EA0]">Password</label>
            <Link
              to="/forgot-password"
              className="text-[11px] text-primary-400 hover:text-primary-300 transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-[#636375] absolute left-3 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              disabled={isLoading || isSuccess}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="os-input pl-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-[#636375] hover:text-white transition-colors"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Login CTA */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full mt-2"
          isLoading={isLoading}
          disabled={isSuccess}
          rightIcon={!isLoading ? <ArrowRight className="w-4 h-4" /> : undefined}
        >
          Login to Workspace
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-2 text-xs text-[#636375]">
        <span className="h-[1px] flex-1 bg-[#222228]" />
        <span>OR</span>
        <span className="h-[1px] flex-1 bg-[#222228]" />
      </div>

      {/* Continue with Google */}
      <button
        type="button"
        disabled={isLoading || isSuccess}
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#222228] text-xs font-medium text-white hover:bg-[#141418] hover:border-[#2E2E38] transition-all active:scale-[0.99] disabled:opacity-50"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      {/* Switch to Register */}
      <div className="pt-2 text-center text-xs text-[#8E8EA0]">
        Don't have an account?{' '}
        <Link to="/register" className="text-primary-400 font-medium hover:text-primary-300 underline">
          Create Account
        </Link>
      </div>
    </motion.div>
  );
};

export default LoginPage;
