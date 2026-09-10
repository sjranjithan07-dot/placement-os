import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain,
  Code2,
  Video,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  BookOpen,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';

interface AssessmentRound {
  id: string;
  roundNumber: string;
  title: string;
  subtitle: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  status: 'completed' | 'in-progress' | 'available';
  statusLabel: string;
  score?: number;
  cutoff: number;
  timeSpent: string;
  totalTime: string;
  keyTopics: string[];
  diagnosticInsight: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
}

const assessmentRounds: AssessmentRound[] = [
  {
    id: 'round-1-aptitude',
    roundNumber: '01',
    title: 'Aptitude & Speed Logic',
    subtitle: 'Quantitative ability, spatial reasoning, and logical deductions under strict timed conditions.',
    category: 'Round 1 Diagnostic',
    icon: Brain,
    accentColor: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400',
    status: 'completed',
    statusLabel: 'Cleared (Above Bar)',
    score: 86,
    cutoff: 70,
    timeSpent: '24 mins',
    totalTime: '30 mins',
    keyTopics: ['Quantitative Speed', 'Logical Deduction', 'Data Interpretation', 'Spatial Sequences'],
    diagnosticInsight: 'Excellent performance across number systems and syllogisms. Minor speed friction noted in circular permutation puzzles.',
    primaryCta: {
      label: 'Review Detailed Report',
      href: '/app/aptitude/result',
    },
    secondaryCta: {
      label: 'Retake Diagnostic',
      href: '/app/aptitude',
    },
  },
  {
    id: 'round-2-coding',
    roundNumber: '02',
    title: 'Algorithmic Coding Sandbox',
    subtitle: 'Production-grade data structures, runtime complexity analysis, and edge case resilience.',
    category: 'Round 2 Technical',
    icon: Code2,
    accentColor: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
    status: 'in-progress',
    statusLabel: 'Borderline (1% below cutoff)',
    score: 74,
    cutoff: 75,
    timeSpent: '42 mins',
    totalTime: '60 mins',
    keyTopics: ['Dynamic Programming', 'Graph BFS/DFS', 'Two Pointers', 'Space-Time Complexity'],
    diagnosticInsight: '2 of 3 test suites passed with optimal O(N) space. Tabulation DP approach timed out on high-order test inputs.',
    primaryCta: {
      label: 'Retake Coding Round',
      href: '/app/coding',
    },
    secondaryCta: {
      label: 'View Test Case Failures',
      href: '/app/coding/result',
    },
  },
  {
    id: 'round-3-interview',
    roundNumber: '03',
    title: 'AI Behavioral & STAR Interview',
    subtitle: 'Evaluates structured technical explanations, leadership principles, and architectural trade-offs.',
    category: 'Round 3 Final Gate',
    icon: Video,
    accentColor: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
    status: 'available',
    statusLabel: 'Needs Calibration',
    score: 71,
    cutoff: 80,
    timeSpent: '18 mins',
    totalTime: '25 mins',
    keyTopics: ['STAR Answer Format', 'System Design Trade-offs', 'Project Deep-Dive', 'Handling Conflict'],
    diagnosticInsight: 'Answers demonstrated solid foundational knowledge, but lacked quantitative impact metrics in the Result stage of STAR.',
    primaryCta: {
      label: 'Start STAR Simulation',
      href: '/app/interview',
    },
    secondaryCta: {
      label: 'View Audio/Text Transcript',
      href: '/app/interview/result',
    },
  },
];

