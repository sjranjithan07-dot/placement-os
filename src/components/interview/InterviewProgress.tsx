import React from 'react';
import { Clock } from 'lucide-react';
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
    <div className={`p-4 rounded-xl bg-[#0C0C10] border border-[#1E1E28] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary-400 uppercase">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span className="text-[#636375]">•</span>
          <span className="text-xs font-bold text-white">{category} Round</span>
        </div>
        <div className="w-48 sm:w-64">
          <ProgressBar value={progressPercent} variant="electric" size="xs" />
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-mono text-[#8E8EA0] shrink-0">
        <Clock className="w-4 h-4 text-primary-400" />
        <span>Time Remaining: <strong className="text-white">{timeFormatted}</strong></span>
      </div>
    </div>
  );
};

export default InterviewProgress;
