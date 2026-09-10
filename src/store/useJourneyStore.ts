import { create } from 'zustand';

export interface CodingProblem {
  id: number;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Accepted' | 'In Progress' | 'Not Started';
  runtime: string;
  memory: string;
  language: string;
  category: string;
}

export interface AptitudeTopicBreakdown {
  name: string;
  score: number;
  solved: string;
  speed: string;
  accuracy: string;
}

export interface TargetCompanyInfo {
  name: string;
  role: string;
  ctc: string;
  tier: string;
  driveDays: number;
  location: string;
}

export interface JourneyState {
  // Target Selection
  targetCompany: string;
  targetRole: string;
  targetCtc: string;
  targetTier: string;
  targetDriveDays: number;
  overallProgress: number;

  // Round 01: Aptitude Assessment
  round1: {
    title: string;
    status: 'PASSED' | 'IN PROGRESS' | 'FAILED';
    score: number;
    breakdown: {
      quantitative: number;
      logical: number;
      verbal: number;
    };
    timeTaken: string;
    totalQuestions: number;
    percentile: string;
    topics: AptitudeTopicBreakdown[];
    recruiterFeedback: string;
  };

  // Round 02: Coding Assessment
  round2: {
    title: string;
    status: 'IN PROGRESS' | 'PASSED';
    completedCount: number;
    totalCount: number;
    progressText: string;
    problems: CodingProblem[];
  };

  // Round 03: AI Mock Interview
  round3: {
    title: string;
    status: 'LOCKED' | 'READY' | 'COMPLETED';
    lockMessage: string;
    score: number | null;
    duration: string;
    focusAreas: string[];
  };

  // Progression Stages
  stage4Report: {
    title: string;
    status: 'QUEUED' | 'AVAILABLE';
    description: string;
  };
  stage5Roadmap: {
    title: string;
    status: 'DYNAMIC' | 'IN_PROGRESS';
    drillsCount: number;
    focus: string;
  };
  stage6JobReady: {
    title: string;
    status: 'IN_PROGRESS' | 'ACHIEVED';
    eligibility: string;
  };

  // Actions
  setTargetCompany: (company: TargetCompanyInfo) => void;
  simulateSolveNextProblem: () => void;
  resetCodingProgress: () => void;
  simulateCompleteInterview: () => void;
}