export const AssessmentHubPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* HEADER SECTION */}
      <section aria-labelledby="assessment-hub-heading">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#222228]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="ai" size="sm" dot>
                Diagnostic Benchmark Engine
              </Badge>
              <span className="text-xs text-[#8E8EA0] font-mono">Calibrated to Tier-1 Product Companies</span>
            </div>
            <h1 id="assessment-hub-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              Diagnostic Assessment Suite
            </h1>
            <p className="text-sm text-[#8E8EA0] max-w-2xl">
              Complete these three diagnostic rounds to discover your precise skill gaps, calibrate your 7-axis readiness score, and generate your customized placement roadmap.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/app/skill-gaps"
              className="px-4 py-2 rounded-xl bg-[#181822] hover:bg-[#20202E] border border-[#2E2E3E] text-xs font-medium text-white transition-colors flex items-center gap-2 shadow-sm"
            >
              <Target className="w-3.5 h-3.5 text-primary-400" />
              <span>View Discovered Gaps</span>
            </Link>
            <Link
              to="/app/practice"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-violet hover:from-primary-500 hover:to-primary-600 text-xs font-medium text-white transition-all shadow-glow-primary flex items-center gap-2"
            >
              <span>Practice Targeted Drills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* BENCHMARK STATUS CARDS */}
      <section aria-label="Assessment Progress Summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-[#0E0E12] border-[#222228] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Diagnostic Composite</span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              +12 pts gained
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white font-mono">77</span>
            <span className="text-xs text-[#8E8EA0]">/ 100 benchmark</span>
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Weighted average across 3 diagnostic rounds</p>
        </Card>

        <Card className="p-4 bg-[#0E0E12] border-[#222228]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Rounds Cleared</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white font-mono">1 / 3</span>
            <span className="text-xs text-[#8E8EA0]">rounds above bar</span>
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Aptitude cleared; Coding & Interview need boost</p>
        </Card>

        <Card className="p-4 bg-[#0E0E12] border-[#222228]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Primary Identified Gap</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-semibold text-white truncate block">Technical Communication</span>
            <span className="text-[11px] text-amber-400 font-mono">Current 69 → Target 80 (Gap: 11 pts)</span>
          </div>
          <p className="text-[11px] text-[#636375] mt-1">High priority for campus interviews</p>
        </Card>

        <Card className="p-4 bg-[#0E0E12] border-[#222228]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Next Recommended Action</span>
            <Sparkles className="w-4 h-4 text-primary-400" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-semibold text-white truncate block">Retake Algorithmic Coding</span>
            <span className="text-[11px] text-primary-400 font-mono">Focus: Tabulation DP problems</span>
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Expected score boost: +6 points</p>
        </Card>
      </section>

      {/* DIAGNOSTIC ROUNDS LIST */}
      <section aria-labelledby="rounds-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="rounds-heading" className="text-lg font-semibold text-white flex items-center gap-2">
              Diagnostic Rounds
            </h2>
            <p className="text-xs text-[#8E8EA0]">Detailed breakdown of your performance, cutoffs, and recovery actions.</p>
          </div>
          <span className="text-xs font-mono text-[#8E8EA0]">3 Diagnostic Gates</span>
        </div>

        <div className="space-y-4">
          {assessmentRounds.map((round) => {
            const Icon = round.icon;
            const isCompleted = round.status === 'completed';
            const isInProgress = round.status === 'in-progress';

            return (
              <Card
                key={round.id}
                className="p-6 bg-[#0E0E12] hover:bg-[#121218] border-[#222228] hover:border-[#303040] transition-all duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left Column: Round identity & Details */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border bg-gradient-to-br ${round.accentColor}`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-primary-400 uppercase tracking-wider">
                          Round {round.roundNumber}
                        </span>
                        <span className="text-[#4B4B5A]">•</span>
                        <span className="text-xs text-[#8E8EA0]">{round.category}</span>
                        <Badge
                          variant={isCompleted ? 'success' : isInProgress ? 'warning' : 'subtle'}
                          size="xs"
                        >
                          {round.statusLabel}
                        </Badge>
                      </div>

                      <h3 className="text-base sm:text-lg font-semibold text-white">
                        {round.title}
                      </h3>

                      <p className="text-xs text-[#8E8EA0] line-clamp-2">
                        {round.subtitle}
                      </p>

                      {/* Diagnostic Insight Callout */}
                      <div className="p-3 rounded-lg bg-[#14141C] border border-[#22222E] flex items-start gap-2.5 mt-2">
                        <Sparkles className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-[#B4B4C4]">
                          <span className="font-semibold text-white">AI Diagnostic Insight: </span>
                          {round.diagnosticInsight}
                        </div>
                      </div>

                      {/* Topic Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {round.keyTopics.map((topic, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#161620] border border-[#262635] text-[11px] text-[#A0A0B2]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Middle Column: Score & Cutoff comparison */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-center border-t lg:border-t-0 lg:border-l border-[#222228] pt-4 lg:pt-0 lg:pl-6 shrink-0 gap-2">
                    <div className="text-left lg:text-right">
                      <div className="text-xs text-[#8E8EA0]">Your Score vs Cutoff</div>
                      <div className="flex items-baseline gap-1.5">
                        <span className={`text-2xl sm:text-3xl font-bold font-mono ${
                          (round.score || 0) >= round.cutoff ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          {round.score || '—'}%
                        </span>
                        <span className="text-xs text-[#636375] font-mono">/ {round.cutoff}% min</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0] font-mono">
                      <Clock className="w-3.5 h-3.5 text-[#636375]" />
                      <span>{round.timeSpent} spent</span>
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 w-full sm:w-auto lg:w-48 mt-2">
                      <Link
                        to={round.primaryCta.href}
                        className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white transition-all text-center flex items-center justify-center gap-2 shadow-sm"
                      >
                        <span>{round.primaryCta.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      {round.secondaryCta && (
                        <Link
                          to={round.secondaryCta.href}
                          className="px-3.5 py-1.5 rounded-xl bg-[#161620] hover:bg-[#1E1E2C] border border-[#2A2A38] text-xs font-medium text-[#C0C0D0] hover:text-white transition-colors text-center"
                        >
                          {round.secondaryCta.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* HOW THE PLACEMENT LOOP WORKS */}
      <section aria-label="Placement Assessment Engine Workflow" className="p-6 rounded-2xl bg-gradient-to-br from-[#101018] to-[#0A0A0F] border border-[#22222E]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-[#20202C]">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              The Continuous Placement Intelligence Loop
            </h3>
            <p className="text-xs text-[#8E8EA0]">
              Every assessment feeds directly into our recommendation algorithm to ensure you spend time only on skills that impact your placement outcome.
            </p>
          </div>
          <Link
            to="/app/reassessment"
            className="text-xs text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1.5 shrink-0"
          >
            <span>Learn about Reassessment Calibration</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-4">
          <div className="p-3 rounded-xl bg-[#14141C] border border-[#22222E] space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-mono text-xs font-bold">
              1
            </div>
            <div className="text-xs font-semibold text-white">Diagnostic Round</div>
            <p className="text-[11px] text-[#8E8EA0]">Benchmark your aptitude, coding patterns, and STAR behavioral answers.</p>
          </div>

          <div className="p-3 rounded-xl bg-[#14141C] border border-[#22222E] space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-mono text-xs font-bold">
              2
            </div>
            <div className="text-xs font-semibold text-white">Extract Skill Gaps</div>
            <p className="text-[11px] text-[#8E8EA0]">Algorithm extracts exact deficiencies (e.g. Tabulation DP, Project Explanation).</p>
          </div>

          <div className="p-3 rounded-xl bg-[#14141C] border border-[#22222E] space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono text-xs font-bold">
              3
            </div>
            <div className="text-xs font-semibold text-white">Targeted Practice</div>
            <p className="text-[11px] text-[#8E8EA0]">Personalized daily drills generated in your Adaptive Roadmap with step-by-step guidance.</p>
          </div>

          <div className="p-3 rounded-xl bg-[#14141C] border border-[#22222E] space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono text-xs font-bold">
              4
            </div>
            <div className="text-xs font-semibold text-white">Calibrated Reassessment</div>
            <p className="text-[11px] text-[#8E8EA0]">Retake assessments to verify skill mastery and update your Preparation Readiness Score.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AssessmentHubPage;
