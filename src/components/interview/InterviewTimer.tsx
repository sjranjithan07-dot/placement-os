import React, { useState, useEffect } from 'react';
import {
  Timer as TimerIcon,
} from 'lucide-react';

export interface InterviewTimerProps {
  recommendedSeconds?: number; // e.g. 120s for 2-minute answer
  onLimitExceeded?: () => void;
  isRunning?: boolean;
  className?: string;
}

export const InterviewTimer: React.FC<InterviewTimerProps> = ({
  recommendedSeconds = 120,
  onLimitExceeded,
  isRunning = true,
  className = '',
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev + 1 === recommendedSeconds) {
          onLimitExceeded?.();
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, recommendedSeconds, onLimitExceeded]);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const progressPercent = Math.min(100, (elapsedSeconds / recommendedSeconds) * 100);
  const isOvertime = elapsedSeconds > recommendedSeconds;

  return (
    <div className={`p-3.5 rounded-xl bg-[#0B0B0D] border border-[#222228] space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-[#8E8EA0]">
          <TimerIcon className="w-3.5 h-3.5 text-primary-400" />
          <span>Response Time</span>
        </div>

        <span
          className={`font-mono font-bold ${
            isOvertime ? 'text-rose-400 animate-pulse' : 'text-white'
          }`}
        >
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          <span className="text-[10px] text-[#636375] ml-1">/ {Math.floor(recommendedSeconds / 60)}m</span>
        </span>
      </div>

      <div className="w-full bg-[#16161B] h-1.5 rounded-full overflow-hidden border border-[#222228]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isOvertime ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-primary-500'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};

export default InterviewTimer;
