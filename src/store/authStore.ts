import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api } from '../services/api';
import { useUserStore } from './userStore';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  targetTier?: string;
  readinessScore?: number;
  role?: string;
  onboarding_completed?: boolean;
}

export const isAdminUser = (user: AuthUser | null | undefined): boolean => {
  if (!user) return false;
  // Strictly enforce server-verified role; no client email bypasses
  return user.role === 'admin';
};

export const isCandidateOnboarded = (user?: AuthUser | null, profile?: any): boolean => {
  if (isAdminUser(user)) return true;
  if (!user || !user.id) return false;
  // 1. Strict boolean check on backend authenticated user object
  if (user.onboarding_completed === true) return true;
  // 2. Strict boolean check on backend loaded profile object
  if (profile?.onboarding_completed === true) return true;
  // 3. User-specific localStorage fallback ONLY for this exact user ID / email
  if (localStorage.getItem(`onboarding_completed_${user.id}`) === 'true') return true;
  if (user.email && localStorage.getItem(`onboarding_completed_${user.email.toLowerCase()}`) === 'true') return true;
  return false;
};

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  verifySession: () => Promise<boolean>;
  login: (email?: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => void;
  loginWithAdminKey: (adminKey: string) => Promise<{ success: boolean; error?: string }>;
  loginAsAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (newPass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
}


export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      isLoading: false,

      verifySession: async () => {
        const token = localStorage.getItem('placement_os_token');
        if (!token) {
          localStorage.removeItem('career_os_auth');
          localStorage.removeItem('career_os_user');
          set({ isAuthenticated: false, user: null, isLoading: false });
          return false;
        }
        try {
          const res = (await api.get<{ data: AuthUser }>('/api/auth/me')).data;
          const verifiedUser = (res as any)?.data || res;
          set({ isAuthenticated: true, user: verifiedUser, isLoading: false });
          return true;
        } catch  {
          localStorage.removeItem('placement_os_token');
          localStorage.removeItem('career_os_auth');
          localStorage.removeItem('career_os_user');
          localStorage.removeItem('placementos_notifications');
          localStorage.removeItem('placementos_assessment_logs');
          localStorage.removeItem('career_os_journey');
          localStorage.removeItem('onboarding_completed');
          try {
            Object.keys(localStorage).forEach((key) => {
              if (key.includes('onboarding') || key.includes('career_os') || key.includes('placementos_')) {
                localStorage.removeItem(key);
              }
            });
          } catch  {}
          set({ isAuthenticated: false, user: null, isLoading: false });
          useUserStore.getState().resetProfile();
          return false;
        }
      },

      login: async (email?: string, password?: string) => {

        set({ isLoading: true });
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/login', { email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = useUserStore.getState();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();   // ← pull full profile from DB

          // Welcome email is sent only upon first-time registration, never on subsequent logins.

          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const detail = error?.message || error?.response?.data?.detail || error?.response?.data?.data?.error?.message || 'Invalid email or password.';
          return { success: false, error: detail };
        }
      },

      loginWithGoogle: async () => {
        // Direct Google OAuth 2.0 via Spring Boot backend
        window.location.assign('/api/auth/google');
      },

      loginWithGoogleDemo: async (email = 's.j.ranjithan.07@gmail.com', name = 'Ranjithan S J') => {
        // Instant verified Google candidate login via Spring Boot
        window.location.assign(`/api/auth/google/demo?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`);
      },

      loginWithAdminKey: async (adminKey: string) => {
        set({ isLoading: true });
        const trimmedKey = adminKey.trim();

        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/admin-key-login', { admin_key: trimmedKey })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = useUserStore.getState();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const detail = error?.message || error?.response?.data?.detail || 'Invalid Admin Secret Key. Access denied.';
          return { success: false, error: detail };
        }
      },

      loginAsAdmin: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/admin-login', { email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = useUserStore.getState();
          userStore.syncFromAuth(result.user);
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const detail = error?.message || error?.response?.data?.detail || error?.response?.data?.data?.error?.message || 'Administrative authentication failed. Access denied.';
          return { success: false, error: detail };
        }
      },

      register: async (name: string, email: string, password?: string) => {
        set({ isLoading: true });
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/register', { name, email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          // New registered user starts with student role and un-onboarded
          result.user.role = 'student';
          result.user.onboarding_completed = false;

          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = useUserStore.getState();
          userStore.resetProfile();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();

          // Dispatch welcome notification email via Spring Boot institutional service
          api.post('/api/institutional/notifications/welcome-email', {
            userId: result.user.id,
            userName: result.user.name,
            userEmail: result.user.email,
          }).catch(() => {});

          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: error instanceof Error ? error.message : 'Unable to create account.' };
        }
      },

      forgotPassword: async (email: string) => {
        set({ isLoading: true });
        try {
          await api.post('/api/auth/forgot-password', { email });
          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: error instanceof Error ? error.message : 'Unable to send reset link.' };
        }
      },

      resetPassword: async (newPass: string) => {
        set({ isLoading: true });
        if (newPass.length < 8) {
          set({ isLoading: false });
          return { success: false, error: 'Password must contain at least 8 characters.' };
        }
        const token = new URLSearchParams(window.location.search).get('token');
        if (!token) {
          set({ isLoading: false });
          return { success: false, error: 'This reset link is missing its token.' };
        }
        try {
          await api.post('/api/auth/reset-password', { token, password: newPass });
          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: error instanceof Error ? error.message : 'Unable to reset password.' };
        }
      },

      logout: () => {
        localStorage.removeItem('placement_os_token');
        localStorage.removeItem('career_os_auth');
        localStorage.removeItem('career_os_user');
        localStorage.removeItem('placementos_notifications');
        localStorage.removeItem('career_os_journey');
        localStorage.removeItem('onboarding_completed');
        try {
          // Clear all user-specific onboarding cache so candidate starts from process 1 upon login
          Object.keys(localStorage).forEach((key) => {
            if (key.includes('onboarding') || key.includes('career_os')) {
              localStorage.removeItem(key);
            }
          });
        } catch {
          // Ignore storage access errors
        }
        set({ isAuthenticated: false, user: null, isLoading: false });
        useUserStore.getState().resetProfile();
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
        if (user) {
          useUserStore.getState().syncFromAuth(user);
          void useUserStore.getState().fetchProfileFromBackend();
        }
      },
    }),
    {
      name: 'career_os_auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
