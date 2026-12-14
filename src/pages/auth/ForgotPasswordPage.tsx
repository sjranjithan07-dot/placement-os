import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { forgotPassword, isLoading } = useAuthStore();

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please provide a valid registered email address.');
      return;
    }

    const res = await forgotPassword(email);
    if (res.success) {
      setIsSuccess(true);
    } else {
      setErrorMsg(res.error || 'Unable to find an account with that email.');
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
        <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">Reset Account Access</h2>
        <p className="text-xs text-[#64748B] dark:text-gray-400">We will generate a verification recovery link for you</p>
      </div>

      {/* Error Alert State */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success State */}
      {isSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/40 text-center space-y-3"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>

          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">Recovery Token Dispatched</h3>
          <p className="text-xs text-[#64748B] dark:text-gray-400 leading-relaxed">
            We have sent password recovery instructions to <strong className="text-[#0F172A] dark:text-white">{email}</strong>.
            Click the link in the message to set a new password.
          </p>

          <div className="pt-2 flex flex-col gap-2">
            <Link to="/reset-password">
              <Button variant="primary" size="sm" className="w-full">
                Proceed to Reset Password
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" size="xs" className="w-full text-[#64748B] dark:text-[#8E8EA0]">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleResetRequest} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569] dark:text-gray-300">Registered Email Address</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#94A3B8] dark:text-gray-500 absolute left-3 pointer-events-none" />
              <input
                type="email"
                value={email}
                disabled={isLoading}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@college.edu"
                className="w-full bg-[#F8FAFC] dark:bg-[#0A0A14] border border-[#CBD5E1] dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-gray-500 focus:outline-none focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] transition-all"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            isLoading={isLoading}
            rightIcon={!isLoading ? <ArrowRight className="w-4 h-4" /> : undefined}
          >
            Reset Password
          </Button>

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#8E8EA0] hover:text-[#0F172A] dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </motion.div>
  );
};

export default ForgotPasswordPage;
