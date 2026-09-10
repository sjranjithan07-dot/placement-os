import { MOCK_REASSESSMENT_DATA } from '../data/reassessmentData';
import { ReassessmentData } from '../types/reassessment';

export class ReassessmentService {
  async getReassessmentComparison(): Promise<ReassessmentData> {
    return Promise.resolve(MOCK_REASSESSMENT_DATA);
  }

  async recordReassessmentResult(newScores: Partial<ReassessmentData>): Promise<ReassessmentData> {
    const updated: ReassessmentData = {
      ...MOCK_REASSESSMENT_DATA,
      ...newScores,
      currentReadiness: newScores.currentReadiness || MOCK_REASSESSMENT_DATA.currentReadiness,
      readinessImprovement: (newScores.currentReadiness || MOCK_REASSESSMENT_DATA.currentReadiness) - MOCK_REASSESSMENT_DATA.initialReadiness,
    };
    return Promise.resolve(updated);
  }
}

export const reassessmentService = new ReassessmentService();
export default reassessmentService;
