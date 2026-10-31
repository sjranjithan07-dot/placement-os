import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, LoaderCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore, isAdminUser, isCandidateOnboarded, type AuthUser } from '../../store/authStore';
import { useUserStore } from '../../store/userStore';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../../components/common/CapgeminiBrand';
import CosmicParticleField from '../../components/animation/CosmicParticleField';

export const GoogleCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your Google authentication credentials…');

  useEffect(() => {
    let isMounted = true;

    const processOAuthCallback = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        let token = params.get('token');
        const error = params.get('error') || params.get('error_description');

        if (error) {
          if (!isMounted) return;
          setStatus('error');
          setMessage(decodeURIComponent(error));
          return;
        }

        // Check hash parameters (Supabase OAuth default)
        if (!token && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
          token = hashParams.get('access_token');
        }

        // Check active Supabase session
        if (!token) {
          try {
            const { supabase } = await import('../../services/supabase');
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.access_token) {
              token = session.access_token;
            }
          } catch (e) {
            console.warn('Error reading Supabase session:', e);
          }
        }

        if (!token) {
          if (!isMounted) return;
          setStatus('error');
          setMessage('Google sign-in did not return a valid session token. Please try again.');
          return;
        }

        localStorage.setItem('placement_os_token', token);
        setMessage('Establishing candidate workspace session…');

        let user: AuthUser;
        if (token.split('.').length === 3) {
          // Sync Supabase JWT with backend
          const syncRes = await api.post<{ user: AuthUser; token: string }>('/api/auth/supabase-sync', { access_token: token });
          user = syncRes.data.user;
        } else {
          const { data } = await api.get<AuthUser>('/api/auth/me');
          user = data;
        }
        if (!isMounted) return;

        setUser(user);

        // Sync into candidate profile store
        const userStoreState = useUserStore.getState();
        userStoreState.syncFromAuth(user);
        await userStoreState.fetchProfileFromBackend();

        // Dispatch welcome / login notification email via Spring Boot institutional service
        api.post('/api/institutional/notifications/welcome-email', {
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
        }).catch(() => {});

        const isUserAdmin = isAdminUser(user);
        const hasCompletedOnboarding = isCandidateOnboarded(user, userStoreState.profile);
        const targetRoute = isUserAdmin ? '/app/admin' : (hasCompletedOnboarding ? '/app/dashboard' : '/onboarding');

        setStatus('success');
        setMessage(isUserAdmin
          ? `Welcome Administrator, ${user.name}! Opening platform administration console…`
          : (hasCompletedOnboarding 
            ? `Welcome back, ${user.name}! Launching platform dashboard…`
            : `Welcome, ${user.name}! Directing you to 6-step calibration…`));

        setTimeout(() => {
          if (isMounted) {
            navigate(targetRoute, { replace: true });
          }
        }, 500);
      } catch (err: any) {
        if (!isMounted) return;
        localStorage.removeItem('placement_os_token');
        setStatus('error');
        setMessage(err?.message || 'Unable to verify your PlacementOS session. Please try again.');
      }
    };

    processOAuthCallback();

    return () => {
      isMounted = false;
    };
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#06060A] text-[#0F172A] dark:text-white flex flex-col justify-between items-center px-4 py-6 relative overflow-hidden transition-colors duration-200">
      {/* Background Animated Cosmic Constellation */}
      <div className="opacity-65 dark:opacity-90 pointer-events-none">
        <CosmicParticleField particleCount={35} />
      </div>

      {/* Ambient Lighting Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[55%] h-[55%] bg-[#0070AD]/10 dark:bg-[#0070AD]/15 blur-[140px] rounded-full animate-ambient-1" />
        <div className="absolute top-[60%] -right-[10%] w-[45%] h-[45%] bg-[#00C2FF]/10 dark:bg-[#00C2FF]/10 blur-[140px] rounded-full animate-ambient-2" />
      </div>

      {/* Top Brand Bar */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between z-10 shrink-0">
        <Link to="/" className="flex items-center group">
          <PlacementOSBrandLogo showSubtitle={true} />
        </Link>
        <CapgeminiThemeToggle />
      </header>

      {/* Center Status Card */}
      <main className="w-full max-w-md z-10 my-auto py-8">
        <div className="p-8 rounded-3xl border border-[#E2E8F0] dark:border-white/[0.08] bg-white/95 dark:bg-[#0D0D18]/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.06)] dark:shadow-2xl text-center transition-all space-y-5">
          {status === 'loading' && (
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF]">
              <LoaderCircle className="w-8 h-8 animate-spin" />
            </div>
          )}

          {status === 'success' && (
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8 animate-bounce" />
            </div>
          )}

          {status === 'error' && (
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-500/30">
              <AlertCircle className="w-8 h-8" />
            </div>
          )}

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {status === 'loading' && 'Authenticating with Google'}
              {status === 'success' && 'Google Sign-in Successful'}
              {status === 'error' && 'Authentication Issue'}
            </h1>
            <p className="text-xs text-[#64748B] dark:text-gray-400 max-w-sm mx-auto leading-relaxed">
              {message}
            </p>
          </div>

          {status === 'error' && (
            <div className="pt-3">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#0070AD] hover:bg-[#005A8C] text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(0,112,173,0.25)]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Login</span>
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Footer Note */}
      <footer className="text-center text-[11px] text-[#94A3B8] dark:text-gray-500 z-10 shrink-0">
        PlacementOS · Secured with Google OAuth 2.0 PKCE Protection
      </footer>
    </div>
  );
};

export default GoogleCallbackPage;
