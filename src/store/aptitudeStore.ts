import { create } from 'zustand';

export type AptitudeSection = 'Quantitative' | 'Logical' | 'Verbal' | 'Core CS';

export type AssessmentStatus = 'not_started' | 'in_progress' | 'submitted' | 'reviewed';

export interface AptitudeStoreState {
  currentQuestion: number;
  answers: Record<number, string | null>;
  section: AptitudeSection;
  timeRemaining: number;
  markedQuestions: number[];
  assessmentStatus: AssessmentStatus;

  // Actions
  setCurrentQuestion: (index: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  setAnswer: (questionId: number, optionId: string | null) => void;
  setSection: (section: AptitudeSection) => void;
  setTimeRemaining: (seconds: number) => void;
  decrementTime: () => void;
  toggleMarked: (questionId: number) => void;
  setAssessmentStatus: (status: AssessmentStatus) => void;
  submitAssessment: () => void;
  resetAptitude: () => void;
}

export const useAptitudeStore = create<AptitudeStoreState>((set) => ({
  currentQuestion: 0,
  answers: {},
  section: 'Quantitative',
  timeRemaining: 3600, // 60 minutes
  markedQuestions: [],
  assessmentStatus: 'not_started',

  setCurrentQuestion: (index) => set({ currentQuestion: Math.max(0, index) }),

  nextQuestion: () => set((state) => ({ currentQuestion: state.currentQuestion + 1 })),

  prevQuestion: () => set((state) => ({ currentQuestion: Math.max(0, state.currentQuestion - 1) })),

  setAnswer: (questionId, optionId) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: optionId,
      },
    })),

  setSection: (section) => set({ section }),

  setTimeRemaining: (seconds) => set({ timeRemaining: Math.max(0, seconds) }),

  decrementTime: () =>
    set((state) => {
      const nextTime = Math.max(0, state.timeRemaining - 1);
      return {
        timeRemaining: nextTime,
        assessmentStatus: nextTime === 0 ? 'submitted' : state.assessmentStatus,
      };
    }),

  toggleMarked: (questionId) =>
    set((state) => {
      const isMarked = state.markedQuestions.includes(questionId);
      return {
        markedQuestions: isMarked
          ? state.markedQuestions.filter((id) => id !== questionId)
          : [...state.markedQuestions, questionId],
      };
    }),

  setAssessmentStatus: (assessmentStatus) => set({ assessmentStatus }),

  submitAssessment: () => set({ assessmentStatus: 'submitted' }),

  resetAptitude: () =>
    set({
      currentQuestion: 0,
      answers: {},
      section: 'Quantitative',
      timeRemaining: 3600,
      markedQuestions: [],
      assessmentStatus: 'not_started',
    }),
}));
