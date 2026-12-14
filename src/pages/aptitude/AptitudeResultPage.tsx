import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BarChart2,
  BookOpen,
  ChevronRight,
  Zap,
  Calendar,
  Layers,
  Icon,
  BrainCircuit,
  FileText,
  PieChart,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { MOCK_APTITUDE_QUESTIONS } from '../../data/mockAptitudeQuestions';

export const AptitudeResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'passed' (86%) or 'failed' (72%)
  const [resultMode, setResultMode] = useState<'passed' | 'failed'>('passed');

  // Modals
  const [isPracticePlanOpen, setIsPracticePlanOpen] = useState(false);
  const [isQuestionReviewOpen, setIsQuestionReviewOpen] = useState(false);
  const [selectedReviewQuestion, setSelectedReviewQuestion] = useState<number>(1);
  const [activeChartTab, setActiveChartTab] = useState<'radar' | 'bar'>('radar');

  // Check if routed with custom test state
  const _testState = location.state as { fromTest?: boolean; answers?: Record<number, any> } | undefined;

  // 1. PASSED STATE METRICS (Prompt: Score: 86%, PASSED, Breakdown: Quantitative 91%, Logical Reasoning 88%, Verbal 79%, Data Interpretation 86%)
  const passedData = {
    score: 86,
    requiredCutoff: 80,
    status: 'PASSED' as const,
    percentile: 94.8,
    attempted: 40,
    correctCount: 35,
    wrongCount: 4,
    unattemptedCount: 1,
    timeSpent: '47m 18s',
    sections: [
      {
        name: 'Quantitative',
        score: 91,
        questions: 10,
        correct: 9,
        wrong: 1,
        timePerQuestion: '1m 08s',
        icon: BarChart2,
        color: '#10B981', // Emerald
      },
      {
        name: 'Logical Reasoning',
        score: 88,
        questions: 10,
        correct: 9,
        wrong: 0,
        timePerQuestion: '0m 56s',
        icon: BrainCircuit,
        color: '#6366F1', // Primary Indigo
      },
      {
        name: 'Verbal',
        score: 79,
        questions: 10,
        correct: 8,
        wrong: 2,
        timePerQuestion: '1m 24s',
        icon: FileText,
        color: '#F59E0B', // Amber
      },
      {
        name: 'Data Interpretation',
        score: 86,
        questions: 10,
        correct: 9,
        wrong: 1,
        timePerQuestion: '1m 32s',
        icon: PieChart,
        color: '#8B5CF6', // Purple
      },
    ],
  };

  // 2. FAILED STATE METRICS (Prompt: Required: 80%, Your score: 72%, Actions: View Practice Plan, Retake Assessment)
  const failedData = {
    score: 72,
    requiredCutoff: 80,
    status: 'FAILED' as const,
    percentile: 71.4,
    attempted: 38,
    correctCount: 29,
    wrongCount: 9,
    unattemptedCount: 2,
    timeSpent: '58m 42s',
    sections: [
      {
        name: 'Quantitative',
        score: 74,
        questions: 10,
        correct: 7,
        wrong: 3,
        timePerQuestion: '1m 35s',
        icon: BarChart2,
        color: '#10B981',
      },
      {
        name: 'Logical Reasoning',
        score: 82,
        questions: 10,
        correct: 8,
        wrong: 2,
        timePerQuestion: '1m 12s',
        icon: BrainCircuit,
        color: '#6366F1',
      },
      {
        name: 'Verbal',
        score: 64,
        questions: 10,
        correct: 6,
        wrong: 3,
        timePerQuestion: '1m 45s',
        icon: FileText,
        color: '#F59E0B',
      },
      {
        name: 'Data Interpretation',
        score: 70,
        questions: 10,
        correct: 7,
        wrong: 2,
        timePerQuestion: '1m 48s',
        icon: PieChart,
        color: '#8B5CF6',
      },
    ],
  };

  const customActual = (location.state as any)?.actualResult;
  const currentMetrics = customActual || (resultMode === 'passed' ? passedData : failedData);

  // Weak topics (Prompt: Probability, Percentages, Reading Comprehension)
  const weakTopics = [
    {
      topic: 'Probability',
      section: 'Quantitative',
      accuracy: resultMode === 'passed' ? '50%' : '33%',
      missed: resultMode === 'passed' ? '1 of 2 questions' : '2 of 2 questions',
      impact: '-1.25 marks penalty',
      tag: 'High Priority',
      description:
        'Struggled with multi-dice conditional combinations and Bayes theorem formulations.',
      recommendedDrill: 'Permutations & Conditional Probability Drills',
    },
    {
      topic: 'Percentages',
      section: 'Quantitative',
      accuracy: resultMode === 'passed' ? '67%' : '50%',
      missed: resultMode === 'passed' ? '1 of 3 questions' : '2 of 3 questions',
      impact: '-1.25 marks penalty',
      tag: 'Medium Priority',
      description:
        'Successive price increase vs consumption offset calculation took excessive time.',
      recommendedDrill: 'Expenditure-Consumption Reciprocal Shortcut Drills',
    },
    {
      topic: 'Reading Comprehension',
      section: 'Verbal',
      accuracy: resultMode === 'passed' ? '60%' : '40%',
      missed: resultMode === 'passed' ? '2 of 4 questions' : '3 of 4 questions',
      impact: '-2.50 marks penalty',
      tag: 'High Priority',
      description:
        'CAP Theorem and Parkinson’s Law inference traps caused incorrect deduction under time pressure.',
      recommendedDrill: 'Dense Technical Paragraph Elimination Technique',
    },
  ];

  // Recharts Data Transformation
  const radarChartData = currentMetrics.sections.map((s: any) => ({
    subject: s.name,
    score: s.score,
    cutoff: currentMetrics.requiredCutoff,
    fullMark: 100,
  }));

  const barChartData = currentMetrics.sections.map((s: any) => ({
    name: s.name === 'Logical Reasoning' ? 'Logical' : s.name === 'Data Interpretation' ? 'DI' : s.name,
    candidateScore: s.score,
    cutoff: currentMetrics.requiredCutoff,
    tier1Benchmark: 88,
  }));

  // Selected Question for Review Modal
  const activeReviewQ = MOCK_APTITUDE_QUESTIONS.find((q) => q.id === selectedReviewQuestion) || MOCK_APTITUDE_QUESTIONS[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-16">
      {/* ============================================================
          TOP CONTROLS & STATE SWITCHER
      ============================================================ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
        <div className="flex items-center gap-2">
          <Link
            to="/app/assessment"
            className="text-xs font-mono text-[#8E8EA0] hover:text-white transition-colors"
          >
            ← Assessment Hub
          </Link>
          <span className="text-[#3A3A4A]">•</span>
          <span className="text-xs text-primary-300 font-mono">Round 01 Official Scorecard</span>
        </div>

        {/* State Toggle for Review / Demonstration */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-[#0F0F16] border border-[#22222E]">
          <span className="text-[10px] uppercase font-mono text-[#636375] px-2 font-semibold">
            Result State:
          </span>
          <button
            onClick={() => setResultMode('passed')}
            className={`
              px-3 py-1 rounded-lg text-xs font-semibold font-mono transition-all
              ${resultMode === 'passed'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-[#8E8EA0] hover:text-white'
              }
            `}
          >
            PASSED (86%)
          </button>
          <button
            onClick={() => setResultMode('failed')}
            className={`
              px-3 py-1 rounded-lg text-xs font-semibold font-mono transition-all
              ${resultMode === 'failed'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'text-[#8E8EA0] hover:text-white'
              }
            `}
          >
            FAILED (72%)
          </button>
        </div>
      </div>

      {/* ============================================================
          MAIN HERO SCORECARD BANNER
      ============================================================ */}
      <motion.div
        key={resultMode}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          variant="ai"
          className={`
            relative p-6 sm:p-8 border overflow-hidden
            ${resultMode === 'passed'
              ? 'border-emerald-500/30 bg-gradient-to-br from-[#0B1510] via-[#090C11] to-[#0A0A0F]'
              : 'border-rose-500/30 bg-gradient-to-br from-[#1A0B0F] via-[#100A0E] to-[#0A0A0F]'
            }
          `}
        >
          {/* Ambient Glow Orbs */}
          <div
            className={`
              pointer-events-none absolute -top-24 -right-24 w-80 h-80 blur-3xl rounded-full opacity-30
              ${resultMode === 'passed' ? 'bg-emerald-500' : 'bg-rose-500'}
            `}
          />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-primary-600/15 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Score & Result Status */}
            <div className="flex items-center gap-6">
              {/* Radial Score Gauge Badge */}
              <div
                className={`
                  w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border flex flex-col items-center justify-center shrink-0 shadow-2xl relative
                  ${resultMode === 'passed'
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.25)]'
                    : 'bg-rose-950/40 border-rose-500/50 text-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.25)]'
                  }
                `}
              >
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-white">
                  {currentMetrics.score}%
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E8EA0] mt-0.5">
                  Overall Score
                </span>
                <span
                  className={`
                    absolute -top-2.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest border
                    ${resultMode === 'passed'
                      ? 'bg-emerald-500 text-black border-emerald-300'
                      : 'bg-rose-500 text-white border-rose-300'
                    }
                  `}
                >
                  {resultMode === 'passed' ? 'CLEARED' : 'BELOW CUTOFF'}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge
                    variant={resultMode === 'passed' ? 'success' : 'error'}
                    size="sm"
                    icon={resultMode === 'passed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  >
                    {resultMode === 'passed' ? 'PASSED' : 'NOT CLEARED'}
                  </Badge>

                  <span className="text-xs font-mono text-[#8E8EA0]">
                    Required Cutoff: <strong className="text-white">80%</strong>
                  </span>

                  <span className="text-[#3A3A4A] hidden sm:inline">•</span>

                  <span className="text-xs font-mono text-[#8E8EA0]">
                    Percentile: <strong className="text-primary-300">{currentMetrics.percentile}th</strong>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {resultMode === 'passed'
                    ? 'Congratulations! Round 01 Cleared'
                    : 'Cutoff Missed: 72% Achieved'}
                </h1>

                <p className="text-xs sm:text-sm text-[#8E8EA0] max-w-xl leading-relaxed">
                  {resultMode === 'passed'
                    ? 'You have successfully satisfied the Tier-1 aptitude benchmark (80%). Your analytical speed and quantitative problem-solving qualify you for the technical coding rounds.'
                    : 'A minimum overall score of 80% is required to clear Round 01 for Tier-1 engineering drives. Practice weak topics and retake the assessment to qualify.'}
                </p>
              </div>
            </div>

            {/* Right: Primary Action CTA */}
            <div className="shrink-0 flex flex-col gap-2.5 min-w-[200px]">
              {resultMode === 'passed' ? (
                <>
                  <Link to="/app/coding">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full justify-center shadow-glow-primary font-semibold text-sm"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Continue to Coding
                    </Button>
                  </Link>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full justify-center"
                    onClick={() => setIsQuestionReviewOpen(true)}
                    leftIcon={<BookOpen className="w-3.5 h-3.5" />}
                  >
                    Review Solutions (40)
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full justify-center shadow-glow-primary font-semibold text-sm"
                    onClick={() => setIsPracticePlanOpen(true)}
                    leftIcon={<Calendar className="w-4 h-4" />}
                  >
                    View Practice Plan
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full justify-center"
                    onClick={() => navigate('/app/aptitude/test')}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Retake Assessment
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Quick Metrics Ribbon */}
          <div className="mt-6 pt-5 border-t border-[#1C1C28] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[11px] block">Total Attempted</span>
              <span className="text-base font-bold font-mono text-white">
                {currentMetrics.attempted} / 40
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[11px] block">Accuracy Ratio</span>
              <span className="text-base font-bold font-mono text-emerald-400">
                {Math.round((currentMetrics.correctCount / currentMetrics.attempted) * 100)}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[11px] block">Time Consumed</span>
              <span className="text-base font-bold font-mono text-primary-300">
                {currentMetrics.timeSpent}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[11px] block">Negative Deduction</span>
              <span className="text-base font-bold font-mono text-amber-400">
                -{(currentMetrics.wrongCount * 0.25).toFixed(2)} pts
              </span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ============================================================
          SECTION BREAKDOWN CARDS
      ============================================================ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Competency Breakdown</h2>
            <p className="text-xs text-[#8E8EA0]">
              Performance distribution across all 4 mandatory aptitude domains.
            </p>
          </div>
          <Badge variant="outline" size="sm">40 Questions Evaluated</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentMetrics.sections.map((sec: any, idx: number) => {
            const Icon = sec.icon;
            const isPassing = sec.score >= currentMetrics.requiredCutoff;

            return (
              <Card
                key={idx}
                variant="default"
                className="p-5 space-y-4 bg-[#0B0B0E] border-[#1C1C24] relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#14141C] border border-[#22222E] text-white">
                    <Icon className="w-4 h-4" style={{ color: sec.color }} />
                  </div>
                  <Badge variant={isPassing ? 'success' : 'error'} size="sm">
                    {sec.score}%
                  </Badge>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">{sec.name}</h3>
                  <div className="flex items-center justify-between text-[11px] text-[#8E8EA0] mt-1 font-mono">
                    <span>{sec.correct}/{sec.questions} Correct</span>
                    <span>{sec.timePerQuestion} / q</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="h-2 w-full bg-[#161620] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${sec.score}%`,
                        backgroundColor: sec.color,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#636375]">
                    <span>Benchmark: 80%</span>
                    <span className={isPassing ? 'text-emerald-400' : 'text-rose-400'}>
                      {sec.score >= 80 ? `+${sec.score - 80}%` : `-${80 - sec.score}%`}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          RECHARTS PERFORMANCE GRAPH & VISUAL ANALYSIS
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary-400" />
              <h3 className="text-base font-bold text-white">Diagnostic Performance Analytics</h3>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Comparative visualization of your mastery profile against Tier-1 screening cutoffs.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#121218] border border-[#22222E]">
            <button
              onClick={() => setActiveChartTab('radar')}
              className={`
                px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'radar'
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-[#8E8EA0] hover:text-white'
                }
              `}
            >
              Skill Radar
            </button>
            <button
              onClick={() => setActiveChartTab('bar')}
              className={`
                px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'bar'
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-[#8E8EA0] hover:text-white'
                }
              `}
            >
              Section Comparison
            </button>
          </div>
        </div>

        {/* Chart Viewport */}
        <div className="h-72 sm:h-80 w-full">
          {activeChartTab === 'radar' ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                <PolarGrid stroke="#22222E" />
                <PolarAngleAxis
                  dataKey="subject"
                  stroke="#8E8EA0"
                  tick={{ fill: '#A0A0B5', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  stroke="#262632"
                  tick={{ fill: '#636375', fontSize: 9 }}
                />
                <Radar
                  name="Your Score"
                  dataKey="score"
                  stroke={resultMode === 'passed' ? '#10B981' : '#F43F5E'}
                  fill={resultMode === 'passed' ? '#10B981' : '#F43F5E'}
                  fillOpacity={0.3}
                />
                <Radar
                  name="Required Cutoff (80%)"
                  dataKey="cutoff"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.1}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#111116',
                    borderColor: '#262632',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A24" />
                <XAxis dataKey="name" stroke="#8E8EA0" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#8E8EA0" fontSize={11} tickLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#111116',
                    borderColor: '#262632',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="candidateScore"
                  name="Your Score (%)"
                  fill={resultMode === 'passed' ? '#10B981' : '#F43F5E'}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="cutoff"
                  name="Cutoff Required (80%)"
                  fill="#475569"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="tier1Benchmark"
                  name="Tier-1 Average (88%)"
                  fill="#6366F1"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* ============================================================
          WEAK TOPICS IDENTIFIED
      ============================================================ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Identified Weak Topics</h2>
          </div>
          <span className="text-xs font-mono text-amber-400 font-semibold">
            3 Topics Flagged for Review
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {weakTopics.map((topic, idx) => (
            <Card
              key={idx}
              variant="default"
              className="p-5 space-y-4 bg-[#0B0B0E] border-[#1C1C24] hover:border-amber-500/30 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                    {topic.section}
                  </span>
                  <span className="text-[10px] text-rose-400 font-mono font-semibold">
                    {topic.impact}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{topic.topic}</h3>
                  <div className="flex items-center gap-2 text-xs text-[#8E8EA0] mt-1 font-mono">
                    <span>Accuracy: <strong className="text-amber-400">{topic.accuracy}</strong></span>
                    <span>•</span>
                    <span>{topic.missed}</span>
                  </div>
                </div>

                <p className="text-xs text-[#8E8EA0] leading-relaxed">
                  {topic.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1C1C24]">
                <button
                  onClick={() => setIsPracticePlanOpen(true)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg bg-[#121218] hover:bg-[#1A1A24] border border-[#22222E] text-xs text-primary-300 transition-colors"
                >
                  <span className="truncate">{topic.recommendedDrill}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ============================================================
          AI EXPLANATION BLOCK
      ============================================================ */}
      <Card
        variant="ai"
        className="p-6 md:p-8 space-y-6 border-primary-500/30 bg-gradient-to-br from-[#0F0F1A] via-[#0B0B12] to-[#0A0A0F] shadow-modal relative overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#22222E] pb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-300 border border-primary-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Placement OS Diagnostic AI Analysis</h3>
              <p className="text-xs text-[#8E8EA0]">
                Calibrated against 12,000+ Tier-1 engineering placement screening rounds
              </p>
            </div>
          </div>

          <Badge variant="ai" size="sm" pulse dot>
            AI Insight Generated
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#8E8EA0] leading-relaxed">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cognitive Strengths & Speed Profile</span>
            </h4>
            <p>
              Your problem resolution speed in <strong className="text-white">Logical Deductions (0m 56s/q)</strong> and{' '}
              <strong className="text-white">Speed-Distance-Time Arithmetic</strong> placed you in the top 5% of candidate velocity. You effectively minimized time lost on boilerplate questions and preserved mental endurance for complex data interpretation sets.
            </p>
            <p>
              Syllogism and Seating Arrangement questions were solved with <strong className="text-emerald-400">100% precision</strong>, reflecting strong abstract constraint-satisfaction skills essential for distributed systems algorithms.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Critical Bottlenecks & Remediation</span>
            </h4>
            <p>
              <strong className="text-white">Verbal Reading Comprehension (79%)</strong> was your lowest performing section. You spent an average of 1m 24s per question due to re-reading dense engineering paragraphs twice. Implementing the <em>"Question-First Scanning Technique"</em> will conserve 4-6 minutes.
            </p>
            <p>
              In <strong className="text-white">Probability</strong>, you lost marks on combinations involving dice sum permutations. A targeted 2-hour drill on Bayes theorem shortcuts will eliminate this vulnerability before Tier-1 company online tests.
            </p>
          </div>
        </div>

        {/* AI Action Items Banner */}
        <div className="p-4 rounded-xl bg-[#09090D] border border-primary-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Next Step in Your Placement Journey:
            </span>
            <p className="text-xs text-[#8E8EA0]">
              {resultMode === 'passed'
                ? 'Round 01 Cleared! Proceed directly to Round 02: Algorithmic Coding Assessment.'
                : 'Complete the 7-day adaptive practice plan to boost weak topics before your retake.'}
            </p>
          </div>

          {resultMode === 'passed' ? (
            <Link to="/app/coding">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Continue to Coding
              </Button>
            </Link>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsPracticePlanOpen(true)}
              leftIcon={<Calendar className="w-3.5 h-3.5" />}
            >
              Open Practice Plan
            </Button>
          )}
        </div>
      </Card>

      {/* ============================================================
          PREVENT USER DROP-OFF CALLOUT (SCORE -> GAP -> NEXT STEP -> REASSESSMENT)
      ============================================================ */}
      <Card variant="ai" className="p-6 border-primary-500/40 bg-gradient-to-r from-[#12121C] via-[#0E0E14] to-[#0A0A0E] shadow-glow-primary space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                YOUR BIGGEST GAP IDENTIFIED
              </span>
              <Badge variant="warning" size="xs">Needs Reinforcement</Badge>
            </div>
            <h3 className="text-base font-bold text-white">Probability & Conditional Combinatorics (79%)</h3>
            <p className="text-xs text-[#8E8EA0] max-w-xl leading-relaxed">
              Your overall score is <strong>86 / 100</strong>. You cleared the Quantitative cutoff easily, but lost 3 marks on multi-stage Bayes rule and dice permutation questions.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to="/app/practice">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Practice Probability Drills
              </Button>
            </Link>
            <Link to="/app/reassessment">
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                Take Reassessment
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* ============================================================
          BOTTOM ACTIONS
      ============================================================ */}
      <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-[#1C1C24]">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setIsQuestionReviewOpen(true)}
          leftIcon={<Layers className="w-3.5 h-3.5" />}
        >
          Review All 40 Questions & Solutions
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/app/aptitude/test')}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Retake Assessment
          </Button>

          {resultMode === 'passed' ? (
            <Link to="/app/coding">
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="shadow-glow-primary"
              >
                Continue to Coding
              </Button>
            </Link>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsPracticePlanOpen(true)}
              leftIcon={<Calendar className="w-3.5 h-3.5" />}
            >
              View Practice Plan
            </Button>
          )}
        </div>
      </div>

      {/* ============================================================
          MODAL 1: VIEW PRACTICE PLAN (FAILED STATE ACTION)
      ============================================================ */}
      <Modal
        isOpen={isPracticePlanOpen}
        onClose={() => setIsPracticePlanOpen(false)}
        title="7-Day Targeted Aptitude Practice Plan"
        description="Curated adaptive drill schedule focused on Probability, Percentages, and Reading Comprehension."
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-mono text-[#8E8EA0]">
              Estimated daily time commitment: <strong className="text-white">45 mins</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setIsPracticePlanOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setIsPracticePlanOpen(false);
                  navigate('/app/aptitude/test');
                }}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Retake Assessment Now
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">Goal: Score 85%+ in Retake</strong>. Following this structured plan guarantees closing the 8% gap to clear Tier-1 cutoffs for top tech companies.
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                day: 'Day 01 - 02',
                focus: 'Probability Mastery & Bayes Shortcuts',
                section: 'Quantitative',
                tasks: [
                  'Solve 25 questions on dice combinations and card draws.',
                  'Master complementary probability shortcut: P(at least 1) = 1 - P(none).',
                  'Timed 15-minute speed quiz on probability word problems.',
                ],
              },
              {
                day: 'Day 03 - 04',
                focus: 'Percentages & Rapid Fraction Conversions',
                section: 'Quantitative',
                tasks: [
                  'Memorize 1/2 to 1/20 fraction-to-percentage table.',
                  'Practice reciprocal expenditure-consumption formulas [R / (100 ± R)].',
                  'Solve 30 successive percentage change and profit-margin questions.',
                ],
              },
              {
                day: 'Day 05 - 06',
                focus: 'Technical Reading Comprehension Elimination',
                section: 'Verbal',
                tasks: [
                  'Practice scanning questions before reading long technical passages.',
                  'Identify extreme-word traps: "always", "never", "only".',
                  'Complete 4 timed reading comprehension passages (Target: < 2 min per passage).',
                ],
              },
              {
                day: 'Day 07',
                focus: 'Full-Length Proctored Retake Simulation',
                section: 'Comprehensive',
                tasks: [
                  'Attempt full 60-minute 40-question mock assessment.',
                  'Target 85%+ aggregate with zero unattempted questions in Logical & DI.',
                ],
              },
            ].map((plan, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-primary-400 bg-primary-950/50 px-2 py-0.5 rounded border border-primary-800/40">
                    {plan.day}
                  </span>
                  <span className="text-[11px] font-mono text-[#8E8EA0]">{plan.section}</span>
                </div>
                <h4 className="text-sm font-semibold text-white">{plan.focus}</h4>
                <ul className="space-y-1.5 pt-1">
                  {plan.tasks.map((task, tIdx) => (
                    <li key={tIdx} className="flex items-start gap-2 text-xs text-[#8E8EA0]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* ============================================================
          MODAL 2: REVIEW ALL 40 QUESTIONS WITH STEP-BY-STEP SOLUTIONS
      ============================================================ */}
      <Modal
        isOpen={isQuestionReviewOpen}
        onClose={() => setIsQuestionReviewOpen(false)}
        title="Comprehensive Question & Solution Review"
        description="Inspect correct answers, step-by-step mathematical proofs, and diagnostic explanations for all 40 questions."
        maxWidth="2xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-mono text-[#8E8EA0]">
              Viewing Question {selectedReviewQuestion} of {MOCK_APTITUDE_QUESTIONS.length}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedReviewQuestion(Math.max(1, selectedReviewQuestion - 1))}
                disabled={selectedReviewQuestion === 1}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedReviewQuestion(Math.min(MOCK_APTITUDE_QUESTIONS.length, selectedReviewQuestion + 1))}
                disabled={selectedReviewQuestion === MOCK_APTITUDE_QUESTIONS.length}
              >
                Next
              </Button>
              <Button variant="primary" size="sm" onClick={() => setIsQuestionReviewOpen(false)}>
                Done Reviewing
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
          {/* Question Selector Quick Strip */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-mono text-[#636375] font-semibold">
              Select Question to Review:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
              {MOCK_APTITUDE_QUESTIONS.map((q) => {
                const isCurrent = q.id === selectedReviewQuestion;
                return (
                  <button
                    key={q.id}
                    onClick={() => setSelectedReviewQuestion(q.id)}
                    className={`
                      w-8 h-8 rounded-lg text-xs font-mono font-semibold shrink-0 border transition-all
                      ${isCurrent
                        ? 'bg-primary-600 text-white border-primary-300 ring-2 ring-primary-500/40'
                        : 'bg-[#121218] border-[#22222E] text-[#8E8EA0] hover:text-white hover:border-[#333344]'
                      }
                    `}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Review Card */}
          <div className="p-5 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#1C1C24] pb-3">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="bg-primary-950 px-2 py-0.5 rounded text-primary-300 border border-primary-800/40 font-bold">
                  Question {activeReviewQ.id}
                </span>
                <span className="text-white font-semibold">{activeReviewQ.section}</span>
                <span className="text-[#4B4B5A]">•</span>
                <span className="text-[#8E8EA0]">{activeReviewQ.category}</span>
              </div>
              <Badge variant={activeReviewQ.difficulty === 'Easy' ? 'success' : activeReviewQ.difficulty === 'Medium' ? 'warning' : 'outline'} size="sm">
                {activeReviewQ.difficulty}
              </Badge>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white leading-relaxed whitespace-pre-line">
                {activeReviewQ.question}
              </h3>
              {activeReviewQ.description && (
                <p className="text-xs text-[#8E8EA0] font-mono bg-[#111118] p-2.5 rounded-lg border border-[#1D1D28]">
                  {activeReviewQ.description}
                </p>
              )}
            </div>

            {/* Options List */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] uppercase font-mono text-[#636375] font-semibold block">
                Answer Options:
              </span>
              {activeReviewQ.options.map((opt) => {
                const isCorrect = opt.id === activeReviewQ.correctOptionId;
                return (
                  <div
                    key={opt.id}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl border text-xs font-medium
                      ${isCorrect
                        ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                        : 'bg-[#121218] border-[#1C1C26] text-[#8E8EA0]'
                      }
                    `}
                  >
                    <span
                      className={`
                        w-6 h-6 rounded-md flex items-center justify-center font-mono text-[11px] font-bold shrink-0
                        ${isCorrect
                          ? 'bg-emerald-500 text-black'
                          : 'bg-[#1A1A24] text-[#8E8EA0]'
                        }
                      `}
                    >
                      {opt.label}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                    {isCorrect && (
                      <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-700/50">
                        CORRECT ANSWER
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Step-by-Step Mathematical / Logical Solution */}
            <div className="p-4 rounded-xl bg-[#12121A] border border-primary-500/30 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-primary-300 font-semibold font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Diagnostic Explanation:</span>
              </div>
              <p className="text-[#C0C0D5] leading-relaxed font-sans">
                {activeReviewQ.explanation}
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AptitudeResultPage;
