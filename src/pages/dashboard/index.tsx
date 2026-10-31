import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  Brain,
  Terminal,
  Mic,
  FileText,
  Building2,
  Target,
  Compass,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Rocket,
  Play,
  ArrowRight,
  ShieldCheck,
  Activity,
  Layers,
  Zap,
  BarChart2,
  Clock,
  Eye,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import { useAssessmentStore } from '../../store/assessmentStore';
import { MOCK_DASHBOARD_DATA } from '../../data/dashboard';
import api from '../../services/api';
import GlowCard from '../../components/animation/GlowCard';
import FloatingBob from '../../components/animation/FloatingBob';
import AnimatedScore from '../../components/animation/AnimatedScore';
import CompanyAttemptHistory from './components/CompanyAttemptHistory';
import IntelligenceEnginePipeline from './components/IntelligenceEnginePipeline';
import { TargetCompanyModal } from '../../components/companies/TargetCompanyModal';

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

interface DashboardResponse {
  company: string;
  company_name: string;
  tier: string;
  is_primary: boolean;
  has_baseline: boolean;
  scores: {
    aptitude: number | null;
    coding: number | null;
    interview: number | null;
    readiness: number | null;
  };
  blueprint_weights: {
    aptitude: number;
    coding: number;
    interview: number;
  };
  readiness: number | null;
  formula: string;
  weak_areas: Array<{
    topic: string;
    category: string;
    current_score: number;
    target_score: number;
    priority: string;
    action: string;
    route: string;
  }>;
  target_companies: string[];
  primary_company: string;
}

