import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface AssessmentStoreState {
  currentQuestion: number;
  answers: Record<number, string | null>;
  timeRemaining: number;
  markedQuestions: number[];

  // Assessment Lock & Progression Tracking
  aptitudePassed: boolean;
  codingPassed: boolean;

  // Actions
  setCurrentQuestion: (index: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  setAnswer: (questionId: number, optionId: string | null) => void;
  toggleMarked: (questionId: number) => void;
  setTimeRemaining: (seconds: number) => void;
  decrementTime: () => void;
  clearAnswers: () => void;
  resetAssessment: () => void;

  // Progression & Lock Actions
  passAptitude: () => void;
  failAptitude: () => void;
  passCoding: () => void;
  failCoding: () => void;
  unlockAllAssessments: () => void;
  resetAssessmentProgress: () => void;
}

export const useAssessmentStore = create<AssessmentStoreState>()(
  persist(
    (set) => ({
      currentQuestion: 0,
      answers: {},
      timeRemaining: 3600, // 60 minutes
      markedQuestions: [],

      // Akilan has passed Aptitude (88%), so Coding is unlocked. Coding is in progress, so Interview is locked!
      aptitudePassed: true,
      codingPassed: false,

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

      toggleMarked: (questionId) =>
        set((state) => {
          const isMarked = state.markedQuestions.includes(questionId);
          return {
            markedQuestions: isMarked
              ? state.markedQuestions.filter((id) => id !== questionId)
              : [...state.markedQuestions, questionId],
          };
        }),

      setTimeRemaining: (seconds) => set({ timeRemaining: Math.max(0, seconds) }),

      decrementTime: () =>
        set((state) => ({
          timeRemaining: Math.max(0, state.timeRemaining - 1),
        })),

      clearAnswers: () => set({ answers: {} }),

      resetAssessment: () =>
        set({
          currentQuestion: 0,
          answers: {},
          timeRemaining: 3600,
          markedQuestions: [],
        }),

      // Lock controls
      passAptitude: () => set({ aptitudePassed: true }),
      failAptitude: () => set({ aptitudePassed: false, codingPassed: false }),
      passCoding: () => set({ codingPassed: true }),
      failCoding: () => set({ codingPassed: false }),
      unlockAllAssessments: () => set({ aptitudePassed: true, codingPassed: true }),
      resetAssessmentProgress: () => set({ aptitudePassed: false, codingPassed: false }),
    }),
    {
      name: 'career_os_assessment_locks',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        aptitudePassed: state.aptitudePassed,
        codingPassed: state.codingPassed,
      }),
    }
  )
);
