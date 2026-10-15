import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Clock3,
  LoaderCircle,
  Send,
  Trophy,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Flame,
  Award,
  Sparkles
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import api from '../../services/api';

type Question = {
  id: string;
  prompt: string;
  options: string[];
  topic: string;
  difficulty: string;
  correctAnswerIndex?: number;
};

type Grade = {
  score: number;
  correct_answers: number;
  incorrect_answers: number;
  total_questions: number;
  topic_scores: Record<string, number>;
  attempt: { outcome: string };
  recovery_plan?: { retake_due: string } | null;
};

const MOCK_COMPANY_QUESTIONS: Record<string, Question[]> = {
  default: [
    {
      id: 'q1',
      topic: 'Data Structures & Algorithms',
      difficulty: 'Medium',
      prompt: 'What is the worst-case time complexity of finding an element in a Balanced Binary Search Tree (AVL / Red-Black Tree) with N nodes?',
      options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
      correctAnswerIndex: 1,
    },
    {
      id: 'q2',
      topic: 'Operating Systems',
      difficulty: 'Medium',
      prompt: 'Which of the following conditions is NOT one of Coffman’s four necessary conditions for a Deadlock to occur?',
      options: ['Mutual Exclusion', 'Preemption Allowed', 'Hold and Wait', 'Circular Wait'],
      correctAnswerIndex: 1,
    },
    {
      id: 'q3',
      topic: 'Computer Networks',
      difficulty: 'Easy',
      prompt: 'In the TCP 3-way handshake process, which sequence of packets is exchanged between client and server?',
      options: ['SYN → SYN-ACK → ACK', 'ACK → SYN → ACK-SYN', 'FIN → ACK → FIN-ACK', 'SYN → ACK → SYN-ACK'],
      correctAnswerIndex: 0,
    },
    {
      id: 'q4',
      topic: 'Database Management',
      difficulty: 'Medium',
      prompt: 'Which normal form is specifically violated if a non-prime attribute is transitively dependent on the primary key?',
      options: ['1NF', '2NF', '3NF', 'BCNF'],
      correctAnswerIndex: 2,
    },
    {
      id: 'q5',
      topic: 'Data Structures',
      difficulty: 'Medium',
      prompt: 'What data structure is predominantly used to implement LRU (Least Recently Used) cache with O(1) get and put operations?',
      options: ['Array + Min-Heap', 'Doubly Linked List + Hash Map', 'Stack + Queue', 'Binary Search Tree + Hash Set'],
      correctAnswerIndex: 1,
    },
    {
      id: 'q6',
      topic: 'Time Complexity Analysis',
      difficulty: 'Medium',
      prompt: 'What is the recurrence relation and resulting complexity for Merge Sort: T(n) = 2T(n/2) + O(n)?',
      options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(log n)'],
      correctAnswerIndex: 1,
    },
    {
      id: 'q7',
      topic: 'Quantitative Aptitude',
      difficulty: 'Easy',
      prompt: 'A train 240 m long passes a pole in 24 seconds. How long will it take to pass a platform 650 m long?',
      options: ['65 seconds', '89 seconds', '75 seconds', '100 seconds'],
      correctAnswerIndex: 1,
    },
    {
      id: 'q8',
      topic: 'System Design Fundamentals',
      difficulty: 'Medium',
      prompt: 'What does the CAP theorem state regarding distributed data stores?',
      options: [
        'A system can provide Consistency, Availability, and Partition Tolerance simultaneously.',
        'A distributed data store can simultaneously provide at most two out of Consistency, Availability, and Partition Tolerance.',
        'Caching, Availability, and Persistence can always be guaranteed.',
        'Concurrency, Atomicity, and Performance are mutually exclusive.'
      ],
      correctAnswerIndex: 1,
    },
    {
      id: 'q9',
      topic: 'Bit Manipulation',
      difficulty: 'Hard',
      prompt: 'What is the result of the expression (n & (n - 1)) == 0 for any positive integer n?',
      options: [
        'Checks if n is odd',
        'Checks if n is a power of 2',
        'Clears the most significant bit of n',
        'Checks if n is divisible by 4'
      ],
      correctAnswerIndex: 1,
    },
    {
      id: 'q10',
      topic: 'OOP Concepts',
      difficulty: 'Easy',
      prompt: 'Which OOP principle is demonstrated when a subclass provides a specific implementation of a method that is already provided by its superclass?',
      options: ['Method Overloading', 'Method Overriding (Dynamic Polymorphism)', 'Encapsulation', 'Multiple Inheritance'],
      correctAnswerIndex: 1,
    },
  ],
  tcs: [
    {
      id: 'tcs-1',
      topic: 'Numerical Ability (Speed & Distance)',
      difficulty: 'Easy',
      prompt: 'A train 120 meters long running at 54 km/hr crosses a platform in 20 seconds. What is the length of the platform in meters?',
      options: ['150 meters', '180 meters', '200 meters', '220 meters'],
      correctAnswerIndex: 1,
    },
    {
      id: 'tcs-2',
      topic: 'Reasoning Ability (Puzzles)',
      difficulty: 'Medium',
      prompt: 'If in a certain code language, "SYSTEM" is written as "SYSMET" and "NEARER" is written as "AENRER", how is "FRACTION" written in that code?',
      options: ['CARFNOIT', 'CARFTION', 'CRAFOITN', 'ACRFTION'],
      correctAnswerIndex: 0,
    },
    {
      id: 'tcs-3',
      topic: 'Work & Time',
      difficulty: 'Medium',
      prompt: 'A can complete a project in 12 days and B can complete it in 18 days. If they work together for 4 days, what fraction of the project remains incomplete?',
      options: ['1/3', '4/9', '5/9', '2/3'],
      correctAnswerIndex: 1,
    },
    {
      id: 'tcs-4',
      topic: 'Verbal Ability (Error Identification)',
      difficulty: 'Easy',
      prompt: 'Identify the grammatically correct sentence:',
      options: [
        'Neither of the candidates have submitted their assignment.',
        'Neither of the candidates has submitted their assignment.',
        'Neither of the candidates are submitting assignments.',
        'Neither of the candidates were present today.'
      ],
      correctAnswerIndex: 1,
    },
    {
      id: 'tcs-5',
      topic: 'Advanced Quant (Probability)',
      difficulty: 'Hard',
      prompt: 'Two dice are rolled simultaneously. What is the probability that the sum of the numbers appearing on both dice is a prime number?',
      options: ['5/12', '7/18', '15/36', '1/2'],
      correctAnswerIndex: 0,
    }
  ],
  zoho: [
    {
      id: 'zoho-1',
      topic: 'C Pointer Arithmetic',
      difficulty: 'Hard',
      prompt: 'What will be the output of the following C code snippet?\nint arr[] = {10, 20, 30, 40, 50};\nint *ptr = arr;\nprintf("%d ", *(ptr + 2));\nprintf("%d", *ptr++);',
      options: ['30 10', '20 10', '30 20', 'Undefined behavior'],
      correctAnswerIndex: 0,
    },
    {
      id: 'zoho-2',
      topic: 'Bitwise Operators',
      difficulty: 'Medium',
      prompt: 'Given int a = 5, b = 3, c = 2. What is the value of expression: (a & b) + (a ^ c)?',
      options: ['6', '7', '8', '9'],
      correctAnswerIndex: 2,
    },
    {
      id: 'zoho-3',
      topic: 'Precedence & Sequence Points',
      difficulty: 'Medium',
      prompt: 'In C, what is the output of:\nint x = 5;\nint y = ++x * x++;\nprintf("%d", y);',
      options: ['36', '42', '30', 'Undefined / Compiler-dependent in C standards prior to C23'],
      correctAnswerIndex: 3,
    },
    {
      id: 'zoho-4',
      topic: 'Mathematical Puzzles',
      difficulty: 'Medium',
      prompt: 'You have 8 balls of identical size and color. One ball is slightly heavier than the other 7. What is the minimum number of balance scale weighings needed to guarantee finding the heavy ball?',
      options: ['1 weighing', '2 weighings', '3 weighings', '4 weighings'],
      correctAnswerIndex: 1,
    },
    {
      id: 'zoho-5',
      topic: 'Matrix Traversals',
      difficulty: 'Hard',
      prompt: 'In a Spiral Matrix traversal algorithm of an N x M matrix, what is the time complexity when visiting every cell exactly once?',
      options: ['O(N + M)', 'O(N * M)', 'O(N log M)', 'O((N * M)^2)'],
      correctAnswerIndex: 1,
    }
  ]
};

