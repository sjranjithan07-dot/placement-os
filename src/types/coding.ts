/**
 * Coding Practice and Algorithmic Challenge Domain Types
 */

export type CodingDifficulty = 'Easy' | 'Medium' | 'Hard';
export type CodingStatus = 'Solved' | 'In Progress' | 'Unsolved';

export interface CodingTestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
}

export interface CodingStarterCode {
  typescript?: string;
  python?: string;
  cpp?: string;
  java?: string;
  javascript?: string;
}

export interface CodingProblem {
  id: number;
  title: string;
  difficulty: CodingDifficulty;
  topic: string;
  companies: string[];
  acceptance: string;
  status: CodingStatus;
  languages: string[];
  description: string;
  starterCode?: CodingStarterCode;
  sampleTestCases?: CodingTestCase[];
  totalHiddenCases?: number;
}

export interface TopicStatBreakdown {
  name: string;
  easy: number;
  medium: number;
  hard: number;
  total: number;
  solvedCount?: number;
}

export interface CodingFilters {
  topic: string;
  difficulty: string;
  company: string;
  language: string;
  status: string;
  searchQuery: string;
}
