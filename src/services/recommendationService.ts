import { MOCK_RECOMMENDATIONS } from '../data/recommendationData';
import { PersonalizedRecommendation } from '../types/recommendations';

export class RecommendationService {
  async getRecommendations(): Promise<PersonalizedRecommendation[]> {
    return Promise.resolve(MOCK_RECOMMENDATIONS);
  }

  async getHighPriority(): Promise<PersonalizedRecommendation[]> {
    return Promise.resolve(MOCK_RECOMMENDATIONS.filter((r) => r.priority === 'High'));
  }
}

export const recommendationService = new RecommendationService();
export default recommendationService;
