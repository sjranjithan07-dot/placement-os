import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  ArrowDown,
  Sparkles,
  Building2,
  Code2,
  Video,
  FileCheck,
  Compass,
  Award,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  BarChart2,
  Play,
  Check,
  Zap,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Briefcase,
  Layers,
  Star,
  Trophy,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import ProgressRing from '../../components/ui/ProgressRing';
import Modal from '../../components/ui/Modal';
import { useJourneyStore, TargetCompanyInfo } from '../../store/useJourneyStore';
import { useUserStore } from '../../store/userStore';
import MasterAssessmentLogView from '../../components/journey/MasterAssessmentLog';

const MOCK_COMPANIES: TargetCompanyInfo[] = [
  { name: 'Google', role: 'Software Engineer', ctc: '₹36 - 48 LPA', tier: 'Tier-1 Product', driveDays: 18, location: 'Bangalore / Hyderabad' },
  { name: 'Microsoft', role: 'Software Engineer', ctc: '₹32 - 44 LPA', tier: 'Tier-1 Product', driveDays: 24, location: 'Hyderabad / Noida' },
  { name: 'Amazon', role: 'SDE-1', ctc: '₹30 - 45 LPA', tier: 'Tier-1 Product', driveDays: 14, location: 'Bangalore / Chennai' },
  { name: 'Zoho', role: 'Member Technical Staff', ctc: '₹10 - 18 LPA', tier: 'Product Engineering', driveDays: 30, location: 'Chennai / Tenkasi' },
  { name: 'Adobe', role: 'Software Engineer', ctc: '₹28 - 42 LPA', tier: 'Tier-1 Product', driveDays: 21, location: 'Noida / Bangalore' },
  { name: 'TCS Digital', role: 'Systems Engineer', ctc: '₹7.5 - 9 LPA', tier: 'Global IT', driveDays: 35, location: 'Pan India' },
];

