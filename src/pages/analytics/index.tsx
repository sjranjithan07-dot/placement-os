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
  CATEGORY_LABELS,
  categorizeRound,
  computeStreakDays,
  type AttemptCategory,
  type TelemetryResponse,
} from '../../utils/attempts';
import { useUserStore } from '../../store/userStore';
import { motion, Variants } from 'framer-motion';
import AnimatedScore from '../../components/animation/AnimatedScore';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export const AnalyticsPage: React.FC = () => {
  const { profile } = useUserStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [activeChartTab, setActiveChartTab] = useState<'all' | 'aptitude' | 'coding' | 'interview'>('all');
  const [telemetry, setTelemetry] = useState<TelemetryResponse | null>(null);
  const [skillProfile, setSkillProfile] = useState<{ name: string; score: number }[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    api.get<TelemetryResponse>('/api/analytics/telemetry')
      .then((res) => setTelemetry(res.data ?? null))
      .catch(() => setLoadError(true));
    api.get<{ name: string; score: number }[]>('/api/skills/profile')
      .then((res) => setSkillProfile(Array.isArray(res.data) ? res.data : []))
      .catch(() => setSkillProfile([]));
  }, []);

  const trend = telemetry?.trend ?? [];
  const kpis = telemetry?.kpis ?? { totalAttempts: 0, averageScore: 0, highestScore: 0, totalMinutesPracticed: 0 };
  const rangeDays = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
  const rangeStart = new Date();
  rangeStart.setDate(rangeStart.getDate() - rangeDays + 1);
  const rangeStartStr = rangeStart.toISOString().slice(0, 10);
  const rangeTrend = trend.filter((t) => t.date >= rangeStartStr);

  const ofCategory = (list: typeof trend, cat: AttemptCategory) => list.filter((t) => categorizeRound(t.type) === cat);
  const progression = rangeTrend.map((t, i) => ({
    day: `#${i + 1} · ${t.date.slice(5)}`,
    [categorizeRound(t.type)]: t.score,
  }));
  const improvement = (cat: AttemptCategory) => {
    const list = ofCategory(rangeTrend, cat);
    if (list.length === 0) return null;
    const first = list[0].score;
    const last = list[list.length - 1].score;
    return { first, last, delta: last - first };
  };
  const formatDelta = (d: number) => `${d >= 0 ? '+' : ''}${d} pts`;
  const formatImprovement = (cat: AttemptCategory) => {
    const imp = improvement(cat);
    return imp ? `${imp.first}% → ${imp.last}% (${formatDelta(imp.delta)})` : 'No attempts yet';
  };
  const milestones = rangeTrend.slice(-4).map((t, i, arr) => ({
    ...t,
    delta: i > 0 ? t.score - arr[i - 1].score : null,
  }));
  const netGain = rangeTrend.length > 1 ? rangeTrend[rangeTrend.length - 1].score - rangeTrend[0].score : null;
  const interviewAttempts = ofCategory(trend, 'interview');
  const interviewAvg = interviewAttempts.length
    ? Math.round(interviewAttempts.reduce((a, t) => a + t.score, 0) / interviewAttempts.length)
    : 0;
  const streakDays = computeStreakDays(trend.map((t) => t.date));
  const activityByDate = Object.values(
    rangeTrend.reduce<Record<string, { date: string; aptitude: number; coding: number; interview: number }>>((acc, t) => {
      const row = acc[t.date] || { date: t.date.slice(5), aptitude: 0, coding: 0, interview: 0 };
      row[categorizeRound(t.type)] += 1;
      acc[t.date] = row;
      return acc;
    }, {})
  );
  const peakPerDay = activityByDate.reduce((m, r) => Math.max(m, r.aptitude + r.coding + r.interview), 0);
  const activeDays = activityByDate.length;
  const radarData = skillProfile.map((sk) => ({ subject: sk.name, score: sk.score }));
  const strongest = skillProfile.length ? skillProfile.reduce((a, b) => (b.score > a.score ? b : a)) : null;
  const weakest = skillProfile.length ? skillProfile.reduce((a, b) => (b.score < a.score ? b : a)) : null;

  const emptyChart = (text: string) => (
    <div className="h-full w-full flex items-center justify-center text-xs text-[#636375] border border-dashed border-[#22222E] rounded-xl text-center px-4">
      {text}
    </div>
  );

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
                  No attempts yet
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
      {loadError && (
        <motion.div variants={itemVariants} className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs text-rose-200">
          Could not load your analytics. Please refresh to try again.
        </motion.div>
      )}

      {!hasData && !loadError && (
        <motion.div
          variants={itemVariants}
          className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/30 flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <Target className="w-4 h-4 text-teal-400 shrink-0" />
            <p className="text-xs text-teal-200">
              No assessment attempts recorded yet. Your charts fill in automatically as you complete rounds.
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

      {/* SCORE MILESTONES (latest attempts in range) */}
      <motion.div
        variants={itemVariants}
        className="p-5 rounded-2xl bg-gradient-to-r from-[#101018] via-[#121220] to-[#0D0D14] border border-[#242436] shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E1E2C]">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary-400">
              Recent Attempts
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
              Score Milestones
            </h3>
          </div>
          {netGain !== null && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#8E8EA0]">Change in range:</span>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${netGain >= 0 ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-rose-400 bg-rose-500/10 border-rose-500/20'}`}>
                {formatDelta(netGain)}
              </span>
            </div>
          )}
        </div>

        {milestones.length === 0 ? (
          <p className="pt-4 text-xs text-[#636375]">No attempts in this time range.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
            {milestones.map((m, i) => {
              const isLatest = i === milestones.length - 1;
              return (
                <div
                  key={`${m.date}-${i}`}
                  className={`p-3 rounded-xl space-y-1 ${isLatest ? 'bg-[#121222] border border-primary-500/40 shadow-glow-primary' : 'bg-[#0A0A0F] border border-[#1C1C28]'}`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#8E8EA0]">
                    <span className={isLatest ? 'font-bold text-primary-300' : ''}>{CATEGORY_LABELS[categorizeRound(m.type)]}</span>
                    <span className="text-[10px] font-mono">{m.date}</span>
                  </div>
                  <div className={`text-2xl font-black font-mono ${isLatest ? 'text-white' : 'text-[#B0B0C4]'}`}>{m.score}</div>
                  <p className="text-[10px] text-[#636375]">
                    {m.delta === null ? m.type : formatDelta(m.delta)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Average Score</span>
            <span className="text-xs text-emerald-400 font-mono font-semibold">Best {kpis.highestScore}%</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={kpis.averageScore} suffix="%" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Across all recorded attempts</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Total Attempts</span>
            <span className="text-xs text-primary-400 font-mono font-semibold">{rangeTrend.length} in range</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={kpis.totalAttempts} duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">
            {ofCategory(trend, 'aptitude').length} Aptitude • {ofCategory(trend, 'coding').length} Coding • {interviewAttempts.length} Interview
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Mock Interviews</span>
            <span className="text-xs text-purple-400 font-mono font-semibold">{interviewAttempts.length} Completed</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            <AnimatedScore value={interviewAvg} suffix="%" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Average interview round score</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F14] border border-[#20202C]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8E8EA0] font-medium">Study Streak</span>
            {streakDays > 0 && (
              <span className="text-xs text-amber-400 font-mono font-semibold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                Active
              </span>
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-2">
            <AnimatedScore value={streakDays} suffix=" Days" duration={1.3} />
          </div>
          <p className="text-[11px] text-[#636375] mt-1">Consecutive days with a recorded attempt</p>
        </div>
      </div>

      {/* 3 Line Charts / Triple Improvement Visualizer */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Improvement Trajectory (Last {rangeDays} Days)</h3>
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
          {progression.length === 0 ? (
            emptyChart('No attempts in this time range yet.')
          ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={progression} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E28" />
              <XAxis dataKey="day" stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
              <YAxis domain={[0, 100]} stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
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
                  connectNulls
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
                  connectNulls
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
                  connectNulls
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
          )}
        </div>

        {/* Tri-card summary badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#1E1E28]">
          <div className="p-3 rounded-xl bg-[#0C1614] border border-[#14342C] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#6BB39B] block">Aptitude Improvement</span>
              <span className="text-sm font-bold text-teal-300">{formatImprovement('aptitude')}</span>
            </div>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#10101E] border border-[#20203C] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#8080C8] block">Coding Improvement</span>
              <span className="text-sm font-bold text-primary-300">{formatImprovement('coding')}</span>
            </div>
            <TrendingUp className="w-4 h-4 text-primary-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#160E1C] border border-[#34163E] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#B078C0] block">Interview Improvement</span>
              <span className="text-sm font-bold text-purple-300">{formatImprovement('interview')}</span>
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
                {radarData.length} Dimensions
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0]">Coverage across placement competencies</p>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-1">
            {radarData.length === 0 ? (
              emptyChart('Complete an assessment to see your skill distribution.')
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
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
            )}
          </div>

          <div className="pt-3 border-t border-[#1E1E28] flex items-center justify-between text-xs text-[#8E8EA0]">
            <span>Strongest: <strong className="text-emerald-400">{strongest ? `${strongest.name} (${strongest.score}%)` : '—'}</strong></span>
            <span>Focus Area: <strong className="text-amber-400">{weakest ? `${weakest.name} (${weakest.score}%)` : '—'}</strong></span>
          </div>
        </div>

        {/* Practice Activity Bar Chart */}
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-white">Practice Activity & Daily Volume</h3>
              <span className="text-xs font-mono text-emerald-400">{rangeTrend.length} Total Sessions</span>
            </div>
            <p className="text-xs text-[#8E8EA0]">Recorded attempts per day across the last {rangeDays} days</p>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-1">
            {activityByDate.length === 0 ? (
              emptyChart('No practice activity recorded in this time range.')
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityByDate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Bar dataKey="aptitude" name={CATEGORY_LABELS.aptitude} fill="#14B8A6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="coding" name={CATEGORY_LABELS.coding} fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="interview" name={CATEGORY_LABELS.interview} fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>

          <div className="pt-3 border-t border-[#1E1E28] grid grid-cols-2 gap-3 text-xs text-[#8E8EA0]">
            <div>Practice Time: <strong className="text-white font-mono">{kpis.totalMinutesPracticed} min</strong> over {activeDays} active day{activeDays === 1 ? '' : 's'}</div>
            <div className="text-right">Peak: <strong className="text-emerald-400 font-mono">{peakPerDay} attempts/day</strong></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AnalyticsPage;
