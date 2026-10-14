import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, ArrowRight, Sparkles, Brain, Award } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import SkillLevel from '../ui/SkillLevel';
import ProgressBar from '../ui/ProgressBar';
import { MockEvaluationResult } from '../../services/interviewService';

export interface InterviewEvaluationProps {
  evaluation: MockEvaluationResult;
  onNext: () => void;
  isLastQuestion?: boolean;
  className?: string;
}

export const InterviewEvaluation: React.FC<InterviewEvaluationProps> = ({
  evaluation,
  onNext,
  isLastQuestion = false,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        variant="default"
        className={`p-6 sm:p-7 space-y-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/90 border-emerald-300 dark:border-emerald-500/30 backdrop-blur-md shadow-md dark:shadow-2xl transition-all ${className}`}
      >
        {/* Header Evaluation Score */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
                Evaluation Complete
              </Badge>
              <SkillLevel level={evaluation.qualitativeLevel} size="xs" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              AI Interviewer Rubric Critique
            </h3>
          </div>

          <div className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 shrink-0 shadow-sm">
            <span className="text-xs font-mono font-medium text-emerald-800 dark:text-emerald-300">Question Score:</span>
            <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
              {evaluation.overallScore} <span className="text-xs font-normal text-emerald-700/70 dark:text-emerald-400/70">/ 100</span>
            </span>
          </div>
        </div>

        {/* 3 Metric Progress Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-400">Answer Depth</span>
              <span className="font-bold text-slate-900 dark:text-white">{evaluation.depthScore}%</span>
            </div>
            <ProgressBar value={evaluation.depthScore} variant="success" size="xs" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-400">STAR Structure</span>
              <span className="font-bold text-slate-900 dark:text-white">{evaluation.structureScore}%</span>
            </div>
            <ProgressBar value={evaluation.structureScore} variant="electric" size="xs" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 dark:text-slate-400">Clarity & Framing</span>
              <span className="font-bold text-slate-900 dark:text-white">{evaluation.clarityScore}%</span>
            </div>
            <ProgressBar value={evaluation.clarityScore} variant="warning" size="xs" />
          </div>
        </div>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Strengths */}
          <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 space-y-2.5">
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Observed Strengths:
            </span>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {evaluation.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span className="leading-relaxed">{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Improvements */}
          <div className="p-4 sm:p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 space-y-2.5">
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Areas for Next Attempt:
            </span>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {evaluation.improvements.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span className="leading-relaxed">{imp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ideal Answer Snippet Recommendation */}
        <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-2">
          <span className="text-[10px] uppercase font-mono tracking-wider text-[#0070AD] dark:text-[#00C2FF] font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            High-Scoring Tier-1 Benchmark Answer:
          </span>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-white dark:bg-black/30 p-3.5 rounded-lg border border-slate-200/60 dark:border-white/10">
            "{evaluation.suggestedAnswerSnippet}"
          </p>
        </div>

        {/* Bottom CTA */}
        <div className="pt-2 flex justify-end">
          <Button
            variant="primary"
            size="md"
            onClick={onNext}
            className="shadow-md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {isLastQuestion ? 'Complete Interview & View Summary' : 'Next Interview Question'}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export default InterviewEvaluation;
