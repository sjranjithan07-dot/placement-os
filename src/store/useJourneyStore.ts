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
    status: 'LOCKED' | 'IN PROGRESS' | 'PASSED';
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
  syncWithUserScores: (scores: { aptitudeScore?: number; codingScore?: number; interviewScore?: number; readiness?: number }) => void;
}

export const useJourneyStore = create<JourneyState>((set) => ({
  targetCompany: 'Google',
  targetRole: 'Software Engineer',
  targetCtc: '₹36 - 48 LPA',
  targetTier: 'Tier-1 Product',
  targetDriveDays: 18,
  overallProgress: 0,

  round1: {
    title: 'Aptitude Assessment',
    status: 'IN PROGRESS',
    score: 0,
    breakdown: {
      quantitative: 0,
      logical: 0,
      verbal: 0,
    },
    timeTaken: '--',
    totalQuestions: 25,
    percentile: 'Not started',
    topics: [
      { name: 'Quantitative Arithmetic & Probability', score: 0, solved: '0/11 correct', speed: '--', accuracy: '0%' },
      { name: 'Logical Deductions & Spatial Sequences', score: 0, solved: '0/8 correct', speed: '--', accuracy: '0%' },
      { name: 'Verbal Comprehension & Passage Inference', score: 0, solved: '0/6 correct', speed: '--', accuracy: '0%' },
    ],
    recruiterFeedback: 'Complete your first diagnostic assessment to receive feedback.',
  },

  round2: {
    title: 'Coding Assessment',
    status: 'LOCKED',
    completedCount: 0,
    totalCount: 3,
    progressText: '0 / 3 problems completed',
    problems: [
      {
        id: 1,
        name: 'Two Sum - Hash Map Constant Time',
        difficulty: 'Easy',
        status: 'Not Started',
        runtime: '-',
        memory: '-',
        language: 'Python 3',
        category: 'Hash Tables / Arrays',
      },
      {
        id: 2,
        name: 'LRU Cache & Eviction Strategy',
        difficulty: 'Medium',
        status: 'Not Started',
        runtime: '-',
        memory: '-',
        language: 'Python 3',
        category: 'Doubly Linked List + Map',
      },
      {
        id: 3,
        name: 'Longest Substring Without Repeating Characters',
        difficulty: 'Medium',
        status: 'Not Started',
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
    eligibility: 'Eligible for direct fast-track recruitment referrals to Google and tier-matched partners with verified digital passport.',
  },

  setTargetCompany: (company) =>
    set((state) => {
      // Generate dynamic mock problems based on the selected company
      const getMockProblems = (compName: string) => {
        if (compName === 'TCS Digital') {
          return [
            { id: 1, name: 'Pattern Printing (Star)', difficulty: 'Easy', status: 'Not Started', runtime: '-', memory: '-', language: 'C++', category: 'Logic' },
            { id: 2, name: 'String Palindrome Check', difficulty: 'Easy', status: 'Not Started', runtime: '-', memory: '-', language: 'C++', category: 'Strings' },
            { id: 3, name: 'Matrix Rotation', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'C++', category: 'Arrays' }
          ] as CodingProblem[];
        }
        if (compName === 'Zoho') {
          return [
            { id: 1, name: 'C Output Tracing', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'C', category: 'Pointers' },
            { id: 2, name: 'String Manipulation (In-place)', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'C', category: 'Strings' },
            { id: 3, name: 'Taxi Booking System (LLD)', difficulty: 'Hard', status: 'Not Started', runtime: '-', memory: '-', language: 'Java', category: 'OOP Design' }
          ] as CodingProblem[];
        }
        if (compName === 'Amazon') {
          return [
            { id: 1, name: 'Number of Islands', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'Java', category: 'Graphs / BFS' },
            { id: 2, name: 'Merge K Sorted Lists', difficulty: 'Hard', status: 'Not Started', runtime: '-', memory: '-', language: 'Java', category: 'Priority Queue' },
            { id: 3, name: 'Top K Frequent Elements', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'Java', category: 'Heaps' }
          ] as CodingProblem[];
        }
        if (compName === 'Microsoft') {
          return [
            { id: 1, name: 'Reverse Linked List', difficulty: 'Easy', status: 'Not Started', runtime: '-', memory: '-', language: 'C#', category: 'Linked Lists' },
            { id: 2, name: 'Spiral Matrix', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'C#', category: 'Arrays' },
            { id: 3, name: 'Serialize/Deserialize Binary Tree', difficulty: 'Hard', status: 'Not Started', runtime: '-', memory: '-', language: 'C#', category: 'Trees' }
          ] as CodingProblem[];
        }
        // Default (Google / Adobe)
        return [
          { id: 1, name: 'Two Sum - Hash Map Constant Time', difficulty: 'Easy', status: 'Not Started', runtime: '-', memory: '-', language: 'Python 3', category: 'Hash Tables' },
          { id: 2, name: 'LRU Cache & Eviction Strategy', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'Python 3', category: 'Design' },
          { id: 3, name: 'Longest Substring Without Repeating', difficulty: 'Medium', status: 'Not Started', runtime: '-', memory: '-', language: 'Python 3', category: 'Sliding Window' }
        ] as CodingProblem[];
      };

      const getMockFocusAreas = (compName: string) => {
        if (compName === 'TCS Digital') return ['Final Year Project', 'OOPs Concepts', 'Teamwork & Relocation'];
        if (compName === 'Zoho') return ['Advanced C/Java', 'Data Modeling', 'Code Optimization'];
        if (compName === 'Amazon') return ['Leadership Principles', 'Customer Obsession', 'System Design'];
        if (compName === 'Microsoft') return ['Operating Systems', 'Memory Management', 'Growth Mindset'];
        return ['System Design Basics', 'STAR Behavioral Methodology', 'DSA Tradeoff Articulation'];
      };

      return {
        targetCompany: company.name,
        targetRole: company.role,
        targetCtc: company.ctc,
        targetTier: company.tier,
        targetDriveDays: company.driveDays,
        round2: {
          ...state.round2,
          problems: getMockProblems(company.name),
        },
        round3: {
          ...state.round3,
          focusAreas: getMockFocusAreas(company.name),
        },
        stage6JobReady: {
          ...state.stage6JobReady,
          eligibility: `Eligible for direct fast-track recruitment referrals to ${company.name} and tier-matched partners with verified digital passport.`,
        }
      };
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
        overallProgress: 0,
        round2: {
          ...state.round2,
          status: 'LOCKED',
          completedCount: 0,
          progressText: '0 / 3 problems completed',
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

  syncWithUserScores: (scores) =>
    set((state) => {
      const apt = scores.aptitudeScore ?? 0;
      const cod = scores.codingScore ?? 0;
      const intv = scores.interviewScore ?? 0;

      if (apt === 0 && cod === 0 && intv === 0) {
        return {
          ...state,
          overallProgress: 0,
          round1: {
            ...state.round1,
            score: 0,
            status: 'IN PROGRESS',
            percentile: 'Not started',
            breakdown: { quantitative: 0, logical: 0, verbal: 0 },
            recruiterFeedback: 'Complete your first diagnostic assessment to receive feedback.',
          },
          round2: {
            ...state.round2,
            status: 'LOCKED',
            completedCount: 0,
            progressText: '0 / 3 problems completed',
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
          stage6JobReady: {
            ...state.stage6JobReady,
            status: 'IN_PROGRESS',
          },
        };
      }

      const round1Passed = apt >= 70;
      const round2Passed = round1Passed && cod >= 70;
      const round3Completed = round2Passed && intv > 0;

      let progress = 0;
      if (round1Passed) {
        progress += 33;
        if (round2Passed) {
          progress += 33;
          if (round3Completed) {
            progress = 100;
          } else {
            progress += Math.round(((intv || 0) / 100) * 34);
          }
        } else {
          progress += Math.round(((cod || 0) / 100) * 33);
        }
      } else {
        progress = Math.round(((apt || 0) / 100) * 25);
      }

      return {
        overallProgress: progress,
        round1: {
          ...state.round1,
          score: apt,
          status: round1Passed ? 'PASSED' : 'FAILED',
          percentile: round1Passed ? 'Top 15%' : 'Below Cutoff (≥70% required)',
          breakdown: {
            quantitative: apt ? Math.min(100, Math.round(apt * 0.96)) : 0,
            logical: apt ? Math.min(100, Math.round(apt * 1.02)) : 0,
            verbal: apt ? Math.min(100, Math.round(apt * 0.98)) : 0,
          },
          recruiterFeedback: round1Passed
            ? 'Diagnostic aptitude benchmark achieved (≥70%). Proceeding to Round 2 Coding assessment.'
            : `Diagnostic score (${apt}%) is below the required 70% threshold. Retake the assessment to unlock Round 2.`,
        },
        round2: {
          ...state.round2,
          status: round2Passed ? 'PASSED' : round1Passed ? 'IN PROGRESS' : 'LOCKED',
          completedCount: round2Passed ? 3 : cod > 0 ? 1 : 0,
          progressText: round2Passed ? '3 / 3 problems completed' : cod > 0 ? '1 / 3 problems completed' : '0 / 3 problems completed',
        },
        round3: {
          ...state.round3,
          status: round3Completed ? 'COMPLETED' : round2Passed ? 'READY' : 'LOCKED',
          lockMessage: round2Passed ? 'Unlocked! Ready to schedule AI Mock Interview.' : 'Unlocks after the Coding round is complete.',
          score: intv > 0 ? intv : null,
        },
        stage4Report: {
          ...state.stage4Report,
          status: round3Completed ? 'AVAILABLE' : 'QUEUED',
        },
        stage6JobReady: {
          ...state.stage6JobReady,
          status: round3Completed && progress >= 80 ? 'ACHIEVED' : 'IN_PROGRESS',
        },
      };
    }),
}));
