import { UserProfile } from '../types/user';

/**
 * BLANK_USER: the zero-state template for a brand-new user.
 * The app fills in real data (name, email) from the auth store after login.
 * Old "Akilan" demo data has been removed so every new account starts fresh.
 */
export const MOCK_USER: UserProfile = {
  id: '',
  name: '',
  email: '',
  avatarUrl: '',
  plan: 'free',
  college: '',
  degree: '',
  graduationYear: '',
  targetRole: 'Software Engineer',
  targetTier: 'Tier-1',
  targetCompanies: [],
  scores: {
    readiness: 0,
    resumeScore: 0,
    codingScore: 0,
    interviewScore: 0,
    aptitudeScore: 0,
    softSkillsScore: 0,
  },
  skills: {
    technical: [],
    coreCS: [],
    tools: [],
  },
  experience: [],
  projects: [],
  education: [],
  achievements: [],
  streakDays: 0,
  lastActive: 'Just joined',
};
