/**
 * Analytics and Historical Telemetry Domain Types
 */

export interface ProgressionDataPoint {
  day: string;
  aptitude: number;
  coding: number;
  interview: number;
}

export interface SkillDistributionPoint {
  subject: string;
  score: number;
  fullMark: number;
}

export interface PracticeActivityEntry {
  date: string;
  problems: number;
  interviews: number;
  hours: number;
}

export interface AnalyticsKPIs {
  readinessIndex: number;
  growth30d: string;
  problemsSolvedTotal: number;
  problemsSolvedBreakdown: {
    easy: number;
    medium: number;
    hard: number;
  };
  mockInterviewsCompleted: number;
  mockAvgScore: number;
  studyStreakDays: number;
  avgDailyHours: number;
  peakDailyProblems: number;
}
