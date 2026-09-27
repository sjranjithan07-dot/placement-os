import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isRegister = location.pathname.includes('register');
  const isForgotPassword = location.pathname.includes('forgot-password');
  const isResetPassword = location.pathname.includes('reset-password');

  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface flex flex-col justify-center items-center px-4 py-12 selection:bg-primary/30 selection:text-white relative overflow-hidden antialiased">
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full"></div>
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] bg-secondary-container/10 blur-[100px] rounded-full"></div>
      </div>

      {/* Brand Header */}
      <Link to="/" className="mb-8 flex items-center gap-3 group z-10">
        <img alt="PlacementOS Brand Logo" className="h-10 w-auto object-contain group-hover:scale-105 transition-transform" src="https://lh3.googleusercontent.com/aida/AEtjO1XZZPzqaqABPgVGn9Y2vmra-eHNQDelIGLPCTAiPCUKauMd2NzEVMYlA0yvcVf10xHepa1FqUCYYVsgj-1UjqAkGHB5eS__nelkgJUBBX2JTJRIoq3O5-Fux9DLBNoyWup2kPJnxxE5IXI_gR5sWyQ6kkyKcdstKtI8dHKGKRRTl9Y_APhNUhlbB0FKXJjS3w7YWs_Lgnc1rhi8iBCKATzPqENyd97fGRXVkwg9vZKIyFvt4vLCnLSc9w8"/>
        <div className="flex flex-col">
          <span className="font-headline-sm text-headline-sm font-bold text-on-surface tracking-tight">PlacementOS</span>
          <span className="font-mono-metric text-[10px] text-on-surface-variant uppercase tracking-wider">Authentication Gateway</span>
        </div>
      </Link>

      {/* Auth Card Container */}
      <div className="w-full max-w-md z-10">
        <div className="p-6 md:p-8 rounded-3xl border border-outline/10 bg-surface-container/50 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          {/* Quick tab switcher between login & register if on login/register */}
          {!isForgotPassword && !isResetPassword && (
            <div className="flex p-1 bg-surface-container-low border border-outline/10 rounded-xl mb-6">
              <Link
                to="/login"
                className={`flex-1 text-center py-2 text-label-md font-label-md rounded-lg transition-all ${
                  !isRegister
                    ? 'bg-surface text-primary shadow-sm border border-outline/5'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`flex-1 text-center py-2 text-label-md font-label-md rounded-lg transition-all ${
                  isRegister
                    ? 'bg-surface text-primary shadow-sm border border-outline/5'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Create Account
              </Link>
            </div>
          )}

          <Outlet />
        </div>

        {/* Minimal Footer Links */}
        <div className="flex items-center justify-center gap-4 font-body-sm text-body-sm text-on-surface-variant mt-8">
          <Link to="/" className="hover:text-on-surface transition-colors">Home</Link>
          <span>•</span>
          <Link to="/features" className="hover:text-on-surface transition-colors">Privacy</Link>
          <span>•</span>
          <Link to="/faq" className="hover:text-on-surface transition-colors">Terms of Service</Link>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
