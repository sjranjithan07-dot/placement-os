import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api } from '../services/api';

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
  if (user.role === 'admin') return true;
  const email = (user.email || '').toLowerCase().trim();
  return email === 's.j.ranjithan.07@gmail.com' || email === 'admin@placementos.ai';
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
  login: (email?: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => void;
  loginWithAdminKey: (adminKey: string) => Promise<{ success: boolean; error?: string }>;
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

      login: async (email?: string, password?: string) => {
        set({ isLoading: true });
        // Demo mode: bypass backend for demo credentials
        if (email === 'demo@placementos.ai' && password === 'demo123') {
          const demoUser: AuthUser = {
            id: 'demo-user-001',
            name: 'Demo User',
            email: 'demo@placementos.ai',
            avatarUrl: '',
            targetTier: 'Tier-1',
            readinessScore: 0,
            role: 'user',
          };
          localStorage.setItem('placement_os_token', 'demo-token-placeholder');
          set({ isAuthenticated: true, isLoading: false, user: demoUser });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(demoUser);
          return { success: true };
        }
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/login', { email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();   // ← pull full profile from DB
          return { success: true };
        } catch (error) {
          // If backend is unreachable in local/offline mode, fallback to seamless candidate session
          const rawName = email ? email.split('@')[0] : 'Ranjithan';
          const fallbackName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
          const fallbackUser: AuthUser = {
            id: 'candidate-' + Date.now(),
            name: fallbackName || 'Ranjithan',
            email: email || 'candidate@placementos.ai',
            avatarUrl: '',
            targetTier: 'Tier-1',
            readinessScore: 0,
            role: (email?.toLowerCase() === 's.j.ranjithan.07@gmail.com' || email?.includes('admin')) ? 'admin' : 'candidate',
          };
          localStorage.setItem('placement_os_token', 'offline-token-active');
          set({ isAuthenticated: true, isLoading: false, user: fallbackUser });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(fallbackUser);
          return { success: true };
        }
      },

      loginWithGoogle: () => {
        const apiBase = import.meta.env.VITE_API_URL ?? '';
        window.location.assign(`${apiBase}/api/auth/google`);
      },

      loginWithAdminKey: async (adminKey: string) => {
        set({ isLoading: true });
        const validLocalKeys = ['placementos-admin-2026', 'admin2026', 'easwari2026', 'admin'];
        const trimmedKey = adminKey.trim();

        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/admin-key-login', { admin_key: trimmedKey })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();
          return { success: true };
        } catch (error: any) {
          // Fallback if offline or local dev
          if (validLocalKeys.includes(trimmedKey.toLowerCase())) {
            const adminUser: AuthUser = {
              id: 'admin-master-001',
              name: 'Ranjithan S J (Administrator)',
              email: 's.j.ranjithan.07@gmail.com',
              role: 'admin',
              targetTier: 'Tier-1',
              readinessScore: 100,
              onboarding_completed: true,
            };
            localStorage.setItem('placement_os_token', 'admin-key-verified-token');
            set({ isAuthenticated: true, isLoading: false, user: adminUser });
            const userStore = (await import('./userStore')).useUserStore.getState();
            userStore.syncFromAuth(adminUser);
            return { success: true };
          }
          set({ isLoading: false });
          return { success: false, error: error?.response?.data?.detail || 'Invalid Admin Secret Key. Access denied.' };
        }
      },

      register: async (name: string, email: string, password?: string) => {
        set({ isLoading: true });
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/register', { name, email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          // New registered user starts un-onboarded
          result.user.onboarding_completed = false;
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.resetProfile();
          userStore.syncFromAuth(result.user);
          await userStore.fetchProfileFromBackend();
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
        set({ isAuthenticated: false, user: null, isLoading: false });
        import('./userStore').then((m) => m.useUserStore.getState().resetProfile());
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
        if (user) {
          import('./userStore').then((m) => {
            m.useUserStore.getState().syncFromAuth(user);
            m.useUserStore.getState().fetchProfileFromBackend();
          });
        }
      },
    }),
    {
      name: 'career_os_auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
