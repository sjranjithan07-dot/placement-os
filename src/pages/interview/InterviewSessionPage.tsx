import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, Shield, Sparkles, CheckCircle2, Award, Info } from 'lucide-react';
import InterviewWelcome from '../../components/interview/InterviewWelcome';
import InterviewProgress from '../../components/interview/InterviewProgress';
import InterviewQuestion from '../../components/interview/InterviewQuestion';
import AnswerEditor from '../../components/interview/AnswerEditor';
import InterviewEvaluation from '../../components/interview/InterviewEvaluation';
import InterviewSummary from '../../components/interview/InterviewSummary';
import CameraPreview from '../../components/interview/CameraPreview';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { MOCK_INTERVIEW_QUESTIONS, InterviewQuestion as QuestionType } from '../../data/mockInterviewQuestions';
import { interviewService, MockEvaluationResult } from '../../services/interviewService';
import { useUserStore } from '../../store/userStore';

type InterviewStage = 'welcome' | 'question' | 'evaluation' | 'summary';

export const InterviewSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const { targetRole } = useUserStore();

  const [stage, setStage] = useState<InterviewStage>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(1500); // 25 mins
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<MockEvaluationResult | null>(null);
  const [completedScores, setCompletedScores] = useState<number[]>([]);

  const questions = MOCK_INTERVIEW_QUESTIONS.slice(0, 5);
  const currentQ: QuestionType = questions[currentQuestionIndex] || questions[0];

  // Timer countdown
  useEffect(() => {
    if (stage === 'welcome' || stage === 'summary') return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  const handleStartInterview = () => {
    setStage('question');
    setCurrentQuestionIndex(0);
    setCompletedScores([]);
  };

  const handleSubmitAnswer = async (answerText: string) => {
    setIsSubmitting(true);
    try {
      const evalResult = await interviewService.evaluateTextAnswer(String(currentQ.id), answerText);
      setCurrentEvaluation(evalResult);
      setCompletedScores((prev) => [...prev, evalResult.overallScore]);
      setStage('evaluation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setCurrentEvaluation(null);
      setStage('question');
    } else {
      setStage('summary');
    }
  };

  const averageScore = completedScores.length
    ? Math.round(completedScores.reduce((a, b) => a + b, 0) / completedScores.length)
    : 72;

  return (
    <div className="space-y-6 max-w-6xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Institutional Header Banner */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-[#0B1528]/85 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Building className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
          <span className="font-semibold tracking-wide text-slate-900 dark:text-white">Easwari Engineering College, Chennai</span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="text-slate-600 dark:text-slate-300">AI Interview Preparation System</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" size="xs" className="border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] font-mono">
            {targetRole || 'Software Engineer Track'}
          </Badge>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Google Tier-1 Mock</span>
        </div>
      </div>

      {/* STAGE 1: WELCOME & PRIVACY DISCLOSURE */}
      {stage === 'welcome' && (
        <InterviewWelcome
          onStart={handleStartInterview}
          targetRole={targetRole || 'Software Engineer'}
          targetCompany="Google"
        />
      )}

      {/* STAGE 2: QUESTION & ANSWER EDITOR (SPLIT LAYOUT WITH LIVE CAMERA PREVIEW) */}
      {stage === 'question' && (
        <div className="space-y-6">
          <InterviewProgress
            currentIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            category={currentQ.category || currentQ.type}
            timeRemainingSeconds={secondsRemaining}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Question + Answer Editor */}
            <div className="lg:col-span-8 space-y-6">
              <InterviewQuestion question={currentQ} />

              <AnswerEditor
                onSubmit={handleSubmitAnswer}
                isSubmitting={isSubmitting}
                sampleAnswer={currentQ.sampleGoodAnswer}
              />
            </div>

            {/* Right 4 Cols: Live Camera Preview & Real-Time Composure Telemetry */}
            <div className="lg:col-span-4 space-y-4">
              <Card variant="default" className="p-3.5 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                    AI Presence Assistant
                  </span>
                  <Badge variant="outline" size="xs" className="text-[10px] text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono">
                    Face Mesh Active
                  </Badge>
                </div>
                <CameraPreview candidateName="Candidate Live Preview" className="aspect-[4/3]" />
              </Card>

              {/* STAR Framework Teleprompter Card */}
              <Card variant="default" className="p-5 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl space-y-3.5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>STAR Rubric Teleprompter</span>
                </div>
                <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                    <strong className="text-[#0070AD] dark:text-[#00C2FF] font-mono mr-1">S</strong>ituation: Set the technical context & project scenario.
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                    <strong className="text-[#0070AD] dark:text-[#00C2FF] font-mono mr-1">T</strong>ask: What was your specific responsibility or bottleneck?
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                    <strong className="text-[#0070AD] dark:text-[#00C2FF] font-mono mr-1">A</strong>ction: What tools, algorithms, or fixes did you build?
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                    <strong className="text-[#0070AD] dark:text-[#00C2FF] font-mono mr-1">R</strong>esult: Quantify impact (latency, CPU %, user growth).
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Target speaking rate: 130–160 WPM • Avoid filler clusters
                </p>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: EVALUATION FEEDBACK */}
      {stage === 'evaluation' && currentEvaluation && (
        <div className="space-y-6">
          <InterviewProgress
            currentIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            category={currentQ.category || currentQ.type}
            timeRemainingSeconds={secondsRemaining}
          />

          <InterviewQuestion question={currentQ} />

          <InterviewEvaluation
            evaluation={currentEvaluation}
            onNext={handleNextQuestion}
            isLastQuestion={currentQuestionIndex + 1 >= questions.length}
          />
        </div>
      )}

      {/* STAGE 4: INTERVIEW SUMMARY & NEXT STEPS */}
      {stage === 'summary' && (
        <InterviewSummary
          overallScore={averageScore}
          totalQuestions={questions.length}
          onRetake={handleStartInterview}
        />
      )}
    </div>
  );
};

export default InterviewSessionPage;
