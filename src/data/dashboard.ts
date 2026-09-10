import { UserPlacementScores } from '../types/user';

export interface WeeklyScorePoint {
  day: string;
  score: number;
  drills: number;
}

export interface RecentActivityItem {
  id: string;
  type: 'coding' | 'interview' | 'resume' | 'aptitude';
  title: string;
  meta: string;
  scoreChange: string;
  timestamp: string;
}

export interface FocusAreaItem {
  id: string;
  title: string;
  category: string;
  currentScore: number;
  targetScore: number;
  priority: 'High' | 'Medium' | 'Low';
  actionRoute: string;
}

export interface DashboardData {
  targetRole: string;
  targetCompany: string;
  daysRemaining: number;
  overallScore: number;
  scores: UserPlacementScores;
  weeklyProgress: WeeklyScorePoint[];
  recentActivities: RecentActivityItem[];
  focusAreas: FocusAreaItem[];
}

export const MOCK_DASHBOARD_DATA: DashboardData = {
  targetRole: 'Software Engineer',
  targetCompany: 'Google & Tier-1 FAANG',
  daysRemaining: 18,
  overallScore: 78,
  scores: {
    readiness: 78,
    resumeScore: 86,
    codingScore: 74,
    interviewScore: 71,
    aptitudeScore: 88,
    softSkillsScore: 83,
  },
  weeklyProgress: [
    { day: 'Mon', score: 68, drills: 3 },
    { day: 'Tue', score: 71, drills: 4 },
    { day: 'Wed', score: 70, drills: 2 },
    { day: 'Thu', score: 74, drills: 5 },
    { day: 'Fri', score: 75, drills: 4 },
    { day: 'Sat', score: 76, drills: 6 },
    { day: 'Sun', score: 78, drills: 5 },
  ],
  recentActivities: [
    {
      id: 'act-1',
      type: 'coding',
      title: 'Solved "LRU Cache & Eviction Strategy"',
      meta: 'TypeScript • 18ms runtime • Beats 94%',
      scoreChange: '+4 Coding',
      timestamp: '2 hours ago',
    },
    {
      id: 'act-2',
      type: 'interview',
      title: 'Completed "Google System Design Mock Screen"',
      meta: 'URL Shortener Scalability • AI Feedback: 8.8/10',
      scoreChange: '+3 Interview',
      timestamp: '5 hours ago',
    },
    {
      id: 'act-3',
      type: 'resume',
      title: 'Optimized Resume STAR Metrics with AI Enhancer',
      meta: 'Added quantifiable latency & throughput percentages',
      scoreChange: '+3 ATS',
      timestamp: 'Yesterday',
    },
    {
      id: 'act-4',
      type: 'aptitude',
      title: 'Speed Drill: Permutations & Probability',
      meta: '18 / 20 correct • 42s avg response speed',
      scoreChange: '+2 Aptitude',
      timestamp: '2 days ago',
    },
  ],
  focusAreas: [
    {
      id: 'focus-1',
      title: 'System Design & Distributed Caching',
      category: 'Technical Interview',
      currentScore: 68,
      targetScore: 85,
      priority: 'High',
      actionRoute: '/app/practice/interview',
    },
    {
      id: 'focus-2',
      title: 'Dynamic Programming & Memoization',
      category: 'Coding Assessment',
      currentScore: 74,
      targetScore: 88,
      priority: 'High',
      actionRoute: '/app/practice/coding',
    },
    {
      id: 'focus-3',
      title: 'Vocal Pauses & STAR Articulation',
      category: 'Soft Skills',
      currentScore: 78,
      targetScore: 90,
      priority: 'Medium',
      actionRoute: '/app/soft-skills',
    },
  ],
};
