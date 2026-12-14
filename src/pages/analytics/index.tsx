import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, Variants } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  LineChart as LineChartIcon,
  Icon,
  Code2,
  Video,
  Flame,
  Target,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, PolarAngleAxis,
  PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip,
  XAxis, YAxis,
} from 'recharts';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';

type Period = '7d' | '30d' | '90d';
type TrendPoint = { date: string; aptitude: number | null; coding: number | null; interview: number | null; attempts: number };
type ActivityPoint = { date: string; problems: number; interviews: number };
type Telemetry = {
  hasAttempts: boolean;
  trend: TrendPoint[];
  skills: { subject: string; score: number }[];
  activity: ActivityPoint[];
  kpis: { totalAttempts: number; averageScore: number; highestScore: number; totalMinutesPracticed: number; codingSubmissions: number; completedInterviews: number; studyStreakDays: number };
};

const emptyTelemetry: Telemetry = {
  hasAttempts: false, trend: [], skills: [], activity: [],
  kpis: { totalAttempts: 0, averageScore: 0, highestScore: 0, totalMinutesPracticed: 0, codingSubmissions: 0, completedInterviews: 0, studyStreakDays: 0 },
};
const variants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};
const dateLabel = (iso: string) => {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
const cardClass = 'rounded-xl border border-[#20202C] bg-[#0F0F14] p-4';

export const AnalyticsPage: React.FC = () => {
  const [period, setPeriod] = useState<Period>('30d');
  const [telemetry, setTelemetry] = useState<Telemetry>(emptyTelemetry);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    api.get<Telemetry>('/api/analytics/telemetry')
      .then((res) => {
        if (active) { setTelemetry({ ...emptyTelemetry, ...res.data, kpis: { ...emptyTelemetry.kpis, ...res.data?.kpis } }); setError(false); }
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cutoff = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - Number.parseInt(period, 10));
    return date.toISOString().slice(0, 10);
  }, [period]);
  const trend = useMemo(() => telemetry.trend.filter((item) => item.date >= cutoff).map((item) => ({ ...item, day: dateLabel(item.date) })), [telemetry.trend, cutoff]);
  const activity = useMemo(() => telemetry.activity.filter((item) => item.date >= cutoff).map((item) => ({ ...item, label: dateLabel(item.date) })), [telemetry.activity, cutoff]);

  const kpis = telemetry.kpis;
  const cards = [
    { label: 'Average assessment score', value: `${kpis.averageScore}%`, note: `${kpis.totalAttempts} completed attempts`, icon: Target, color: 'text-teal-400' },
    { label: 'Coding submissions', value: String(kpis.codingSubmissions), note: 'Saved code submissions', icon: Code2, color: 'text-indigo-400' },
    { label: 'Mock interviews', value: String(kpis.completedInterviews), note: 'Completed interview attempts', icon: Video, color: 'text-purple-400' },
    { label: 'Practice streak', value: `${kpis.studyStreakDays} days`, note: 'Consecutive days with activity', icon: Flame, color: 'text-amber-400' },
  ];

  return (
    <motion.main initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="mx-auto max-w-7xl space-y-6 pb-12 font-sans">
      <motion.header variants={variants} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#20202E] bg-[#0D0D14] p-6 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-teal-500/40 bg-teal-500/10 text-teal-400"><LineChartIcon className="h-6 w-6" /></div>
          <div>
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight text-white">Progress & Analytics</h1>
              {telemetry.hasAttempts && <Badge variant="success" size="sm">Personal activity</Badge>}
            </div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#8E8EA0]">Scores and activity recorded for your account.</p>
          </div>
        </div>
        <div className="flex gap-1 rounded-xl border border-[#242436] bg-[#14141E] p-1">
          {(['7d', '30d', '90d'] as const).map((item) => <button key={item} onClick={() => setPeriod(item)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${period === item ? 'bg-primary-600 text-white' : 'text-[#8E8EA0] hover:text-white'}`}>{item === '7d' ? '7 days' : item === '30d' ? '30 days' : '90 days'}</button>)}
        </div>
      </motion.header>

      {error && <motion.div variants={variants} className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 text-sm text-rose-200">Could not load your analytics. Check your connection and refresh this page.</motion.div>}
      {loading ? <motion.div variants={variants} className="rounded-xl border border-[#20202C] bg-[#0F0F14] p-10 text-center text-sm text-[#8E8EA0]">Loading your saved activity…</motion.div> : !error && !telemetry.hasAttempts ? (
        <motion.section variants={variants} className="rounded-2xl border border-dashed border-[#343444] bg-[#0F0F14] px-6 py-14 text-center">
          <Activity className="mx-auto h-10 w-10 text-teal-400" />
          <h2 className="mt-4 text-lg font-semibold text-white">Your progress will show here</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#8E8EA0]">Complete an assessment or submit a coding solution. Your saved scores and activity will appear here automatically.</p>
          <Link to="/app/assessment" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-500">Start an assessment <ArrowUpRight className="h-4 w-4" /></Link>
        </motion.section>
      ) : !error && (
        <>
          <motion.section variants={variants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ label, value, note, icon: Icon, color }) => <article key={label} className={cardClass}>
              <div className="flex items-center justify-between"><span className="text-xs font-medium text-[#8E8EA0]">{label}</span><Icon className={`h-4 w-4 ${color}`} /></div>
              <div className="mt-3 text-2xl font-bold text-white">{loading ? '—' : value}</div><p className="mt-1 text-[11px] text-[#636375]">{note}</p>
            </article>)}
          </motion.section>

          <motion.section variants={variants} className={`${cardClass} space-y-4`}>
            <div><h2 className="font-bold text-white">Assessment score history</h2><p className="text-xs text-[#8E8EA0]">Recorded attempts in the selected period. Missing categories mean no attempt was recorded.</p></div>
            {trend.length ? <div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#242430" /><XAxis dataKey="day" stroke="#77778A" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} stroke="#77778A" tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ backgroundColor: '#111118', borderColor: '#262638', borderRadius: 8, color: '#fff' }} /><Legend />
              <Line connectNulls={false} type="monotone" dataKey="aptitude" name="Aptitude" stroke="#14B8A6" strokeWidth={2} dot />
              <Line connectNulls={false} type="monotone" dataKey="coding" name="Coding assessment" stroke="#6366F1" strokeWidth={2} dot />
              <Line connectNulls={false} type="monotone" dataKey="interview" name="Interview" stroke="#A855F7" strokeWidth={2} dot />
            </LineChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-[#8E8EA0]">No assessment attempts in this period.</p>}
            <div className="grid grid-cols-2 gap-3 border-t border-[#242430] pt-4 text-xs text-[#8E8EA0]"><span>Highest score: <strong className="text-white">{kpis.highestScore}%</strong></span><span className="text-right">Practice time: <strong className="text-white">{kpis.totalMinutesPracticed} minutes</strong></span></div>
          </motion.section>

          <motion.section variants={variants} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <article className={`${cardClass} min-w-0`}><div className="mb-3"><h2 className="font-bold text-white">Skill scores from your reports</h2><p className="text-xs text-[#8E8EA0]">Averages from recorded assessment topic breakdowns.</p></div>
              {telemetry.skills.length ? <div className="h-72"><ResponsiveContainer width="100%" height="100%"><RadarChart data={telemetry.skills}><PolarGrid stroke="#292936" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#A0A0B4', fontSize: 10 }} /><PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#636375', fontSize: 9 }} /><Radar dataKey="score" name="Score" stroke="#10B981" fill="#10B981" fillOpacity={0.3} /><Tooltip contentStyle={{ backgroundColor: '#111118', borderColor: '#262638', color: '#fff' }} /></RadarChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-[#8E8EA0]">Topic-level scores are not available in your saved reports yet.</p>}
            </article>
            <article className={`${cardClass} min-w-0`}><div className="mb-3"><h2 className="font-bold text-white">Daily activity</h2><p className="text-xs text-[#8E8EA0]">Coding submissions and completed assessment attempts.</p></div>
              {activity.length ? <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={activity}><CartesianGrid strokeDasharray="3 3" stroke="#242430" /><XAxis dataKey="label" stroke="#77778A" tick={{ fontSize: 10 }} /><YAxis stroke="#77778A" allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ backgroundColor: '#111118', borderColor: '#262638', color: '#fff' }} /><Legend /><Bar dataKey="problems" name="Coding submissions" fill="#6366F1" radius={[4, 4, 0, 0]} /><Bar dataKey="interviews" name="Assessment attempts" fill="#EC4899" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-[#8E8EA0]">No recorded activity in this period.</p>}
            </article>
          </motion.section>
          <motion.p variants={variants} className="flex items-center gap-2 text-xs text-[#77778A]"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> These figures come from your saved assessment attempts and coding submissions.</motion.p>
        </>
      )}
    </motion.main>
  );
};

export default AnalyticsPage;
