import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProfile, SkillCategoryGroup } from '../types/user';
import { MOCK_USER } from '../data/user';
import api from '../services/api';

export interface UserStoreState {
  profile: UserProfile;
  targetRole: string;
  targetCompanies: string[];
  skills: SkillCategoryGroup;
  isProfileLoaded: boolean;

  // Actions
  updateProfile: (updates: Partial<UserProfile>) => void;
  setTargetRole: (role: string) => void;
  setTargetCompanies: (companies: string[]) => void;
  addSkill: (category: keyof SkillCategoryGroup, skill: string) => void;
  removeSkill: (category: keyof SkillCategoryGroup, skill: string) => void;
  resetProfile: () => void;
  upgradeToPro: () => void;
  /** Sync real name/email from auth store after login */
  syncFromAuth: (authUser: { id: string; name: string; email: string }) => void;
  /** Fetch full profile from backend and merge into store */
  fetchProfileFromBackend: () => Promise<void>;
  /** Save profile to backend */
  saveProfileToBackend: (updates: Partial<UserProfile>) => Promise<void>;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      profile: MOCK_USER,
      targetRole: MOCK_USER.targetRole,
      targetCompanies: MOCK_USER.targetCompanies,
      skills: MOCK_USER.skills,
      isProfileLoaded: false,

      updateProfile: (updates) => {
        set((state) => {
          const updatedProfile = {
            ...state.profile,
            ...updates,
          };
          return {
            profile: updatedProfile,
            targetRole: updates.targetRole ?? state.targetRole,
            targetCompanies: updates.targetCompanies ?? state.targetCompanies,
            skills: updates.skills ?? state.skills,
          };
        });
      },

      setTargetRole: (role) => {
        set((state) => ({
          targetRole: role,
          profile: {
            ...state.profile,
            targetRole: role,
          },
        }));
      },

      setTargetCompanies: (companies) => {
        set((state) => ({
          targetCompanies: companies,
          profile: {
            ...state.profile,
            targetCompanies: companies,
          },
        }));
      },

      addSkill: (category, skill) => {
        const trimmed = skill.trim();
        if (!trimmed) return;
        set((state) => {
          const currentList = state.skills[category] || [];
          if (currentList.includes(trimmed)) return state;

          const updatedCategoryList = [...currentList, trimmed];
          const updatedSkills: SkillCategoryGroup = {
            ...state.skills,
            [category]: updatedCategoryList,
          };

          return {
            skills: updatedSkills,
            profile: {
              ...state.profile,
              skills: updatedSkills,
            },
          };
        });
      },

      removeSkill: (category, skill) => {
        set((state) => {
          const currentList = state.skills[category] || [];
          const updatedCategoryList = currentList.filter((s) => s !== skill);
          const updatedSkills: SkillCategoryGroup = {
            ...state.skills,
            [category]: updatedCategoryList,
          };

          return {
            skills: updatedSkills,
            profile: {
              ...state.profile,
              skills: updatedSkills,
            },
          };
        });
      },

      resetProfile: () => {
        const blank = { ...MOCK_USER };
        set({
          profile: blank,
          targetRole: blank.targetRole,
          targetCompanies: blank.targetCompanies,
          skills: blank.skills,
        });
        // Wipe persisted key so the old user's data is gone completely
        localStorage.removeItem('career_os_user');
      },

      syncFromAuth: (authUser) => {
        set((state) => ({
          profile: {
            ...state.profile,
            id: authUser.id,
            name: authUser.name,
            email: authUser.email,
          },
        }));
      },

      fetchProfileFromBackend: async () => {
        try {
          const res = await api.get<UserProfile>('/api/profile');
          const remote = res.data;
          set((state) => ({
            isProfileLoaded: true,
            profile: {
              ...state.profile,
              ...remote,
              // keep local scores until backend provides them
              scores: (remote as any).scores ?? state.profile.scores,
            },
            targetRole: (remote as any).targetRole || state.targetRole,
            targetCompanies: (remote as any).targetCompanies?.length
              ? (remote as any).targetCompanies
              : state.targetCompanies,
          }));
        } catch {
          // silently fall back to local store — user not logged in or network issue
          set({ isProfileLoaded: true });
        }
      },

      saveProfileToBackend: async (updates: Partial<UserProfile>) => {
        try {
          const res = await api.put<UserProfile>('/api/profile', updates);
          const saved = res.data;
          set((state) => ({
            profile: { ...state.profile, ...saved },
            targetRole: (saved as any).targetRole || state.targetRole,
            targetCompanies: (saved as any).targetCompanies?.length
              ? (saved as any).targetCompanies
              : state.targetCompanies,
          }));
        } catch (e) {
          console.error('Failed to save profile to backend:', e);
        }
      },

      upgradeToPro: async () => {
        // Backend persistent update & payment ledger recording
        try {
          const res = await api.post<{ expires_at: string }>('/payments/verify', { amount: 1499.00, status: 'success' });
          const expiresAt = res.data.expires_at;
          set((state) => ({
            profile: {
              ...state.profile,
              plan: 'pro',
              planExpiresAt: expiresAt || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            },
          }));
        } catch (error) {
          // Fallback: optimistic local-only update
          console.error("Failed to upgrade to pro in backend:", error);
          set((state) => ({
            profile: {
              ...state.profile,
              plan: 'pro',
              planExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            },
          }));
        }
      },
    }),
    {
      name: 'career_os_user',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
