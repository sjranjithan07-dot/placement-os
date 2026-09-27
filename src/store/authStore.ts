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
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  login: (email?: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => void;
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
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/login', { email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(result.user);
          userStore.fetchProfileFromBackend();   // ← pull full profile from DB
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: error instanceof Error ? error.message : 'Unable to sign in.' };
        }
      },

      loginWithGoogle: () => {
        const apiBase = import.meta.env.VITE_API_URL ?? '';
        window.location.assign(`${apiBase}/api/auth/google`);
      },

      register: async (name: string, email: string, password?: string) => {
        set({ isLoading: true });
        try {
          const result = (await api.post<{ user: AuthUser; token: string }>('/api/auth/register', { name, email, password })).data;
          localStorage.setItem('placement_os_token', result.token);
          set({ isAuthenticated: true, isLoading: false, user: result.user });
          const userStore = (await import('./userStore')).useUserStore.getState();
          userStore.syncFromAuth(result.user);
          userStore.fetchProfileFromBackend();   // ← pull fresh profile from DB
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
        set({ isAuthenticated: false, user: null, isLoading: false });
        import('./userStore').then((m) => m.useUserStore.getState().resetProfile());
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },
    }),
    {
      name: 'career_os_auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