export default function LiveAptitudeRoundPage() {
  const { companyId = 'google', roleId = 'sde', roundId = 'round-1' } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [seconds, setSeconds] = useState(1800);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Grade | null>(null);

  useEffect(() => {
    let active = true;
    const loadQuestions = async () => {
      try {
        const { data } = await api.post<{ questions: Question[] }>('/api/questions/allocate', {
          company_id: companyId,
          role_id: roleId,
          round_id: roundId,
          count: 10
        });
        if (active && data.questions?.length) {
          setQuestions(data.questions);
          return;
        }
      } catch {
        // Fallback to high-quality authentic company question pool
      }

      if (active) {
        const normalized = companyId.toLowerCase();
        setQuestions(MOCK_COMPANY_QUESTIONS[normalized] || MOCK_COMPANY_QUESTIONS.default);
      }
    };

    loadQuestions();
    return () => { active = false; };
  }, [companyId, roleId, roundId]);

  useEffect(() => {
    if (result) return;
    const timer = window.setInterval(() => {
      setSeconds((val) => {
        if (val <= 1) {
          clearInterval(timer);
          return 0;
        }
        return val - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  const timerFormatted = useMemo(() => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [seconds]);

  const answeredCount = Object.keys(answers).length;

  const submit = async () => {
    if (!questions.length) return;
    if (answeredCount === 0) {
      setError('Please answer at least one question before submitting your assessment.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const { data } = await api.post<Grade>('/api/questions/grade', {
        company_id: companyId,
        role_id: roleId,
        round_id: roundId,
        time_seconds: 1800 - seconds,
        answers: Object.entries(answers).map(([question_id, selected_index]) => ({
          question_id,
          selected_index
        }))
      });
      setResult(data);
    } catch {
      // Local grading fallback calculation
      let correct = 0;
      const topicScoresMap: Record<string, { correct: number; total: number }> = {};

      questions.forEach((q) => {
        const chosen = answers[q.id];
        const isCorrect = chosen !== undefined && chosen === (q.correctAnswerIndex ?? 1);
        if (isCorrect) correct += 1;

        if (!topicScoresMap[q.topic]) {
          topicScoresMap[q.topic] = { correct: 0, total: 0 };
        }
        topicScoresMap[q.topic].total += 1;
        if (isCorrect) topicScoresMap[q.topic].correct += 1;
      });

      const finalScore = Math.round((correct / questions.length) * 100);
      const isPass = finalScore >= 70;

      const computedTopics: Record<string, number> = {};
      Object.entries(topicScoresMap).forEach(([t, val]) => {
        computedTopics[t] = Math.round((val.correct / val.total) * 100);
      });

      setResult({
        score: finalScore,
        correct_answers: correct,
        incorrect_answers: questions.length - correct,
        total_questions: questions.length,
        topic_scores: computedTopics,
        attempt: {
          outcome: isPass ? 'CLEARED_PASS' : 'PARTIAL_RETRY_SCHEDULED'
        },
        recovery_plan: isPass
          ? null
          : { retake_due: 'Scheduled for 7 days from now' }
      });
    } finally {
      setSubmitting(false);
    }
  };

  const currentQ = questions[activeQuestionIndex];

  if (result) {
    const isPassed = result.attempt.outcome.includes('PASS') || result.score >= 70;
    return (
      <div className="max-w-3xl mx-auto py-10 px-4">
        <Card className="p-8 text-center bg-[#0F0F16] border border-[#26263A] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary-500/20 to-emerald-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400 mb-4 shadow-glow-primary">
            {isPassed ? <Trophy className="w-8 h-8 text-amber-400" /> : <AlertCircle className="w-8 h-8 text-amber-400" />}
          </div>

          <Badge variant={isPassed ? 'success' : 'warning'} size="md" className="mb-2">
            {isPassed ? 'STAGE CLEARED' : 'NEEDS SKILL FORTIFICATION'}
          </Badge>

          <h1 className="mt-2 text-3xl font-black text-white tracking-tight">
            {isPassed ? 'Congratulations! Round 1 Passed' : 'Round 1 Diagnostic Completed'}
          </h1>
          <p className="mt-1 text-sm text-[#8E8EA0]">
            Official evaluation benchmarks for {companyId.toUpperCase()} Campus Drive
          </p>

          <div className="my-6 inline-flex flex-col items-center justify-center p-6 rounded-2xl bg-[#141420] border border-[#242436] min-w-[200px]">
            <span className="text-5xl font-black text-white tracking-tight">{result.score}%</span>
            <span className="text-xs text-[#8E8EA0] uppercase font-mono mt-1">Overall Assessment Score</span>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mb-6 text-center">
            <div className="p-3 rounded-xl bg-[#14141E] border border-[#222232]">
              <span className="text-xs text-[#8E8EA0] block">Correct</span>
              <span className="text-lg font-bold text-emerald-400">{result.correct_answers}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#14141E] border border-[#222232]">
              <span className="text-xs text-[#8E8EA0] block">Incorrect</span>
              <span className="text-lg font-bold text-rose-400">{result.incorrect_answers}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#14141E] border border-[#222232]">
              <span className="text-xs text-[#8E8EA0] block">Total</span>
              <span className="text-lg font-bold text-white">{result.total_questions}</span>
            </div>
          </div>

          <div className="text-left rounded-2xl bg-[#12121C] border border-[#242436] p-5 mb-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0] mb-3">
              Performance by Topic Area
            </h2>
            <div className="space-y-2.5">
              {Object.entries(result.topic_scores).map(([topic, score]) => (
                <div key={topic} className="flex items-center justify-between text-xs">
                  <span className="text-[#C4C4D6]">{topic}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 rounded-full bg-[#1F1F2E] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${score >= 75 ? 'bg-emerald-400' : score >= 50 ? 'bg-amber-400' : 'bg-rose-400'}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold text-white w-9 text-right">{score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {result.recovery_plan && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs mb-6 text-left flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>7-Day Recovery Plan Generated:</strong> We’ve configured a daily practice plan targeting your weak topic areas. Complete those drills and retake Round 1 to unlock Round 2.
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              to={`/app/companies/${companyId}/journey`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all"
            >
              <span>Return to {companyId.toUpperCase()} Blueprint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 px-4">
      {/* Top Test Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#242436] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-primary-400 font-bold">
              PROCTORED CAMPUS ROUND
            </span>
            <Badge variant="primary" size="sm">
              {companyId.toUpperCase()} SDE-1
            </Badge>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Online Aptitude & CS Core Assessment
          </h1>
          <p className="text-xs text-[#8E8EA0] mt-0.5">
            Diagnostic questions testing CS Fundamentals, Algorithms & Problem Solving.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-sm font-bold border transition-colors ${
              seconds <= 300
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-300 animate-pulse'
                : 'bg-[#151522] border-[#29293C] text-white'
            }`}
          >
            <Clock3 className="w-4 h-4 text-primary-400" />
            <span>{timerFormatted}</span>
          </div>

          <button
            onClick={submit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white shadow-md transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting...' : 'Finish Test'}</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Question Progress Tracker Palette */}
      <div className="p-4 rounded-xl bg-[#0F0F16] border border-[#242436] space-y-2">
        <div className="flex items-center justify-between text-xs text-[#8E8EA0]">
          <span>
            Question <strong>{activeQuestionIndex + 1}</strong> of <strong>{questions.length}</strong>
          </span>
          <span className="text-primary-300 font-mono">
            {answeredCount} of {questions.length} Answered
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === activeQuestionIndex;
            return (
              <button
                key={q.id}
                onClick={() => setActiveQuestionIndex(idx)}
                className={`w-8 h-8 rounded-lg font-mono text-xs font-bold transition-all ${
                  isCurrent
                    ? 'ring-2 ring-primary-400 bg-primary-600 text-white'
                    : isAnswered
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-[#171724] text-[#8E8EA0] border border-[#242436] hover:bg-[#202030]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      {currentQ && (
        <Card className="p-6 md:p-8 bg-[#0F0F16] border border-[#242436] shadow-xl space-y-6">
          <div className="flex items-center justify-between gap-2 border-b border-[#1E1E2C] pb-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-primary-400 font-mono">
                QUESTION #{activeQuestionIndex + 1}
              </span>
              <span className="text-xs text-[#6A6A80]">•</span>
              <span className="text-xs text-[#A0A0B8]">{currentQ.topic}</span>
            </div>
            <Badge variant="subtle" size="sm">
              {currentQ.difficulty}
            </Badge>
          </div>

          <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed">
            {currentQ.prompt}
          </h2>

          <div className="grid gap-3 pt-2" role="radiogroup">
            {currentQ.options.map((opt, optIndex) => {
              const isSelected = answers[currentQ.id] === optIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: optIndex
                    }))
                  }
                  className={`w-full p-4 rounded-xl border text-left text-sm transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-primary-500/15 border-primary-500 text-white font-medium shadow-md shadow-primary-500/10'
                      : 'bg-[#14141E] border-[#252536] text-[#B8B8CC] hover:bg-[#1A1A26] hover:border-[#333346]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-primary-500 text-white'
                          : 'bg-[#1E1E2C] text-[#8E8EA0]'
                      }`}
                    >
                      {String.fromCharCode(65 + optIndex)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-primary-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Question Navigation Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1E1E2C]">
            <Button
              variant="ghost"
              size="sm"
              disabled={activeQuestionIndex === 0}
              onClick={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
            >
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {activeQuestionIndex < questions.length - 1 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setActiveQuestionIndex((prev) =>
                      Math.min(questions.length - 1, prev + 1)
                    )
                  }
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  Next Question
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={submit}
                  disabled={submitting}
                  leftIcon={<Send className="w-4 h-4" />}
                >
                  {submitting ? 'Submitting...' : 'Submit Assessment'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
