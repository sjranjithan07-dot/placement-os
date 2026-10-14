export interface DailyPlanItem {
  dayNumber: number;
  title: string;
  category: 'Coding' | 'System Design' | 'Interview' | 'Aptitude' | 'Assessment';
  durationMinutes: number;
  status: 'completed' | 'active' | 'locked';
  practiceRoute: string;
  description: string;
}

export interface StructuredRoadmapPlan {
  durationDays: 7 | 14 | 30;
  title: string;
  focusArea: string;
  completedDays: number;
  totalDays: number;
  days: DailyPlanItem[];
}

export const PLAN_7_DAYS: StructuredRoadmapPlan = {
  durationDays: 7,
  title: '7-Day Algorithmic & Interview Sprint',
  focusArea: 'Data Structures Edge Cases & STAR Behavioral Mastery',
  completedDays: 2,
  totalDays: 7,
  days: [
    { dayNumber: 1, title: 'Hash Maps Fundamentals', category: 'Coding', durationMinutes: 45, status: 'completed', practiceRoute: '/app/practice/coding', description: 'Collision handling, lookup complexity, and in-memory set indexing.' },
    { dayNumber: 2, title: 'Frequency Counting & Anagrams', category: 'Coding', durationMinutes: 45, status: 'completed', practiceRoute: '/app/practice/coding', description: 'Character frequency maps, substring hashing, and sliding count windows.' },
    { dayNumber: 3, title: 'Easy Coding Practice (Edge Cases)', category: 'Coding', durationMinutes: 60, status: 'active', practiceRoute: '/app/practice/coding', description: 'Defensive guards on duplicate elements and empty input bounds.' },
    { dayNumber: 4, title: 'Medium Two-Pointer & Sliding Window', category: 'Coding', durationMinutes: 60, status: 'locked', practiceRoute: '/app/practice/coding', description: 'Longest substring without repeating characters & 3Sum.' },
    { dayNumber: 5, title: 'Behavioral STAR Framework Mock', category: 'Interview', durationMinutes: 30, status: 'locked', practiceRoute: '/app/interview', description: 'Crafting 3 compelling project and conflict resolution narratives.' },
    { dayNumber: 6, title: 'Timed Full-Length Assessment', category: 'Assessment', durationMinutes: 90, status: 'locked', practiceRoute: '/app/coding/workspace', description: '2 coding problems + 1 technical architecture prompt under pressure.' },
    { dayNumber: 7, title: 'Final Placement Reassessment', category: 'Assessment', durationMinutes: 45, status: 'locked', practiceRoute: '/app/reassessment', description: 'Measure your score delta and verify readiness for Tier-1 drives.' },
  ],
};

export const PLAN_14_DAYS: StructuredRoadmapPlan = {
  durationDays: 14,
  title: '14-Day Product Engineering Immersion',
  focusArea: 'Core Algorithms, Trees & Dynamic Programming',
  completedDays: 5,
  totalDays: 14,
  days: [
    ...PLAN_7_DAYS.days.map((d) => ({ ...d })),
    { dayNumber: 8, title: 'Binary Trees & Traversals', category: 'Coding', durationMinutes: 60, status: 'locked', practiceRoute: '/app/practice/coding', description: 'In-order, Pre-order, Post-order and Level-order BFS traversal.' },
    { dayNumber: 9, title: 'Binary Search Trees & LCA', category: 'Coding', durationMinutes: 60, status: 'locked', practiceRoute: '/app/practice/coding', description: 'Lowest Common Ancestor and BST validation.' },
    { dayNumber: 10, title: 'Dynamic Programming 1D Arrays', category: 'Coding', durationMinutes: 75, status: 'locked', practiceRoute: '/app/practice/coding', description: 'Climbing stairs, House Robber, and Coin Change memoization.' },
    { dayNumber: 11, title: 'System Design: Caching & CDN', category: 'System Design', durationMinutes: 45, status: 'locked', practiceRoute: '/app/practice/interview', description: 'Redis cache eviction policies and edge server distribution.' },
    { dayNumber: 12, title: 'Mock Technical Interview', category: 'Interview', durationMinutes: 40, status: 'locked', practiceRoute: '/app/interview', description: 'Full mock interview simulating Google/Amazon hiring loops.' },
    { dayNumber: 13, title: 'Aptitude Speed Math Drill', category: 'Aptitude', durationMinutes: 30, status: 'locked', practiceRoute: '/app/aptitude', description: '20 rapid arithmetic and logical deduction questions.' },
    { dayNumber: 14, title: 'Sprint 2 Reassessment & Score Card', category: 'Assessment', durationMinutes: 45, status: 'locked', practiceRoute: '/app/reassessment', description: 'Review progress metrics and updated skill gap rank.' },
  ],
};

export const PLAN_30_DAYS: StructuredRoadmapPlan = {
  durationDays: 30,
  title: '30-Day Comprehensive Placement Mastery',
  focusArea: 'Full Algorithmic Suite, System Architecture & Bar Raiser Loops',
  completedDays: 14,
  totalDays: 30,
  days: PLAN_14_DAYS.days.map((d) => ({ ...d })),
};

export class RoadmapService {
  async getPlan(duration: 7 | 14 | 30): Promise<StructuredRoadmapPlan> {
    try {
      const apiModule = await import('./api');
      const api = apiModule.default || apiModule.api;
      if (api) {
        const response = await api.get<StructuredRoadmapPlan>(`/api/roadmap?duration=${duration}`);
        if (response?.data?.days?.length) {
          return response.data;
        }
      }
    } catch {
      // Graceful offline fallback
    }

    if (duration === 14) return JSON.parse(JSON.stringify(PLAN_14_DAYS));
    if (duration === 30) return JSON.parse(JSON.stringify(PLAN_30_DAYS));
    return JSON.parse(JSON.stringify(PLAN_7_DAYS));
  }
}

export const roadmapService = new RoadmapService();
export default roadmapService;
