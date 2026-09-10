/**
 * Placement OS Global Domain Type Definitions Barrel
 */

export * from './user';
export * from './assessment';
export * from './coding';
export * from './interview';
export * from './company';
export * from './resume';
export * from './analytics';
export * from './roadmap';
export * from './mentor';
export * from './skills';
export * from './recommendations';
export * from './reassessment';

export type PlacementReadinessScore = number;

export interface CandidateProfile {
  id: string;
  name: string;
  email: string;
  targetTier: 'Tier-1' | 'Tier-2' | 'Tier-3' | 'Product' | 'FinTech';
  readinessScore: PlacementReadinessScore;
}
