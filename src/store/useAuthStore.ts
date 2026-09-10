import { create } from 'zustand';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  targetTier: string;
  readinessScore: number;
  avatar?: string;
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean }>;
  register: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (newPass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: 'cand-001',
    name: 'Rohith Kumar',
    email: 'rohith@example.com',
    targetTier: 'Tier-1 High Frequency',
    readinessScore: 87,
  },
  isAuthenticated: true,
  isLoading: false,

  login: async (email: string, _pass: string) => {
    set({ isLoading: true });
    await new Promise((res) => setTimeout(res, 750)); // Simulated mock latency

    if (!email || !email.includes('@')) {
      set({ isLoading: false });
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const userName = email.split('@')[0];
    const formattedName = userName.charAt(0).toUpperCase() + userName.slice(1);

    set({
      isLoading: false,
      isAuthenticated: true,
      user: {
        id: 'cand-' + Math.random().toString(36).substring(2, 7),
        name: formattedName || 'Candidate',
        email: email,
        targetTier: 'Tier-1 High Frequency',
        readinessScore: 87,
      },
    });

    return { success: true };
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });
    await new Promise((res) => setTimeout(res, 900));

    set({
      isLoading: false,
      isAuthenticated: true,
      user: {
        id: 'google-cand-99',
        name: 'Rohith Kumar',
        email: 'rohith.kumar@gmail.com',
        targetTier: 'Tier-1 High Frequency',
        readinessScore: 87,
      },
    });

    return { success: true };
  },

  register: async (name: string, email: string, _pass: string) => {
    set({ isLoading: true });
    await new Promise((res) => setTimeout(res, 850));

    if (!name.trim()) {
      set({ isLoading: false });
      return { success: false, error: 'Name cannot be empty.' };
    }

    if (!email || !email.includes('@')) {
      set({ isLoading: false });
      return { success: false, error: 'Please provide a valid email.' };
    }

    set({
      isLoading: false,
      isAuthenticated: true,
      user: {
        id: 'cand-' + Math.random().toString(36).substring(2, 7),
        name: name.trim(),
        email: email,
        targetTier: 'Tier-1 High Frequency',
        readinessScore: 75,
      },
    });

    return { success: true };
  },

  forgotPassword: async (email: string) => {
    set({ isLoading: true });
    await new Promise((res) => setTimeout(res, 750));

    if (!email || !email.includes('@')) {
      set({ isLoading: false });
      return { success: false, error: 'Please provide a valid registered email.' };
    }

    set({ isLoading: false });
    return { success: true };
  },

  resetPassword: async (newPass: string) => {
    set({ isLoading: true });
    await new Promise((res) => setTimeout(res, 750));

    if (newPass.length < 6) {
      set({ isLoading: false });
      return { success: false, error: 'Password must contain at least 6 characters.' };
    }

    set({ isLoading: false });
    return { success: true };
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
    });
  },
}));

export default useAuthStore;
