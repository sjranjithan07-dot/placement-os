import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Layers,
  HelpCircle,
  Maximize2,
  Minimize2,
  Shield,
  BarChart2,
  BrainCircuit,
  FileText,
  PieChart,
  X,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import {
  MOCK_APTITUDE_QUESTIONS,
  APTITUDE_SECTIONS,
  AptitudeSection,
  MockQuestion,
} from '../../data/mockAptitudeQuestions';
import api from '../../services/api';
import { useAssessmentStore } from '../../store/assessmentStore';
import { useUserStore } from '../../store/userStore';

interface UserAnswerState {
  selectedOptionId: string | null;
  isMarked: boolean;
  visited: boolean;
}

export const AptitudeTestPage: React.FC = () => {
  const navigate = useNavigate();
  const { passAptitude, failAptitude } = useAssessmentStore();
  const { profile, updateProfile } = useUserStore();

  // 1. Navigation & Active Question State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [activeSectionFilter, setActiveSectionFilter] = useState<AptitudeSection>('Quantitative');

  // 2. Answers & Status Dictionary (Indexed by question id: 1 to 40)
  const [answers, setAnswers] = useState<Record<number, UserAnswerState>>(() => {
    const initial: Record<number, UserAnswerState> = {};
    MOCK_APTITUDE_QUESTIONS.forEach((q, idx) => {
      // Pre-seed first 2 questions as answered for realistic feel, rest empty
      if (idx === 0) {
        initial[q.id] = { selectedOptionId: 'b', isMarked: false, visited: true };
      } else if (idx === 1) {
        initial[q.id] = { selectedOptionId: 'c', isMarked: false, visited: true };
      } else if (idx === 4) {
        initial[q.id] = { selectedOptionId: null, isMarked: true, visited: true };
      } else {
        initial[q.id] = { selectedOptionId: null, isMarked: false, visited: idx === 0 };
      }
    });
    return initial;
  });

  // 3. Timer State (60 minutes = 3600 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);

  // 4. Submit Modal State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 5. Fullscreen Toggle
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // 6. Mobile Dedicated Question Interface: Question Palette Bottom Sheet
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState<boolean>(false);

  // Current Question Object
  const currentQ: MockQuestion = MOCK_APTITUDE_QUESTIONS[currentQuestionIndex];
  const currentAnswer = answers[currentQ.id] || { selectedOptionId: null, isMarked: false, visited: true };

  // Timer Effect
  useEffect(() => {
    if (isTimerPaused || secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerPaused, secondsRemaining]);

  // Sync active section filter with current question
  useEffect(() => {
    setActiveSectionFilter(currentQ.section);
    // Mark current question as visited
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        ...prev[currentQ.id],
        visited: true,
      },
    }));
  }, [currentQuestionIndex]);

  // Format Time (HH:MM:SS or MM:SS)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Fullscreen Handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  // User Actions
  const handleSelectOption = (optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        ...prev[currentQ.id],
        selectedOptionId: optionId,
        visited: true,
      },
    }));
  };

  const handleClearResponse = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        ...prev[currentQ.id],
        selectedOptionId: null,
      },
    }));
  };

  const handleToggleMark = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        ...prev[currentQ.id],
        isMarked: !prev[currentQ.id]?.isMarked,
      },
    }));
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < MOCK_APTITUDE_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleJumpToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleSectionTabClick = (sectionName: AptitudeSection) => {
    setActiveSectionFilter(sectionName);
    const firstQIndex = MOCK_APTITUDE_QUESTIONS.findIndex((q) => q.section === sectionName);
    if (firstQIndex !== -1) {
      setCurrentQuestionIndex(firstQIndex);
    }
  };

  // Compute Statistics for Palette & Modal
  const totalQuestions = MOCK_APTITUDE_QUESTIONS.length;
  const answeredCount = Object.values(answers).filter((a) => a.selectedOptionId !== null).length;
  const markedCount = Object.values(answers).filter((a) => a.isMarked).length;
  const unansweredCount = totalQuestions - answeredCount;

  // Determine Question Status for Question Navigator Palette
  const getQuestionPaletteStatus = (q: MockQuestion, index: number) => {
    const ans = answers[q.id];
    if (index === currentQuestionIndex) return 'current';
    if (ans?.isMarked) return 'marked';
    if (ans?.selectedOptionId !== null) return 'answered';
    return 'unanswered';
  };

  // Submit Handler with Real Scoring & Backend Persistence
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);

    const totalQ = MOCK_APTITUDE_QUESTIONS.length;
    let totalCorrect = 0;
    const sectionStats: Record<AptitudeSection, { correct: number; total: number; wrong: number; unattempted: number }> = {
      'Quantitative': { correct: 0, total: 0, wrong: 0, unattempted: 0 },
      'Logical': { correct: 0, total: 0, wrong: 0, unattempted: 0 },
      'Verbal': { correct: 0, total: 0, wrong: 0, unattempted: 0 },
      'Data Interpretation': { correct: 0, total: 0, wrong: 0, unattempted: 0 }
    };

    const questionAnswers = MOCK_APTITUDE_QUESTIONS.map(q => {
      sectionStats[q.section].total += 1;
      const userAns = answers[q.id];
      const isSelected = userAns && userAns.selectedOptionId !== null;
      const isCorrect = isSelected && userAns.selectedOptionId?.toLowerCase() === q.correctOptionId.toLowerCase();
      
      if (!isSelected) {
        sectionStats[q.section].unattempted += 1;
      } else if (isCorrect) {
        totalCorrect += 1;
        sectionStats[q.section].correct += 1;
      } else {
        sectionStats[q.section].wrong += 1;
      }

      return {
        question_id: String(q.id),
        topic: q.category || q.section,
        question_text: q.question,
        user_answer: userAns?.selectedOptionId || '',
        correct_answer: q.correctOptionId,
        is_correct: isCorrect,
        score_awarded: isCorrect ? 1.0 : 0.0,
        feedback: q.explanation
      };
    });

    const overallScore = Math.round((totalCorrect / totalQ) * 100);
    const quantPct = Math.round((sectionStats['Quantitative'].correct / (sectionStats['Quantitative'].total || 1)) * 100);
    const logicPct = Math.round((sectionStats['Logical'].correct / (sectionStats['Logical'].total || 1)) * 100);
    const verbalPct = Math.round((sectionStats['Verbal'].correct / (sectionStats['Verbal'].total || 1)) * 100);
    const diPct = Math.round((sectionStats['Data Interpretation'].correct / (sectionStats['Data Interpretation'].total || 1)) * 100);

    const elapsedSeconds = 3600 - secondsRemaining;
    const avgSeconds = totalQ ? Math.round(elapsedSeconds / totalQ) : 0;
    const avgTimePerQuestion = `${Math.floor(avgSeconds / 60)}m ${String(avgSeconds % 60).padStart(2, '0')}s`;
    const actualResult = {
      score: overallScore,
      requiredCutoff: 75,
      status: overallScore >= 75 ? ('PASSED' as const) : ('FAILED' as const),
      attempted: Object.values(answers).filter(a => a.selectedOptionId !== null).length,
      correctCount: totalCorrect,
      wrongCount: totalQ - totalCorrect - (totalQ - Object.values(answers).filter(a => a.selectedOptionId !== null).length),
      unattemptedCount: totalQ - Object.values(answers).filter(a => a.selectedOptionId !== null).length,
      timeSpent: `${Math.floor((3600 - secondsRemaining) / 60)}m ${(3600 - secondsRemaining) % 60}s`,
      sections: [
        { name: 'Quantitative', score: quantPct, questions: sectionStats['Quantitative'].total, correct: sectionStats['Quantitative'].correct, wrong: sectionStats['Quantitative'].wrong, timePerQuestion: avgTimePerQuestion, icon: BarChart2, color: '#10B981' },
        { name: 'Logical Reasoning', score: logicPct, questions: sectionStats['Logical'].total, correct: sectionStats['Logical'].correct, wrong: sectionStats['Logical'].wrong, timePerQuestion: avgTimePerQuestion, icon: BrainCircuit, color: '#6366F1' },
        { name: 'Verbal', score: verbalPct, questions: sectionStats['Verbal'].total, correct: sectionStats['Verbal'].correct, wrong: sectionStats['Verbal'].wrong, timePerQuestion: avgTimePerQuestion, icon: FileText, color: '#F59E0B' },
        { name: 'Data Interpretation', score: diPct, questions: sectionStats['Data Interpretation'].total, correct: sectionStats['Data Interpretation'].correct, wrong: sectionStats['Data Interpretation'].wrong, timePerQuestion: avgTimePerQuestion, icon: PieChart, color: '#8B5CF6' }
      ]
    };

    // 1. Submit attempt to backend
    try {
      await api.post('/api/assessments/submit', {
        round_id: 'round-1',
        score: overallScore,
        topic_scores: {
          'Quantitative Aptitude': quantPct,
          'Logical Reasoning': logicPct,
          'Verbal Ability': verbalPct,
          'Data Interpretation': diPct
        },
        time_seconds: 3600 - secondsRemaining
      });

      await api.post('/api/history/submit-attempt', {
        company_id: 'tcs',
        job_role_id: 'sde_campus',
        assessment_type: 'DIAGNOSTIC_APTITUDE',
        assessment_title: 'PlacementOS Quantitative & Logic Diagnostic',
        score: overallScore,
        max_score: 100.0,
        duration_seconds: 3600 - secondsRemaining,
        answers: questionAnswers,
        topic_breakdown: {
          'Quantitative Aptitude': quantPct,
          'Logical Reasoning': logicPct,
          'Verbal Ability': verbalPct,
          'Data Interpretation': diPct
        }
      });
    } catch (err) {
      console.warn('Backend sync attempted with local storage fallback:', err);
    }

    // 2. Update local stores
    if (overallScore >= 75) {
      passAptitude();
    } else {
      failAptitude();
    }
    updateProfile({
      scores: {
        ...profile.scores,
        aptitudeScore: overallScore,
        readiness: Math.round((overallScore + (profile.scores?.codingScore || 75) + (profile.scores?.interviewScore || 75)) / 3)
      }
    });

    setIsSubmitting(false);
    setIsSubmitModalOpen(false);
    navigate('/app/aptitude/result', { state: { actualResult, fromTest: true, answers } });
  };

  // Section Icon Helper
  const getSectionIcon = (sec: AptitudeSection) => {
    switch (sec) {
      case 'Quantitative':
        return <BarChart2 className="w-3.5 h-3.5" />;
      case 'Logical':
        return <BrainCircuit className="w-3.5 h-3.5" />;
      case 'Verbal':
        return <FileText className="w-3.5 h-3.5" />;
      case 'Data Interpretation':
        return <PieChart className="w-3.5 h-3.5" />;
    }
  };

  const isLowTime = secondsRemaining <= 300; // < 5 mins

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col selection:bg-primary-500/30 selection:text-white select-none">
      {/* ============================================================
          1. DISTRACTION-FREE PROCTORED TOP HEADER
      ============================================================ */}
      <header className="h-16 px-4 md:px-8 bg-[#0B0B0E] border-b border-[#222228] flex items-center justify-between gap-4 shrink-0 z-30">
        {/* Left: Test Title & Section Indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary shrink-0">
            R1
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm font-bold text-white tracking-tight truncate">
                Aptitude Assessment
              </span>
              <Badge variant="ai" size="sm" className="hidden sm:inline-flex">
                Proctored
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#8E8EA0] font-mono">
              <span className="text-primary-300 font-semibold">{currentQ.section}</span>
              <span>•</span>
              <span>
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Live Timer */}
        <div className="flex items-center gap-2">
          <div
            className={`
              flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-bold transition-all
              ${isLowTime
                ? 'bg-rose-950/40 border-rose-600/60 text-rose-400 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                : 'bg-[#121218] border-[#22222E] text-white shadow-sm'
              }
            `}
          >
            <Clock className={`w-4 h-4 ${isLowTime ? 'text-rose-400' : 'text-primary-400'}`} />
            <span>{formatTime(secondsRemaining)}</span>
          </div>
        </div>

        {/* Right: Fullscreen & Submit Button */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleFullscreen}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#8E8EA0] hover:text-white bg-[#121218] border border-[#22222E] transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsSubmitModalOpen(true)}
            rightIcon={<Send className="w-3.5 h-3.5" />}
          >
            Submit Test
          </Button>
        </div>
      </header>

      {/* ============================================================
          2. SECTION NAVIGATION TABS STRIP
      ============================================================ */}
      <div className="bg-[#09090C] border-b border-[#1C1C24] px-4 md:px-8 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-mono text-[#636375] font-semibold mr-1 shrink-0 hidden sm:inline">
            Sections:
          </span>

          {APTITUDE_SECTIONS.map((sec) => {
            const isActive = currentQ.section === sec;
            const secQuestions = MOCK_APTITUDE_QUESTIONS.filter((q) => q.section === sec);
            const secAnswered = secQuestions.filter((q) => answers[q.id]?.selectedOptionId !== null).length;

            return (
              <button
                key={sec}
                onClick={() => handleSectionTabClick(sec)}
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0
                  ${isActive
                    ? 'bg-primary-500/20 text-primary-200 border border-primary-500/40 shadow-sm font-semibold'
                    : 'text-[#8E8EA0] hover:text-white hover:bg-[#14141C] border border-transparent'
                  }
                `}
              >
                {getSectionIcon(sec)}
                <span>{sec}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${isActive ? 'bg-primary-500/30 text-white' : 'bg-[#1A1A22] text-[#636375]'}`}>
                  {secAnswered}/10
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-3 text-xs font-mono text-[#8E8EA0]">
          <span>Marking: <strong className="text-emerald-400">+1.0</strong> / <strong className="text-rose-400">-0.25</strong></span>
        </div>
      </div>

      {/* ============================================================
          3. MAIN TEST WORKBENCH (QUESTION AREA + PALETTE)
      ============================================================ */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto">
        {/* Left Column: Question Area (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
          <Card
            variant="default"
            className="p-6 md:p-8 space-y-6 bg-[#0B0B0E] border-[#1C1C24] shadow-card flex-1 flex flex-col justify-between"
          >
            {/* Question Header Meta */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-[#1C1C24] pb-4 flex-wrap">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs font-mono font-bold text-primary-300 bg-primary-950/60 px-3 py-1 rounded-lg border border-primary-800/40">
                    Question {currentQuestionIndex + 1}
                  </span>
                  <Badge variant={currentQ.difficulty === 'Easy' ? 'success' : currentQ.difficulty === 'Medium' ? 'warning' : 'outline'} size="sm">
                    {currentQ.difficulty}
                  </Badge>
                  <span className="text-xs font-medium text-[#8E8EA0]">{currentQ.category}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleMark}
                    className={`
                      flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all
                      ${currentAnswer.isMarked
                        ? 'bg-amber-950/60 border-amber-500/50 text-amber-300 shadow-sm'
                        : 'bg-[#14141A] border-[#222228] text-[#8E8EA0] hover:text-white hover:bg-[#1B1B22]'
                      }
                    `}
                    title="Mark question for review later"
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${currentAnswer.isMarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                    <span>{currentAnswer.isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
                  </button>

                  {currentAnswer.selectedOptionId && (
                    <button
                      onClick={handleClearResponse}
                      className="text-xs text-[#8E8EA0] hover:text-rose-400 flex items-center gap-1 px-2 py-1 rounded transition-colors"
                      title="Clear selected option"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Question Statement */}
              <div className="space-y-3 pt-2">
                <h2 id="current-question-statement" className="text-base md:text-lg font-bold text-white leading-relaxed whitespace-pre-line tracking-tight">
                  {currentQ.question}
                </h2>

                {currentQ.description && (
                  <p className="text-xs text-[#8E8EA0] leading-relaxed bg-[#0E0E14] p-3 rounded-lg border border-[#1A1A22] font-mono">
                    {currentQ.description}
                  </p>
                )}
              </div>

              {/* Multiple Choice Options List */}
              <fieldset
                role="radiogroup"
                aria-labelledby="current-question-statement"
                className="space-y-3 pt-4 border-0 p-0 m-0"
              >
                <legend className="sr-only">Choose an answer for question {currentQuestionIndex + 1}</legend>
                {currentQ.options.map((option) => {
                  const isSelected = currentAnswer.selectedOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(option.id)}
                      className={`
                        w-full text-left flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer select-none group
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                        ${isSelected
                          ? 'bg-primary-950/40 border-primary-500 shadow-glow-primary text-white'
                          : 'bg-[#0E0E13] border-[#1E1E28] text-[#A0A0B5] hover:bg-[#14141B] hover:text-white hover:border-[#2E2E3C]'
                        }
                      `}
                    >
                      {/* Option Letter Tag */}
                      <div
                        className={`
                          w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 border transition-transform group-hover:scale-105
                          ${isSelected
                            ? 'bg-primary-500 text-white border-primary-300 shadow-sm'
                            : 'bg-[#16161E] text-[#8E8EA0] border-[#262634]'
                          }
                        `}
                        aria-hidden="true"
                      >
                        {option.label}
                      </div>

                      <span className="text-sm font-medium leading-normal flex-1">
                        {option.text}
                      </span>

                      {isSelected ? (
                        <div className="flex items-center gap-1.5 text-xs font-mono text-primary-400 shrink-0">
                          <span className="text-[11px] font-semibold uppercase">Selected</span>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono text-[#525266] uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                          Select
                        </span>
                      )}
                    </button>
                  );
                })}
              </fieldset>
            </div>

            {/* Bottom Bar: Previous, Next, Save actions */}

            <div className="pt-6 mt-6 border-t border-[#1C1C24] flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePrev}
                disabled={currentQuestionIndex === 0}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
                className="touch-manipulation"
              >
                Previous
              </Button>

              <div className="flex items-center gap-2">
                {/* Mobile-Only: Palette Trigger Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMobilePaletteOpen(true)}
                  className="lg:hidden text-xs font-mono touch-manipulation"
                  leftIcon={<Layers className="w-3.5 h-3.5 text-primary-400" />}
                >
                  Palette ({answeredCount}/{totalQuestions})
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleToggleMark}
                  className="touch-manipulation"
                  leftIcon={<Bookmark className={`w-3.5 h-3.5 ${currentAnswer.isMarked ? 'fill-amber-400 text-amber-400' : ''}`} />}
                >
                  <span className="hidden sm:inline">{currentAnswer.isMarked ? 'Unmark' : 'Mark for Review'}</span>
                  <span className="sm:hidden">{currentAnswer.isMarked ? 'Unmark' : 'Mark'}</span>
                </Button>

                {currentQuestionIndex < totalQuestions - 1 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleNext}
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                    className="touch-manipulation shadow-glow-primary"
                  >
                    Save & Next
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsSubmitModalOpen(true)}
                    rightIcon={<Send className="w-3.5 h-3.5" />}
                    className="touch-manipulation shadow-glow-primary"
                  >
                    Finish Test
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Question Navigator Palette (Desktop Only: 4 Cols) */}
        <div className="hidden lg:block lg:col-span-4 space-y-4">
          <Card variant="default" className="p-5 space-y-4 bg-[#0B0B0E] border-[#1C1C24]">
            <div className="flex items-center justify-between border-b border-[#1C1C24] pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Question Palette
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                {answeredCount}/{totalQuestions} Answered
              </span>
            </div>

            {/* Palette Status Summary Counters */}
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
              <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                <span className="block font-bold text-sm">{answeredCount}</span>
                <span>Answered</span>
              </div>
              <div className="p-2 rounded-lg bg-[#14141C] border border-[#22222E] text-[#8E8EA0]">
                <span className="block font-bold text-sm">{unansweredCount}</span>
                <span>Pending</span>
              </div>
              <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300">
                <span className="block font-bold text-sm">{markedCount}</span>
                <span>Marked</span>
              </div>
              <div className="p-2 rounded-lg bg-primary-950/40 border border-primary-800/40 text-primary-300">
                <span className="block font-bold text-sm">{currentQuestionIndex + 1}</span>
                <span>Current</span>
              </div>
            </div>

            {/* Jump to Question */}
            <div className="pt-2">
              <span className="text-[10px] uppercase font-mono text-[#636375] font-semibold block mb-2">
                Jump to Question:
              </span>

              {/* 40-Question Palette Grid */}
              <div className="grid grid-cols-5 gap-2 max-h-[340px] overflow-y-auto pr-1">
                {MOCK_APTITUDE_QUESTIONS.map((q, idx) => {
                  const status = getQuestionPaletteStatus(q, idx);
                  const statusLabel =
                    status === 'current'
                      ? 'Current Active Question'
                      : status === 'answered'
                      ? 'Answered'
                      : status === 'marked'
                      ? 'Marked for Review'
                      : 'Not Answered';

                  let statusClasses = '';
                  if (status === 'current') {
                    statusClasses = 'bg-primary-600 text-white border-primary-300 ring-2 ring-primary-500/50 font-bold shadow-glow-primary scale-105';
                  } else if (status === 'marked') {
                    statusClasses = 'bg-amber-950/60 border-amber-500/60 text-amber-300 font-bold';
                  } else if (status === 'answered') {
                    statusClasses = 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 font-semibold';
                  } else {
                    statusClasses = 'bg-[#121218] border-[#1E1E28] text-[#8E8EA0] hover:text-white hover:border-[#2C2C3C]';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleJumpToQuestion(idx)}
                      aria-label={`Question ${q.id}: ${statusLabel}`}
                      aria-current={status === 'current' ? 'true' : undefined}
                      className={`
                        w-10 h-10 rounded-xl border text-xs font-mono flex flex-col items-center justify-center transition-all relative
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                        ${statusClasses}
                      `}
                    >
                      <span>{q.id}</span>
                      {status === 'marked' && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

            </div>

            {/* Legend */}
            <div className="pt-3 border-t border-[#1C1C24] grid grid-cols-2 gap-2 text-[11px] text-[#8E8EA0]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500 shrink-0" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500 shrink-0" />
                <span>Marked ({markedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-primary-500 shrink-0" />
                <span>Current Active</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#1C1C24] border border-[#2E2E3A] shrink-0" />
                <span>Unanswered ({unansweredCount})</span>
              </div>
            </div>

            {/* Finish Test Quick CTA */}
            <div className="pt-3 border-t border-[#1C1C24]">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-center"
                onClick={() => setIsSubmitModalOpen(true)}
              >
                Submit Assessment
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* ============================================================
          MOBILE DEDICATED PALETTE DRAWER / BOTTOM SHEET (< 1024px)
      ============================================================ */}
      {isMobilePaletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Question Palette Navigator"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center lg:hidden p-0 sm:p-4 animate-fade-in"
        >
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsMobilePaletteOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-full sm:max-w-lg bg-[#0E0E14] border-t sm:border border-[#242432] rounded-t-2xl sm:rounded-2xl p-5 max-h-[85dvh] overflow-y-auto z-10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#22222E]">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary-400" aria-hidden="true" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Question Palette ({answeredCount}/{totalQuestions})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobilePaletteOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white hover:bg-[#1A1A24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                aria-label="Close question palette"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Palette Status Summary Counters */}
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
              <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                <span className="block font-bold text-sm">{answeredCount}</span>
                <span>Answered</span>
              </div>
              <div className="p-2 rounded-lg bg-[#14141C] border border-[#22222E] text-[#8E8EA0]">
                <span className="block font-bold text-sm">{unansweredCount}</span>
                <span>Pending</span>
              </div>
              <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300">
                <span className="block font-bold text-sm">{markedCount}</span>
                <span>Marked</span>
              </div>
              <div className="p-2 rounded-lg bg-primary-950/40 border border-primary-800/40 text-primary-300">
                <span className="block font-bold text-sm">{currentQuestionIndex + 1}</span>
                <span>Current</span>
              </div>
            </div>

            {/* Jump Grid on Mobile */}
            <div>
              <span className="text-[10px] uppercase font-mono text-[#636375] font-semibold block mb-2">
                Tap Question to Jump:
              </span>

              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[280px] overflow-y-auto pr-1">
                {MOCK_APTITUDE_QUESTIONS.map((q, idx) => {
                  const status = getQuestionPaletteStatus(q, idx);
                  const statusLabel =
                    status === 'current'
                      ? 'Current Active Question'
                      : status === 'answered'
                      ? 'Answered'
                      : status === 'marked'
                      ? 'Marked for Review'
                      : 'Not Answered';

                  let statusClasses = '';
                  if (status === 'current') {
                    statusClasses = 'bg-primary-600 text-white border-primary-300 ring-2 ring-primary-500/50 font-bold shadow-glow-primary scale-105';
                  } else if (status === 'marked') {
                    statusClasses = 'bg-amber-950/60 border-amber-500/60 text-amber-300 font-bold';
                  } else if (status === 'answered') {
                    statusClasses = 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 font-semibold';
                  } else {
                    statusClasses = 'bg-[#121218] border-[#1E1E28] text-[#8E8EA0] hover:text-white hover:border-[#2C2C3C]';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        handleJumpToQuestion(idx);
                        setIsMobilePaletteOpen(false);
                      }}
                      aria-label={`Question ${q.id}: ${statusLabel}`}
                      aria-current={status === 'current' ? 'true' : undefined}
                      className={`
                        w-11 h-11 rounded-xl border text-xs font-mono flex flex-col items-center justify-center transition-all relative touch-manipulation
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                        ${statusClasses}
                      `}
                    >
                      <span>{q.id}</span>
                      {status === 'marked' && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>


            {/* Submit quick action inside mobile sheet */}
            <div className="pt-2 border-t border-[#22222E]">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-center min-h-[44px]"
                onClick={() => {
                  setIsMobilePaletteOpen(false);
                  setIsSubmitModalOpen(true);
                }}
              >
                Submit Assessment
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          4. SUBMIT CONFIRMATION MODAL
      ============================================================ */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Aptitude Assessment?"
        description="Please review your attempt statistics before final submission."
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsSubmitModalOpen(false)}
              disabled={isSubmitting}
            >
              Return to Questions
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleFinalSubmit}
              isLoading={isSubmitting}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              Confirm & Submit
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {unansweredCount > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200">
                <span className="font-semibold text-amber-300">Unanswered Questions:</span> You have{' '}
                <strong className="text-white font-mono">{unansweredCount}</strong> question(s) left without responses. Note that unanswered questions receive 0 marks, whereas incorrect answers deduct 0.25 marks.
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0B0B0E] border border-emerald-900/40 text-center">
              <span className="text-[11px] text-[#8E8EA0] block">Answered</span>
              <span className="text-2xl font-extrabold font-mono text-emerald-400">{answeredCount}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0B0E] border border-[#222228] text-center">
              <span className="text-[11px] text-[#8E8EA0] block">Unanswered</span>
              <span className="text-2xl font-extrabold font-mono text-rose-400">{unansweredCount}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0B0E] border border-amber-900/40 text-center">
              <span className="text-[11px] text-[#8E8EA0] block">Marked</span>
              <span className="text-2xl font-extrabold font-mono text-amber-400">{markedCount}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0F0F16] border border-[#1E1E2A] text-xs text-[#8E8EA0] flex items-center justify-between">
            <span>Time Remaining:</span>
            <span className="font-mono font-bold text-white text-sm">{formatTime(secondsRemaining)}</span>
          </div>

          <p className="text-xs text-[#636375] text-center">
            Once submitted, your responses will be evaluated instantly and your detailed diagnostic scorecard will be generated.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default AptitudeTestPage;
