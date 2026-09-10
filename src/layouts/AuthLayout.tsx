import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Card from '../components/ui/Card';

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isRegister = location.pathname.includes('register');
  const isForgotPassword = location.pathname.includes('forgot-password');
  const isResetPassword = location.pathname.includes('reset-password');

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex flex-col justify-center items-center px-4 py-12 selection:bg-primary-500/30 selection:text-white relative overflow-hidden">
      {/* Restrained ambient electric glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-primary-600/10 rounded-full blur-[130px] -z-10" />

      {/* Brand Header */}
      <Link to="/" className="mb-8 flex items-center gap-3 group">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-sm text-white shadow-glow-primary group-hover:scale-105 transition-transform">
          OS
        </div>
        <div className="flex flex-col">
          <span className="font-semibold tracking-tight text-white text-base">Placement OS</span>
          <span className="text-[10px] text-[#8E8EA0] uppercase tracking-wider font-mono">Authentication Gateway</span>
        </div>
      </Link>

      {/* Auth Card Container */}
      <div className="w-full max-w-md">
        <Card variant="default" className="p-6 md:p-8 shadow-modal border-[#222228] bg-[#0E0E12]">
          {/* Quick tab switcher between login & register if on login/register */}
          {!isForgotPassword && !isResetPassword && (
            <div className="flex p-1 bg-[#08080A] border border-[#222228] rounded-xl mb-6">
              <Link
                to="/login"
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                  !isRegister
                    ? 'bg-[#181820] text-white shadow-sm border border-[#2E2E38]'
                    : 'text-[#8E8EA0] hover:text-white'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                  isRegister
                    ? 'bg-[#181820] text-white shadow-sm border border-[#2E2E38]'
                    : 'text-[#8E8EA0] hover:text-white'
                }`}
              >
                Create Account
              </Link>
            </div>
          )}

          <Outlet />
        </Card>

        {/* Minimal Footer Links */}
        <div className="flex items-center justify-center gap-4 text-xs text-[#636375] mt-6">
          <Link to="/" className="hover:text-[#8E8EA0] transition-colors">Home</Link>
          <span>•</span>
          <Link to="/features" className="hover:text-[#8E8EA0] transition-colors">Privacy</Link>
          <span>•</span>
          <Link to="/faq" className="hover:text-[#8E8EA0] transition-colors">Terms of Service</Link>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
