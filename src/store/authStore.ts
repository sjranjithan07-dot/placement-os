import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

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
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (newPass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: true,
      user: {
        id: 'usr_akilan_2026',
        name: 'Akilan',
        email: 'akilan.tech@placement.edu',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        targetTier: 'Tier-1 High Frequency',
        readinessScore: 78,
        role: 'Candidate',
      },
      isLoading: false,

      login: async (email?: string, _password?: string) => {
        set({ isLoading: true });
        await new Promise((resolve) => setTimeout(resolve, 500));

        const userEmail = email || 'akilan.tech@placement.edu';
        const userName = userEmail.includes('@') ? userEmail.split('@')[0] : 'Akilan';
        const capitalizedName = userName.charAt(0).toUpperCase() + userName.slice(1);

        set({
          isAuthenticated: true,
          isLoading: false,
          user: {
            id: 'usr_' + Math.random().toString(36).substring(2, 8),
            name: capitalizedName,
            email: userEmail,
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            targetTier: 'Tier-1 High Frequency',
            readinessScore: 78,
            role: 'Candidate',
          },
        });

        return { success: true };
      },

      loginWithGoogle: async () => {
        set({ isLoading: true });
        await new Promise((resolve) => setTimeout(resolve, 600));

        set({
          isAuthenticated: true,
          isLoading: false,
          user: {
            id: 'usr_google_akilan',
            name: 'Akilan',
            email: 'akilan.tech@placement.edu',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            targetTier: 'Tier-1 High Frequency',
            readinessScore: 78,
            role: 'Candidate',
          },
        });

        return { success: true };
      },

      register: async (name: string, email: string, _pass?: string) => {
        set({ isLoading: true });
        await new Promise((resolve) => setTimeout(resolve, 600));

        if (!name.trim()) {
          set({ isLoading: false });
          return { success: false, error: 'Name cannot be empty.' };
        }

        if (!email || !email.includes('@')) {
          set({ isLoading: false });
          return { success: false, error: 'Please provide a valid email.' };
        }

        set({
          isAuthenticated: true,
          isLoading: false,
          user: {
            id: 'usr_' + Math.random().toString(36).substring(2, 8),
            name: name.trim(),
            email: email.trim(),
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            targetTier: 'Tier-1 High Frequency',
            readinessScore: 75,
            role: 'Candidate',
          },
        });

        return { success: true };
      },

      forgotPassword: async (email: string) => {
        set({ isLoading: true });
        await new Promise((resolve) => setTimeout(resolve, 500));

        if (!email || !email.includes('@')) {
          set({ isLoading: false });
          return { success: false, error: 'Please provide a valid registered email.' };
        }

        set({ isLoading: false });
        return { success: true };
      },

      resetPassword: async (newPass: string) => {
        set({ isLoading: true });
        await new Promise((resolve) => setTimeout(resolve, 500));

        if (newPass.length < 6) {
          set({ isLoading: false });
          return { success: false, error: 'Password must contain at least 6 characters.' };
        }

        set({ isLoading: false });
        return { success: true };
      },

      logout: () => {
        set({
          isAuthenticated: false,
          user: null,
          isLoading: false,
        });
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
