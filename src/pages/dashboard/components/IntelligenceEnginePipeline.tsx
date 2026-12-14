import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Activity,
  Icon,
  Brain,
  Target,
  Compass,
  Code2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

interface IntelligenceEnginePipelineProps {
  hasAttempts: boolean;
  overallReadiness: number;
  aptitudeScore: number;
  codingScore: number;
  interviewScore: number;
  completedRounds: number;
  targetCompany?: string;
}

export const IntelligenceEnginePipeline: React.FC<IntelligenceEnginePipelineProps> = ({
  hasAttempts,
  overallReadiness,
  aptitudeScore,
  codingScore,
  interviewScore,
  completedRounds,
  targetCompany = 'TCS',
}) => {
  // Determine status for each station in the intelligence loop
  const hasAptitude = aptitudeScore > 0;
  const hasCoding = codingScore > 0;
  const hasInterview = interviewScore > 0;
  const hasAnyDiagnostic = hasAptitude || hasCoding || hasInterview || hasAttempts;

  const steps = [
    {
      step: '01',
      title: 'Diagnostic Assessment',
      subtitle: hasAnyDiagnostic ? `${completedRounds || (hasAptitude ? 1 : 0)} of 3 Rounds Tested` : 'Calibrate Baseline',
      icon: Brain,
      route: '/app/assessment',
      status: hasAnyDiagnostic ? 'Active' : 'Pending',
      statusColor: hasAnyDiagnostic
        ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
        : 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30',
      actionText: hasAnyDiagnostic ? 'Retake / Next Round' : 'Start Diagnostic',
      color: 'text-[#0070AD] dark:text-[#00C2FF]',
      description: 'Timed aptitude, Monaco coding sandbox, and STAR AI interview.',
    },
    {
      step: '02',
      title: 'Skill Gap Analysis',
      subtitle: hasAnyDiagnostic ? 'Target Cutoffs Mapped' : 'Awaiting Test Data',
      icon: Target,
      route: '/app/skill-gaps',
      status: hasAnyDiagnostic ? 'Calibrated' : 'Locked',
      statusColor: hasAnyDiagnostic
        ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30'
        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10',
      actionText: 'View Matrix',
      color: 'text-rose-600 dark:text-rose-400',
      description: 'Pinpoints specific sub-topics below target company hiring bars.',
    },
    {
      step: '03',
      title: 'Adaptive Roadmap',
      subtitle: hasAnyDiagnostic ? '7-Day Sprint Active' : 'Multi-Company Plan',
      icon: Compass,
      route: '/app/roadmap',
      status: hasAnyDiagnostic ? 'Personalized' : 'Locked',
      statusColor: hasAnyDiagnostic
        ? 'text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30'
        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10',
      actionText: 'Open Sprint',
      color: 'text-purple-600 dark:text-purple-400',
      description: 'Daily structured syllabus matching weak areas to verified patterns.',
    },
    {
      step: '04',
      title: 'Practice Hub',
      subtitle: 'DSA, Core CS, Aptitude, Soft Skills',
      icon: Code2,
      route: '/app/practice',
      status: 'Open',
      statusColor: 'text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/30',
      actionText: 'Launch Drills',
      color: 'text-teal-600 dark:text-teal-400',
      description: 'Monaco coding editor, 40+ CS questions, and STAR mock drills.',
    },
    {
      step: '05',
      title: 'Reassessment Engine',
      subtitle: hasAnyDiagnostic ? 'Measure Before/After Delta' : 'Compare Retests',
      icon: RotateCcw,
      route: '/app/reassessment',
      status: hasAnyDiagnostic ? 'Calibrated' : 'Locked',
      statusColor: hasAnyDiagnostic
        ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10',
      actionText: 'Measure Delta',
      color: 'text-emerald-600 dark:text-emerald-400',
      description: 'Retake weak domains with identical difficulty to verify improvement.',
    },
    {
      step: '06',
      title: 'Progress Telemetry',
      subtitle: overallReadiness > 0 ? `${overallReadiness}% Verified Score` : 'Growth Analytics',
      icon: TrendingUp,
      route: '/app/analytics',
      status: overallReadiness > 0 ? 'Tracking' : 'Baseline',
      statusColor: overallReadiness > 0
        ? 'text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/30'
        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10',
      actionText: 'View Telemetry',
      color: 'text-cyan-600 dark:text-cyan-400',
      description: 'Track score progression velocity towards Tier-1 clearance.',
    },
  ];

  return (
    <div className="rounded-3xl bg-white dark:bg-gradient-to-b dark:from-[#0B1528]/95 dark:to-[#050811]/95 border border-slate-200/90 dark:border-[#0070AD]/30 p-6 sm:p-7 relative overflow-hidden shadow-sm dark:shadow-2xl backdrop-blur-md">
      {/* Decorative Glow Elements */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 bg-[#0070AD]/10 dark:bg-[#0070AD]/15 blur-3xl rounded-full" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-[#00C2FF]/10 blur-3xl rounded-full" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-200/10 relative z-10">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-lg bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/25 dark:border-[#00C2FF]/40 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shadow-xs dark:shadow-[0_0_12px_rgba(0,194,255,0.25)]">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#0070AD] dark:text-[#00C2FF]">
              Connected Intelligence Loop
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              Unified Engine Active
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            PlacementOS Preparation Pipeline
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Every diagnostic, practice drill, and reassessment session continuously feeds data into your personalized roadmap and company hiring clearance metrics.
          </p>
        </div>

      </div>

      {/* 6-Stage Continuous Pipeline Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 pt-6 relative z-10">
        {steps.map((st) => {
          const Icon = st.icon;
          return (
            <Link key={st.step} to={st.route} className="block group">
              <div className="h-full p-4 rounded-2xl bg-slate-50/90 hover:bg-sky-50/70 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] border border-slate-200/90 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#0070AD]/50 transition-all duration-200 flex flex-col justify-between gap-3 relative overflow-hidden group-hover:-translate-y-0.5 shadow-2xs dark:shadow-none">
                {/* Step Index Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                    PHASE {st.step}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${st.statusColor}`}>
                    {st.status}
                  </span>
                </div>

                {/* Icon & Titles */}
                <div>
                  <div className={`w-9 h-9 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 flex items-center justify-center ${st.color} mb-2.5 group-hover:scale-105 transition-transform shadow-2xs`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors leading-tight">
                    {st.title}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5 leading-snug line-clamp-1">
                    {st.subtitle}
                  </p>
                </div>

                {/* Description */}
                <p className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {st.description}
                </p>

                {/* Action Link Footer */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white">
                  <span className="text-[#0070AD] dark:text-[#00C2FF] font-semibold">{st.actionText}</span>
                  <ArrowRight className="w-3 h-3 text-[#0070AD] dark:text-[#00C2FF] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Dynamic Lifecycle Guidance Footer */}
      <div className="mt-5 p-3.5 rounded-2xl bg-sky-50/80 dark:bg-slate-900/90 border border-sky-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs relative z-10">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0" />
          <span className="text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">Next Recommended Action:</strong>{' '}
            {!hasAnyDiagnostic
              ? `Take the Round 1 Aptitude & Logic Diagnostic to establish your verified readiness score for ${targetCompany}.`
              : !hasCoding
              ? 'Complete the Round 2 Algorithmic Coding Challenge in the Monaco sandbox.'
              : !hasInterview
              ? 'Complete your AI Technical Mock Interview with STAR leadership scoring.'
              : 'Execute your Day 7 Recovery Assessment to measure your before-and-after skill growth.'}
          </span>
        </div>

        <Link
          to={!hasAnyDiagnostic ? '/app/aptitude/test' : !hasCoding ? '/app/coding' : !hasInterview ? '/app/interview' : '/app/reassessment'}
          className="text-[#0070AD] dark:text-[#00C2FF] hover:text-[#005a8c] dark:hover:text-white font-mono font-bold text-xs shrink-0 flex items-center gap-1 group"
        >
          <span>Continue Journey</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default IntelligenceEnginePipeline;
