export interface SkillComparisonItem {
  id: string;
  name: string;
  category: string;
  initialScore: number;
  currentScore: number;
  delta: number;
  status: 'improved' | 'steady' | 'needs_work';
}

export interface ReassessmentHistoryPoint {
  assessmentDate: string;
  label: string;
  readiness: number;
  coding: number;
  communication: number;
  aptitude: number;
}

export interface ReassessmentData {
  initialReadiness: number;
  currentReadiness: number;
  readinessImprovement: number;
  initialDate: string;
  currentDate: string;
  daysBetween: number;
  totalDrillsCompleted: number;
  skills: SkillComparisonItem[];
  history: ReassessmentHistoryPoint[];
  nextReassessmentDate: string;
}
