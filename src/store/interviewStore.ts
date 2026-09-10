import { create } from 'zustand';

export type InterviewStatus = 'idle' | 'in_progress' | 'analyzing' | 'completed';

export type InterviewType = 'technical' | 'hr' | 'system_design' | 'behavioral';

export interface TranscriptItem {
  id: string;
  speaker: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
}

export interface VocalTelemetry {
  wpm: number;
  clarity: number; // 0 - 100%
  fillerWordCount: number;
  confidenceScore: number; // 0 - 100%
}

export interface InterviewStoreState {
  interviewStatus: InterviewStatus;
  currentQuestion: number;
  timer: number; // in seconds
  interviewType: InterviewType;
  transcript: TranscriptItem[];
  vocalTelemetry: VocalTelemetry;

  // Actions
  setInterviewStatus: (status: InterviewStatus) => void;
  setCurrentQuestion: (index: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  setTimer: (timer: number) => void;
  incrementTimer: () => void;
  setInterviewType: (interviewType: InterviewType) => void;
  addTranscriptItem: (text: string, speaker: 'interviewer' | 'candidate') => void;
  updateTelemetry: (telemetry: Partial<VocalTelemetry>) => void;
  resetInterview: () => void;
}

export const useInterviewStore = create<InterviewStoreState>((set) => ({
  interviewStatus: 'idle',
  currentQuestion: 0,
  timer: 0,
  interviewType: 'technical',
  transcript: [
    {
      id: 'tr-0',
      speaker: 'interviewer',
      text: "Welcome to your mock assessment. Let's begin by discussing how you architect scalable systems and handle edge cases under high load.",
      timestamp: '00:00',
    },
  ],
  vocalTelemetry: {
    wpm: 138,
    clarity: 92,
    fillerWordCount: 2,
    confidenceScore: 88,
  },

  setInterviewStatus: (interviewStatus) => set({ interviewStatus }),

  setCurrentQuestion: (currentQuestion) => set({ currentQuestion: Math.max(0, currentQuestion) }),

  nextQuestion: () => set((state) => ({ currentQuestion: state.currentQuestion + 1 })),

  prevQuestion: () => set((state) => ({ currentQuestion: Math.max(0, state.currentQuestion - 1) })),

  setTimer: (timer) => set({ timer }),

  incrementTimer: () => set((state) => ({ timer: state.timer + 1 })),

  setInterviewType: (interviewType) => set({ interviewType }),

  addTranscriptItem: (text, speaker) =>
    set((state) => {
      const minutes = Math.floor(state.timer / 60)
        .toString()
        .padStart(2, '0');
      const seconds = (state.timer % 60).toString().padStart(2, '0');

      return {
        transcript: [
          ...state.transcript,
          {
            id: `tr-${Date.now()}`,
            speaker,
            text,
            timestamp: `${minutes}:${seconds}`,
          },
        ],
      };
    }),

  updateTelemetry: (telemetry) =>
    set((state) => ({
      vocalTelemetry: {
        ...state.vocalTelemetry,
        ...telemetry,
      },
    })),

  resetInterview: () =>
    set({
      interviewStatus: 'idle',
      currentQuestion: 0,
      timer: 0,
      transcript: [],
      vocalTelemetry: {
        wpm: 135,
        clarity: 90,
        fillerWordCount: 0,
        confidenceScore: 85,
      },
    }),
}));
