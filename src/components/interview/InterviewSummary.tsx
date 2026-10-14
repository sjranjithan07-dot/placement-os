import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, ArrowRight, RotateCcw, AlertTriangle, CheckCircle2, Zap, Trophy } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export interface InterviewSummaryProps {
  overallScore: number;
  totalQuestions: number;
  biggestGapTitle?: string;
  nextStepTitle?: string;
  onRetake?: () => void;
  className?: string;
}

export const InterviewSummary: React.FC<InterviewSummaryProps> = ({
  overallScore = 72,
  totalQuestions = 5,
  biggestGapTitle = 'STAR Framework & Quantified Business Results',
  nextStepTitle = 'Practice 15-min STAR behavioral exercises on team conflict',
  onRetake,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`max-w-3xl mx-auto space-y-6 ${className}`}
    >
      <Card
        variant="default"
        className="p-6 sm:p-10 space-y-7 rounded-2xl bg-white/95 dark:bg-[#0B1528]/90 border-slate-200/90 dark:border-white/10 backdrop-blur-md shadow-sm dark:shadow-2xl transition-all"
      >
        {/* Score Header */}
        <div className="text-center space-y-3">
          <Badge variant="ai" size="sm" className="mx-auto" icon={<Trophy className="w-3.5 h-3.5" />}>
            Session Complete • Performance Breakdown
          </Badge>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            YOUR OVERALL INTERVIEW SCORE
          </h2>

          <div className="py-3 flex items-center justify-center">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-[#0070AD]/15 to-[#00C2FF]/20 border-2 border-[#0070AD] dark:border-[#00C2FF] flex flex-col items-center justify-center shadow-lg dark:shadow-[0_0_30px_rgba(0,194,255,0.2)]">
              <span className="text-5xl font-black font-mono text-[#0070AD] dark:text-[#00C2FF]">
                {overallScore}
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
                out of 100
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            Evaluated across {totalQuestions} technical and behavioral questions calibrated against Google L4/L5 rubric standards.
          </p>
        </div>

        {/* Identified Gap Box */}
        <div className="p-4 sm:p-5 rounded-xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              PRIORITY GROWTH OPPORTUNITY
            </span>
            <Badge variant="warning" size="xs">Needs Improvement</Badge>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{biggestGapTitle}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Your technical choices were sound, but explanations lacked quantified business outcomes (e.g. latency numbers, throughput scaling, or resource % savings).
          </p>
        </div>

        {/* Next Step Action Box */}
        <div className="p-4 sm:p-5 rounded-xl bg-sky-50/80 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-mono font-bold text-[#0070AD] dark:text-[#00C2FF] flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              RECOMMENDED NEXT STEP
            </span>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/50">
              +6 Pts Potential
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-900 dark:text-white font-medium leading-relaxed">
            {nextStepTitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/app/practice/interview">
              <Button variant="primary" size="sm" className="shadow-md" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Start Recommended Practice
              </Button>
            </Link>

            <Link to="/app/reassessment">
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                Take Reassessment
              </Button>
            </Link>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <Link to="/app/dashboard">
            <Button variant="ghost" size="sm">
              Return to Placement Dashboard
            </Button>
          </Link>

          {onRetake && (
            <Button variant="secondary" size="sm" onClick={onRetake} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
              Retake Interview Round
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default InterviewSummary;
