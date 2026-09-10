export interface PersonalizedRecommendation {
  id: string;
  skill: string;
  priority: 'High' | 'Medium' | 'Low';
  why: string;
  recommendedTopics: string[];
  action: string;
  practiceRoute: string;
  practiceButtonText: string;
  estimatedMinutes: number;
}
