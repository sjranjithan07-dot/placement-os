/**
 * 4-Week Placement Roadmap Domain Types
 */

export type RoadmapWeekStatus = 'Completed' | 'Active' | 'Locked';

export interface RoadmapItem {
  id: string;
  title: string;
  category: 'Coding' | 'Core CS' | 'Resume' | 'Aptitude' | 'Behavioral' | 'Interview' | 'System Design' | 'LLD' | 'Assessment' | 'Companies' | 'HR' | 'Mindset' | string;
  completed: boolean;
  timeEstimate: string;
  resourceLink?: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  subtitle: string;
  status: RoadmapWeekStatus;
  progressPercent: number;
  items: RoadmapItem[];
}
