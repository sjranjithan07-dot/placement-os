import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
} from 'lucide-react';
import ProgressBar from '../ui/ProgressBar';

export interface InterviewProgressProps {
  currentIndex: number;
  totalQuestions: number;
  category: string;
  timeRemainingSeconds: number;
  className?: string;
}

export const InterviewProgress: React.FC<InterviewProgressProps> = ({
  currentIndex,
  totalQuestions,
  category,
  timeRemainingSeconds,
  className = '',
}) => {
  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 backdrop-blur-md shadow-sm dark:shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${className}`}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-[#0070AD] dark:text-[#00C2FF] uppercase tracking-wider">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{category} Round</span>
        </div>
        <div className="w-52 sm:w-72">
          <ProgressBar value={progressPercent} variant="electric" size="xs" />
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-300 shrink-0">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10">
          <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
          <span>Remaining:</span>
          <strong className="text-slate-900 dark:text-white font-bold">{timeFormatted}</strong>
          <span className="relative flex h-2 w-2 ml-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default InterviewProgress;
