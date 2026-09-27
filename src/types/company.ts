/**
 * Company Placement and Recruiter Domain Types
 */

export type CompanyTier = 'Tier-1 Product' | 'High Growth' | 'Enterprise';
export type CompanyDifficulty = 'Hard' | 'Medium' | 'Moderate';

export interface CompanyRound {
  roundNumber: number;
  name: string;
  type: 'OA' | 'Technical' | 'System Design' | 'Behavioral' | 'HR';
  durationMinutes: number;
  description: string;
  keyTopics: string[];
}

export interface CompanyProfile {
  id: string;
  name: string;
  role: string;
  tier: CompanyTier;
  difficulty: CompanyDifficulty;
  about: string;
  readiness: number; // 0 - 100
  aptitude: number; // 0 - 100
  coding: number; // 0 - 100
  interview: number; // 0 - 100
  resume: number; // 0 - 100
  commonTopics: string[];
  interviewPattern: string[];
  logoBg: string;
  logoLetter: string;
  hiringSeason: string;
  avgPackage: string;
  rounds?: CompanyRound[];
}
