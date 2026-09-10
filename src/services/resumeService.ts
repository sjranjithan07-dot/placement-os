/**
 * Resume Service
 * Frontend Mock Service Architecture for ATS Resume Analysis.
 * Ready for future backend integration.
 */

import { MOCK_RESUME_ANALYSIS, MOCK_RESUME_METRICS, MOCK_RESUME_SUGGESTIONS } from '../data/resume';
import { ResumeATSAnalysis, ResumeMetric, AISuggestion } from '../types/resume';

export const resumeService = {
  /**
   * Fetches latest ATS analysis for candidate's resume.
   */
  async getAnalysis(): Promise<ResumeATSAnalysis> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_RESUME_ANALYSIS);
      }, 150);
    });
  },

  /**
   * Fetches the 6 component score metrics.
   */
  async getMetrics(): Promise<ResumeMetric[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_RESUME_METRICS);
      }, 100);
    });
  },

  /**
   * Fetches AI suggestions for ATS optimization.
   */
  async getSuggestions(): Promise<AISuggestion[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_RESUME_SUGGESTIONS);
      }, 100);
    });
  },

  /**
   * Simulates an asynchronous ATS re-scan.
   */
  async rescanResume(fileName: string): Promise<{ score: number; parserRate: number }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          score: 88,
          parserRate: 99.4,
        });
      }, 500);
    });
  },
};

export default resumeService;
