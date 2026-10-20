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
  const [gapsList, setGapsList] = useState<any[]>(MOCK_TOP_SKILL_GAPS);
  const [loading, setLoading] = useState<boolean>(true);
  const [isFromRealAttempts, setIsFromRealAttempts] = useState<boolean>(false);

  const rawReadiness = profile.scores?.readiness ?? 0;
  const hasData =
    rawReadiness > 0 ||
    (profile.scores?.aptitudeScore ?? 0) > 0 ||
    (profile.scores?.codingScore ?? 0) > 0 ||
    (profile.scores?.interviewScore ?? 0) > 0 ||
    isFromRealAttempts;

  const fetchSkillGaps = async () => {
    setLoading(true);
    try {
      const res = await api.get<any[]>('/api/skills/gaps');
      if (res.data && res.data.length > 0) {
        setGapsList(res.data);
        setIsFromRealAttempts(true);
      } else {
        setGapsList(MOCK_TOP_SKILL_GAPS);
        setIsFromRealAttempts(false);
      }
    } catch {
      setGapsList(MOCK_TOP_SKILL_GAPS);
      setIsFromRealAttempts(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSkillGaps();
  }, []);

  const filteredGaps = gapsList.filter(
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
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Skill Gap & Blindspot Matrix</h1>
              <Badge variant="warning" size="sm" dot>
                {filteredGaps.length} Actionable Gaps
              </Badge>
              {isFromRealAttempts ? (
                <Badge variant="success" size="sm">
                  Verified from Live Attempts
                </Badge>
              ) : (
                <Badge variant="outline" size="sm">
                  Baseline Benchmark
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1 max-w-2xl leading-relaxed">
              Objective comparison between your diagnostic performance and Tier-1 {targetRole || 'Software Development Engineer'} hiring cutoffs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#94A3B8] hidden sm:flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Target Bar: <strong className="text-slate-900 dark:text-white font-mono font-bold">80% Passing Score</strong></span>
          </div>

          <Link
            to="/app/roadmap"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95"
          >
            <span>Continue to Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>

      {/* Dynamic Diagnostic Notice */}
      {!hasData && (
        <motion.div
          variants={itemVariants}
          className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-500/30 flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-200">
              Showing standard Tier-1 benchmark gap analysis. Complete a live diagnostic round to recalibrate with your verified personal telemetry.
            </p>
          </div>
          <Link
            to="/app/assessment"
            className="text-xs text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-white font-semibold flex items-center gap-1 shrink-0"
          >
            Start Diagnostic Round <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      )}

      {/* View Switcher Tabs: Top Skill Gaps vs Complete Skill Profile */}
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
    </motion.div>
  );
};

export default SkillGapAnalysisPage;

