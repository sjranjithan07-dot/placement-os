import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Sparkles,
  Check,
  Play,
  Calendar,
  Layers,
  Zap,
  Target,
  Flame,
  Award,
  BookOpen,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import RoadmapCard from '../../components/ui/RoadmapCard';
import {
  DailyPlanItem,
  roadmapService,
  StructuredRoadmapPlan,
  PLAN_7_DAYS,
  PLAN_14_DAYS,
  PLAN_30_DAYS
} from '../../services/roadmapService';
import { useUserStore } from '../../store/userStore';

export const RoadmapPage: React.FC = () => {
  const navigate = useNavigate();
  const { targetRole, profile } = useUserStore();
  const [selectedDuration, setSelectedDuration] = useState<7 | 14 | 30>(7);
  const [plans, setPlans] = useState<Record<number, StructuredRoadmapPlan>>({
    7: PLAN_7_DAYS,
    14: PLAN_14_DAYS,
    30: PLAN_30_DAYS,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    roadmapService.getPlan(selectedDuration).then((plan) => {
      if (active && plan?.days?.length) {
        setPlans((prev) => ({ ...prev, [selectedDuration]: plan }));
      }
    });
    return () => { active = false; };
  }, [selectedDuration]);

  const currentPlan = plans[selectedDuration] || PLAN_7_DAYS;

  const handleToggleDay = (dayNumber: number) => {
    setPlans((prev) => {
      const active = prev[selectedDuration];
      if (!active) return prev;

      const updatedDays = active.days.map((d) => {
        if (d.dayNumber !== dayNumber || d.status === 'locked') return d;
        return {
          ...d,
          status: (d.status === 'completed' ? 'active' : 'completed') as 'completed' | 'active',
        };
      });

      const completedCount = updatedDays.filter((d) => d.status === 'completed').length;

      return {
        ...prev,
        [selectedDuration]: {
          ...active,
          completedDays: completedCount,
          days: updatedDays,
        },
      };
    });
  };

  const progressPercent = Math.round(
    ((currentPlan.completedDays || 0) / (currentPlan.totalDays || selectedDuration)) * 100
  );

  const hasDiagnosticData =
    profile.scores.readiness > 0 ||
    profile.scores.aptitudeScore > 0 ||
    profile.scores.codingScore > 0 ||
    profile.scores.interviewScore > 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-16">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 p-6 md:p-7 rounded-2xl bg-white/95 dark:bg-gradient-to-br dark:from-[#101018] dark:via-[#131320] dark:to-[#0D0D14] border border-slate-200/90 dark:border-[#242436] relative overflow-hidden shadow-lg dark:shadow-xl"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500/15 to-purple-500/15 border border-primary-500/30 flex items-center justify-center text-[#0070AD] dark:text-primary-400 shrink-0 shadow-sm dark:shadow-glow-primary">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Adaptive Placement Roadmap
              </h1>
              <Badge variant="ai" size="sm" dot>
                {selectedDuration}-Day Sprint
              </Badge>
              <Badge variant="primary" size="sm">
                Target: {targetRole || profile.targetRole || 'Software Development Engineer'}
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#8E8EA0] mt-1 max-w-2xl leading-relaxed">
              Curated daily preparation plan dynamically generated based on verified hiring benchmarks of Google, Amazon, and top product companies.
            </p>
          </div>
        </div>

        {/* Duration Tabs: 7 DAYS, 14 DAYS, 30 DAYS */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#151522] border border-slate-200 dark:border-[#28283C] shrink-0 self-start md:self-auto relative z-10">
          {([7, 14, 30] as const).map((duration) => (
            <button
              key={duration}
              onClick={() => setSelectedDuration(duration)}
              className={`relative px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                selectedDuration === duration
                  ? 'text-white'
                  : 'text-slate-600 dark:text-[#8E8EA0] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {selectedDuration === duration && (
                <motion.span
                  layoutId="roadmapTabPill"
                  className="absolute inset-0 bg-[#0070AD] dark:bg-primary-600 rounded-lg shadow-md"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                />
              )}
              <span className="relative z-10">{duration} DAYS</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Calibration Banner (shown when diagnostic assessment has not yet been taken) */}
      {!hasDiagnosticData && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="p-4.5 rounded-2xl bg-sky-50/70 dark:bg-[#070D18]/90 border border-sky-200 dark:border-[#00C2FF]/30 shadow-sm dark:shadow-[0_0_20px_rgba(0,112,173,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/25 dark:border-[#00C2FF]/40 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Standard SDE-1 Baseline Active</span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono bg-emerald-100 dark:bg-emerald-500/10 px-2 py-0.2 rounded font-semibold">READY TO PRACTICE</span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Take the 15-minute diagnostic assessment anytime to auto-calibrate topics against your specific skill gaps.
              </p>
            </div>
          </div>

          <Link
            to="/app/assessment"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-xs font-bold text-white shadow-md transition-all shrink-0 hover:scale-[1.02]"
          >
            <span>Take Diagnostic Assessment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      )}

      {/* Plan Summary Stat Tiles */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-12 gap-4"
      >
        {/* Main Focus Area Card */}
        <div className="md:col-span-7 p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 flex flex-col justify-between shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{currentPlan.title}</h2>
            </div>
            <Badge variant="primary" size="xs">Active Track</Badge>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            Core Curriculum Focus: <strong className="text-[#0070AD] dark:text-[#00C2FF] font-semibold">{currentPlan.focusArea}</strong>
          </p>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-[#94A3B8]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>~45–60 mins Daily Commitment</span>
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <Flame className="w-3.5 h-3.5" />
              <span>Tier-1 Placement Velocity</span>
            </span>
          </div>
        </div>

        {/* Progress & Completion Meter */}
        <div className="md:col-span-5 p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 flex flex-col justify-between shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider font-mono">
              Sprint Completion
            </span>
            <span className="text-xs font-mono font-bold text-[#0070AD] dark:text-[#00C2FF]">
              {progressPercent}% Cleared
            </span>
          </div>

          <div className="my-3 space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-500 dark:text-[#94A3B8]">
              <span>Milestones:</span>
              <span className="text-slate-900 dark:text-white font-bold">{currentPlan.completedDays} of {currentPlan.totalDays} Days Complete</span>
            </div>
            <ProgressBar value={progressPercent} variant="primary" size="sm" />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Tip: Complete all active modules to unlock subsequent company interview simulations.
          </p>
        </div>
      </motion.div>

      {/* Day-by-Day Structured Execution Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0070AD] dark:text-primary-400" />
            <span>Daily Preparation Timeline ({currentPlan.durationDays} Days)</span>
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-[#636375] font-mono">
            Click checkbox to toggle completed status
          </span>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.04 }
            }
          }}
          className="grid grid-cols-1 gap-3"
        >
          {currentPlan.days.map((day) => (
            <motion.div
              key={day.dayNumber}
              variants={{
                hidden: { opacity: 0, y: 8 },
                visible: { opacity: 1, y: 0 }
              }}
            >
              <RoadmapCard
                day={day}
                onToggleStatus={handleToggleDay}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default RoadmapPage;
