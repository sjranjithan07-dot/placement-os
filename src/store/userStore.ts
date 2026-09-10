import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProfile, SkillCategoryGroup } from '../types/user';
import { MOCK_USER } from '../data/user';

export interface UserStoreState {
  profile: UserProfile;
  targetRole: string;
  targetCompanies: string[];
  skills: SkillCategoryGroup;

  // Actions
  updateProfile: (updates: Partial<UserProfile>) => void;
  setTargetRole: (role: string) => void;
  setTargetCompanies: (companies: string[]) => void;
  addSkill: (category: keyof SkillCategoryGroup, skill: string) => void;
  removeSkill: (category: keyof SkillCategoryGroup, skill: string) => void;
  resetProfile: () => void;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      profile: MOCK_USER,
      targetRole: MOCK_USER.targetRole,
      targetCompanies: MOCK_USER.targetCompanies,
      skills: MOCK_USER.skills,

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
        set({
          profile: MOCK_USER,
          targetRole: MOCK_USER.targetRole,
          targetCompanies: MOCK_USER.targetCompanies,
          skills: MOCK_USER.skills,
        });
      },
    }),
    {
      name: 'career_os_user',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