export const JourneyPage: React.FC = () => {
  const { profile, targetCompanies, targetRole: userRole } = useUserStore();
  const navigate = useNavigate();

  // Zustand Journey State
  const {
    targetCompany,
    targetRole,
    targetCtc,
    targetTier,
    targetDriveDays,
    overallProgress,
    round1,
    round2,
    round3,
    stage4Report,
    stage5Roadmap,
    stage6JobReady,
    setTargetCompany,
    simulateSolveNextProblem,
    resetCodingProgress,
    simulateCompleteInterview,
    syncWithUserScores,
  } = useJourneyStore();

  // Modal Dialog States
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'sections' | 'aiFeedback'>('overview');
  const [showCelebrationNotice, setShowCelebrationNotice] = useState(false);

  // Top View Toggle: 10-Company Master Log vs Active 6-Stage Roadmap
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') === 'pipeline' ? 'companyPipeline' : 'masterLog';
  const [journeyViewMode, setJourneyViewMode] = useState<'masterLog' | 'companyPipeline'>(defaultTab);

  const handleSwitchTab = (tab: 'masterLog' | 'companyPipeline') => {
    setJourneyViewMode(tab);
    setSearchParams(tab === 'companyPipeline' ? { tab: 'pipeline' } : {});
  };

  // Sync journey milestones with verified assessment telemetry
  useEffect(() => {
    if (profile?.scores) {
      syncWithUserScores(profile.scores);
    }
  }, [profile?.scores, syncWithUserScores]);

  // Generate list of companies based on user's interests from onboarding
  const availableCompanies = targetCompanies && targetCompanies.length > 0 
    ? targetCompanies.map(compName => {
        const mock = MOCK_COMPANIES.find(c => c.name.toLowerCase() === compName.toLowerCase());
        if (mock) return mock;
        return {
          name: compName,
          role: userRole || 'Software Engineer',
          ctc: '₹12 - 25 LPA',
          tier: 'High-Growth Tech',
          driveDays: 20,
          location: 'Pan India'
        } as TargetCompanyInfo;
      })
    : MOCK_COMPANIES;

  // Initialize store with candidate's primary company first, or first selected company
  useEffect(() => {
    if (availableCompanies.length > 0) {
      const preferred = profile?.targetCompany || targetCompanies?.[0];
      if (preferred) {
        const match = availableCompanies.find(
          c => c.name.toLowerCase() === preferred.toLowerCase()
        );
        if (match && match.name !== targetCompany) {
          setTargetCompany(match);
          return;
        }
      }
      const isCurrentInList = availableCompanies.some(c => c.name === targetCompany);
      if (!isCurrentInList) {
        setTargetCompany(availableCompanies[0]);
      }
    }
  }, [profile?.targetCompany, targetCompanies, availableCompanies, setTargetCompany, targetCompany]);

  // Handle Mock Solving of Problem 3
  const handleSolveProblem = () => {
    simulateSolveNextProblem();
    setShowCelebrationNotice(true);
    setTimeout(() => {
      setShowCelebrationNotice(false);
    }, 5000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Toast / Celebration Notification */}
      <AnimatePresence>
        {showCelebrationNotice && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 rounded-xl bg-gradient-to-r from-emerald-950 via-emerald-900/60 to-[#0B0B0D] border border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Round 02 Coding Assessment Cleared!</h4>
                <p className="text-xs text-emerald-300">
                  Problem 3 accepted. 3/3 problems passed. Round 03 AI Mock Interview is now UNLOCKED.
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setShowCelebrationNotice(false)}
            >
              Dismiss
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Switcher: 10-Company Master Log vs Active Target Pipeline */}
      <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs backdrop-blur-md flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSwitchTab('masterLog')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              journeyViewMode === 'masterLog'
                ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-md shadow-sky-500/25 scale-[1.01]'
                : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>10-Company Master Assessment Log</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/20 text-white font-mono">All Rounds</span>
          </button>

          <button
            onClick={() => handleSwitchTab('companyPipeline')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              journeyViewMode === 'companyPipeline'
                ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-md shadow-sky-500/25 scale-[1.01]'
                : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5'
            }`}
          >
            <Compass className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
            <span>Target Company 6-Stage Roadmap</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-500/15 text-[#0070AD] dark:text-[#00C2FF] font-mono">
              {targetCompany}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[11px]">Best-Score Retention Engine Active</span>
        </div>
      </div>

      {journeyViewMode === 'masterLog' ? (
        <MasterAssessmentLogView
          onSelectCompanyForPipeline={(compName) => {
            if (compName) {
              const match = availableCompanies.find(c => c.name.toLowerCase() === compName.toLowerCase());
              if (match) setTargetCompany(match);
            }
            handleSwitchTab('companyPipeline');
          }}
        />
      ) : (
        <>
          {/* Target Companies Interactive Switcher Tabs */}
          {availableCompanies.length > 0 && (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs flex-wrap">
              <div className="flex items-center gap-2 overflow-x-auto py-1 px-1">
                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Target Tracks ({availableCompanies.length}):</span>
            </span>
            {availableCompanies.map((comp) => {
              const isActive = comp.name.toLowerCase() === targetCompany.toLowerCase();
              const isPrimary = (profile?.targetCompany && profile.targetCompany.toLowerCase() === comp.name.toLowerCase()) ||
                (!profile?.targetCompany && targetCompanies?.[0]?.toLowerCase() === comp.name.toLowerCase());
              return (
                <button
                  key={comp.name}
                  onClick={() => setTargetCompany(comp)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0070AD] dark:bg-[#00C2FF] text-white dark:text-black shadow-sm font-bold scale-[1.02]'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  {isPrimary && <Star className={`w-3.5 h-3.5 ${isActive ? 'fill-amber-300 text-amber-300 dark:fill-amber-900 dark:text-amber-900' : 'fill-amber-400 text-amber-400'}`} />}
                  <span>{comp.name}</span>
                  {isPrimary && (
                    <span className={`text-[10px] px-1 py-0.2 rounded font-bold ${
                      isActive ? 'bg-black/20 text-white dark:text-black' : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                    }`}>
                      Primary
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setIsCompanyModalOpen(true)}
            className="text-xs font-semibold text-[#0070AD] dark:text-[#00C2FF] hover:underline px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer ml-auto"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Manage All Companies</span>
          </button>
        </div>
      )}

      {/* ==========================================
          1. TARGET HEADER BANNER
      ========================================== */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-sky-50 via-white to-blue-50/50 dark:from-[#0B1528] dark:via-[#071326] dark:to-[#070D18] border border-sky-200 dark:border-white/10 shadow-sm dark:shadow-[0_4px_24px_rgba(0,112,173,0.2)] overflow-hidden transition-colors"
      >
        {/* Ambient background glow */}
        <div className="pointer-events-none absolute -top-16 -right-10 w-80 h-80 bg-[#0070AD]/15 dark:bg-[#0070AD]/20 blur-3xl rounded-full" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 w-64 h-64 bg-[#00C2FF]/10 dark:bg-[#00C2FF]/10 blur-3xl rounded-full" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center justify-center font-bold text-xl text-[#0070AD] dark:text-[#00C2FF] shadow-sm shrink-0">
              <Building2 className="w-7 h-7" />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-[11px] font-mono font-semibold text-[#0070AD] dark:text-primary-300 uppercase tracking-wider">
                  Target Recruitment Track
                </span>
                <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-[#0070AD] dark:text-primary-300" />}>
                  {targetTier}
                </Badge>
              </div>

              {/* Explicit Target Company & Target Role Callouts */}
              <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-[#8E8EA0] uppercase font-mono tracking-wider block">
                    Target Company
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 mt-0.5">
                    {targetCompany}
                    <span className="text-[10px] font-normal text-emerald-700 dark:text-emerald-400 font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/50">
                      Tier-1 Benchmark
                    </span>
                  </h1>
                </div>

                <div className="border-l border-slate-200/80 dark:border-[#222230] pl-6">
                  <span className="text-[10px] text-slate-500 dark:text-[#8E8EA0] uppercase font-mono tracking-wider block">
                    Target Role
                  </span>
                  <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                    <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-[#0070AD] dark:text-primary-400" />
                    <span>{targetRole}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-[#8E8EA0] flex-wrap pt-1">
                <span>
                  Package (CTC): <strong className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">{targetCtc}</strong>
                </span>
                <span>•</span>
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  Drive starts in {targetDriveDays} days
                </span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsCompanyModalOpen(true)}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Switch Company
            </Button>

            {round2.status === 'IN PROGRESS' ? (
              <Link to="/assessment/coding">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Continue Active Round
                </Button>
              </Link>
            ) : round3.status === 'READY' ? (
              <Link to="/assessment/interview">
                <Button variant="primary" size="sm" rightIcon={<Video className="w-3.5 h-3.5" />}>
                  Start AI Interview
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsReportModalOpen(true)}
                rightIcon={<FileCheck className="w-3.5 h-3.5" />}
              >
                View Placement Report
              </Button>
            )}
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="relative z-10 pt-6 mt-6 border-t border-slate-200/80 dark:border-[#1F1F2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-600 dark:text-[#8E8EA0]">
              Overall Gateway Progression:
            </span>
            <span className="text-slate-900 dark:text-white font-mono font-bold text-sm">
              {overallProgress}% Completed
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-mono text-[11px] bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/40">
              {overallProgress > 0 ? (round2.status === 'PASSED' ? 'Round 3 Unlocked' : 'Round 2 in progress') : 'Ready to start Journey'}
            </span>
          </div>
          <div className="w-full sm:w-72">
            <ProgressBar value={overallProgress} variant="electric" size="sm" animated />
          </div>
        </div>
      </motion.div>

      {/* ==========================================
          2. VERTICAL TIMELINE / PROGRESSION JOURNEY
      ========================================== */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">Full-Round Placement Journey</h2>
              <Badge variant="primary" size="sm">6 Gateways</Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#8E8EA0] mt-0.5">
              Verified hiring pipeline for {targetCompany} {targetRole}. Each milestone must be cleared to reach Verified Job Ready.
            </p>
          </div>

          {/* Quick Mock State Simulator Controls */}
          <div className="flex items-center gap-2 text-xs bg-slate-100 dark:bg-[#0F0F14] border border-slate-200 dark:border-[#22222E] p-1.5 rounded-xl">
            <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#636375] px-2">Mock State:</span>
            {round2.status === 'IN PROGRESS' ? (
              <button
                onClick={handleSolveProblem}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-300 dark:border-emerald-700/50 flex items-center gap-1.5 transition-colors text-xs"
                title="Simulate passing problem 3"
              >
                <Zap className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                Simulate Pass Coding
              </button>
            ) : (
              <button
                onClick={resetCodingProgress}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 dark:bg-[#181822] dark:hover:bg-[#222230] text-slate-700 dark:text-[#A0A0B5] font-medium border border-slate-300 dark:border-[#2E2E40] flex items-center gap-1.5 transition-colors text-xs shadow-sm"
                title="Reset progress to 0"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to 0
              </button>
            )}

            {round3.status === 'READY' && (
              <button
                onClick={simulateCompleteInterview}
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-primary-950/60 dark:hover:bg-primary-900/80 text-[#0070AD] dark:text-primary-300 font-medium border border-sky-300 dark:border-primary-700/50 flex items-center gap-1.5 transition-colors text-xs"
              >
                <Video className="w-3 h-3" />
                Simulate Interview
              </button>
            )}
          </div>
        </div>

        {/* PROGRESSION FLOW MAP HEADER BREADCRUMB */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-[#0B0B0E] border border-slate-200/90 dark:border-[#1C1C24] text-xs overflow-x-auto shadow-sm">
          <div className="flex items-center gap-2 text-slate-600 dark:text-[#8E8EA0] shrink-0 font-mono">
            <span className="text-[10px] uppercase text-slate-400 dark:text-[#636375] font-semibold">Progression:</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/50">
              Aptitude
            </span>
            <span className="text-slate-400 dark:text-[#636375]">↓</span>
            <span className={round2.status === 'PASSED' ? 'text-emerald-700 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/50' : 'text-[#0070AD] dark:text-primary-300 font-semibold px-2 py-0.5 rounded bg-sky-50 dark:bg-primary-950/60 border border-sky-300 dark:border-primary-500/50 animate-pulse'}>
              Coding
            </span>
            <span className="text-slate-400 dark:text-[#636375]">↓</span>
            <span className={round3.status === 'COMPLETED' ? 'text-emerald-700 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300' : round3.status === 'READY' ? 'text-[#0070AD] dark:text-primary-300 font-semibold px-2 py-0.5 rounded bg-sky-50 dark:bg-primary-950/60 border border-sky-300 dark:border-primary-500/50' : 'text-slate-400 dark:text-[#636375] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#121216]'}>
              AI Interview
            </span>
            <span className="text-slate-400 dark:text-[#636375]">↓</span>
            <span className={stage4Report.status === 'AVAILABLE' ? 'text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-[#161620] border border-slate-200 dark:border-transparent' : 'text-slate-400 dark:text-[#636375] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#121216]'}>
              Placement Report
            </span>
            <span className="text-slate-400 dark:text-[#636375]">↓</span>
            <span className="text-slate-600 dark:text-[#8E8EA0] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#121216]">
              Personalized Roadmap
            </span>
            <span className="text-slate-400 dark:text-[#636375]">↓</span>
            <span className="text-purple-700 dark:text-purple-400 font-semibold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 border border-purple-300 dark:border-purple-800/50">
              Job Ready
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#0070AD] dark:text-primary-400 shrink-0 ml-4 hidden sm:flex items-center gap-1 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Recruiter Calibrated
          </span>
        </div>

        {/* VERTICAL TIMELINE STACK WITH CONNECTED NODE LINE */}
        <div className="relative pl-7 sm:pl-12 space-y-6 before:absolute before:left-3.5 sm:before:left-6 before:top-6 before:bottom-6 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-[#0070AD] dark:before:via-primary-500 before:to-slate-300 dark:before:to-[#222228]">

          {/* ============================================================
              1. ROUND 01: APTITUDE ASSESSMENT (PASSED)
          ============================================================ */}
          <div className="relative group">
            {/* Timeline Node Icon */}
            <div className={`absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full ${round1.status === 'PASSED' ? 'bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-100 dark:bg-[#101014] border-2 border-slate-300 dark:border-[#222228] text-slate-400 dark:text-[#636375]'} flex items-center justify-center z-10 transition-transform group-hover:scale-110`}>
              {round1.status === 'PASSED' ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Lock className="w-4 h-4 sm:w-4 sm:h-4" />}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <Card variant={round1.status === 'PASSED' ? "default" : "subtle"} className={`p-6 space-y-4 ${round1.status === 'PASSED' ? 'bg-white dark:bg-[#0B0B0E] border-emerald-500/40 dark:border-emerald-900/60 hover:border-emerald-500/70' : 'bg-slate-50/80 dark:bg-[#08080C]/80 border-slate-200 dark:border-[#1C1C24] opacity-80'} transition-all shadow-card`}>
                {/* Round Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1C1C24] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-mono ${round1.status === 'PASSED' ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#0070AD] dark:text-primary-300'} uppercase tracking-wider font-semibold`}>
                        ROUND 01
                      </span>
                      <Badge variant={round1.status === 'PASSED' ? "success" : round1.status === 'IN PROGRESS' ? "primary" : "outline"} size="sm" icon={round1.status === 'PASSED' ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}>
                        {round1.status}
                      </Badge>
                      <span className="text-[10px] text-slate-500 dark:text-[#636375] font-mono hidden sm:inline">
                        {round1.status === 'PASSED' ? 'Attempted 2 days ago' : 'Pending Start'}
                      </span>
                    </div>
                    <h3 className={`text-xl font-bold tracking-tight ${round1.status === 'PASSED' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-[#A0A0B5]'}`}>
                      {round1.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E8EA0]">
                      Speed, numerical problem solving, syllogistic reasoning, and English comprehension.
                    </p>
                  </div>

                  {/* Aggregate Score Display */}
                  <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#07070A] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1C1C24]">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 dark:text-[#8E8EA0] uppercase font-mono block">Assessment Score</span>
                      <div className="flex items-baseline gap-1 justify-end">
                        <span className={`text-3xl font-extrabold font-mono ${round1.score > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-[#636375]'}`}>{round1.score}%</span>
                        <span className="text-[10px] text-slate-400 dark:text-[#636375] font-mono">/ 100%</span>
                      </div>
                    </div>
                    <ProgressRing value={round1.score} size={48} strokeWidth={4} variant={round1.score > 0 ? "success" : "primary"} showValue={false} />
                  </div>
                </div>

                {/* Score Breakdown */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-[#8E8EA0] uppercase tracking-wider">
                      Sectional Score Breakdown
                    </span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {round1.score > 0 ? 'Cleared Tier-1 Cutoff (75%)' : 'Awaiting Attempt'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Quantitative */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#07070A] border border-slate-200 dark:border-[#1C1C24] space-y-2 hover:border-slate-300 dark:hover:border-[#2C2C38] transition-colors">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-600 dark:text-[#8E8EA0] font-medium">Quantitative</span>
                        <span className={`font-mono font-bold text-sm ${round1.breakdown.quantitative > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-[#636375]'}`}>{round1.breakdown.quantitative}%</span>
                      </div>
                      <ProgressBar value={round1.breakdown.quantitative} variant={round1.breakdown.quantitative > 0 ? "success" : "primary"} size="sm" />
                      <div className="flex justify-between text-[10px] text-slate-400 dark:text-[#636375] font-mono">
                        <span>{round1.topics[0]?.solved || '0 / 11 correct'}</span>
                        <span>{round1.topics[0]?.speed || '--'}</span>
                      </div>
                    </div>

                    {/* Logical */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#07070A] border border-slate-200 dark:border-[#1C1C24] space-y-2 hover:border-slate-300 dark:hover:border-[#2C2C38] transition-colors">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-600 dark:text-[#8E8EA0] font-medium">Logical</span>
                        <span className={`font-mono font-bold text-sm ${round1.breakdown.logical > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-[#636375]'}`}>{round1.breakdown.logical}%</span>
                      </div>
                      <ProgressBar value={round1.breakdown.logical} variant={round1.breakdown.logical > 0 ? "success" : "primary"} size="sm" />
                      <div className="flex justify-between text-[10px] text-slate-400 dark:text-[#636375] font-mono">
                        <span>{round1.topics[1]?.solved || '0 / 8 correct'}</span>
                        <span>{round1.topics[1]?.speed || '--'}</span>
                      </div>
                    </div>

                    {/* Verbal */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#07070A] border border-slate-200 dark:border-[#1C1C24] space-y-2 hover:border-slate-300 dark:hover:border-[#2C2C38] transition-colors">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-600 dark:text-[#8E8EA0] font-medium">Verbal</span>
                        <span className={`font-mono font-bold text-sm ${round1.breakdown.verbal > 0 ? 'text-[#0070AD] dark:text-primary-300' : 'text-slate-400 dark:text-[#636375]'}`}>{round1.breakdown.verbal}%</span>
                      </div>
                      <ProgressBar value={round1.breakdown.verbal} variant="primary" size="sm" />
                      <div className="flex justify-between text-[10px] text-slate-400 dark:text-[#636375] font-mono">
                        <span>{round1.topics[2]?.solved || '0 / 6 correct'}</span>
                        <span>{round1.topics[2]?.speed || '--'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer & CTA */}
                <div className="pt-2 flex items-center justify-between flex-wrap gap-3 text-xs border-t border-slate-200 dark:border-[#14141B]">
                  <div className="flex items-center gap-3 text-slate-500 dark:text-[#636375] font-mono">
                    <span>{round1.totalQuestions} Questions</span>
                    <span>•</span>
                    <span>Time: {round1.timeTaken}</span>
                    <span>•</span>
                    <span className={round1.score > 0 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}>{round1.percentile}</span>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsResultModalOpen(true)}
                    rightIcon={<BarChart2 className="w-3.5 h-3.5" />}
                  >
                    View Result
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* DOWNWARD PROGRESSION INDICATOR */}
          <div className={`flex items-center justify-start pl-1 sm:pl-3 font-mono text-[11px] gap-2 ${round1.status === 'PASSED' ? 'text-emerald-600 dark:text-emerald-500/70' : 'text-slate-400 dark:text-[#636375]'}`}>
            <ArrowDown className={`w-3.5 h-3.5 ${round1.status === 'PASSED' ? 'animate-bounce' : ''}`} />
            <span>{round1.status === 'PASSED' ? 'Passed Screening → Advance to Coding Round' : 'Complete Aptitude to unlock Coding'}</span>
          </div>

          {/* ============================================================
              2. ROUND 02: CODING ASSESSMENT (IN PROGRESS)
          ============================================================ */}
          <div className="relative group">
            {/* Timeline Node Icon */}
            <div className={`
              absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center z-10 transition-transform group-hover:scale-110
              ${round2.status === 'PASSED'
                ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-primary-50 dark:bg-primary-950 border-primary-500 text-primary-600 dark:text-primary-300 shadow-glow-primary'
              }
            `}>
              {round2.status === 'PASSED' ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Code2 className="w-4 h-4 sm:w-4.5 sm:h-4.5 animate-pulse" />
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card
                variant="default"
                className={`
                  p-6 space-y-4 transition-all
                  ${round2.status === 'PASSED'
                    ? 'border-emerald-500/40 bg-white/95 dark:bg-[#0B1528]/85 dark:border-emerald-500/40'
                    : 'border-[#0070AD]/40 dark:border-[#00C2FF]/40 bg-white/95 dark:bg-[#0B1528]/85 shadow-md dark:shadow-[0_0_20px_rgba(0,112,173,0.2)]'
                  }
                `}
              >
                {/* Round Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1F1F2C] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-[#0070AD] dark:text-primary-300 uppercase tracking-wider font-semibold">
                        ROUND 02
                      </span>
                      <Badge
                        variant={round2.status === 'PASSED' ? 'success' : 'ai'}
                        size="sm"
                        pulse={round2.status === 'IN PROGRESS'}
                        icon={round2.status === 'PASSED' ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      >
                        {round2.status}
                      </Badge>
                      <span className="text-[10px] text-slate-400 dark:text-[#636375] font-mono hidden sm:inline">
                        Monaco Compiler Runtime
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                      Coding Assessment
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E8EA0]">
                      Algorithmic problem solving with automated edge-case test suites and complexity analysis.
                    </p>
                  </div>

                  {/* Progress Counter */}
                  <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#08080C] px-4 py-2.5 rounded-xl border border-primary-500/30">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 dark:text-[#8E8EA0] uppercase font-mono block">Round Progress</span>
                      <span className="text-xl font-extrabold font-mono text-[#0070AD] dark:text-primary-300">
                        {round2.progressText}
                      </span>
                    </div>
                    <ProgressRing
                      value={(round2.completedCount / round2.totalCount) * 100}
                      size={48}
                      strokeWidth={4}
                      variant={round2.status === 'PASSED' ? 'success' : 'primary'}
                      showValue={false}
                    />
                  </div>
                </div>

                {/* Problem Set Checklist */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-[#8E8EA0] uppercase tracking-wider">
                      Assigned {targetCompany} Problems
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-[#636375]">
                      Language: Python 3
                    </span>
                  </div>

                  <div className="space-y-2">
                    {round2.problems.map((prob) => {
                      const isAccepted = prob.status === 'Accepted';
                      return (
                        <div
                          key={prob.id}
                          className={`
                            p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition-all
                            ${isAccepted
                              ? 'bg-slate-50 dark:bg-[#08080C] border-slate-200 dark:border-[#1C1C24]'
                              : 'bg-primary-50/60 dark:bg-primary-950/20 border-primary-300 dark:border-primary-500/40 shadow-sm'
                            }
                          `}
                        >
                          <div className="flex items-center gap-2.5">
                            {isAccepted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <Clock className="w-4 h-4 text-primary-500 dark:text-primary-400 shrink-0 animate-pulse" />
                            )}
                            <div>
                              <span className={`font-medium ${isAccepted ? 'text-slate-900 dark:text-white' : 'text-primary-900 dark:text-primary-100 font-semibold'}`}>
                                {prob.name}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-[#636375] font-mono mt-0.5">
                                <span>{prob.category}</span>
                                <span>•</span>
                                <span className={prob.difficulty === 'Easy' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                                  {prob.difficulty}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {isAccepted ? (
                              <span className="text-[11px] text-slate-500 dark:text-[#636375] font-mono hidden sm:inline">
                                {prob.runtime} • {prob.memory}
                              </span>
                            ) : (
                              <button
                                onClick={handleSolveProblem}
                                className="text-[10px] px-2 py-0.5 rounded bg-primary-500/10 hover:bg-primary-500/20 text-[#0070AD] dark:text-primary-300 font-mono border border-primary-500/20 dark:border-primary-500/30 transition-colors"
                              >
                                Mock Solve
                              </button>
                            )}

                            <Badge
                              variant={isAccepted ? 'success' : 'ai'}
                              size="sm"
                            >
                              {prob.status}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Subtext and Action Button */}
                <div className="pt-2 flex items-center justify-between flex-wrap gap-3 border-t border-slate-200 dark:border-[#1C1C28]">
                  <span className="text-xs text-slate-500 dark:text-[#8E8EA0]">
                    {round2.status === 'PASSED'
                      ? '✓ All 3 coding problems completed. Code verification complete.'
                      : '1 final algorithmic problem remaining to unlock AI Mock Interview.'}
                  </span>

                  <div className="flex items-center gap-2">
                    {round2.status === 'PASSED' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={resetCodingProgress}
                        leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                      >
                        Reset Round
                      </Button>
                    )}

                    <Link to="/assessment/coding">
                      <Button
                        variant="primary"
                        size="sm"
                        rightIcon={<Play className="w-3.5 h-3.5" />}
                      >
                        Continue Coding
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* DOWNWARD PROGRESSION INDICATOR */}
          <div className={`
            flex items-center justify-start pl-1 sm:pl-3 font-mono text-[11px] gap-2
            ${round2.status === 'PASSED' ? 'text-emerald-600 dark:text-emerald-500/70' : 'text-slate-400 dark:text-[#636375]'}
          `}>
            <ArrowDown className={`w-3.5 h-3.5 ${round2.status === 'PASSED' ? 'animate-bounce' : ''}`} />
            <span>
              {round2.status === 'PASSED'
                ? 'Coding Threshold Met → Unlocks AI Mock Interview'
                : 'Requirement: Complete Coding round to unlock AI Mock Interview'}
            </span>
          </div>

          {/* ============================================================
              3. ROUND 03: AI MOCK INTERVIEW (LOCKED)
          ============================================================ */}
          <div className="relative group">
            {/* Timeline Node Icon */}
            <div className={`
              absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center z-10 transition-transform group-hover:scale-110
              ${round3.status === 'COMPLETED'
                ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : round3.status === 'READY'
                ? 'bg-primary-50 dark:bg-primary-950 border-primary-500 text-primary-600 dark:text-primary-300 shadow-glow-primary'
                : 'bg-slate-100 dark:bg-[#101014] border-slate-300 dark:border-[#222228] text-slate-400 dark:text-[#636375]'
              }
            `}>
              {round3.status === 'COMPLETED' ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : round3.status === 'READY' ? (
                <Video className="w-4 h-4 sm:w-4.5 sm:h-4.5 animate-pulse" />
              ) : (
                <Lock className="w-4 h-4 sm:w-4 sm:h-4" />
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card
                variant={round3.status === 'READY' ? 'default' : 'subtle'}
                className={`
                  p-6 space-y-4 transition-all
                  ${round3.status === 'LOCKED'
                    ? 'bg-slate-50/70 dark:bg-[#070D18]/80 border-slate-200 dark:border-white/[0.08] opacity-85'
                    : round3.status === 'READY'
                    ? 'border-[#0070AD]/40 dark:border-[#00C2FF]/40 bg-white/95 dark:bg-[#0B1528]/85 shadow-md dark:shadow-[0_0_20px_rgba(0,112,173,0.2)]'
                    : 'border-emerald-500/40 bg-white/95 dark:bg-[#0B1528]/85'
                  }
                `}
              >
                {/* Round Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#16161F] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-mono uppercase tracking-wider font-semibold ${round3.status === 'LOCKED' ? 'text-slate-400 dark:text-[#636375]' : 'text-[#0070AD] dark:text-primary-300'}`}>
                        ROUND 03
                      </span>
                      <Badge
                        variant={round3.status === 'COMPLETED' ? 'success' : round3.status === 'READY' ? 'ai' : 'outline'}
                        size="sm"
                        icon={round3.status === 'LOCKED' ? <Lock className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                      >
                        {round3.status}
                      </Badge>
                      <span className="text-[10px] text-slate-400 dark:text-[#636375] font-mono hidden sm:inline">
                        Neural Recruiter Engine
                      </span>
                    </div>
                    <h3 className={`text-xl font-bold tracking-tight ${round3.status === 'LOCKED' ? 'text-slate-500 dark:text-[#A0A0B5]' : 'text-slate-900 dark:text-white'}`}>
                      AI Mock Interview
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E8EA0]">
                      Live simulation evaluating speech clarity, algorithmic explanation, and {targetCompany} behavioral criteria.
                    </p>
                  </div>

                  {/* Lock / Ready Status Indicator */}
                  <div className="text-left sm:text-right">
                    {round3.status === 'LOCKED' ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-xs font-mono text-amber-700 dark:text-amber-300">
                        <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                        <span>"{round3.lockMessage}"</span>
                      </div>
                    ) : round3.status === 'READY' ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 dark:bg-primary-950/50 border border-primary-200 dark:border-primary-500/50 text-xs font-mono text-[#0070AD] dark:text-primary-300">
                        <Sparkles className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400 animate-spin" style={{ animationDuration: '4s' }} />
                        <span>Ready to Launch</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/50 text-xs font-mono text-emerald-700 dark:text-emerald-300">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Score: {round3.score}% Passed</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Focus Areas & Explanation */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {round3.focusAreas.map((area, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#07070B] border border-slate-200 dark:border-[#181822] text-slate-600 dark:text-[#8E8EA0] flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-primary-400 shrink-0" />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>

                {/* Subtext and Action */}
                <div className="pt-1 flex items-center justify-between flex-wrap gap-3 border-t border-slate-200 dark:border-[#16161F]">
                  <p className="text-xs text-slate-500 dark:text-[#636375] leading-relaxed">
                    {round3.status === 'LOCKED' ? (
                      <span>
                        "Unlocks after the Coding round is complete." Complete problem #3 above to immediately enable this 45-minute structured simulation.
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        ✓ Gateway unlocked. Ready to face AI Hiring Manager.
                      </span>
                    )}
                  </p>

                  <div className="flex items-center gap-2">
                    {round3.status === 'LOCKED' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled
                        leftIcon={<Lock className="w-3.5 h-3.5 text-slate-400 dark:text-[#636375]" />}
                      >
                        Locked
                      </Button>
                    ) : round3.status === 'READY' ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={simulateCompleteInterview}
                        >
                          Simulate Interview Pass
                        </Button>
                        <Link to="/assessment/interview">
                          <Button
                            variant="primary"
                            size="sm"
                            rightIcon={<Video className="w-3.5 h-3.5" />}
                          >
                            Start AI Interview
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <Link to="/app/interview">
                        <Button variant="secondary" size="sm">
                          Review Interview Notes
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* DOWNWARD PROGRESSION INDICATOR */}
          <div className="flex items-center justify-start pl-1 sm:pl-3 text-slate-400 dark:text-[#636375] font-mono text-[11px] gap-2">
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Interview Completion → Triggers Placement Synthesis</span>
          </div>

          {/* ============================================================
              4. STAGE 04: PLACEMENT REPORT (QUEUED / AVAILABLE)
          ============================================================ */}
          <div className="relative group">
            <div className={`
              absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center z-10 transition-transform group-hover:scale-110
              ${stage4Report.status === 'AVAILABLE'
                ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-slate-100 dark:bg-[#101014] border-slate-300 dark:border-[#222228] text-slate-400 dark:text-[#636375]'
              }
            `}>
              <FileCheck className="w-4 h-4" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card
                variant="subtle"
                className={`
                  p-5 space-y-3 transition-all
                  ${stage4Report.status === 'AVAILABLE'
                    ? 'border-emerald-500/40 bg-white/95 dark:bg-[#0B1528]/85'
                    : 'bg-white/95 dark:bg-[#0B1528]/85 opacity-90 border-slate-200 dark:border-white/10'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                      Placement Diagnostic Report
                    </h4>
                  </div>
                  <Badge variant={stage4Report.status === 'AVAILABLE' ? 'success' : 'outline'} size="sm">
                    {stage4Report.status}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Synthesizes your performance across Aptitude (86%), Coding (3 problems), and Mock Interview into a verified recruiter rubric with radar competency scoring and Google hiring bar percentile.
                </p>

                <div className="pt-1 flex items-center justify-between flex-wrap gap-2 text-xs">
                  <span className="text-slate-500 dark:text-[#94A3B8] font-mono">
                    ATS Match: 86% • Technical Competency: 84%
                  </span>
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => setIsReportModalOpen(true)}
                    rightIcon={<BarChart2 className="w-3.5 h-3.5" />}
                  >
                    View Diagnostic Preview
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* DOWNWARD PROGRESSION INDICATOR */}
          <div className="flex items-center justify-start pl-1 sm:pl-3 text-slate-400 dark:text-[#636375] font-mono text-[11px] gap-2">
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Gap Analysis → Generates Targeted Sprint</span>
          </div>

          {/* ============================================================
              5. STAGE 05: PERSONALIZED ROADMAP (DYNAMIC)
          ============================================================ */}
          <div className="relative group">
            <div className="absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 dark:bg-[#070D18] border-2 border-[#0070AD]/40 dark:border-[#00C2FF]/40 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] z-10 transition-transform group-hover:scale-110">
              <Compass className="w-4 h-4" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card variant="interactive" className="p-5 space-y-3 border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#0B1528]/85">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                      Personalized Adaptive Roadmap
                    </h4>
                  </div>
                  <Badge variant="primary" size="sm">Dynamic AI Sprint</Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Automated drill curriculum generated to target your specific bottlenecks before the Google drive:
                  <strong className="text-slate-900 dark:text-white ml-1">Verbal Comprehension (79%)</strong> and
                  <strong className="text-slate-900 dark:text-white ml-1">Sliding Window Algorithmic Optimization</strong>.
                </p>

                <div className="pt-1 flex items-center justify-between flex-wrap gap-2 text-xs">
                  <span className="text-slate-500 dark:text-[#94A3B8] font-mono">
                    6 active practice micro-drills scheduled
                  </span>
                  <Link
                    to="/roadmap"
                    className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:opacity-80 font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <span>View Roadmap Drills</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* DOWNWARD PROGRESSION INDICATOR */}
          <div className="flex items-center justify-start pl-1 sm:pl-3 text-[#0070AD] dark:text-[#00C2FF] font-mono text-[11px] gap-2">
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Target Milestone → Verified Candidate Readiness</span>
          </div>

          {/* ============================================================
              6. STAGE 06: JOB READY (DESTINATION)
          ============================================================ */}
          <div className="relative group">
            <div className={`
              absolute -left-7 sm:-left-12 top-5 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center text-white z-10 transition-transform group-hover:scale-110
              ${stage6JobReady.status === 'ACHIEVED'
                ? 'bg-gradient-to-br from-emerald-500 to-teal-500 border-white shadow-[0_0_20px_rgba(16,185,129,0.7)]'
                : 'bg-gradient-to-br from-[#0070AD] to-cyan-500 border-white shadow-[0_0_20px_rgba(0,194,255,0.4)]'
              }
            `}>
              <Award className="w-4 h-4" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card
                variant="default"
                className={`
                  p-6 space-y-3 transition-all
                  ${stage6JobReady.status === 'ACHIEVED'
                    ? 'bg-emerald-50/50 dark:bg-[#0B1528]/85 border-emerald-500/60 dark:border-emerald-500/50 shadow-xl'
                    : 'bg-white/95 dark:bg-[#0B1528]/85 border-[#0070AD]/40 dark:border-white/10 shadow-xl'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Award className={`w-5 h-5 ${stage6JobReady.status === 'ACHIEVED' ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#0070AD] dark:text-primary-400'}`} />
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">Job Ready</h4>
                      <span className="text-[10px] text-slate-500 dark:text-[#8E8EA0] font-mono">
                        Target Package: {targetCtc} ({targetCompany})
                      </span>
                    </div>
                  </div>
                  <Badge variant={stage6JobReady.status === 'ACHIEVED' ? 'success' : 'ai'} size="sm">
                    {stage6JobReady.status === 'ACHIEVED' ? 'Status: Qualified' : 'Final Destination'}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-[#8E8EA0] leading-relaxed">
                  {stage6JobReady.eligibility}
                </p>

                <div className="pt-2 flex items-center justify-between flex-wrap gap-2 text-xs border-t border-slate-200 dark:border-[#1C1C28]">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-medium">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Digital Career Passport ID: #GGL-2026-9812</span>
                  </div>

                  <Link to="/companies">
                    <Button variant="secondary" size="xs" rightIcon={<ExternalLink className="w-3 h-3" />}>
                      Explore Hiring Partners
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>

        </div>
      </div>
      </>
      )}

      {/* ==========================================
          MODAL 1: VIEW RESULT (ROUND 01 APTITUDE)
      ========================================== */}
      <Modal
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        title="Round 01: Aptitude Diagnostic Result"
        description="Comprehensive evaluation report for completed screening."
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-500 dark:text-[#636375] font-mono">Proctored Assessment #APT-4409</span>
            <Button variant="primary" size="sm" onClick={() => setIsResultModalOpen(false)}>
              Close Report
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Main Score & Cutoff Banner */}
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-gradient-to-r dark:from-emerald-950/40 dark:via-emerald-900/20 dark:to-[#0B0B0E] border border-emerald-200 dark:border-emerald-500/40 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs text-slate-600 dark:text-[#8E8EA0] block">Assessment Score</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">86%</span>
                <span className="text-xs text-emerald-700 dark:text-emerald-300 font-mono font-medium">Passed Cutoff (75%)</span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-[#636375] block font-mono">
                Duration: 21m 40s • 25/25 Questions Attempted
              </span>
            </div>
            <ProgressRing value={86} size={64} strokeWidth={5} variant="success" glow />
          </div>

          {/* Tabs for Sectional Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#222228] text-xs relative">
              {[
                { id: 'overview', label: 'Section Scores' },
                { id: 'sections', label: 'Speed Diagnostics' },
                { id: 'aiFeedback', label: 'Recruiter Notes' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`relative pb-2.5 px-3 font-medium transition-colors z-10 ${
                      isActive ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-500 dark:text-[#8E8EA0] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="journeyTabIndicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-2 text-xs font-mono">
                {round1.topics.map((top, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-[#07070A] border border-slate-200 dark:border-[#1C1C24] space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-900 dark:text-white font-sans font-medium">{top.name}</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">{top.score}%</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-[#8E8EA0]">
                      <span>{top.solved}</span>
                      <span>Speed: {top.speed}</span>
                    </div>
                    <ProgressBar value={top.score} variant={top.score >= 85 ? 'success' : 'primary'} size="sm" />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'sections' && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#07070A] border border-slate-200 dark:border-[#1C1C24] space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-[#8E8EA0]">Candidate Percentile:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">88th Percentile</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-[#8E8EA0]">Average Time per Question:</span>
                  <span className="text-slate-900 dark:text-white font-mono">52.0 seconds</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-[#8E8EA0]">Fastest Accuracy Domain:</span>
                  <span className="text-slate-900 dark:text-white font-mono">Quantitative Arithmetic (91%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-[#8E8EA0]">Improvement Recommendation:</span>
                  <span className="text-amber-600 dark:text-amber-400 font-mono font-medium">Verbal vocabulary nuances (79%)</span>
                </div>
              </div>
            )}

            {activeTab === 'aiFeedback' && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111118] border border-slate-200 dark:border-[#22222E] text-xs text-slate-600 dark:text-[#8E8EA0] leading-relaxed space-y-2">
                <div className="flex items-center gap-2 text-[#0070AD] dark:text-primary-300 font-semibold font-sans">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Recruiter Benchmark Feedback
                </div>
                <p>
                  {round1.recruiterFeedback}
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#636375]">
                  <span>Tier-1 Threshold: 75%</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Result: Cleared (+11% margin)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ==========================================
          MODAL 2: SWITCH COMPANY TARGET
      ========================================== */}
      <Modal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        title="Switch Target Recruitment Track"
        description="Select an employer to recalibrate the placement journey and rounds."
        maxWidth="md"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setIsCompanyModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2.5">
          {availableCompanies.map((comp) => {
            const isSelected = targetCompany === comp.name;
            return (
              <div
                key={comp.name}
                onClick={() => {
                  setTargetCompany(comp);
                  setIsCompanyModalOpen(false);
                }}
                className={`
                  p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all
                  ${isSelected
                    ? 'bg-primary-50 dark:bg-primary-950/40 border-primary-500 shadow-glow-primary text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-[#08080C] border-slate-200 dark:border-[#222228] text-slate-600 dark:text-[#8E8EA0] hover:bg-slate-50 dark:hover:bg-[#111116] hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{comp.name}</h4>
                    {isSelected && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-primary-500/20 text-[#0070AD] dark:text-primary-300 font-mono font-medium">
                        Active Target
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-[#8E8EA0]">
                    {comp.role} • <span className="text-emerald-600 dark:text-emerald-400 font-mono font-medium">{comp.ctc}</span>
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-[#636375] font-mono">
                    {comp.location} • Drive in {comp.driveDays} days
                  </p>
                </div>

                <Badge variant={isSelected ? 'primary' : 'outline'} size="sm">
                  {comp.tier}
                </Badge>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* ==========================================
          MODAL 3: PLACEMENT REPORT PREVIEW
      ========================================== */}
      <Modal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        title="Comprehensive Placement Diagnostic Preview"
        description="Unified competency evaluation calibrated for target hiring."
        maxWidth="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setIsReportModalOpen(false)}>
            Done
          </Button>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-white dark:bg-[#08080C] border border-slate-200 dark:border-[#222228] space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-slate-900 dark:text-white font-medium">Candidate: {profile.name || 'Candidate'}</span>
              <Badge variant="ai" size="sm">{targetCompany || 'Placement'} SDE Track</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded bg-slate-50 dark:bg-[#101016] border border-slate-200 dark:border-[#1A1A24]">
                <span className="text-slate-500 dark:text-[#8E8EA0] block">Round 1 Aptitude</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">86% Passed</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-[#101016] border border-slate-200 dark:border-[#1A1A24]">
                <span className="text-slate-500 dark:text-[#8E8EA0] block">Round 2 Coding</span>
                <span className="text-[#0070AD] dark:text-primary-300 font-bold text-sm">{round2.progressText}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#111116] border border-slate-200 dark:border-[#222228] text-slate-600 dark:text-[#8E8EA0] leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Recommendation:</strong> Once Round 02 is fully solved and the AI Mock Interview is submitted, your verified report will generate recruiter-ready endorsements for Google and Tier-1 partner hiring pools.
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default JourneyPage;
