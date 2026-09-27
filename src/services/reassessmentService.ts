import { api } from './api';
import { ReassessmentData } from '../types/reassessment';

export class ReassessmentService {
  async getReassessmentComparison(): Promise<ReassessmentData> {
    return (await api.get<ReassessmentData>('/api/reassessments')).data;
  }

  async recordReassessmentResult(newScores: Partial<ReassessmentData>): Promise<ReassessmentData> {
    const current = await this.getReassessmentComparison();
    const updated: ReassessmentData = { ...current, ...newScores, currentReadiness: newScores.currentReadiness || current.currentReadiness, readinessImprovement: (newScores.currentReadiness || current.currentReadiness) - current.initialReadiness };
    return Promise.resolve(updated);
  }
}

export const reassessmentService = new ReassessmentService();
export default reassessmentService;
