import {
  ProgressionDataPoint,
  SkillDistributionPoint,
  PracticeActivityEntry,
  AnalyticsKPIs,
} from '../types/analytics';

export const MOCK_PROGRESSION_30_DAYS: ProgressionDataPoint[] = [
  { day: 'Day 1', aptitude: 62, coding: 54, interview: 50 },
  { day: 'Day 5', aptitude: 66, coding: 58, interview: 55 },
  { day: 'Day 10', aptitude: 72, coding: 64, interview: 61 },
  { day: 'Day 15', aptitude: 76, coding: 69, interview: 66 },
  { day: 'Day 20', aptitude: 81, coding: 74, interview: 71 },
  { day: 'Day 25', aptitude: 85, coding: 79, interview: 76 },
  { day: 'Day 30', aptitude: 89, coding: 84, interview: 82 },
];

export const MOCK_SKILL_DISTRIBUTION: SkillDistributionPoint[] = [
  { subject: 'DSA & Algorithms', score: 86, fullMark: 100 },
  { subject: 'System Design', score: 74, fullMark: 100 },
  { subject: 'Core CS (OS/DBMS)', score: 88, fullMark: 100 },
  { subject: 'Aptitude & Logic', score: 91, fullMark: 100 },
  { subject: 'Behavioral / STAR', score: 82, fullMark: 100 },
  { subject: 'Frontend & Architecture', score: 94, fullMark: 100 },
];

export const MOCK_PRACTICE_ACTIVITY: PracticeActivityEntry[] = [
  { date: 'Aug 10', problems: 4, interviews: 1, hours: 2.5 },
  { date: 'Aug 13', problems: 6, interviews: 0, hours: 3.0 },
  { date: 'Aug 16', problems: 5, interviews: 2, hours: 4.2 },
  { date: 'Aug 19', problems: 8, interviews: 1, hours: 4.8 },
  { date: 'Aug 22', problems: 7, interviews: 2, hours: 4.5 },
  { date: 'Aug 25', problems: 9, interviews: 1, hours: 5.1 },
  { date: 'Aug 28', problems: 6, interviews: 3, hours: 4.9 },
  { date: 'Aug 31', problems: 10, interviews: 2, hours: 5.8 },
  { date: 'Sep 3', problems: 8, interviews: 2, hours: 5.2 },
  { date: 'Sep 6', problems: 11, interviews: 3, hours: 6.1 },
  { date: 'Sep 8', problems: 9, interviews: 2, hours: 5.5 },
];

export const MOCK_ANALYTICS_KPIS: AnalyticsKPIs = {
  readinessIndex: 83.4,
  growth30d: '+14.2% (30d)',
  problemsSolvedTotal: 142,
  problemsSolvedBreakdown: {
    easy: 36,
    medium: 84,
    hard: 22,
  },
  mockInterviewsCompleted: 18,
  mockAvgScore: 8.6,
  studyStreakDays: 24,
  avgDailyHours: 4.6,
  peakDailyProblems: 11,
};
