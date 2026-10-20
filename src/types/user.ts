/**
 * Candidate Profile and User Domain Types
 */

export interface SkillCategoryGroup {
  technical: string[];
  coreCS: string[];
  tools: string[];
  coreLanguages?: string[];
  dsa?: string[];
  csFundamentals?: string[];
  frameworks?: string[];
  cloudDevOps?: string[];
  softSkills?: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  highlights?: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  stack: string[];
  description: string;
  metrics?: string;
  link?: string;
  githubUrl?: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  score: string;
  location?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  year: string;
  badge: string;
}

export interface UserPlacementScores {
  readiness: number; // e.g. 78%
  resumeScore?: number; // e.g. 86%
  systemDesignScore?: number;
  codingScore: number; // e.g. 74%
  interviewScore: number; // e.g. 71%
  aptitudeScore: number; // e.g. 88%
  softSkillsScore: number; // e.g. 83%
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  plan: 'free' | 'pro';
  planExpiresAt?: string;
  college: string;
  degree: string;
  branch?: string;
  graduationYear: string;
  cgpa?: string;
  targetRole: string;
  targetTier: 'Tier-1' | 'Tier-2' | 'Tier-3' | 'Product' | 'FinTech';
  targetCompanies: string[];
  scores: UserPlacementScores;
  skills: SkillCategoryGroup;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  streakDays: number;
  lastActive: string;
  readiness?: number;
  onboarding_step?: number;
  onboarding_completed?: boolean;
  phone?: string;
  department?: string;
  studyYear?: string;
  careerGoal?: string;
  targetCompany?: string;
  preferredLanguage?: string;
  experienceLevel?: string;
  projectName?: string;
  projectDesc?: string;
  projectTech?: string;
  githubRepo?: string;
  resumeFile?: string;
  interviewType?: string;
  difficultyLevel?: string;
  dailyPrepTime?: string;
  mainGoal?: string;
  github?: string;
  leetcode?: string;
  linkedin?: string;
  codeforces?: string;
}
