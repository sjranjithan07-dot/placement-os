/**
 * Company Placement and Recruiter Domain Types
 */

export type CompanyTier = 'TIER_1' | 'TIER_2' | 'TIER_3' | 'Tier-1 Product' | 'High Growth' | 'Enterprise';
export type CompanyType = 'Product' | 'Service' | 'GCC / Finance' | 'Startup' | 'Other';
export type BlueprintConfidence = 'High' | 'Medium' | 'Low';
export type ResearchStatus = 'Verified' | 'Partially researched' | 'Needs verification';
export type CompanyDifficulty = 'Hard' | 'Medium' | 'Moderate' | 'Advanced' | 'Intermediate' | 'Foundational';

export interface CompanyRound {
  roundNumber: number;
  name: string;
  type: 'OA' | 'Technical' | 'System Design' | 'Behavioral' | 'HR' | string;
  durationMinutes: number;
  description: string;
  keyTopics: string[];
}

export interface CompanyCompensation {
  total_ctc?: string;
  fixed_salary?: string;
  variable_bonus?: string;
  stock_esops?: string;
  currency?: string;
  is_disclosed?: boolean;
}

export interface HiringTrack {
  track_name: string;
  compensation: string;
  focus: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  role: string;
  tier: CompanyTier;
  company_type?: CompanyType;
  blueprint_confidence?: BlueprintConfidence;
  research_status?: ResearchStatus;
  research_date?: string | null;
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
  compensation?: CompanyCompensation | null;
  unresolved_conflicts?: string | null;
  hiring_tracks?: HiringTrack[];
  evaluation_weights?: Record<string, number>;
  rounds?: CompanyRound[];
}

export interface BackendJobRole {
  id: string;
  name?: string;
  role_name?: string;
  hiring_program?: string;
  difficulty_level?: string;
  required_skills?: string[];
  requirements?: string[];
  eligibility?: string;
  location?: string;
}

export interface BackendHiringRound {
  id: string;
  order?: number;
  round_order?: number;
  name?: string;
  round_name?: string;
  type?: string;
  round_type?: string;
  description?: string;
  round_description?: string;
  topics?: string[];
  duration_minutes?: number;
  source_url?: string;
  last_verified_at?: string;
  applicable_hiring_program?: string;
}

export interface BackendCompany {
  id: string;
  name: string;
  tier: 'TIER_1' | 'TIER_2' | 'TIER_3' | string;
  company_type: CompanyType;
  blueprint_confidence: BlueprintConfidence;
  research_status: ResearchStatus;
  research_date?: string | null;
  official_career_url: string;
  official_careers_url?: string;
  description?: string;
  last_verified_at?: string;
  source_url?: string;
  data_notice?: string;
  compensation?: CompanyCompensation | null;
  unresolved_conflicts?: string | null;
  evaluation_weights?: Record<string, number>;
  hiring_tracks?: HiringTrack[];
  roles: BackendJobRole[];
  rounds?: BackendHiringRound[];
  sample_questions?: any[];
}
