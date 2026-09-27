import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import { MOCK_DASHBOARD_DATA } from '../../data/dashboard';
import api from '../../services/api';

interface AssessmentSummary {
  overallReadiness: number;
  completedRounds: number;
  totalRounds: number;
  rounds: Array<{
    roundId: string;
    title: string;
    status: string;
    score: number;
    cutoff: number;
  }>;
}

export const DashboardPage: React.FC = () => {
  const { profile, targetRole } = useUserStore();
  const { user, isAuthenticated } = useAuthStore();

  const [summary, setSummary] = useState<AssessmentSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Fetch real scores from backend on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    setSummaryLoading(true);
    api.get<AssessmentSummary>('/api/assessments/summary')
      .then(res => setSummary(res.data))
      .catch(() => setSummary(null))
      .finally(() => setSummaryLoading(false));
  }, [isAuthenticated]);

  const displayName = user?.name || profile.name || 'there';
  const role = targetRole || profile.targetRole || 'Software Engineer';
  const companies = profile.targetCompanies?.length ? profile.targetCompanies : [];

  // Use backend scores if available, else fall back to local store (zero for new users)
  const readiness = summary?.overallReadiness ?? profile.scores?.readiness ?? 0;
  const localScores = profile.scores || { readiness: 0, aptitudeScore: 0, codingScore: 0, interviewScore: 0, resumeScore: 0 };

  // Map backend rounds to score modules
  const getRoundScore = (keyword: string) => {
    if (!summary?.rounds?.length) return localScores[keyword as keyof typeof localScores] ?? 0;
    const round = summary.rounds.find(r => r.title.toLowerCase().includes(keyword.toLowerCase()) || r.roundId.toLowerCase().includes(keyword.toLowerCase()));
    return round?.score ?? 0;
  };

  const hasAnyActivity = readiness > 0 || (summary?.completedRounds ?? 0) > 0 ||
    localScores.aptitudeScore > 0 || localScores.codingScore > 0;

  const circumference = 314.159;
  const dashOffset = circumference - (circumference * readiness) / 100;

  const scoreModules = [
    { label: 'Aptitude',   icon: 'psychology',        value: getRoundScore('aptitude') || localScores.aptitudeScore,  color: 'text-primary',   bar: 'bg-primary',   route: '/app/assessment' },
    { label: 'Coding',     icon: 'terminal',          value: getRoundScore('coding')   || localScores.codingScore,    color: 'text-tertiary',  bar: 'bg-tertiary',  route: '/app/coding' },
    { label: 'Interview',  icon: 'record_voice_over', value: getRoundScore('interview')|| localScores.interviewScore, color: 'text-secondary', bar: 'bg-secondary', route: '/app/interview' },
    { label: 'Resume ATS', icon: 'badge',             value: localScores.resumeScore,                                 color: 'text-tertiary',  bar: 'bg-tertiary',  route: '/app/resume' },
  ];

  const quickActions = [
    { icon: 'description',    label: 'Resume Analyzer',      sub: 'ATS keyword scan & AI fix',       route: '/app/resume',     color: 'text-primary',   accent: 'border-primary/20 hover:border-primary/50' },
    { icon: 'code',           label: 'Coding Sandbox',        sub: 'DSA drills with Monaco IDE',      route: '/app/coding',     color: 'text-tertiary',  accent: 'border-tertiary/20 hover:border-tertiary/50' },
    { icon: 'smart_toy',      label: 'AI Mock Interview',     sub: 'Structured answer coaching',      route: '/app/interview',  color: 'text-secondary', accent: 'border-secondary/20 hover:border-secondary/50' },
    { icon: 'corporate_fare', label: 'Company Blueprints',    sub: 'Role and process preparation',    route: '/app/companies',  color: 'text-primary',   accent: 'border-primary/20 hover:border-primary/50' },
    { icon: 'radar',          label: 'Skill Gap Matrix',      sub: 'Real-time gap detection',         route: '/app/skill-gaps', color: 'text-error',     accent: 'border-error/20 hover:border-error/50' },
    { icon: 'conversion_path',label: 'Adaptive Roadmap',      sub: 'Day-by-day sprint plan',          route: '/app/roadmap',    color: 'text-primary',   accent: 'border-primary/20 hover:border-primary/50' },
  ];

  const recentActivities = MOCK_DASHBOARD_DATA.recentActivities;
  const focusAreas = MOCK_DASHBOARD_DATA.focusAreas;

  const PREPARATION_PRINCIPLES = [
    {
      icon: 'analytics',
      title: 'Diagnose first',
      description: 'Baseline assessments surface the skills that deserve your next study block.',
    },
    {
      icon: 'target',
      title: 'Practice with intent',
      description: 'Use coding, aptitude, and interview sessions to build evidence—not just streaks.',
    },
    {
      icon: 'timeline',
      title: 'Review the trend',
      description: 'Your readiness view is a preparation signal, not a prediction or hiring guarantee.',
    },
  ];

  return (
    <div className="page-container space-y-5 pb-6">

      {/* ── EMPTY STATE BANNER ── */}
      {!hasAnyActivity && !summaryLoading && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-primary text-2xl mt-0.5">rocket_launch</span>
            <div>
              <p className="font-headline-sm text-headline-sm text-on-surface font-bold">Complete your first assessment to unlock your cockpit</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Scores, skill gaps, roadmap, and AI coaching all activate after your diagnostic round.</p>
            </div>
          </div>
          <Link to="/app/assessment" className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:opacity-90 transition-opacity whitespace-nowrap">
            <span className="material-symbols-outlined text-base">play_arrow</span>
            Start Assessment
          </Link>
        </div>
      )}

      {/* ── WELCOME HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Hey, {displayName} 👋
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            {role && <span><span className="text-on-surface font-medium">{role}</span> · </span>}
            {companies.length > 0
              ? <span>Targeting <span className="text-on-surface font-medium">{companies.slice(0, 3).join(', ')}{companies.length > 3 ? ` +${companies.length - 3}` : ''}</span></span>
              : <span className="text-outline">No target companies set yet — <Link to="/app/companies" className="text-primary underline">pick some</Link></span>
            }
          </p>
        </div>
        <Link
          to="/app/assessment"
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 hover:border-primary/40 hover:bg-primary/5 text-on-surface font-label-md text-label-md font-semibold transition-all"
        >
          <span className="material-symbols-outlined text-primary text-base">fact_check</span>
          Go to Assessments
        </Link>
      </div>

      {/* ── SCORE OVERVIEW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Readiness ring */}
        <div className="lg:col-span-3 rounded-2xl bg-surface-container-low border border-outline-variant/20 p-5 flex flex-col items-center justify-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-tertiary to-secondary" />
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">Overall Readiness</p>
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-surface-container-high" />
              <circle cx="60" cy="60" r="50" fill="transparent" stroke="currentColor" strokeWidth="9"
                strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round"
                className="text-primary transition-all duration-1000" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-primary leading-none">{readiness}</span>
              <span className="text-xs text-on-surface-variant font-mono">/ 100</span>
            </div>
          </div>
          <div className="text-center">
            {hasAnyActivity
              ? <span className="text-xs font-mono text-tertiary font-semibold uppercase">
                  {readiness >= 80 ? 'Strong preparation signal' : readiness >= 60 ? 'Building momentum' : 'Getting started'}
                </span>
              : <span className="text-xs font-mono text-outline">Take an assessment to begin</span>
            }
          </div>
        </div>

        {/* 4 score cards */}
        <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {scoreModules.map(m => (
            <Link key={m.label} to={m.route}
              className="rounded-2xl bg-surface-container-low border border-outline-variant/20 hover:border-outline/40 p-4 flex flex-col justify-between gap-3 transition-all hover:-translate-y-0.5 group"
            >
              <div className="flex items-center justify-between">
                <span className={`material-symbols-outlined text-xl ${m.color}`}>{m.icon}</span>
                <span className="text-[10px] font-mono text-outline uppercase tracking-wider">Score</span>
              </div>
              <div>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-black ${m.color}`}>{m.value}</span>
                  <span className="text-xs text-outline">/100</span>
                </div>
                <p className="text-xs text-on-surface-variant font-medium mt-0.5">{m.label}</p>
              </div>
              <div className="w-full h-1 rounded-full bg-surface-container-high overflow-hidden">
                <div className={`h-full rounded-full ${m.bar} transition-all duration-700`} style={{ width: `${m.value}%` }} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <p className="-mt-2 text-[11px] leading-5 text-on-surface-variant">
        Readiness combines your completed preparation activity and assessment results. It supports planning; it does not predict interview outcomes or hiring decisions.
      </p>

      {/* ── QUICK ACTION GRID ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Quick Actions</h2>
          <span className="text-xs text-outline font-mono">6 modules</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickActions.map(a => (
            <Link key={a.label} to={a.route}
              className={`group rounded-2xl bg-surface-container-low border ${a.accent} p-4 flex items-start gap-3 transition-all hover:-translate-y-0.5`}
            >
              <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center shrink-0">
                <span className={`material-symbols-outlined text-xl ${a.color}`}>{a.icon}</span>
              </div>
              <div className="min-w-0">
                <p className="font-label-md text-label-md text-on-surface font-semibold truncate">{a.label}</p>
                <p className="font-body-sm text-body-sm text-outline mt-0.5 truncate">{a.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── FOCUS AREAS + RECENT ACTIVITY ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Focus areas */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 p-5">
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-4">Focus Areas</h2>
          <div className="space-y-3">
            {focusAreas.map(f => (
              <Link key={f.id} to={f.actionRoute} className="block hover:opacity-80 transition-opacity">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-body-sm text-body-sm text-on-surface font-medium">{f.title}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${f.priority === 'High' ? 'bg-error/10 text-error' : f.priority === 'Medium' ? 'bg-secondary/10 text-secondary' : 'bg-surface-container-high text-outline'}`}>
                      {f.priority}
                    </span>
                    <span className="text-xs font-mono text-on-surface-variant">{f.currentScore} → {f.targetScore}</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${f.currentScore}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 p-5">
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivities.map(a => {
              const iconMap: Record<string, string> = { coding: 'code', interview: 'mic', resume: 'description', aptitude: 'psychology' };
              const colorMap: Record<string, string> = { coding: 'text-tertiary', interview: 'text-secondary', resume: 'text-primary', aptitude: 'text-primary' };
              return (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                    <span className={`material-symbols-outlined text-base ${colorMap[a.type]}`}>{iconMap[a.type]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body-sm text-body-sm text-on-surface font-medium truncate">{a.title}</p>
                    <p className="text-[11px] text-outline mt-0.5 truncate">{a.meta}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono text-tertiary font-semibold">{a.scoreChange}</span>
                    <p className="text-[10px] text-outline mt-0.5">{a.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── PREPARATION PRINCIPLES ── */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/80 p-6 sm:p-7 text-white overflow-hidden relative">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[0.8fr_2fr] lg:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] font-mono text-cyan-200">How PlacementOS works</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Turn preparation into a repeatable system.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Every module connects to the next best action, while keeping your progress and company research in one place.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {PREPARATION_PRINCIPLES.map((item) => (
              <div key={item.title} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                <span className="material-symbols-outlined text-cyan-200">{item.icon}</span>
                <h3 className="mt-5 text-sm font-semibold">{item.title}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default DashboardPage;
