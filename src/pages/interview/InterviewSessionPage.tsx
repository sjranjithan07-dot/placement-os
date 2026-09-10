import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InterviewWelcome from '../../components/interview/InterviewWelcome';
import InterviewProgress from '../../components/interview/InterviewProgress';
import InterviewQuestion from '../../components/interview/InterviewQuestion';
import AnswerEditor from '../../components/interview/AnswerEditor';
import InterviewEvaluation from '../../components/interview/InterviewEvaluation';
import InterviewSummary from '../../components/interview/InterviewSummary';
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
    <div className="space-y-6 max-w-4xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* STAGE 1: WELCOME & PRIVACY DISCLOSURE */}
      {stage === 'welcome' && (
        <InterviewWelcome
          onStart={handleStartInterview}
          targetRole={targetRole || 'Software Engineer'}
          targetCompany="Google"
        />
      )}

      {/* STAGE 2: QUESTION & ANSWER EDITOR */}
      {stage === 'question' && (
        <div className="space-y-6">
          <InterviewProgress
            currentIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            category={currentQ.category || currentQ.type}
            timeRemainingSeconds={secondsRemaining}
          />

          <InterviewQuestion question={currentQ} />

          <AnswerEditor
            onSubmit={handleSubmitAnswer}
            isSubmitting={isSubmitting}
            sampleAnswer={currentQ.sampleGoodAnswer}
          />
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
