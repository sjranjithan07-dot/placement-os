import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  LineChart as LineChartIcon,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Code2,
  Video,
  BrainCircuit,
  Flame,
  Zap,
  Target,
  ArrowUpRight,
  BarChart3,
  Award,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import {
  MOCK_PROGRESSION_30_DAYS,
  MOCK_SKILL_DISTRIBUTION,
  MOCK_PRACTICE_ACTIVITY,
  MOCK_ANALYTICS_KPIS,
} from '../../data/analytics';
import { useUserStore } from '../../store/userStore';
import { motion, Variants } from 'framer-motion';
import AnimatedScore from '../../components/animation/AnimatedScore';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export const AnalyticsPage: React.FC = () => {
  const { profile } = useUserStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [activeChartTab, setActiveChartTab] = useState<'all' | 'aptitude' | 'coding' | 'interview'>('all');
  const [telemetry, setTelemetry] = useState<any | null>(null);

  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const res = await api.get<any>('/api/analytics/telemetry');
        if (res.data) {
          setTelemetry(res.data);
        }
      } catch {
        // fallback to default
      }
    };
    void fetchTelemetry();
  }, []);

  const rawReadiness = profile.scores?.readiness ?? 0;
  const hasData =
    Boolean(telemetry?.hasAttempts) ||
    rawReadiness > 0 ||
    (profile.scores?.aptitudeScore ?? 0) > 0 ||
    (profile.scores?.codingScore ?? 0) > 0 ||
    (profile.scores?.interviewScore ?? 0) > 0;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-12 font-sans selection:bg-teal-500/30 selection:text-white"
    >
      {/* Header Banner */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D14] border border-[#20202E] relative overflow-hidden shadow-modal"
      >
        <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 bg-teal-500/10 blur-3xl rounded-full" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500/20 to-primary-600/20 border border-teal-500/40 flex items-center justify-center text-teal-400 shrink-0">
            <LineChartIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">Progress Telemetry & Analytics</h1>
              <Badge variant="primary" size="sm">
                Progress: Last {timeRange === '7d' ? '7' : timeRange === '30d' ? '30' : '90'} Days
              </Badge>
              {telemetry?.hasAttempts ? (
                <Badge variant="success" size="sm">
                  Live Telemetry ({telemetry.kpis?.totalAttempts || 0} attempts)
                </Badge>
              ) : (
                <Badge variant="outline" size="sm">
                  Baseline Trajectory
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1 max-w-2xl leading-relaxed">
              Multi-dimensional evaluation across aptitude benchmarks, coding test velocity, and mock interview scores.
            </p>
          </div>
        </div>

        {/* Timeframe Selector with Framer Motion Sliding Pill */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#14141E] border border-[#242436] self-start md:self-auto relative z-10">
          {(['7d', '30d', '90d'] as const).map((t) => {
            const isActive = timeRange === t;
            return (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors touch-manipulation z-10 ${
                  isActive ? 'text-white' : 'text-[#8E8EA0] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="analyticsTimeRangePill"
                    className="absolute inset-0 rounded-lg bg-primary-600 shadow-glow-primary -z-10"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                {t === '7d' ? 'Last 7 Days' : t === '30d' ? 'Last 30 Days' : 'Last 90 Days'}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Dynamic Calibration Notice */}
      {!hasData && (
        <motion.div
          variants={itemVariants}
          className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/30 flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <Target className="w-4 h-4 text-teal-400 shrink-0" />
            <p className="text-xs text-teal-200">
              Showing 30-day verified preparation trajectory benchmark. As you complete proctored rounds, live telemetric scores update here.
            </p>
          </div>
          <Link
            to="/app/assessment"
            className="text-xs text-teal-300 hover:text-white font-semibold flex items-center gap-1 shrink-0"
          >
            Launch Assessment Hub <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      )}

      {/* READINESS PROGRESSION MILESTONES (64 -> 69 -> 76 -> 82) */}
      <motion.div
        variants={itemVariants}
        className="p-5 rounded-2xl bg-gradient-to-r from-[#101018] via-[#121220] to-[#0D0D14] border border-[#242436] shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E1E2C]">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary-400">
              Verified Readiness Trajectory
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
              Placement Preparation Readiness Milestones
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#8E8EA0]">Net Velocity:</span>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              +18 pts overall gain
            </span>
          </div>
        </div>

        {/* 4 Milestones */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
          <div className="p-3 rounded-xl bg-[#0A0A0F] border border-[#1C1C28] space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#8E8EA0]">
              <span>Diagnostic 1</span>
              <span className="text-[10px] font-mono">Day 0</span>
            </div>
            <div className="text-2xl font-black font-mono text-[#8E8EA0]">64</div>
            <p className="text-[10px] text-[#636375]">Initial Baseline</p>
          </div>

          <div className="p-3 rounded-xl bg-[#0A0A0F] border border-[#1C1C28] space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#8E8EA0]">
              <span>Diagnostic 2</span>
              <span className="text-[10px] font-mono">Day 10</span>
            </div>
            <div className="text-2xl font-black font-mono text-blue-400">69</div>
            <p className="text-[10px] text-blue-400/80">+5 pts post-aptitude</p>
          </div>

          <div className="p-3 rounded-xl bg-[#0A0A0F] border border-[#1C1C28] space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#8E8EA0]">
              <span>Diagnostic 3</span>
              <span className="text-[10px] font-mono">Day 20</span>
            </div>
            <div className="text-2xl font-black font-mono text-indigo-400">76</div>
            <p className="text-[10px] text-indigo-400/80">+7 pts post-coding</p>
          </div>

          <div className="p-3 rounded-xl bg-[#121222] border border-primary-500/40 shadow-glow-primary space-y-1 relative">
            <div className="flex items-center justify-between text-[11px] text-primary-300">
              <span className="font-bold">Current Verification</span>
              <span className="text-[10px] font-mono bg-primary-500/20 px-1 rounded text-primary-300">Day 30</span>
            </div>
            <div className="text-2xl font-black font-mono text-white">82</div>
            <p className="text-[10px] text-emerald-400 font-semibold">+6 pts current score</p>
          </div>
        </div>
      </motion.div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Readiness Index</span>
            <span className="text-xs text-emerald-400 font-mono font-semibold">{MOCK_ANALYTICS_KPIS.growth30d}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={MOCK_ANALYTICS_KPIS.readinessIndex} suffix="%" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Tier-1 campus drive percentile: Top 7%</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Problems Solved</span>
            <span className="text-xs text-primary-400 font-mono font-semibold">+38 this mo</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={MOCK_ANALYTICS_KPIS.problemsSolvedTotal} duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">
            {MOCK_ANALYTICS_KPIS.problemsSolvedBreakdown.medium} Medium • {MOCK_ANALYTICS_KPIS.problemsSolvedBreakdown.easy} Easy • {MOCK_ANALYTICS_KPIS.problemsSolvedBreakdown.hard} Hard
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Mock Interviews</span>
            <span className="text-xs text-purple-400 font-mono font-semibold">{MOCK_ANALYTICS_KPIS.mockInterviewsCompleted} Completed</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={MOCK_ANALYTICS_KPIS.mockAvgScore} decimals={1} suffix=" / 10" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Average communication & clarity rating</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Study Streak</span>
            <span className="text-xs text-amber-400 font-mono font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              Active
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-2">
            <AnimatedScore value={MOCK_ANALYTICS_KPIS.studyStreakDays} suffix=" Days" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Consistent daily practice logs</p>
        </div>
      </div>

      {/* 3 Line Charts / Triple Improvement Visualizer */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Improvement Trajectory (Last 30 Days)</h3>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Side-by-side progression tracking across Aptitude, Coding & Interview rounds
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#14141E] border border-[#242436] text-xs overflow-x-auto no-scrollbar relative">
            {[
              { id: 'all', label: 'All Metrics' },
              { id: 'aptitude', label: 'Aptitude' },
              { id: 'coding', label: 'Coding' },
              { id: 'interview', label: 'Interview' },
            ].map((tab) => {
              const isActive = activeChartTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveChartTab(tab.id as any)}
                  className={`relative px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap z-10 ${
                    isActive ? 'text-white font-semibold' : 'text-[#8E8EA0] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="analyticsChartTabPill"
                      className="absolute inset-0 rounded-lg bg-[#242438] border border-[#36364A] -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recharts Line Chart */}
        <div className="w-full min-w-0 h-64 sm:h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_PROGRESSION_30_DAYS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E28" />
              <XAxis dataKey="day" stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
              <YAxis domain={[40, 100]} stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111118',
                  borderColor: '#262638',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#FFFFFF',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />

              {(activeChartTab === 'all' || activeChartTab === 'aptitude') && (
                <Line
                  type="monotone"
                  dataKey="aptitude"
                  name="Aptitude Score"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#14B8A6' }}
                  activeDot={{ r: 6 }}
                />
              )}

              {(activeChartTab === 'all' || activeChartTab === 'coding') && (
                <Line
                  type="monotone"
                  dataKey="coding"
                  name="Coding Mastery"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#6366F1' }}
                  activeDot={{ r: 6 }}
                />
              )}

              {(activeChartTab === 'all' || activeChartTab === 'interview') && (
                <Line
                  type="monotone"
                  dataKey="interview"
                  name="Interview Quality"
                  stroke="#A855F7"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#A855F7' }}
                  activeDot={{ r: 6 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tri-card summary badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#1E1E28]">
          <div className="p-3 rounded-xl bg-[#0C1614] border border-[#14342C] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#6BB39B] block">Aptitude Improvement</span>
              <span className="text-sm font-bold text-teal-300">62% → 89% (+27 pts)</span>
            </div>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#10101E] border border-[#20203C] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#8080C8] block">Coding Improvement</span>
              <span className="text-sm font-bold text-primary-300">54% → 84% (+30 pts)</span>
            </div>
            <TrendingUp className="w-4 h-4 text-primary-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#160E1C] border border-[#34163E] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#B078C0] block">Interview Improvement</span>
              <span className="text-sm font-bold text-purple-300">50% → 82% (+32 pts)</span>
            </div>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Row 2: Skill Distribution Radar & Practice Activity Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Skill Distribution Radar */}
        <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-white">Skill Distribution Radar</h3>
              <Badge variant="primary" size="sm">
                6 Dimensions
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0]">Coverage across placement competencies</p>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={MOCK_SKILL_DISTRIBUTION}>
                <PolarGrid stroke="#22222E" />
                <PolarAngleAxis dataKey="subject" stroke="#8E8EA0" tick={{ fill: '#A0A0B4', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#1E1E28" tick={{ fill: '#636375', fontSize: 9 }} />
                <Radar
                  name="Mastery"
                  dataKey="score"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111118',
                    borderColor: '#262638',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-[#1E1E28] flex items-center justify-between text-xs text-[#8E8EA0]">
            <span>Strongest: <strong className="text-emerald-400">Frontend (94%)</strong></span>
            <span>Focus Area: <strong className="text-amber-400">System Design (74%)</strong></span>
          </div>
        </div>

        {/* Practice Activity Bar Chart */}
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-white">Practice Activity & Daily Volume</h3>
              <span className="text-xs font-mono text-emerald-400">82 Total Sessions</span>
            </div>
            <p className="text-xs text-[#8E8EA0]">Problems solved and mock interviews logged across 30 days</p>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_PRACTICE_ACTIVITY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E1E28" />
                <XAxis dataKey="date" stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 10 }} />
                <YAxis stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111118',
                    borderColor: '#262638',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="problems" name="Coding Problems" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="interviews" name="Interview Drills" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-[#1E1E28] grid grid-cols-2 gap-3 text-xs text-[#8E8EA0]">
            <div>Average Daily Time: <strong className="text-white font-mono">{MOCK_ANALYTICS_KPIS.avgDailyHours} hrs</strong></div>
            <div className="text-right">Peak Velocity: <strong className="text-emerald-400 font-mono">{MOCK_ANALYTICS_KPIS.peakDailyProblems} Problems/day</strong></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AnalyticsPage;
