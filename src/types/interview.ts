/**
 * Interview Practice and Behavioral Telemetry Domain Types
 */

export type InterviewCategory = 'HR' | 'Technical' | 'Behavioral' | 'Managerial';
export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface InterviewQuestion {
  id: number;
  question: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  company: string;
  durationSeconds: number;
  keyPoints: string[];
  sampleAnswer: string;
  context?: string;
  expectedStarFramework?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
}

export interface InterviewCritiqueScore {
  clarity: number; // 0 - 10
  depth: number; // 0 - 10
  structure: number; // 0 - 10
  vocalConfidence?: number; // 0 - 10
  feedback: string[];
}

export interface SoftSkillRadarItem {
  subject: string;
  score: number;
  fullMark: number;
  baseline: number;
}

export interface SoftSkillDetail {
  name: string;
  score: number;
  level: string;
  color: string;
  description: string;
  strength: string;
  opportunity: string;
  exercise: string;
}
