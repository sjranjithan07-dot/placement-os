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
  setTargetCompany: (company: string) => void;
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

export const createBlankProfile = (): UserProfile => ({
  id: '',
  name: '',
  email: '',
  avatarUrl: '',
  plan: 'free',
  college: '',
  degree: '',
  branch: '',
  graduationYear: '2026',
  cgpa: '',
  targetRole: '',
  targetTier: 'Tier-1',
  targetCompanies: [],
  scores: {
    readiness: 0,
    codingScore: 0,
    systemDesignScore: 0,
    interviewScore: 0,
    aptitudeScore: 0,
    softSkillsScore: 0,
  },
  skills: {
    technical: [],
    coreCS: [],
    tools: [],
    coreLanguages: [],
    dsa: [],
    csFundamentals: [],
    frameworks: [],
    cloudDevOps: [],
    softSkills: [],
  },
  experience: [],
  projects: [],
  education: [],
  achievements: [],
  streakDays: 0,
  lastActive: new Date().toISOString(),
  readiness: 0,
  onboarding_completed: false,
});

export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      profile: createBlankProfile(),
      targetRole: '',
      targetCompanies: [],
      skills: createBlankProfile().skills,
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

      setTargetCompany: (company) => {
        set((state) => ({
          profile: {
            ...state.profile,
            targetCompany: company,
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
        const blank = createBlankProfile();
        set({
          profile: blank,
          targetRole: '',
          targetCompanies: [],
          skills: blank.skills,
          isProfileLoaded: false,
        });
        localStorage.removeItem('career_os_user');
      },

      syncFromAuth: (authUser) => {
        set((state) => {
          // If switching to a different user, start with fresh profile for this user
          const isDifferentUser = state.profile.id && state.profile.id !== authUser.id;
          const base = isDifferentUser ? createBlankProfile() : state.profile;
          return {
            profile: {
              ...base,
              id: authUser.id,
              name: authUser.name,
              email: authUser.email,
            },
          };
        });
      },

      fetchProfileFromBackend: async () => {
        try {
          const res = await api.get<UserProfile>('/api/profile');
          const remote = res.data;
          const rawSkills = (remote as any)?.skills;
          const currentSkills = get().skills;
          let safeSkills: SkillCategoryGroup = currentSkills;
          if (Array.isArray(rawSkills)) {
            safeSkills = {
              ...currentSkills,
              technical: rawSkills,
            };
          } else if (rawSkills && typeof rawSkills === 'object') {
            safeSkills = {
              ...currentSkills,
              ...rawSkills,
            };
          }

          set((state) => ({
            isProfileLoaded: true,
            skills: safeSkills,
            profile: {
              ...state.profile,
              ...remote,
              skills: safeSkills,
              onboarding_completed: Boolean((remote as any)?.onboarding_completed),
              onboarding_step: (remote as any)?.onboarding_step ?? state.profile.onboarding_step,
              targetCompany: (remote as any)?.targetCompany || state.profile.targetCompany,
              targetCompanies: (remote as any)?.targetCompanies?.length
                ? (remote as any).targetCompanies
                : state.profile.targetCompanies,
              scores: (remote as any)?.scores ?? state.profile.scores,
            },
            targetRole: (remote as any)?.targetRole || state.targetRole,
            targetCompanies: (remote as any)?.targetCompanies?.length
              ? (remote as any).targetCompanies
              : state.targetCompanies,
          }));
        } catch {
          set({ isProfileLoaded: true });
        }
      },

      saveProfileToBackend: async (updates: Partial<UserProfile>) => {
        try {
          const res = await api.put<UserProfile>('/api/profile', updates);
          const saved = res.data;
          const rawSkills = (saved as any)?.skills;
          const currentSkills = get().skills;
          let safeSkills: SkillCategoryGroup = currentSkills;
          if (Array.isArray(rawSkills)) {
            safeSkills = {
              ...currentSkills,
              technical: rawSkills,
            };
          } else if (rawSkills && typeof rawSkills === 'object') {
            safeSkills = {
              ...currentSkills,
              ...rawSkills,
            };
          }

          set((state) => ({
            skills: safeSkills,
            profile: {
              ...state.profile,
              ...saved,
              skills: safeSkills,
              targetCompany: (saved as any)?.targetCompany || state.profile.targetCompany,
              targetCompanies: (saved as any)?.targetCompanies?.length
                ? (saved as any).targetCompanies
                : state.profile.targetCompanies,
              onboarding_step: (saved as any)?.onboarding_step ?? state.profile.onboarding_step,
            },
            targetRole: (saved as any)?.targetRole || state.targetRole,
            targetCompanies: (saved as any)?.targetCompanies?.length
              ? (saved as any).targetCompanies
              : state.targetCompanies,
          }));
        } catch (e) {
          console.error('Failed to save profile to backend:', e);
        }
      },

      upgradeToPro: async () => {
        set((state) => ({
          profile: {
            ...state.profile,
            plan: 'pro',
            planExpiresAt: new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000).toISOString(),
          },
        }));
      },
    }),
    {
      name: 'career_os_user',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
