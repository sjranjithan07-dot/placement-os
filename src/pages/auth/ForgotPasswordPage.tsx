import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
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
        <h2 className="text-xl font-bold tracking-tight text-white">Reset Account Access</h2>
        <p className="text-xs text-[#8E8EA0]">We will generate a verification recovery link for you</p>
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
      {isSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-center space-y-3"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>

          <h3 className="text-sm font-semibold text-white">Recovery Token Dispatched</h3>
          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            We have sent password recovery instructions to <strong className="text-white">{email}</strong>.
            Click the link in the message to set a new password.
          </p>

          <div className="pt-2 flex flex-col gap-2">
            <Link to="/reset-password">
              <Button variant="primary" size="sm" className="w-full">
                Proceed to Reset Password
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" size="xs" className="w-full text-[#8E8EA0]">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleResetRequest} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#8E8EA0]">Registered Email Address</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#636375] absolute left-3 pointer-events-none" />
              <input
                type="email"
                value={email}
                disabled={isLoading}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@college.edu"
                className="os-input pl-9"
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
              className="inline-flex items-center gap-1.5 text-xs text-[#8E8EA0] hover:text-white transition-colors"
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
