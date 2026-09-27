import { api } from './api';
import { PersonalizedRecommendation } from '../types/recommendations';

export class RecommendationService {
  async getRecommendations(): Promise<PersonalizedRecommendation[]> {
    return (await api.get<PersonalizedRecommendation[]>('/api/recommendations')).data;
  }

  async getHighPriority(): Promise<PersonalizedRecommendation[]> {
    return (await this.getRecommendations()).filter((r) => r.priority === 'High');
  }
}

export const recommendationService = new RecommendationService();
export default recommendationService;
