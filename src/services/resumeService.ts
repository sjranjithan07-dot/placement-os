/**
 * Resume Service
 * Frontend Mock Service Architecture for ATS Resume Analysis.
 * Ready for future backend integration.
 */

import { api } from './api';
import { ResumeATSAnalysis, ResumeMetric, AISuggestion } from '../types/resume';

export const resumeService = {
  /**
   * Fetches latest ATS analysis for candidate's resume.
   */
  async getAnalysis(): Promise<ResumeATSAnalysis> {
    return (await api.get<ResumeATSAnalysis>('/api/resume/analysis')).data;
  },

  /**
   * Fetches the 6 component score metrics.
   */
  async getMetrics(): Promise<ResumeMetric[]> {
    return (await this.getAnalysis()).metrics;
  },

  /**
   * Fetches AI suggestions for ATS optimization.
   */
  async getSuggestions(): Promise<AISuggestion[]> {
    return (await this.getAnalysis()).suggestions;
  },

  /**
   * Simulates an asynchronous ATS re-scan.
   */
  async rescanResume(fileName: string): Promise<{ score: number; parserRate: number }> {
    return (await api.post<{ score: number; parserRate: number }>('/api/resume/rescan', { fileName })).data;
  },
};

export default resumeService;
