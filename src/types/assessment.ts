/**
 * Aptitude and General Assessment Domain Types
 */

export type AptitudeCategoryType = 'Quantitative' | 'Logical' | 'Verbal' | 'Core CS';

export interface AptitudeOption {
  id: string;
  text: string;
}

export interface AptitudeQuestion {
  id: number;
  category: AptitudeCategoryType;
  subtopic: string;
  question: string;
  options: AptitudeOption[];
  correctOptionId: string;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeEstimateSeconds: number;
  companyTags: string[];
}

export interface AptitudeTopicSummary {
  category: AptitudeCategoryType;
  totalQuestions: number;
  accuracy: number;
  avgSpeedSeconds: number;
  benchmarkScore: number;
}

export interface AssessmentResult {
  id: string;
  type: 'Aptitude' | 'Coding' | 'Interview' | 'Composite';
  score: number; // 0 - 100
  totalQuestions: number;
  correctCount: number;
  timeSpentSeconds: number;
  percentile: number;
  date: string;
  strengths: string[];
  weaknesses: string[];
}
