import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Target,
  CheckCircle2,
  Zap,
  Info,
  Layers,
  ChevronRight,
  Filter,
  Sparkles,
  Activity,
  Code2,
  Brain,
  Video,
  Play,
  RotateCcw,
  Eye,
  Calendar,
  Flame,
  ShieldAlert,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import SkillGapCard from '../../components/ui/SkillGapCard';
import SkillProfile from '../../components/skills/SkillProfile';
import { MOCK_TOP_SKILL_GAPS } from '../../data/skillData';
import { useUserStore } from '../../store/userStore';
import api from '../../services/api';

export const SkillGapAnalysisPage: React.FC = () => {
  const { targetRole, profile } = useUserStore();
  const [activeTab, setActiveTab] = useState<'gaps' | 'profile'>('gaps');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [gapsList, setGapsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isFromRealAttempts, setIsFromRealAttempts] = useState<boolean>(false);
  const [previewSample, setPreviewSample] = useState<boolean>(false);

  const aptitudeScore = profile.scores?.aptitudeScore ?? 0;
  const codingScore = profile.scores?.codingScore ?? 0;
  const interviewScore = profile.scores?.interviewScore ?? 0;
  const readinessScore = profile.scores?.readiness ?? 0;

  // Has candidate completed any real assessment rounds?
  const hasCompletedRounds =
    (aptitudeScore > 0 || codingScore > 0 || interviewScore > 0 || readinessScore > 0) &&
    isFromRealAttempts;

  // Has candidate failed any assessment round (< 75% cutoff)?
  const hasFailedAssessment =
    hasCompletedRounds &&
    ((aptitudeScore > 0 && aptitudeScore < 75) ||
     (codingScore > 0 && codingScore < 75) ||
     (interviewScore > 0 && interviewScore < 75) ||
     (readinessScore > 0 && readinessScore < 75));

  const fetchSkillGaps = async () => {
    setLoading(true);
    try {
      const res = await api.get<any[]>('/api/skills/gaps');
      if (res.data && res.data.length > 0) {
        setGapsList(res.data);
        setIsFromRealAttempts(true);
      } else {
        setGapsList([]);
        setIsFromRealAttempts(false);
      }
    } catch {
      setGapsList([]);
      setIsFromRealAttempts(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSkillGaps();
  }, []);

  const displayedGaps = hasCompletedRounds
    ? gapsList
    : previewSample
    ? MOCK_TOP_SKILL_GAPS
    : [];

  const filteredGaps = displayedGaps.filter(
    (g) => selectedPriority === 'All' || g.priority === selectedPriority
  );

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
      className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-amber-500/30 selection:text-white pb-12"
    >
      {/* Header Banner */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 relative overflow-hidden shadow-sm dark:shadow-xl"
      >
        <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 bg-[#0070AD]/15 blur-3xl rounded-full" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-rose-600/20 border border-amber-500/40 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Skill Gap & Blindspot Matrix
              </h1>
              {hasCompletedRounds ? (
                <Badge variant="success" size="sm" dot>
                  {filteredGaps.length} Actionable Gaps Detected
                </Badge>
              ) : previewSample ? (
                <Badge variant="warning" size="sm" dot>
                  Sample Benchmark Preview ({filteredGaps.length} Gaps)
                </Badge>
              ) : (
                <Badge variant="outline" size="sm">
                  0 Gaps (Unassessed)
                </Badge>
              )}

              {isFromRealAttempts && (
                <Badge variant="success" size="sm">
                  Verified from Live Attempts
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1 max-w-2xl leading-relaxed">
              Diagnostic assessment of your problem solving, core computer science, coding execution, and technical interview performance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#94A3B8] hidden sm:flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              Diagnostic Readiness:{' '}
              <strong className="text-slate-900 dark:text-white font-mono font-bold">
                {readinessScore}%
              </strong>
            </span>
          </div>

          <Link
            to="/app/assessment"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95"
          >
            <span>Take Diagnostic Round</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>

      {/* 3 Diagnostic Assessment Rounds Status Grid */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
            <span>3 Placement Diagnostic Rounds — Evaluation Status</span>
          </h2>
          <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8]">
            Marks populate upon round completion
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Round 1 Card */}
          <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                aptitudeScore > 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10'
              }`}>
                {aptitudeScore > 0 ? `${aptitudeScore}% Score` : 'Not Attempted'}
              </span>
            </div>

            <div>
              <p className="text-[10px] font-mono font-bold text-[#0070AD] dark:text-[#00C2FF] uppercase">
                Round 01 Diagnostic
              </p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                Quantitative & Logic Diagnostic
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">
                Aptitude, logical sequences, probability & core computer science foundations.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                Score: <span className={aptitudeScore > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>{aptitudeScore}%</span>
              </span>
              <Link
                to="/app/assessment"
                className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] hover:underline flex items-center gap-1"
              >
                <span>{aptitudeScore > 0 ? 'Retake Round' : 'Start Round 1'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Round 2 Card */}
          <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                codingScore > 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10'
              }`}>
                {codingScore > 0 ? `${codingScore}% Score` : 'Not Attempted'}
              </span>
            </div>

            <div>
              <p className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase">
                Round 02 Sandbox
              </p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                Data Structures & Coding Sandbox
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">
                Monaco code execution, test cases, runtime complexity & algorithmic accuracy.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                Score: <span className={codingScore > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>{codingScore}%</span>
              </span>
              <Link
                to="/app/coding"
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
              >
                <span>{codingScore > 0 ? 'Retake Sandbox' : 'Start Round 2'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Round 3 Card */}
          <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                interviewScore > 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10'
              }`}>
                {interviewScore > 0 ? `${interviewScore}% Score` : 'Not Attempted'}
              </span>
            </div>

            <div>
              <p className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase">
                Round 03 Mock Loop
              </p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                AI Technical & HR Mock Interview
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">
                Real-time voice, webcam face mesh analysis, STAR answers & recruiter rubric.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                Score: <span className={interviewScore > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>{interviewScore}%</span>
              </span>
              <Link
                to="/app/interview"
                className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
              >
                <span>{interviewScore > 0 ? 'Retake Interview' : 'Start Round 3'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── 7-DAY PRECISION RECOVERY ROADMAP ON ASSESSMENT FAILURE (<75%) ── */}
      {hasFailedAssessment && (
        <motion.div
          variants={itemVariants}
          className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-rose-500/10 via-amber-500/10 to-transparent border-2 border-rose-500/30 dark:border-rose-500/40 shadow-xl relative overflow-hidden space-y-5"
        >
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 blur-3xl pointer-events-none rounded-full" />
          
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 shadow-md">
                <Flame className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="danger" size="sm">
                    Diagnostic Benchmark Not Cleared (&lt;75% Cutoff)
                  </Badge>
                  <Badge variant="warning" size="sm" dot>
                    7-Day Precision Recovery Activated
                  </Badge>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1.5 tracking-tight">
                  Targeted 7-Day Recovery Roadmap & Scheduled Retest Ready
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  Your diagnostic score fell below the required 75% cutoff for your target companies. PlacementOS has formulated a high-intensity, 7-day targeted remediation syllabus with a scheduled retest date to repair your weak topics.
                </p>
              </div>
            </div>

            <Link
              to="/app/roadmap?mode=recovery"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-rose-500/25 flex items-center gap-2.5 shrink-0 self-start md:self-center active:scale-95 transition-all"
            >
              <span>Launch 7-Day Precision Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 relative z-10">
            <div className="p-3 rounded-xl bg-white/80 dark:bg-[#070D18]/90 border border-slate-200 dark:border-white/10">
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block">Days 1 - 2</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5">Core Foundation Surgery</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Quantitative & Algorithmic Drills</span>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-[#070D18]/90 border border-slate-200 dark:border-white/10">
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block">Days 3 - 4</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5">Company Pattern Attack</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Hiring sequence questions</span>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-[#070D18]/90 border border-slate-200 dark:border-white/10">
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase block">Day 5 - 6</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5">Practice Mock & Checklist</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Day 6 Retest Email Reminder</span>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-[#070D18]/90 border border-emerald-500/30 bg-emerald-500/5">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase block font-bold">Day 7 (Final)</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5">Verification Retest</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Benchmark Retest Mock</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Fresh Candidate Empty-State Notice (When no attempts have been made) */}
      {!hasCompletedRounds && !previewSample && (
        <motion.div
          variants={itemVariants}
          className="p-8 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 shadow-xs text-center space-y-4"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div className="max-w-xl mx-auto space-y-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No Assessment Attempts Recorded Yet
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              Your personal skill gap matrix, weak topics, and lag indicators are computed strictly from your actual test responses. Since you haven't taken any assessment rounds yet, all diagnostic scores are currently <strong className="text-slate-900 dark:text-white font-mono">0%</strong>.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
            <Link
              to="/app/assessment"
              className="px-5 py-2.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Take Diagnostic Round 1 Now</span>
            </Link>

            <button
              onClick={() => setPreviewSample(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-white/10 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Sample Benchmark Report</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Sample Preview Banner if enabled */}
      {!hasCompletedRounds && previewSample && (
        <motion.div
          variants={itemVariants}
          className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <Eye className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-xs text-amber-900 dark:text-amber-200">
              <strong>Previewing Sample Benchmark Report:</strong> This is a sample reference matrix. Complete your real diagnostic rounds to calibrate your personal telemetry.
            </p>
          </div>
          <button
            onClick={() => setPreviewSample(false)}
            className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer shrink-0"
          >
            Hide Preview
          </button>
        </motion.div>
      )}

      {/* Gaps List & Profile View (Visible when completed attempts or preview is active) */}
      {(hasCompletedRounds || previewSample) && (
        <>
          {/* View Switcher Tabs */}
          <motion.div
            variants={itemVariants}
            className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3 flex-wrap gap-4"
          >
            <div className="flex items-center gap-2" role="tablist">
              <button
                role="tab"
                aria-selected={activeTab === 'gaps'}
                onClick={() => setActiveTab('gaps')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'gaps'
                    ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-[0_0_15px_rgba(0,112,173,0.35)]'
                    : 'bg-slate-100 dark:bg-[#070D18] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white border border-transparent dark:border-white/[0.08]'
                }`}
              >
                Top Identified Skill Gaps ({filteredGaps.length})
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'profile'
                    ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-[0_0_15px_rgba(0,112,173,0.35)]'
                    : 'bg-slate-100 dark:bg-[#070D18] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white border border-transparent dark:border-white/[0.08]'
                }`}
              >
                Complete 7-Axis Skill Profile
              </button>
            </div>

            {activeTab === 'gaps' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-[#94A3B8] font-mono">Filter Priority:</span>
                {['All', 'High', 'Medium'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPriority(p)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      selectedPriority === p
                        ? 'bg-slate-900 text-white dark:bg-[#0070AD]/25 dark:text-[#00C2FF] font-bold border border-slate-700 dark:border-[#00C2FF]/30'
                        : 'text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* TAB CONTENT 1: TOP SKILL GAPS */}
          {activeTab === 'gaps' && (
            <motion.div variants={itemVariants} className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {filteredGaps.map((gap, index) => (
                  <SkillGapCard key={gap.id} gap={gap} index={index} />
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB CONTENT 2: COMPLETE SKILL PROFILE */}
          {activeTab === 'profile' && (
            <motion.div variants={itemVariants} className="space-y-4">
              <div className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 flex items-center justify-between shadow-sm dark:shadow-xl">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Central Candidate Skill Profile</h3>
                  <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                    All 7 core domains audited during assessment diagnostics. Click "View evidence" on any card for detailed scoring criteria.
                  </p>
                </div>
              </div>

              <SkillProfile />
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default SkillGapAnalysisPage;