export const useJourneyStore = create<JourneyState>((set) => ({
  targetCompany: 'Google',
  targetRole: 'Software Engineer',
  targetCtc: '₹36 - 48 LPA',
  targetTier: 'Tier-1 Product',
  targetDriveDays: 18,
  overallProgress: 62,

  round1: {
    title: 'Aptitude Assessment',
    status: 'PASSED',
    score: 86,
    breakdown: {
      quantitative: 91,
      logical: 88,
      verbal: 79,
    },
    timeTaken: '21m 40s',
    totalQuestions: 25,
    percentile: '88th percentile',
    topics: [
      { name: 'Quantitative Arithmetic & Probability', score: 91, solved: '10/11 correct', speed: '52s/question', accuracy: '91%' },
      { name: 'Logical Deductions & Spatial Sequences', score: 88, solved: '7/8 correct', speed: '46s/question', accuracy: '88%' },
      { name: 'Verbal Comprehension & Passage Inference', score: 79, solved: '5/6 correct', speed: '38s/question', accuracy: '79%' },
    ],
    recruiterFeedback:
      'High speed accuracy on quantitative questions placed you in the 88th percentile of candidates attempting the Google screening rubric. Verbal comprehension is above the cutoff (75%) but has room for vocabulary precision.',
  },

  round2: {
    title: 'Coding Assessment',
    status: 'IN PROGRESS',
    completedCount: 2,
    totalCount: 3,
    progressText: '2 / 3 problems completed',
    problems: [
      {
        id: 1,
        name: 'Two Sum - Hash Map Constant Time',
        difficulty: 'Easy',
        status: 'Accepted',
        runtime: '18ms',
        memory: '14.2 MB',
        language: 'Python 3',
        category: 'Hash Tables / Arrays',
      },
      {
        id: 2,
        name: 'LRU Cache & Eviction Strategy',
        difficulty: 'Medium',
        status: 'Accepted',
        runtime: '26ms',
        memory: '18.4 MB',
        language: 'Python 3',
        category: 'Doubly Linked List + Map',
      },
      {
        id: 3,
        name: 'Longest Substring Without Repeating Characters',
        difficulty: 'Medium',
        status: 'In Progress',
        runtime: '-',
        memory: '-',
        language: 'Python 3',
        category: 'Sliding Window',
      },
    ],
  },

  round3: {
    title: 'AI Mock Interview',
    status: 'LOCKED',
    lockMessage: 'Unlocks after the Coding round is complete.',
    score: null,
    duration: '45 mins',
    focusAreas: ['System Design Basics', 'STAR Behavioral Methodology', 'DSA Tradeoff Articulation'],
  },

  stage4Report: {
    title: 'Comprehensive Placement Report',
    status: 'QUEUED',
    description: 'Generates full multi-dimensional diagnostic report with candidate percentile ratings, ATS resume alignment, and recruiter strengths summary.',
  },

  stage5Roadmap: {
    title: 'Personalized Adaptive Roadmap',
    status: 'DYNAMIC',
    drillsCount: 6,
    focus: 'Verbal comprehension & sliding window algorithmic edge cases',
  },

  stage6JobReady: {
    title: 'Verified Job Ready',
    status: 'IN_PROGRESS',
    eligibility: 'Eligible for direct fast-track recruitment referrals to Google, Amazon, Microsoft, and high-frequency FinTech partners with verified digital passport.',
  },

  setTargetCompany: (company) =>
    set({
      targetCompany: company.name,
      targetRole: company.role,
      targetCtc: company.ctc,
      targetTier: company.tier,
      targetDriveDays: company.driveDays,
    }),

  simulateSolveNextProblem: () =>
    set((state) => {
      const updatedProblems: CodingProblem[] = state.round2.problems.map((prob) =>
        prob.id === 3
          ? {
              ...prob,
              status: 'Accepted' as const,
              runtime: '22ms',
              memory: '16.1 MB',
            }
          : prob
      );

      return {
        overallProgress: 82,
        round2: {
          ...state.round2,
          status: 'PASSED',
          completedCount: 3,
          progressText: '3 / 3 problems completed',
          problems: updatedProblems,
        },
        round3: {
          ...state.round3,
          status: 'READY',
          lockMessage: 'Unlocked! Ready to schedule AI Mock Interview.',
        },
        stage4Report: {
          ...state.stage4Report,
          status: 'QUEUED',
        },
      };
    }),

  resetCodingProgress: () =>
    set((state) => {
      const revertedProblems: CodingProblem[] = state.round2.problems.map((prob) =>
        prob.id === 3
          ? {
              ...prob,
              status: 'In Progress' as const,
              runtime: '-',
              memory: '-',
            }
          : prob
      );

      return {
        overallProgress: 62,
        round2: {
          ...state.round2,
          status: 'IN PROGRESS',
          completedCount: 2,
          progressText: '2 / 3 problems completed',
          problems: revertedProblems,
        },
        round3: {
          ...state.round3,
          status: 'LOCKED',
          lockMessage: 'Unlocks after the Coding round is complete.',
          score: null,
        },
        stage4Report: {
          ...state.stage4Report,
          status: 'QUEUED',
        },
      };
    }),

  simulateCompleteInterview: () =>
    set((state) => ({
      overallProgress: 95,
      round3: {
        ...state.round3,
        status: 'COMPLETED',
        score: 84,
      },
      stage4Report: {
        ...state.stage4Report,
        status: 'AVAILABLE',
      },
      stage6JobReady: {
        ...state.stage6JobReady,
        status: 'ACHIEVED',
      },
    })),
}));
