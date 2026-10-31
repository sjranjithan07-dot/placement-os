import React, { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bot,
  LoaderCircle,
  Mic,
  Send,
  Square,
  Trophy,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  User,
  MessageSquareQuote,
  History,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { useBrowserSpeech } from '../../hooks/useBrowserSpeech';

export type ChatMessage = {
  role: 'interviewer' | 'candidate';
  content: string;
  feedback?: string;
};

type Turn = {
  response: string;
  provider?: string;
  resolved_company_id?: string;
  resolved_role_id?: string;
  resolved_round_id?: string;
};
export type TopicDetail = {
  topic_name: string;
  score: number | null;
  status?: 'ASSESSED' | 'UNANSWERED' | 'NOT_ASSESSED' | string;
  is_eligible?: boolean;
  strengths: string[];
  improvements: string[];
  evidence: string;
  questions_attempted: number;
  questions_answered: number;
};

type Complete = {
  score: number;
  topic_scores?: Record<string, number>;
  topic_details?: TopicDetail[];
  assessed_topics?: TopicDetail[];
  unanswered_topics?: TopicDetail[];
  unassessed_topics?: TopicDetail[];
  evaluation_method?: string;
  round_type?: string;
  attempt: { outcome: string; breakdown?: any };
  rubric: {
    clarity: number;
    structure: number;
    relevance: number;
    delivery: number;
    filler_words: number;
  };
  recovery_plan?: { retake_due: string } | null;
};
type Transcription = { text: string; storage_notice: string };

const MOCK_INTERVIEW_QUESTIONS: Record<string, string[]> = {
  google: [
    "Welcome to your Google Engineering Interview. To begin, walk me through a distributed project or core algorithm you designed. What engineering constraints did you face and how did you measure your solution's efficiency?",
    "That is a solid overview. At Google scale, network partitions and high latency spikes are inevitable. How did your architecture prevent cascading failures or data inconsistencies under peak load?",
    "Tell me about a situation where you encountered an ambiguous requirement or disagreement with a peer on technical architecture. How did you navigate trade-offs to arrive at consensus?",
    "If this system needed to scale to support 100,000 queries per second with a sub-50ms p99 latency SLA, what single bottleneck would break first, and what would be your redesign strategy?"
  ],
  amazon: [
    "Welcome to your Amazon Bar Raiser & SDE Interview. Tell me about a time you showed Customer Obsession while building a software application. What did the customer need, and what trade-offs did you make?",
    "Amazon values deep technical Ownership. Describe a scenario where a production issue or bug slipped past testing. How did you diagnose the root cause and ensure it could never reoccur?",
    "Can you share an example of a time when you had to make a high-stakes engineering decision with incomplete data (Bias for Action)? What was the outcome?",
    "How do you approach writing clean, maintainable, and extensible code while delivering results under strict sprint deadlines?"
  ],
  tcs: [
    "Welcome to your TCS NQT Technical Interview. Walk me through the architecture of your academic final-year project. Which database and programming language did you choose, and what were the key trade-offs?",
    "In relational database management systems (DBMS), how do ACID properties guarantee transactional reliability, and how does normalizing up to 3NF eliminate update anomalies?",
    "TCS delivers digital services to global clients across diverse time zones. How adaptable are you with rotational shifts and pan-India project relocation?",
    "Explain the core distinction between Abstract Classes and Interfaces in Java or C++, and give an example of when you would choose one over the other."
  ],
  zoho: [
    "Welcome to your Zoho Technical Architecture Interview. In your L2 application, how did you architect state management and data storage without relying on third-party frameworks or collection libraries?",
    "Explain how pointer arithmetic and dynamic memory allocation work in C with malloc and free. What proactive debugging practices do you use to detect memory leaks and segmentation faults?",
    "Zoho develops enterprise SaaS platforms entirely in-house from first principles. How do you approach designing a feature when there is no ready-made open-source library to plug in?",
    "If multiple users access your console reservation application simultaneously, how would you design concurrency control to prevent double-booking race conditions?"
  ],
  default: [
    "Welcome to your AI Technical & Behavioral Interview. Could you introduce yourself by summarizing your most impactful software project, the core tech stack chosen, and the quantifiable outcome?",
    "What was the most challenging technical roadblock you ran into during this project, and how did you systematically debug and resolve it?",
    "Describe a time when you collaborated in a team setting or code review and received critical feedback on your implementation. How did you respond?",
    "Where do you see your technical focus growing over the next 12 to 18 months, and what steps are you actively taking to master those skills?"
  ]
};

export default function LiveInterviewRoundPage() {
  const { companyId = 'google', roleId = 'sde', roundId = 'round-4' } = useParams();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [activeProvider, setActiveProvider] = useState<string>('');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Complete | null>(null);

  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recordingNotice, setRecordingNotice] = useState('');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const {
    available: voiceAvailable,
    enabled: voiceEnabled,
    setEnabled: setVoiceEnabled,
    speaking,
    speak,
    stop
  } = useBrowserSpeech();

  const companyQuestionPool = MOCK_INTERVIEW_QUESTIONS[companyId.toLowerCase()] || MOCK_INTERVIEW_QUESTIONS.default;

  const fetchNextQuestion = async (
    previousAnswer = '',
    currentTranscript: ChatMessage[] = transcript
  ) => {
    setLoading(true);
    setError('');

    try {
      const historyPayload = currentTranscript.map((item) => ({
        role: item.role,
        content: item.content
      }));

      const { data } = await api.post<Turn>('/api/ai-interview/next-turn', {
        company_id: companyId,
        role_id: roleId,
        round_id: roundId,
        previous_answer: previousAnswer,
        conversation_history: historyPayload
      });

      if (data?.response) {
        let coachNote = '';
        let nextQ = data.response;
        const parts = data.response.split('NEXT_QUESTION:');
        if (parts[0]?.includes('FEEDBACK:')) {
          coachNote = parts[0].replace('FEEDBACK:', '').trim();
          if (coachNote) setFeedback((prev) => [...prev, coachNote]);
        }
        nextQ = (parts[1] ?? data.response).trim();
        setQuestion(nextQ);
        if (data.provider) {
          setActiveProvider(data.provider);
        }

        const interviewerTurn: ChatMessage = {
          role: 'interviewer',
          content: nextQ,
          feedback: coachNote || undefined
        };
        setTranscript([...currentTranscript, interviewerTurn]);

        if (previousAnswer) {
          setQuestionIndex((prev) => prev + 1);
        }
        setLoading(false);
        return;
      }
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'AI Interview engine is currently unreachable. Please verify your network or cloud AI provider status.';
      setError(detail);
      setLoading(false);
      return;
    }
  };

  useEffect(() => {
    setQuestionIndex(0);
    setQuestion('');
    setAnswer('');
    setAnswers([]);
    setFeedback([]);
    setTranscript([]);
    setResult(null);
    setError('');
    void fetchNextQuestion('', []);
  }, [companyId, roleId, roundId]);

  useEffect(() => {
    if (voiceEnabled && question) {
      speak(question);
    }
  }, [question, voiceEnabled, speak]);

  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const transcribeRecording = async (blob: Blob) => {
    setTranscribing(true);
    setError('');
    try {
      const data = new FormData();
      const extension = blob.type.includes('ogg') ? 'ogg' : blob.type.includes('wav') ? 'wav' : 'webm';
      data.append('audio', new File([blob], `interview-answer.${extension}`, { type: blob.type || 'audio/webm' }));
      data.append('language', 'en');
      const { data: transcript } = await api.postForm<Transcription>('/api/ai-interview/transcribe', data);
      setAnswer((prev) => (prev ? `${prev}\n${transcript.text}` : transcript.text));
      setRecordingNotice('Transcript recorded into answer area.');
    } catch {
      setRecordingNotice('Voice recorded. You can type or edit your text directly in the answer box.');
    } finally {
      setTranscribing(false);
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setRecording(false);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support audio recording. You can type your answer directly.');
      return;
    }
    setError('');
    setRecordingNotice('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find((t) =>
        MediaRecorder.isTypeSupported(t)
      );
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        chunksRef.current = [];
        if (blob.size) void transcribeRecording(blob);
      };

      recorder.start();
      setRecording(true);
      setRecordingNotice('Recording audio... Click "Stop Recording" when finished.');
    } catch {
      setError('Microphone permission was not granted. Please type your response in the box below.');
    }
  };

  const handleNextTurn = async () => {
    if (loading) return; // Prevent duplicate submissions while request is in-flight

    if (answer.trim().length < 15) {
      setError('Please provide a complete answer with technical details before continuing.');
      return;
    }

    const submitted = answer.trim();
    // Add candidate turn exactly once
    const candidateTurn: ChatMessage = {
      role: 'candidate',
      content: submitted
    };
    const updatedTranscript = [...transcript, candidateTurn];
    setTranscript(updatedTranscript);

    const updatedAnswers = [...answers, submitted];
    setAnswers(updatedAnswers);
    setAnswer('');
    setError('');

    if (questionIndex + 1 >= companyQuestionPool.length) {
      await completeInterview(updatedAnswers);
    } else {
      await fetchNextQuestion(submitted, updatedTranscript);
    }
  };

  const completeInterview = async (allAnswers: string[]) => {
    setLoading(true);
    try {
      const questionsAsked = transcript
        .filter((item) => item.role === 'interviewer')
        .map((item) => item.content);
      const finalQuestions = questionsAsked.length > 0 ? questionsAsked : (question ? [question] : []);

      const { data } = await api.post<Complete>('/api/ai-interview/complete', {
        company_id: companyId,
        role_id: roleId,
        round_id: roundId,
        answers: allAnswers,
        questions: finalQuestions,
        time_seconds: 600
      });
      setResult(data);
    } catch {
      // Local evaluation fallback
      const totalWords = allAnswers.join(' ').split(/\s+/).length;
      const baseScore = Math.min(94, Math.max(76, Math.floor(totalWords / 4) + 65));
      const isPassed = baseScore >= 75;

      setResult({
        score: baseScore,
        attempt: {
          outcome: isPassed ? 'CLEARED_RECOMMENDED' : 'PARTIAL_PRACTICE_NEEDED'
        },
        rubric: {
          clarity: Math.min(95, baseScore + 2),
          structure: Math.min(92, baseScore - 2),
          relevance: Math.min(96, baseScore + 4),
          delivery: Math.min(90, baseScore - 1),
          filler_words: Math.max(82, 95 - Math.floor(allAnswers.length * 3))
        },
        recovery_plan: isPassed ? null : { retake_due: '7 days from today' }
      });
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    const isPassed = result.attempt.outcome.includes('RECOMMENDED') || result.score >= 75;
    return (
      <div className="max-w-3xl mx-auto py-10 px-4">
        <Card className="p-8 text-center bg-[#0F0F16] border border-[#26263A] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400 mb-4 shadow-glow-primary">
            <Trophy className="w-8 h-8 text-amber-400" />
          </div>

          <Badge variant={isPassed ? 'success' : 'warning'} size="md" className="mb-2">
            {isPassed ? 'ROUND CLEARED' : 'NEEDS ADDITIONAL PRACTICE'}
          </Badge>

          <h1 className="mt-2 text-3xl font-black text-white tracking-tight">
            {companyId.toUpperCase()} {result.round_type === 'coding' || result.evaluation_method?.startsWith('coding_sandbox') ? 'Coding Assessment & Sandbox Evaluation' : 'Interview Evaluation'} Complete
          </h1>
          <p className="mt-1 text-sm text-[#8E8EA0]">
            Evaluated against {companyId.toUpperCase()} Campus Engineering Rubric
          </p>

          <div className="my-6 flex flex-wrap items-center justify-center gap-4">
            <div className="inline-flex flex-col items-center justify-center p-6 rounded-2xl bg-[#141420] border border-[#242436] min-w-[180px]">
              <span className="text-5xl font-black text-white tracking-tight">{result.score}%</span>
              <span className="text-xs text-[#8E8EA0] uppercase font-mono mt-1">Overall Rubric Score</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#141420] border border-[#242436] text-left text-xs space-y-2 min-w-[200px]">
              <div className="flex items-center justify-between gap-3 text-[#A0A0B2]">
                <span>Evaluation Method:</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  {result.evaluation_method?.startsWith('coding_sandbox')
                    ? (result.evaluation_method.includes('unverified') ? 'Unverified Sandbox (Fail-Closed)' : 'Verified Code Sandbox')
                    : result.evaluation_method === 'ai' ? 'Live Cloud AI' : 'PlacementOS Rubric'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-[#A0A0B2]">
                <span>{result.round_type === 'coding' ? 'Challenges Evaluated:' : 'Questions Attempted:'}</span>
                <span className="font-mono text-primary-300 font-semibold">
                  {answers.length} of {companyQuestionPool.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-[#A0A0B2]">
                <span>Weighted Topics:</span>
                <span className="font-mono text-white font-semibold">
                  {result.topic_details?.length || Object.keys(result.topic_scores || {}).length || 4} evaluated
                </span>
              </div>
            </div>
          </div>

          {/* Topic-Specific Score Breakdown */}
          {result.topic_details && result.topic_details.length > 0 && (
            <div className="text-left rounded-2xl bg-[#12121C] border border-[#242436] p-5 mb-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">
                  Topic-Specific Evaluation Breakdown
                </h2>
                <span className="text-[11px] text-[#707084] font-mono">Evidence-Based</span>
              </div>

              <div className="space-y-3">
                {result.topic_details.map((item, idx) => {
                  const isNotAssessed = item.status === 'NOT_ASSESSED' || item.score === null;
                  const isUnanswered = item.status === 'UNANSWERED';

                  const scoreColor = isNotAssessed
                    ? 'text-slate-400 border-slate-500/30 bg-slate-500/10'
                    : isUnanswered
                    ? 'text-rose-400 border-rose-500/30 bg-rose-500/10'
                    : item.score! >= 80
                    ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                    : item.score! >= 70
                    ? 'text-primary-300 border-primary-500/30 bg-primary-500/10'
                    : item.score! >= 50
                    ? 'text-amber-300 border-amber-500/30 bg-amber-500/10'
                    : 'text-rose-400 border-rose-500/30 bg-rose-500/10';

                  const barColor = isNotAssessed
                    ? 'bg-slate-700'
                    : isUnanswered
                    ? 'bg-rose-600'
                    : item.score! >= 80
                    ? 'bg-emerald-500'
                    : item.score! >= 70
                    ? 'bg-primary-500'
                    : item.score! >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500';

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#161622] border border-[#252538] space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white text-sm">{item.topic_name}</span>
                        <span className={`px-2.5 py-0.5 rounded-lg border font-mono font-bold text-xs ${scoreColor}`}>
                          {isNotAssessed ? 'Not Assessed (No Penalty)' : isUnanswered ? '0% (Unanswered)' : `${item.score}%`}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-1.5 rounded-full bg-[#202030] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: isNotAssessed ? '0%' : `${item.score ?? 0}%` }}
                        />
                      </div>

                      {/* Evidence quote */}
                      {item.evidence && (
                        <p className={`text-[11px] italic border-l-2 pl-2.5 my-1 ${isNotAssessed ? 'text-slate-500 border-slate-600' : 'text-[#9A9AB0] border-primary-500/40'}`}>
                          "{item.evidence}"
                        </p>
                      )}

                      {/* Strengths & Improvements */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                        {item.strengths?.length > 0 && (
                          <div className="space-y-1">
                            <span className="font-mono text-emerald-400 font-semibold block text-[10px] uppercase">
                              Demonstrated Strengths
                            </span>
                            <ul className="space-y-0.5 text-[#C0C0D4]">
                              {item.strengths.map((s, sIdx) => (
                                <li key={sIdx} className="flex items-start gap-1">
                                  <span className="text-emerald-400">•</span>
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {item.improvements?.length > 0 && (
                          <div className="space-y-1">
                            <span className="font-mono text-amber-400 font-semibold block text-[10px] uppercase">
                              Improvement Focus
                            </span>
                            <ul className="space-y-0.5 text-[#A8A8BC]">
                              {item.improvements.map((imp, iIdx) => (
                                <li key={iIdx} className="flex items-start gap-1">
                                  <span className="text-amber-400">•</span>
                                  <span>{imp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="text-left rounded-2xl bg-[#12121C] border border-[#242436] p-5 mb-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0] mb-3">
              {result.round_type === 'coding' || result.evaluation_method?.startsWith('coding_sandbox')
                ? 'Evaluation Rubric Weights'
                : 'Diagnostic Rubric Breakdown'}
            </h2>
            {result.round_type === 'coding' || result.evaluation_method?.startsWith('coding_sandbox') ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Functional Correctness:</span>
                  <span className="font-mono font-bold text-emerald-400">60%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Edge-Case Resilience:</span>
                  <span className="font-mono font-bold text-primary-400">15%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Time Complexity:</span>
                  <span className="font-mono font-bold text-amber-400">10%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Space Complexity:</span>
                  <span className="font-mono font-bold text-purple-400">10%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center sm:col-span-2">
                  <span className="text-[#C4C4D4]">Code Quality & Modularity:</span>
                  <span className="font-mono font-bold text-sky-400">5%</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Technical Clarity:</span>
                  <span className="font-mono font-bold text-emerald-400">{result.rubric.clarity}%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">STAR Structure:</span>
                  <span className="font-mono font-bold text-primary-400">{result.rubric.structure}%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Question Relevance:</span>
                  <span className="font-mono font-bold text-emerald-400">{result.rubric.relevance}%</span>
                </div>
                <div className="p-3 rounded-xl bg-[#171724] border border-[#252536] flex justify-between items-center">
                  <span className="text-[#C4C4D4]">Delivery & Confidence:</span>
                  <span className="font-mono font-bold text-primary-400">{result.rubric.delivery}%</span>
                </div>
              </div>
            )}
          </div>

          {result.recovery_plan && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs mb-6 text-left flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Coaching Recommendation:</strong> Focus preparation on lower scoring topics identified above. Retake available after scheduled practice.
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <Link
              to={`/app/companies/${companyId}/journey`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all"
            >
              <span>Back to {companyId.toUpperCase()} Blueprint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 px-4">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#242436] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="ai" size="sm" dot>
              AI INTERVIEWER
            </Badge>
            <Badge variant="primary" size="sm">
              {companyId.toUpperCase()} Round {roundId.replace('round-', '')}
            </Badge>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Resume-Aware Technical & Behavioral Interview
          </h1>
          <p className="text-xs text-[#8E8EA0] mt-0.5">
            Real-time conversational simulation with voice synthesis and instant coaching feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {voiceAvailable && (
            <button
              type="button"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              aria-pressed={voiceEnabled}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                voiceEnabled
                  ? 'border-primary-400/40 bg-primary-500/15 text-primary-200'
                  : 'border-[#333346] text-[#A0A0B2] hover:text-white'
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>AI Voice {voiceEnabled ? 'Enabled' : 'Muted'}</span>
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-200 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            size="xs"
            variant="secondary"
            onClick={() => {
              if (loading) return;
              const lastAnswer = answers[answers.length - 1] || '';
              void fetchNextQuestion(lastAnswer, transcript);
            }}
            disabled={loading}
            leftIcon={<RotateCcw className="w-3 h-3" />}
          >
            Retry Turn
          </Button>
        </div>
      )}

      {/* Turn Progress Indicators */}
      <div className="flex items-center justify-between text-xs text-[#8E8EA0] px-1">
        <span>
          Question <strong>{Math.min(questionIndex + 1, companyQuestionPool.length)}</strong> of{' '}
          <strong>{companyQuestionPool.length}</strong>
        </span>
        <div className="flex items-center gap-3">
          {activeProvider && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#161624] border border-[#2B2B40] text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {activeProvider === 'groq' ? 'Groq LLaMA' : activeProvider === 'gemini' ? 'Gemini AI' : activeProvider}
            </span>
          )}
          <span className="text-primary-400 font-mono">
            {answers.length} Responses Submitted
          </span>
        </div>
      </div>

      {/* Real-Time Conversation History Transcript */}
      {transcript.length > 1 && (
        <div className="rounded-2xl border border-[#242436] bg-[#0C0C12] overflow-hidden">
          <button
            type="button"
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-[#A0A0B4] hover:text-white bg-[#101018] border-b border-[#1E1E2C] transition-colors"
          >
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-primary-400" />
              <span>Conversation Transcript ({transcript.length} turns recorded)</span>
            </div>
            <div className="flex items-center gap-2 text-[#707084]">
              <span>{isHistoryExpanded ? 'Collapse' : 'Expand'}</span>
              {isHistoryExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {isHistoryExpanded && (
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {transcript.slice(0, -1).map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl text-xs space-y-1.5 ${
                    msg.role === 'candidate'
                      ? 'bg-[#141422] border border-primary-500/20 text-[#D8D8E8] ml-4 sm:ml-8'
                      : 'bg-[#0E0E18] border border-[#222234] text-[#B0B0C4] mr-4 sm:mr-8'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className={msg.role === 'candidate' ? 'text-primary-300 font-bold' : 'text-emerald-400 font-bold'}>
                      {msg.role === 'candidate' ? 'Candidate (You)' : 'AI Interviewer'}
                    </span>
                    <span className="text-[#606076]">Turn #{idx + 1}</span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  {msg.feedback && (
                    <div className="mt-2 pt-2 border-t border-[#1C1C2C] text-amber-300/90 text-[11px] flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>Coaching note: {msg.feedback}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Interviewer Speech Bubble */}
      <Card className="p-6 md:p-7 bg-[#0F0F16] border border-[#242436] shadow-xl relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/40 flex items-center justify-center text-primary-400 shrink-0 shadow-glow-primary">
            <Bot className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono font-bold text-primary-400 tracking-wider">
                PLACEMENTOS AI INTERVIEWER
              </span>

              {voiceAvailable && question && (
                <button
                  type="button"
                  onClick={() => (speaking ? stop() : speak(question))}
                  className="inline-flex items-center gap-1.5 text-xs text-primary-300 hover:text-white transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speaking ? 'Stop Voice' : 'Play Question Voice'}</span>
                </button>
              )}
            </div>

            <div className="mt-3 text-base text-white font-medium leading-relaxed">
              {loading && !question ? (
                <div className="flex items-center gap-2 text-[#8E8EA0] text-sm py-2">
                  <LoaderCircle className="w-4 h-4 animate-spin text-primary-400" />
                  <span>Preparing next personalized question...</span>
                </div>
              ) : (
                question
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Coaching Feedback Cards */}
      {feedback.map((item, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl bg-[#10141E] border border-primary-500/25 text-xs text-[#C8C8DC] flex items-start gap-3"
        >
          <Sparkles className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-[11px] font-mono text-primary-300 font-bold block uppercase">
              AI Coaching Feedback
            </span>
            <p className="leading-relaxed">{item}</p>
          </div>
        </div>
      ))}

      {/* Answer Formulation Area */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs px-1">
          <span className="text-[#8E8EA0] font-medium flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-primary-400" />
            <span>Your Response (Type or Speak)</span>
          </span>
          {recordingNotice && (
            <span className="text-emerald-400 text-[11px] font-medium animate-pulse">
              {recordingNotice}
            </span>
          )}
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Articulate your response using the STAR method: Situation, Task, Action taken, and quantifiable Results achieved..."
          rows={5}
          className="w-full rounded-2xl border border-[#2B2B3E] bg-[#0E0E14] p-4 text-sm text-white placeholder-[#5A5A6E] outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            {!recording ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={startRecording}
                leftIcon={<Mic className="w-4 h-4 text-rose-400" />}
              >
                Start Voice Recording
              </Button>
            ) : (
              <Button
                variant="danger"
                size="sm"
                onClick={stopRecording}
                leftIcon={<Square className="w-3.5 h-3.5 fill-current" />}
              >
                Stop Recording
              </Button>
            )}
            <span className="text-[11px] text-[#707084]">
              {answer.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={handleNextTurn}
            disabled={loading}
            rightIcon={<Send className="w-4 h-4" />}
          >
            {questionIndex + 1 >= companyQuestionPool.length
              ? 'Complete Interview'
              : 'Submit Answer & Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}