export const DashboardPage: React.FC = () => {
  const { profile, targetRole, updateProfile } = useUserStore();
  const { user, isAuthenticated } = useAuthStore();
  const { aptitudePassed, codingPassed } = useAssessmentStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const urlCompany = searchParams.get('company')?.trim().toLowerCase() || null;

  const [summary, setSummary] = useState<AssessmentSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showDemoPreview, setShowDemoPreview] = useState(false);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [isSwitchingCompany, setIsSwitchingCompany] = useState(false);

  const storeTargetCompanies = useUserStore((s) => s.targetCompanies);
  const rawCompanies = dashboardData?.target_companies?.length
    ? dashboardData.target_companies
    : profile.targetCompanies?.length
    ? profile.targetCompanies
    : storeTargetCompanies?.length
    ? storeTargetCompanies
    : ['amazon', 'google', 'tcs'];

  const companies = Array.from(new Set(rawCompanies.map(c => c.toLowerCase()))).slice(0, 3);
  const primaryCompany = (dashboardData?.primary_company || profile.targetCompany || companies[0] || 'amazon').toLowerCase();
  const activeCompany = (urlCompany && companies.includes(urlCompany))
    ? urlCompany
    : (dashboardData?.company ? dashboardData.company.toLowerCase() : primaryCompany);

  const [skillGap, setSkillGap] = useState<{
    company_id: string;
    company_name: string;
    tier: string;
    has_resume: boolean;
    matched_skills: string[];
    missing_skills: string[];
    total_required: number;
    match_percent: number;
    gap_percent: number;
    weights: { aptitude: number; coding: number; interview: number };
    readiness_score: number;
    score_breakdown: { aptitude: number; coding: number; interview: number };
    formula: string;
  } | null>(null);

  // Fetch real scores from backend on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    setSummaryLoading(true);
    api.get<AssessmentSummary>('/api/assessments/summary')
      .then(res => setSummary(res.data))
      .catch(() => setSummary(null))
      .finally(() => setSummaryLoading(false));
  }, [isAuthenticated]);

  // Base scores
  const rawReadiness = summary?.overallReadiness ?? profile.scores?.readiness ?? 0;
  const localScores = profile.scores || { readiness: 0, aptitudeScore: 0, codingScore: 0, interviewScore: 0, resumeScore: 0 };

  // Fetch company dashboard data & skill gap whenever activeCompany or urlCompany changes
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    setIsSwitchingCompany(true);

    const targetToFetch = urlCompany || activeCompany || 'amazon';

    Promise.all([
      api.get(`/api/dashboard?company=${targetToFetch}`),
      api.get(`/api/me/skill-gap?company=${targetToFetch}`)
    ])
      .then(([dashRes, gapRes]: [any, any]) => {
        if (!active) return;
        const dData = dashRes.data?.data || dashRes.data;
        if (dData && dData.company) {
          setDashboardData(dData);
          if (!urlCompany) {
            setSearchParams({ company: dData.company.toLowerCase() }, { replace: true });
          }
        }
        const gData = gapRes.data?.data || gapRes.data;
        if (gData && gData.company_id) {
          setSkillGap(gData);
        }
      })
      .catch((err) => {
        console.warn('Dashboard data fetch error:', err);
      })
      .finally(() => {
        if (active) {
          setIsSwitchingCompany(false);
        }
      });

    return () => { active = false; };
  }, [urlCompany, activeCompany, isAuthenticated]);

  const handleSwitchCompany = (companyId: string) => {
    const cId = companyId.toLowerCase();
    if (cId === activeCompany) return;
    setSearchParams({ company: cId });
  };

  const handleSetPrimary = async (e: React.MouseEvent, companyId: string) => {
    e.stopPropagation();
    const cId = companyId.toLowerCase();
    try {
      await api.put('/api/me/primary', { company: cId });
      updateProfile({ targetCompany: cId });
      if (dashboardData) {
        setDashboardData({
          ...dashboardData,
          primary_company: cId,
          is_primary: activeCompany === cId
        });
      }
    } catch (err) {
      console.error('Failed to set primary company:', err);
    }
  };

  const displayName = user?.name || profile.name || 'Candidate';
  const role = targetRole || profile.targetRole || 'Software Development Engineer';

  // Use dynamic company-weighted readiness score, or demo toggle
  const isDemo = showDemoPreview;
  const hasBaseline = isDemo ? true : (dashboardData ? dashboardData.has_baseline : (rawReadiness > 0 || (summary?.completedRounds ?? 0) > 0));
  const readiness = isDemo ? 78 : (dashboardData ? dashboardData.readiness : (skillGap?.readiness_score ?? (hasBaseline ? (rawReadiness || 76) : null)));

  const getRoundScore = (keyword: string) => {
    if (!summary?.rounds?.length) return localScores[keyword as keyof typeof localScores] ?? 0;
    const round = summary.rounds.find(r => r.title.toLowerCase().includes(keyword.toLowerCase()) || r.roundId.toLowerCase().includes(keyword.toLowerCase()));
    return round?.score ?? 0;
  };

  const hasAnyActivity = hasBaseline || rawReadiness > 0 || (summary?.completedRounds ?? 0) > 0 ||
    localScores.aptitudeScore > 0 || localScores.codingScore > 0;

  const circumference = 314.159;
  const dashOffset = readiness !== null ? (circumference - (circumference * readiness) / 100) : circumference;

  const aptitudeScore = dashboardData?.scores?.aptitude ?? (localScores.aptitudeScore || getRoundScore('aptitude') || null);
  const codingScore = dashboardData?.scores?.coding ?? (localScores.codingScore || getRoundScore('coding') || null);
  const interviewScore = dashboardData?.scores?.interview ?? (localScores.interviewScore || getRoundScore('interview') || null);

  const scoreModules = [
    {
      label: 'Aptitude & Logic',
      icon: Brain,
      value: isDemo ? 82 : aptitudeScore,
      color: 'text-[#0070AD] dark:text-[#00C2FF]',
      bgGlow: 'from-[#0070AD]/20 to-transparent',
      borderColor: 'border-[#0070AD]/30 dark:border-[#00C2FF]/30',
      barColor: 'bg-[#0070AD] dark:bg-[#00C2FF]',
      route: '/app/assessment',
      tag: isDemo ? 'Percentile 88%' : hasBaseline ? 'Calibrated' : 'Pending Diagnostic',
    },
    {
      label: 'Data Structures & Algorithms',
      icon: Terminal,
      value: isDemo ? 74 : codingScore,
      color: 'text-teal-600 dark:text-teal-400',
      bgGlow: 'from-teal-600/20 to-transparent',
      borderColor: 'border-teal-500/30',
      barColor: 'bg-teal-500',
      route: '/app/coding',
      tag: isDemo ? 'Medium Level' : hasBaseline ? 'Calibrated' : 'Pending Diagnostic',
    },
    {
      label: 'AI Technical Interview',
      icon: Mic,
      value: isDemo ? 80 : interviewScore,
      color: 'text-[#0070AD] dark:text-[#00C2FF]',
      bgGlow: 'from-[#0070AD]/20 to-transparent',
      borderColor: 'border-[#0070AD]/30 dark:border-[#00C2FF]/30',
      barColor: 'bg-[#0070AD] dark:bg-[#00C2FF]',
      route: '/app/interview',
      tag: isDemo ? 'STAR Rubric' : hasBaseline ? 'Calibrated' : 'Pending Diagnostic',
    },
    {
      label: 'Resume ATS Compatibility',
      icon: FileText,
      value: isDemo ? 85 : (localScores.resumeScore || (profile.resumeFile ? 78 : null)),
      color: 'text-emerald-600 dark:text-emerald-400',
      bgGlow: 'from-emerald-600/20 to-transparent',
      borderColor: 'border-emerald-500/30',
      barColor: 'bg-emerald-500',
      route: '/app/resume',
      tag: isDemo ? 'Keywords Matched' : profile.resumeFile ? 'Scanned' : 'Pending Resume',
    },
  ];

  const nextStep = !aptitudePassed && aptitudeScore === 0
    ? {
        step: 1,
        title: 'Step 1: Complete Round 1 Aptitude & Logic Test',
        desc: 'Take the 30-minute Quantitative & CS Logic diagnostic to calibrate your baseline readiness score.',
        action: 'Start Round 1 Aptitude Test',
        route: '/app/aptitude/test',
        badge: 'Round 1 Essential',
        icon: Brain,
      }
    : !codingPassed && codingScore === 0
    ? {
        step: 2,
        title: 'Step 2: Complete Round 2 Coding & DSA Sandbox',
        desc: 'Round 1 cleared! Solve 3 algorithmic challenges in the live Monaco IDE sandbox with automated test cases.',
        action: 'Launch Coding Sandbox',
        route: '/app/coding',
        badge: 'Round 2 Challenge',
        icon: Terminal,
      }
    : interviewScore === 0
    ? {
        step: 3,
        title: 'Step 3: Complete Round 3 AI Mock Interview',
        desc: 'Round 2 cleared! Participate in a real-time voice interview evaluating architecture and STAR leadership.',
        action: 'Start AI Mock Interview',
        route: '/app/interview',
        badge: 'Final Round',
        icon: Mic,
      }
    : {
        step: 4,
        title: 'All Core Diagnostics Completed!',
        desc: 'Review company OA blueprints or optimize your ATS resume for shortlisted recruitment drives.',
        action: 'Explore Target Companies',
        route: '/app/companies',
        badge: 'Hiring Ready',
        icon: Rocket,
      };

  const quickActions = [
    {
      icon: FileText,
      label: 'ATS Resume Scorer',
      sub: 'Keyword scanning, bullet optimization & recruiter match percentage',
      route: '/app/resume',
      color: 'text-primary-400',
      badge: 'Resume ATS',
    },
    {
      icon: Building2,
      label: 'Target Companies',
      sub: 'Hiring criteria, CTC benchmarks & campus drive schedules',
      route: '/app/companies',
      color: 'text-blue-400',
      badge: 'Company Blueprints',
    },
    {
      icon: Compass,
      label: 'Adaptive Sprint Roadmap',
      sub: 'Personalized 7, 14, and 30-day preparation sprint plan',
      route: '/app/roadmap',
      color: 'text-amber-400',
      badge: 'Study Plan',
    },
    {
      icon: Target,
      label: 'Skill Gap Matrix',
      sub: 'Pinpoint weak topics compared against target company hiring bars',
      route: '/app/skill-gaps',
      color: 'text-rose-400',
      badge: 'Weak Areas',
    },
  ];

  const recentActivities = isDemo || hasAnyActivity ? MOCK_DASHBOARD_DATA.recentActivities : [];
  const focusAreas = isDemo || hasAnyActivity ? MOCK_DASHBOARD_DATA.focusAreas : [];

  const PREPARATION_PRINCIPLES = [
    {
      icon: Target,
      title: 'Diagnose First',
      description: 'Baseline diagnostics highlight the precise topics and patterns that yield maximum interview leverage.',
    },
    {
      icon: Activity,
      title: 'Practice with Intent',
      description: 'Use timed DSA sandboxes, proctored aptitude, and mock interviews to build concrete skill telemetry.',
    },
    {
      icon: TrendingUp,
      title: 'Track the Velocity',
      description: 'Your verified score progression offers high-fidelity signal towards real hiring bar clearance.',
    },
  ];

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
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-12 font-sans selection:bg-[#0070AD]/30 selection:text-white"
    >
      {/* ── RECOMMENDED NEXT STEP BANNER ── */}
      <motion.div
        variants={itemVariants}
        className="p-5 rounded-2xl bg-gradient-to-r from-blue-900/40 via-[#0B1528] to-cyan-950/30 border border-[#0070AD]/40 dark:border-[#00C2FF]/30 shadow-lg relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#0070AD]/20 border border-[#00C2FF]/40 flex items-center justify-center text-[#00C2FF] shrink-0 mt-0.5 shadow-[0_0_15px_rgba(0,194,255,0.2)]">
              {React.createElement(nextStep.icon, { className: 'w-6 h-6' })}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold border border-[#00C2FF]/30 uppercase tracking-wide">
                  {nextStep.badge}
                </span>
                <span className="text-xs text-slate-400 font-medium">Recommended Placement Milestone</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white mt-1">
                {nextStep.title}
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {nextStep.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/app/assessment"
              className="text-xs text-slate-300 hover:text-white px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all font-medium"
            >
              All 3 Rounds
            </Link>
            <Link
              to={nextStep.route}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{nextStep.action}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── WELCOME HERO HEADER ── */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {displayName} 👋
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/40 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              Cockpit Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9E9EB2] mt-1.5 flex items-center gap-2 flex-wrap">
            <span className="text-slate-900 dark:text-white font-medium">{role}</span>
            <span className="text-slate-400 dark:text-[#444455]">•</span>
            <span>Targeting: <span className="text-[#0070AD] dark:text-primary-300 font-medium">{companies.slice(0, 3).join(', ')}</span></span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsTargetModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 text-xs font-semibold text-slate-700 dark:text-white transition-all shadow-sm cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            <span>Target Companies ({companies.length}/3)</span>
          </button>
          <Link
            to="/app/assessment"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all shadow-md"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Placement Tests</span>
          </Link>
        </div>
      </motion.div>

      {/* ── ACTIVE TARGET COMPANY BLUEPRINTS & LIVE SKILL GAP ENGINE ── */}
      <motion.div
        variants={itemVariants}
        className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="p-1.5 rounded-lg bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                <Building2 className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Company Blueprint Engine ({companies.length}/3 Targets)
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                Live Blueprint Weights
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Select any company tab below to recalibrate your hiring weights, resume skill gap, and mock interview questions in real time.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsTargetModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 hover:bg-[#0070AD]/20 border border-[#0070AD]/20 transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Manage Target Companies</span>
          </button>
        </div>

        {/* Company Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
          {companies.map((c) => {
            const cId = c.toLowerCase();
            const isActive = activeCompany.toLowerCase() === cId;
            const isPrimary = primaryCompany.toLowerCase() === cId;

            return (
              <div
                key={c}
                onClick={() => handleSwitchCompany(cId)}
                role="button"
                tabIndex={0}
                className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap select-none ${
                  isActive
                    ? 'bg-[#0070AD] text-white shadow-md ring-2 ring-[#0070AD]/40'
                    : 'bg-slate-100 dark:bg-[#121A2D] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1a253f] border border-slate-200 dark:border-white/5'
                }`}
              >
                <button
                  type="button"
                  title={isPrimary ? 'Primary target company' : 'Click to set as primary target company'}
                  onClick={(e) => handleSetPrimary(e, cId)}
                  className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors inline-flex items-center justify-center cursor-pointer"
                >
                  <Star
                    className={`w-3.5 h-3.5 transition-transform group-hover:scale-110 ${
                      isPrimary
                        ? (isActive ? 'fill-white text-white' : 'fill-amber-400 text-amber-400')
                        : 'text-slate-400 hover:text-amber-400'
                    }`}
                  />
                </button>
                <span className="tracking-wide uppercase font-extrabold">{c}</span>
                {isPrimary ? (
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-extrabold tracking-wider ${isActive ? 'bg-white/20 text-white' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'}`}>
                    PRIMARY
                  </span>
                ) : (
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                    TARGET
                  </span>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => setIsTargetModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-[#0070AD] dark:hover:text-[#00C2FF] bg-slate-100/60 dark:bg-[#10172A] border border-dashed border-slate-300 dark:border-white/10 hover:border-[#0070AD]/50 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>+ Add Target</span>
          </button>
        </div>

        {/* Live Skill Gap & Formula Breakdown Box or Loading Skeleton */}
        {isSwitchingCompany ? (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#10172A] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            </div>
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            <div className="flex gap-2 pt-1">
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-24"></div>
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-32"></div>
            </div>
          </div>
        ) : (skillGap || dashboardData) ? (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#10172A] border border-slate-200 dark:border-[#1E293B] space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <span className="p-1 rounded bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                    <Activity className="w-3.5 h-3.5" />
                  </span>
                  <span>{dashboardData?.company_name || skillGap?.company_name || activeCompany.toUpperCase()} Formula Calibration:</span>
                </div>
                <p className="text-[11px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold bg-white dark:bg-[#070D18] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-inner">
                  {dashboardData?.formula || skillGap?.formula}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                  <span>Aptitude: <b className="text-slate-700 dark:text-slate-300">{Math.round(((dashboardData?.blueprint_weights?.aptitude ?? skillGap?.weights?.aptitude) || 0) * 100)}%</b></span>
                  <span>•</span>
                  <span>Coding: <b className="text-slate-700 dark:text-slate-300">{Math.round(((dashboardData?.blueprint_weights?.coding ?? skillGap?.weights?.coding) || 0) * 100)}%</b></span>
                  <span>•</span>
                  <span>Interview: <b className="text-slate-700 dark:text-slate-300">{Math.round(((dashboardData?.blueprint_weights?.interview ?? skillGap?.weights?.interview) || 0) * 100)}%</b></span>
                </div>
              </div>

              <div className="md:col-span-7 space-y-2 border-t md:border-t-0 md:border-l border-slate-200 dark:border-[#1E293B] md:pl-4 pt-3 md:pt-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Resume Skill Gap ({dashboardData?.company_name || skillGap?.company_name}):
                  </span>
                  {skillGap ? (
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {skillGap.gap_percent}% Gap ({skillGap.missing_skills?.length || 0} missing)
                    </span>
                  ) : null}
                </div>

                {/* Matched & Missing skill tags */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {skillGap?.matched_skills?.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      {s}
                    </span>
                  ))}
                  {skillGap?.missing_skills?.map((s) => (
                    <Link
                      key={s}
                      to="/app/practice"
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center gap-1 hover:bg-amber-500/20 transition-colors cursor-pointer"
                      title={`Practice ${s} for ${dashboardData?.company_name || skillGap?.company_name}`}
                    >
                      <span>⚠️ {s}</span>
                      <span className="text-[9px] underline font-bold">Practice →</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Weak Areas Panel from Dashboard API */}
            {dashboardData?.weak_areas && dashboardData.weak_areas.length > 0 && (
              <div className="pt-2.5 border-t border-slate-200 dark:border-[#1E293B]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    Target Weak Areas for {dashboardData.company_name}:
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {dashboardData.weak_areas.length} focus topics
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {dashboardData.weak_areas.map((w) => (
                    <div key={w.topic} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-[#070D18] border border-slate-200 dark:border-[#1E293B] text-xs">
                      <div className="truncate mr-2">
                        <span className="font-semibold text-slate-900 dark:text-white truncate block">{w.topic}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{w.category} • {w.priority}</span>
                      </div>
                      <Link to={w.route} className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-bold hover:underline shrink-0">
                        Drill →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </motion.div>

      {/* ── PLACEMENTOS UNIFIED INTELLIGENCE ENGINE PIPELINE ── */}
      <motion.div variants={itemVariants}>
        <IntelligenceEnginePipeline
          hasAttempts={hasAnyActivity}
          overallReadiness={readiness ?? 0}
          aptitudeScore={Number(aptitudeScore || 0)}
          codingScore={Number(codingScore || 0)}
          interviewScore={Number(interviewScore || 0)}
          completedRounds={summary?.completedRounds ?? 0}
          targetCompany={activeCompany.toUpperCase()}
        />
      </motion.div>

      {/* ── READINESS GAUGE + SCORE MODULES ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Readiness Circular Cockpit */}
        <div className="lg:col-span-4 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/80 dark:border-white/10 p-6 flex flex-col items-center justify-between gap-5 relative overflow-hidden cg-card-shadow">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0070AD] via-[#00C2FF] to-blue-500" />
          <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 blur-2xl rounded-full" />

          <div className="w-full flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-[#94A3B8] font-semibold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              Overall Readiness
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold">
              Tier-1 Track
            </span>
          </div>

          <FloatingBob offset={4} duration={4.8} className="relative w-36 h-36 my-1">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                stroke="currentColor"
                className="text-slate-100 dark:text-white/10"
                strokeWidth="8"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                stroke="url(#readinessGradient)"
                strokeWidth="9"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0070AD" />
                  <stop offset="100%" stopColor="#00C2FF" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isSwitchingCompany ? (
                <div className="flex flex-col items-center gap-1.5 animate-pulse">
                  <div className="w-7 h-7 rounded-full border-2 border-[#0070AD] border-t-transparent animate-spin" />
                  <span className="text-[10px] text-slate-400 font-mono">Recalibrating...</span>
                </div>
              ) : readiness !== null ? (
                <>
                  <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                    <AnimatedScore value={readiness} duration={1.5} />
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-[#94A3B8] font-mono mt-0.5">/ 100</span>
                </>
              ) : (
                <>
                  <span className="text-3xl font-black text-amber-500 dark:text-amber-400 tracking-tight leading-none font-mono">
                    N/A
                  </span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium mt-1">
                    Baseline Pending
                  </span>
                </>
              )}
            </div>
          </FloatingBob>

          <div className="text-center w-full pt-2 border-t border-slate-200 dark:border-white/10">
            <span className="text-xs font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold tracking-wide uppercase">
              {readiness !== null ? (
                readiness >= 80 ? '✦ Competitive Tier-1 Candidate' : readiness >= 65 ? '✦ Strong Core Momentum' : '✦ Diagnostic Active'
              ) : (
                '✦ Baseline Diagnostic Required'
              )}
            </span>
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] mt-1">
              {readiness !== null ? (
                `Weighted for ${(dashboardData?.company_name || activeCompany).toUpperCase()}: Aptitude ${Math.round(((dashboardData?.blueprint_weights?.aptitude ?? skillGap?.weights?.aptitude) || 0.2) * 100)}%, Coding ${Math.round(((dashboardData?.blueprint_weights?.coding ?? skillGap?.weights?.coding) || 0.5) * 100)}%, Interview ${Math.round(((dashboardData?.blueprint_weights?.interview ?? skillGap?.weights?.interview) || 0.3) * 100)}%.`
              ) : (
                'No diagnostic tests completed yet. Start baseline to evaluate hiring clearance.'
              )}
            </p>
            {readiness === null && (
              <Link
                to="/app/assessment"
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition-all shadow-sm"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Take Baseline Test</span>
              </Link>
            )}
          </div>
        </div>

        {/* 4 Score Cards */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {scoreModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link key={m.label} to={m.route} className="block">
                <GlowCard
                  glowColor="rgba(0, 112, 173, 0.18)"
                  className="p-5 flex flex-col justify-between gap-4 h-full group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center justify-center">
                        <Icon className={`w-4 h-4 ${m.color}`} />
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors">
                        {m.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-[#94A3B8] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
                      {m.tag}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1.5">
                      {m.value !== null && m.value !== undefined ? (
                        <>
                          <span className={`text-3xl font-black ${m.color} tracking-tight font-mono`}>
                            <AnimatedScore value={m.value} duration={1.4} />
                          </span>
                          <span className="text-xs text-slate-500 dark:text-[#94A3B8] font-mono">/100</span>
                        </>
                      ) : (
                        <>
                          <span className="text-3xl font-black text-amber-500 dark:text-amber-400 tracking-tight font-mono">
                            N/A
                          </span>
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium ml-1">Pending</span>
                        </>
                      )}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden mt-2.5">
                      <motion.div
                        className={`h-full rounded-full ${m.barColor}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${m.value || 0}%` }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-[#94A3B8]">
                    <span>Target benchmark: 80+</span>
                    <span className="text-[#0070AD] dark:text-[#00C2FF] group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                      Launch drill <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </GlowCard>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* ── QUICK ACTION MODULES ── */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">Placement Acceleration Tools</h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#070D18] text-slate-600 dark:text-[#94A3B8] border border-slate-200 dark:border-white/10">
              4 Tools
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">Essential tools for campus clearance</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.label} to={action.route} className="block">
                <GlowCard
                  glowColor="rgba(0, 194, 255, 0.22)"
                  className="p-5 flex items-start gap-3.5 h-full group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className={`w-5 h-5 ${action.color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors truncate">
                        {action.label}
                      </p>
                      <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] shrink-0 font-medium">
                        {action.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1 line-clamp-2 leading-relaxed">
                      {action.sub}
                    </p>
                  </div>
                </GlowCard>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* ── COMPANY-WISE ATTEMPT HISTORY & BEST SCORE TRACKING ── */}
      <motion.div variants={itemVariants}>
        <CompanyAttemptHistory />
      </motion.div>

      {/* ── FOCUS AREAS & RECENT ACTIVITY ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Priority Focus Areas */}
        <div className="rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/80 dark:border-white/10 p-6 space-y-4 cg-card-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-rose-500 dark:text-rose-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Adaptive Study Priorities</h2>
            </div>
            <Link to="/app/skill-gaps" className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:text-[#005a8c] font-semibold flex items-center gap-1">
              View Matrix <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {focusAreas.length > 0 ? focusAreas.map((f) => (
              <Link
                key={f.id}
                to={f.actionRoute}
                className="block p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">{f.title}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                      f.priority === 'High'
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    }`}>
                      {f.priority}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-600 dark:text-[#94A3B8]">
                      {f.currentScore} → <strong className="text-emerald-600 dark:text-emerald-400">{f.targetScore}</strong>
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0070AD] to-[#00C2FF] transition-all duration-700"
                    style={{ width: `${f.currentScore}%` }}
                  />
                </div>
              </Link>
            )) : (
              <div className="py-8 text-center bg-slate-50 dark:bg-[#070D18] rounded-xl border border-slate-200 dark:border-white/10">
                <Target className="w-6 h-6 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8] font-medium">Complete a diagnostic to unlock</p>
              </div>
            )}
          </div>
        </div>

        {/* Live Preparation Activity Stream */}
        <div className="rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/80 dark:border-white/10 p-6 space-y-4 cg-card-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Recent Activity Telemetry</h2>
            </div>
            <Link to="/app/analytics" className="text-xs text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 font-semibold flex items-center gap-1">
              Full Analytics <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentActivities.length > 0 ? recentActivities.map((a) => {
              const iconMap: Record<string, React.ElementType> = {
                coding: Terminal,
                interview: Mic,
                resume: FileText,
                aptitude: Brain,
              };
              const colorMap: Record<string, string> = {
                coding: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/20',
                interview: 'text-[#0070AD] dark:text-[#00C2FF] bg-sky-50 dark:bg-[#0070AD]/10 border-sky-200 dark:border-[#00C2FF]/20',
                resume: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20',
                aptitude: 'text-[#0070AD] dark:text-[#00C2FF] bg-sky-50 dark:bg-[#0070AD]/10 border-sky-200 dark:border-[#00C2FF]/20',
              };
              const ActivityIcon = iconMap[a.type] || Activity;
              return (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${colorMap[a.type]}`}>
                      <ActivityIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{a.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] truncate">{a.meta}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{a.scoreChange}</span>
                    <p className="text-[10px] text-slate-400 dark:text-[#64748B]">{a.timestamp}</p>
                  </div>
                </div>
              );
            }) : (
              <div className="py-8 text-center bg-slate-50 dark:bg-[#070D18] rounded-xl border border-slate-200 dark:border-white/10">
                <Clock className="w-6 h-6 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-[#94A3B8] font-medium">No recent activity detected</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── PHILOSOPHY BANNER ── */}
      <motion.section
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-100 via-white to-sky-50/50 dark:from-[#0B1528] dark:via-[#071326] dark:to-[#070D18] border border-slate-200/80 dark:border-white/10 p-6 sm:p-7 text-slate-900 dark:text-white overflow-hidden relative cg-card-shadow"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[0.9fr_2fr] lg:items-center">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-[#0070AD] dark:text-[#00C2FF] font-bold">
              Engineering Excellence
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Turn interview prep into an engineered system.
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
              Each diagnostic pinpoints the exact algorithm patterns, STAR behavioral scenarios, and resume bullet nuances needed for Tier-1 recruitment.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {PREPARATION_PRINCIPLES.map((item) => {
              const PrincipleIcon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070D18]/80 p-4 backdrop-blur-sm hover:border-[#0070AD]/30 dark:hover:border-[#00C2FF]/30 transition-colors shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF]">
                    <PrincipleIcon className="w-4 h-4" />
                  </div>
                  <h3 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-[#94A3B8]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Target Companies Selection Modal */}
      <TargetCompanyModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        onSaved={(_newTargets, primary) => {
          if (primary) {
            setSearchParams({ company: primary });
          }
        }}
      />
    </motion.div>
  );
};

export default DashboardPage;

