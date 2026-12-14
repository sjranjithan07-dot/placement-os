import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Lock,
  Mail,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsAdmin, loginWithAdminKey, isLoading } = useAuthStore();

  const [authMode, setAuthMode] = useState<'credentials' | 'secret_key'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid institutional administrator email.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your administrator account password.');
      return;
    }

    const res = await loginAsAdmin(email.trim(), password);
    if (res.success) {
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/app/admin', { replace: true });
      }, 600);
    } else {
      setErrorMsg(res.error || 'Access denied. Administrative credentials not recognized.');
    }
  };

  const handleSecretKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!adminKey.trim()) {
      setErrorMsg('Please input your administrative emergency clearance key.');
      return;
    }

    const res = await loginWithAdminKey(adminKey.trim());
    if (res.success) {
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/app/admin', { replace: true });
      }, 600);
    } else {
      setErrorMsg(res.error || 'Invalid administrator key. Access denied.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#030712] text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden select-none">
      {/* Stealth Cybernetic Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0f_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0f_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#0070AD]/15 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Gateway Security Card */}
        <div className="bg-[#0B132B]/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl shadow-black/80 space-y-6">
          {/* Header */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0070AD]/25 via-blue-600/20 to-purple-600/20 border border-blue-500/30 flex items-center justify-center text-[#00C2FF] shadow-lg shadow-blue-500/10">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-[10px] font-bold uppercase tracking-wider text-blue-400 mb-1.5">
                Restricted Access
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Institutional Staff Gateway
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Reserved exclusively for placement officers and department faculty coordinators.
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setAuthMode('credentials'); setErrorMsg(''); }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'credentials'
                  ? 'bg-[#0070AD] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Admin Account</span>
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('secret_key'); setErrorMsg(''); }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authMode === 'secret_key'
                  ? 'bg-[#0070AD] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Clearance Key</span>
            </button>
          </div>

          {/* Quick Admin Autofill for Authorized Operators */}
          {authMode === 'credentials' && (
            <button
              type="button"
              onClick={() => { setEmail('demo@placementos.ai'); setPassword('demo123'); }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 hover:bg-blue-500/15 transition-all"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />
                <span className="font-semibold">Test with Admin Operator:</span>
                <span className="text-slate-400">demo@placementos.ai</span>
              </div>
              <span className="text-[11px] underline">Autofill</span>
            </button>
          )}

          {/* Feedback alerts */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{errorMsg}</span>
              </motion.div>
            )}
            {isSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2.5 font-medium"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Clearance verified. Entering administrator console...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Forms */}
          {authMode === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>Institutional Email</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@institution.edu.in"
                  disabled={isLoading || isSuccess}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-[#0070AD] focus:ring-2 focus:ring-[#0070AD]/20 outline-none text-sm text-white placeholder-slate-500 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Password</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  disabled={isLoading || isSuccess}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-[#0070AD] focus:ring-2 focus:ring-[#0070AD]/20 outline-none text-sm text-white placeholder-slate-500 transition-all font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || isSuccess}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0070AD] to-blue-600 hover:from-[#005a8c] hover:to-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <span>Verifying clearance...</span>
                ) : (
                  <>
                    <span>Authenticate & Access Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSecretKeySubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                  <span>Administrative Clearance Key</span>
                </label>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Paste admin secret key..."
                  disabled={isLoading || isSuccess}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-[#0070AD] focus:ring-2 focus:ring-[#0070AD]/20 outline-none text-sm text-white placeholder-slate-500 transition-all font-mono"
                />
                <p className="text-[11px] text-slate-500">
                  Direct server key configured via <code className="text-blue-400">ADMIN_SECRET_KEY</code>.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || isSuccess}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0070AD] to-blue-600 hover:from-[#005a8c] hover:to-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <span>Validating key...</span>
                ) : (
                  <>
                    <span>Verify Master Key</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Subtle footer */}
          <div className="pt-2 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-500">
              PlacementOS Institutional Multi-Tenant Security · All access attempts logged.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
