export type AttemptCategory = 'aptitude' | 'coding' | 'interview';

export interface TelemetryPoint {
  day: string;
  date: string;
  score: number;
  type: string;
  title: string;
}

export interface TelemetryKpis {
  totalAttempts: number;
  averageScore: number;
  highestScore: number;
  totalMinutesPracticed: number;
}

export interface TelemetryResponse {
  hasAttempts: boolean;
  trend: TelemetryPoint[];
  kpis: TelemetryKpis;
}

export const categorizeRound = (roundId: string | null | undefined): AttemptCategory => {
  const r = (roundId || '').toLowerCase();
  if (/interview|hr|tech|behav|round[-_]?([3-9]|\d{2,})/.test(r)) return 'interview';
  if (/cod|dsa|round[-_]?2/.test(r)) return 'coding';
  return 'aptitude';
};

export const CATEGORY_LABELS: Record<AttemptCategory, string> = {
  aptitude: 'Aptitude',
  coding: 'Coding',
  interview: 'Interview',
};

/** Consecutive days with at least one attempt, counting back from the most recent attempt date. */
export const computeStreakDays = (dates: string[]): number => {
  const unique = Array.from(new Set(dates.filter(Boolean))).sort().reverse();
  if (unique.length === 0) return 0;
  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const prev = new Date(unique[i - 1]).getTime();
    const cur = new Date(unique[i]).getTime();
    if (Math.round((prev - cur) / 86400000) === 1) streak += 1;
    else break;
  }
  return streak;
};
