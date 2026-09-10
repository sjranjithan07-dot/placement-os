export type QualitativeLevel = 'Strong' | 'Good' | 'Developing' | 'Needs Improvement';

export interface EvidenceItem {
  label: string;
  status: 'good' | 'moderate' | 'needs_improvement';
  detail: string;
}

export interface SkillProfileItem {
  id: string;
  name: string;
  score: number;
  level: QualitativeLevel;
  benchmarkScore: number;
  evidence: EvidenceItem[];
  recommendation: string;
  category: 'Technical' | 'Analytical' | 'Communication' | 'Asset';
}

export interface SkillGap {
  id: string;
  skillName: string;
  category: string;
  currentScore: number;
  targetScore: number;
  gap: number;
  priority: 'High' | 'Medium' | 'Low';
  evidence: string[];
  recommendation: string;
  practiceTopics: string[];
  practiceRoute: string;
  practiceCta: string;
}
