import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Zap,
  Code2,
  Clock,
  Layers,
  Calendar,
  ChevronRight,
  BarChart2,
  FileCode,
  Check,
  Award,
  Shield,
  Lightbulb,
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

export const CodingResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeChartTab, setActiveChartTab] = useState<'radar' | 'bar'>('radar');

  // Exact metrics specified in user request:
  // Score: 82/100, Test Cases: 18/20, Code Quality: 89%, Time: O(n), Space: O(n), Readability: 92%
  const resultData = {
    score: 82,
    totalScore: 100,
    testCasesPassed: 18,
    totalTestCases: 20,
    codeQuality: 89,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    readability: 92,
    status: 'PASSED',
    company: 'Google',
    role: 'Software Engineer',
  };

  // Coding Roadmap Topic Mastery percentages:
  // Graphs: 48%, Dynamic Programming: 52%, Trees: 67%, Arrays: 89%
  const roadmapTopics = [
    {
      topic: 'Arrays',
      mastery: 89,
      status: 'Mastered',
      color: '#10B981', // Emerald
      icon: Layers,
      summary: 'Proficient with two-pointer techniques, sliding windows, and in-place manipulations.',
    },
    {
      topic: 'Trees',
      mastery: 67,
      status: 'Proficient',
      color: '#6366F1', // Indigo
      icon: FileCode,
      summary: 'Solid understanding of recursive DFS, BFS traversals, and binary search trees.',
    },
    {
      topic: 'Dynamic Programming',
      mastery: 52,
      status: 'Needs Work',
      color: '#F59E0B', // Amber
      icon: Zap,
      summary: 'Transition states and overlapping subproblems require deliberate practice.',
    },
    {
      topic: 'Graphs',
      mastery: 48,
      status: 'High Priority',
      color: '#F43F5E', // Rose
      icon: Code2,
      summary: 'Topological sort, cycle detection, and shortest path algorithms need reinforcement.',
    },
  ];

  // 4-Week Schedule as specified:
  // Week 1: Arrays + Hashmaps
  // Week 2: Trees + Recursion
  // Week 3: Graphs
  // Week 4: Dynamic Programming
  const fourWeekPlan = [
    {
      week: 'Week 1',
      title: 'Arrays + Hashmaps',
      mastery: '89% Current Base',
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
      tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      description:
        'Solidify edge cases in two-pointer scans, prefix sum frequency arrays, and contiguous subarray hashing.',
      tasks: [
        'Solve 15 Sliding Window problems (e.g. Minimum Window Substring).',
        'Master Two Pointers with in-place array transformations.',
        'Speed drill: Implement hash map frequency counting under 8 minutes.',
      ],
    },
    {
      week: 'Week 2',
      title: 'Trees + Recursion',
      mastery: '67% Current Base',
      color: 'border-primary-500/40 bg-primary-950/20 text-primary-300',
      tagColor: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
      description:
        'Elevate recursive tree decomposition, Lowest Common Ancestor (LCA), and level-order BFS queue patterns.',
      tasks: [
        'Master Morris Inorder & Postorder iterative traversals.',
        'Solve 12 Binary Search Tree rebalancing & validation problems.',
        'Implement Tree Diameter and Maximum Path Sum in O(N).',
      ],
    },
    {
      week: 'Week 3',
      title: 'Graphs',
      mastery: '48% Focus Area',
      color: 'border-rose-500/40 bg-rose-950/20 text-rose-300',
      tagColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      description:
        'Overcome bottleneck in directed cycle detection, Kahn’s Topological Sort, and Dijkstra’s algorithm.',
      tasks: [
        'Implement Kahn’s Algorithm for Course Schedule variations.',
        'Solve 10 Graph coloring and Bipartite detection problems.',
        'Practice Union-Find (Disjoint Set Union) with path compression.',
      ],
    },
    {
      week: 'Week 4',
      title: 'Dynamic Programming',
      mastery: '52% Focus Area',
      color: 'border-amber-500/40 bg-amber-950/20 text-amber-300',
      tagColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      description:
        'Formulate recurrence relations with confidence, progressing from memoization to space-optimized tabulation.',
      tasks: [
        'Master 1D DP: House Robber, Coin Change, Word Break.',
        'Solve 8 Longest Common Subsequence & Edit Distance problems.',
        'Practice 0/1 Knapsack state space compression from O(N*W) to O(W).',
      ],
    },
  ];

  // AI Code Review Recommendations as specified:
  // Summary: "Correct and efficient."
  // Recommendations:
  // - Improve variable naming
  // - Handle edge cases
  // - Improve function decomposition
  const aiRecommendations = [
    {
      title: 'Improve variable naming',
      category: 'Code Quality & Maintainability',
      impact: '+5% Readability',
      detail:
        'Replace generic single-letter identifiers like `s`, `r`, and `res` with semantic identifiers such as `windowStart`, `windowEnd`, and `maxSubstrLen`. Clear names reduce onboarding cognitive overhead in production codebases.',
      codeBefore: 'for r, c in enumerate(s):\n    if c in m and m[c] >= l:\n        l = m[c] + 1',
      codeAfter: 'for windowEnd, char in enumerate(inputString):\n    if char in charIndexMap and charIndexMap[char] >= windowStart:\n        windowStart = charIndexMap[char] + 1',
    },
    {
      title: 'Handle edge cases',
      category: 'Robustness & Reliability',
      impact: 'Covers 2 failed test cases',
      detail:
        'Test cases 19 and 20 failed on extreme boundaries: an empty string `""` input and inputs consisting entirely of duplicate whitespace characters. Always include explicit guard clauses at the method header.',
      codeBefore: 'def lengthOfLongestSubstring(self, s: str) -> int:\n    last_seen = {}',
      codeAfter: 'def lengthOfLongestSubstring(self, s: str) -> int:\n    if not s:\n        return 0\n    if len(s) == 1:\n        return 1\n    last_seen = {}',
    },
    {
      title: 'Improve function decomposition',
      category: 'Clean Code Architecture',
      impact: '+6% Architectural Score',
      detail:
        'The topological sort resolution in Problem 2 bundled graph construction, in-degree calculation, and cycle validation into a single 45-line method. Extracting helper methods like `_buildGraph()` and `_kahnOrder()` conforms to Google SWE clean architecture standards.',
      codeBefore: '# Monolithic findOrder logic mixing graph setup & BFS traversal',
      codeAfter: 'adj, in_degree = self._build_graph(numCourses, prerequisites)\nreturn self._topological_bfs(numCourses, adj, in_degree)',
    },
  ];

  // Recharts Data Transformation
  const radarChartData = [
    { subject: 'Arrays', score: 89, target: 80, fullMark: 100 },
    { subject: 'Trees', score: 67, target: 80, fullMark: 100 },
    { subject: 'Graphs', score: 48, target: 80, fullMark: 100 },
    { subject: 'Dyn. Prog', score: 52, target: 80, fullMark: 100 },
    { subject: 'Complexity', score: 92, target: 80, fullMark: 100 },
    { subject: 'Clean Code', score: 89, target: 80, fullMark: 100 },
  ];

  const barChartData = [
    { name: 'Arrays', candidate: 89, cutoff: 80, googleAvg: 85 },
    { name: 'Trees', candidate: 67, cutoff: 80, googleAvg: 82 },
    { name: 'DP', candidate: 52, cutoff: 80, googleAvg: 78 },
    { name: 'Graphs', candidate: 48, cutoff: 80, googleAvg: 80 },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-16">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
        <div className="flex items-center gap-2">
          <Link
            to="/app/assessment"
            className="text-xs font-mono text-[#8E8EA0] hover:text-white transition-colors"
          >
            ← Assessment Hub
          </Link>
          <span className="text-[#3A3A4A]">•</span>
          <span className="text-xs text-primary-300 font-mono">
            Round 02 Official Evaluation • Google SWE Track
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
            Benchmark Cleared (82%)
          </Badge>
        </div>
      </div>

      {/* ============================================================
          1. MAIN HERO SCORECARD BANNER
      ============================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          variant="ai"
          className="relative p-6 sm:p-8 border-emerald-500/30 bg-gradient-to-br from-[#0B1510] via-[#090C11] to-[#0A0A0F] shadow-modal overflow-hidden space-y-6"
        >
          {/* Ambient Glows */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 blur-3xl rounded-full" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-primary-600/15 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Score & Result Status */}
            <div className="flex items-center gap-6">
              {/* Score Gauge Badge */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border border-emerald-500/50 bg-emerald-950/40 flex flex-col items-center justify-center shrink-0 shadow-[0_0_30px_rgba(16,185,129,0.25)] relative">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-white">
                  {resultData.score}
                  <span className="text-sm text-[#8E8EA0] font-normal">/100</span>
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E8EA0] mt-0.5">
                  Coding Score
                </span>
                <span className="absolute -top-2.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-emerald-500 text-black border border-emerald-300">
                  QUALIFIED
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="success" size="sm">
                    PASSED
                  </Badge>

                  <span className="text-xs font-mono text-[#8E8EA0]">
                    Required Cutoff: <strong className="text-white">80/100</strong>
                  </span>

                  <span className="text-[#3A3A4A] hidden sm:inline">•</span>

                  <span className="text-xs font-mono text-[#8E8EA0]">
                    Role: <strong className="text-primary-300">Google Software Engineer</strong>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Technical Assessment Cleared
                </h1>

                <p className="text-xs sm:text-sm text-[#8E8EA0] max-w-xl leading-relaxed">
                  Your algorithmic efficiency satisfied Google’s engineering criteria. Optimal $O(n)$ time complexity was achieved on all 3 problems with 18 of 20 test cases passing.
                </p>
              </div>
            </div>

            {/* Right: Primary CTAs */}
            <div className="shrink-0 flex flex-col gap-2.5 min-w-[200px]">
              <Link to="/app/interview">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-glow-primary font-semibold text-sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Continue to Interview
                </Button>
              </Link>

              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={() => navigate('/app/coding/workspace')}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Retake Assessment
              </Button>
            </div>
          </div>

          {/* Quick Metrics Ribbon (All required numbers) */}
          <div className="relative z-10 pt-5 border-t border-[#1C1C28] grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            {/* Test Cases: 18/20 */}
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[10px] uppercase block">Test Cases</span>
              <span className="text-base font-bold text-emerald-400">
                {resultData.testCasesPassed} / {resultData.totalTestCases}
              </span>
              <span className="text-[10px] text-[#636375] block">90% pass rate</span>
            </div>

            {/* Code Quality: 89% */}
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[10px] uppercase block">Code Quality</span>
              <span className="text-base font-bold text-primary-300">
                {resultData.codeQuality}%
              </span>
              <span className="text-[10px] text-[#636375] block">Google Linter Clean</span>
            </div>

            {/* Time Complexity: O(n) */}
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[10px] uppercase block">Time Complexity</span>
              <span className="text-base font-bold text-emerald-400">
                {resultData.timeComplexity}
              </span>
              <span className="text-[10px] text-[#636375] block">Optimal Linear</span>
            </div>

            {/* Space Complexity: O(n) */}
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5">
              <span className="text-[#8E8EA0] text-[10px] uppercase block">Space Complexity</span>
              <span className="text-base font-bold text-primary-300">
                {resultData.spaceComplexity}
              </span>
              <span className="text-[10px] text-[#636375] block">Auxiliary Bound</span>
            </div>

            {/* Readability: 92% */}
            <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[#8E8EA0] text-[10px] uppercase block">Readability</span>
              <span className="text-base font-bold text-emerald-400">
                {resultData.readability}%
              </span>
              <span className="text-[10px] text-[#636375] block">High Maintainability</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ============================================================
          2. AI CODE REVIEW SECTION
      ============================================================ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">AI Code Review</h2>
          </div>
          <Badge variant="ai" size="sm" pulse dot>
            Evaluated by Google SWE Calibrated AI
          </Badge>
        </div>

        {/* AI Verdict Banner */}
        <Card
          variant="ai"
          className="p-5 border-primary-500/30 bg-gradient-to-br from-[#0F0F1A] to-[#0A0A0F] space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-[#8E8EA0] uppercase font-mono">Overall Diagnostic Assessment</span>
              <div className="text-lg font-bold text-emerald-300 font-mono">
                "Correct and efficient."
              </div>
            </div>
          </div>

          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            The candidate demonstrates superior algorithmic intuition and implements optimal data structure patterns. The sliding window frequency map and Kahn's topological sort were implemented cleanly without redundant memory allocations.
          </p>
        </Card>

        {/* Recommendations Cards (3 specified in prompt) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiRecommendations.map((rec, idx) => (
            <Card
              key={idx}
              variant="default"
              className="p-5 space-y-4 bg-[#0B0B0E] border-[#1C1C24] hover:border-primary-500/40 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-primary-300 bg-primary-950/60 px-2 py-0.5 rounded border border-primary-800/40">
                    Recommendation {idx + 1}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                    {rec.impact}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{rec.title}</h3>
                  <span className="text-xs text-[#8E8EA0]">{rec.category}</span>
                </div>

                <p className="text-xs text-[#8E8EA0] leading-relaxed">
                  {rec.detail}
                </p>
              </div>

              {/* Code Snippet Comparison */}
              <div className="pt-3 border-t border-[#1C1C24] space-y-2">
                <span className="text-[10px] uppercase font-mono text-primary-400 font-semibold block">
                  Suggested Refactor:
                </span>
                <div className="p-2.5 rounded-lg bg-[#070709] border border-[#1C1C26] font-mono text-[11px] text-[#A5A5B8] overflow-x-auto leading-relaxed whitespace-pre">
                  {rec.codeAfter}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ============================================================
          3. RECHARTS CODING MASTERY ANALYTICS GRAPH
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary-400" />
              <h3 className="text-base font-bold text-white">Algorithmic Mastery Distribution</h3>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Multi-dimensional analysis comparing your profile against Google Software Engineer benchmarks.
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
              Mastery Radar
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
              Benchmark Comparison
            </button>
          </div>
        </div>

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
                  name="Your Mastery (%)"
                  dataKey="score"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Google Cutoff (80%)"
                  dataKey="target"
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
                  dataKey="candidate"
                  name="Your Score (%)"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="cutoff"
                  name="Google Cutoff (80%)"
                  fill="#475569"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="googleAvg"
                  name="Google SWE Average (85%)"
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
          4. CODING ROADMAP: TOPIC BREAKDOWN & 4-WEEK SCHEDULE
      ============================================================ */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Coding Roadmap</h2>
            <p className="text-xs text-[#8E8EA0]">
              Personalized 4-week algorithmic mastery curriculum engineered from your assessment gaps.
            </p>
          </div>
          <Badge variant="primary" size="sm">4-Week Targeted Plan</Badge>
        </div>

        {/* Current Topic Mastery Percentages Grid (as required by prompt) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roadmapTopics.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card
                key={idx}
                variant="default"
                className="p-5 space-y-3 bg-[#0B0B0E] border-[#1C1C24]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#14141C] border border-[#22222E]">
                    <Icon className="w-4 h-4" style={{ color: item.color }} />
                  </div>
                  <span
                    className="text-lg font-mono font-bold"
                    style={{ color: item.color }}
                  >
                    {item.mastery}%
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">{item.topic}</h3>
                  <span className="text-[10px] font-mono text-[#8E8EA0]">{item.status}</span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-[#181822] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.mastery}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>

                <p className="text-[11px] text-[#8E8EA0] leading-relaxed">
                  {item.summary}
                </p>
              </Card>
            );
          })}
        </div>

        {/* 4-Week Structured Timeline (Week 1, Week 2, Week 3, Week 4) */}
        <div className="space-y-4 pt-2">
          <span className="text-xs font-bold uppercase font-mono text-[#8E8EA0] tracking-wider block">
            Adaptive 4-Week Schedule:
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fourWeekPlan.map((week, idx) => (
              <Card
                key={idx}
                variant="default"
                className={`p-5 space-y-4 bg-[#09090D] border ${week.color} flex flex-col justify-between`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded border text-white bg-[#14141E]">
                      {week.week}
                    </span>
                    <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${week.tagColor}`}>
                      {week.mastery}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white">{week.title}</h4>
                    <p className="text-xs text-[#8E8EA0] leading-relaxed mt-1">
                      {week.description}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-1 border-t border-[#1C1C28]">
                    {week.tasks.map((task, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2 text-xs text-[#A5A5B8]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#161620] flex items-center justify-between text-xs font-mono text-[#636375]">
                  <span>Target: 2 hours/day</span>
                  <span className="text-primary-300">Google LeetCode Calibrated</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================
          4.5 PREVENT USER DROP-OFF CALLOUT (SCORE -> GAP -> NEXT STEP -> REASSESSMENT)
      ============================================================ */}
      <Card variant="ai" className="p-6 border-primary-500/40 bg-gradient-to-r from-[#12121C] via-[#0E0E14] to-[#0A0A0E] shadow-glow-primary space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                YOUR BIGGEST GAP IDENTIFIED
              </span>
              <Badge variant="warning" size="xs">Needs Improvement</Badge>
            </div>
            <h3 className="text-base font-bold text-white">Graph Traversal & Boundary Edge Cases</h3>
            <p className="text-xs text-[#8E8EA0] max-w-xl leading-relaxed">
              Your overall score is <strong>82 / 100</strong> (18/20 test cases passed). You struggled with hidden duplicate value edge cases and cycle detection in directed graphs.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to="/app/practice/coding">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Practice Edge Cases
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
          5. BOTTOM ACTIONS
      ============================================================ */}
      <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-[#1C1C24]">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/app/coding/workspace')}
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Retake Assessment
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/app/assessment')}
          >
            Assessment Center
          </Button>

          <Link to="/app/interview">
            <Button
              variant="primary"
              size="sm"
              className="shadow-glow-primary"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Proceed to Round 03: Technical Interview
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CodingResultPage;
