import React, { useState, useEffect } from 'react';
import {
  Clock,
  AlertCircle,
} from 'lucide-react';

export interface TimerProps {
  initialSeconds: number; // e.g. 1800 for 30 mins
  warningThresholdSeconds?: number; // e.g. 300 for 5 mins
  onTimeExpire?: () => void;
  isPaused?: boolean;
  className?: string;
}

export const Timer: React.FC<TimerProps> = ({
  initialSeconds,
  warningThresholdSeconds = 300,
  onTimeExpire,
  isPaused = false,
  className = '',
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);

  useEffect(() => {
    if (isPaused || secondsRemaining <= 0) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, secondsRemaining, onTimeExpire]);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isLow = secondsRemaining <= warningThresholdSeconds;

  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div
      className={`
        inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold select-none transition-colors
        ${isLow
          ? 'bg-rose-950/40 border-rose-600/50 text-rose-400 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.3)]'
          : 'bg-[#111114] border-[#222228] text-white'
        }
        ${className}
      `}
    >
      {isLow ? (
        <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
      ) : (
        <Clock className="w-3.5 h-3.5 text-primary-400" />
      )}
      <span>{formattedTime}</span>
    </div>
  );
};

export default Timer;
