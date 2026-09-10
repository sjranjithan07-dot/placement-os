/**
 * Assessment Service
 * Frontend Mock Service Architecture for Assessment Diagnostics.
 * Ready for future backend API integration.
 */

export interface DiagnosticRoundSummary {
  roundId: 'aptitude' | 'coding' | 'interview';
  title: string;
  roundNumber: number;
  status: 'passed' | 'in_progress' | 'available' | 'locked';
  score: number;
  cutoff: number;
  lastAttemptDate: string;
  primaryGapIdentified: string;
}

export interface AssessmentDiagnosticReport {
  overallReadiness: number;
  completedRounds: number;
  totalRounds: number;
  rounds: DiagnosticRoundSummary[];
}

const MOCK_ASSESSMENT_SUMMARY: AssessmentDiagnosticReport = {
  overallReadiness: 78,
  completedRounds: 2,
  totalRounds: 3,
  rounds: [
    {
      roundId: 'aptitude',
      title: 'Aptitude & Logical Reasoning',
      roundNumber: 1,
      status: 'passed',
      score: 86,
      cutoff: 80,
      lastAttemptDate: '2026-03-01',
      primaryGapIdentified: 'Probability & Combinatorics (79%)',
    },
    {
      roundId: 'coding',
      title: 'Algorithmic Coding Sandbox',
      roundNumber: 2,
      status: 'passed',
      score: 74,
      cutoff: 75,
      lastAttemptDate: '2026-03-03',
      primaryGapIdentified: 'Boundary Edge Cases & Hash Maps',
    },
    {
      roundId: 'interview',
      title: 'AI Behavioral & STAR Mock Interview',
      roundNumber: 3,
      status: 'available',
      score: 71,
      cutoff: 80,
      lastAttemptDate: '2026-03-05',
      primaryGapIdentified: 'STAR Method Structure & Pauses',
    },
  ],
};

export const assessmentService = {
  /**
   * Retrieves the comprehensive assessment status report across all 3 rounds.
   */
  async getAssessmentSummary(): Promise<AssessmentDiagnosticReport> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_ASSESSMENT_SUMMARY);
      }, 150);
    });
  },

  /**
   * Simulates submitting an assessment round.
   */
  async submitRoundScore(
    roundId: 'aptitude' | 'coding' | 'interview',
    score: number
  ): Promise<{ success: boolean; newReadiness: number }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          newReadiness: Math.min(100, 78 + Math.round((score - 70) * 0.2)),
        });
      }, 250);
    });
  },
};

export default assessmentService;
