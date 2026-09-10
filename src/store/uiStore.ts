import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AppTheme = 'dark-pro' | 'midnight' | 'cyberpunk';

export interface UIStoreState {
  sidebarOpen: boolean;
  theme: AppTheme;
  mobileNavOpen: boolean;
  reducedMotion: boolean;

  // Actions
  setSidebarOpen: (sidebarOpen: boolean) => void;
  toggleSidebar: () => void;
  setTheme: (theme: AppTheme) => void;
  setMobileNavOpen: (mobileNavOpen: boolean) => void;
  toggleMobileNav: () => void;
  setReducedMotion: (reducedMotion: boolean) => void;
}

export const useUIStore = create<UIStoreState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'dark-pro',
      mobileNavOpen: false,
      reducedMotion: false,

      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setTheme: (theme) => set({ theme }),

      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),

      toggleMobileNav: () => set((state) => ({ mobileNavOpen: !state.mobileNavOpen })),

      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
    }),
    {
      name: 'career_os_ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        theme: state.theme,
        reducedMotion: state.reducedMotion,
      }),
    }
  )
);
