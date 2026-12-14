import React from 'react';
import Card from '../ui/Card';
import {
  Check,
  Lock,
  ChevronRight,
} from 'lucide-react';

export type JourneyStatus = 'completed' | 'current' | 'locked';

export interface JourneyCardProps {
  stepNumber: number;
  title: string;
  category: string;
  duration: string;
  status?: JourneyStatus;
  score?: number;
  onClick?: () => void;
  className?: string;
}

export const JourneyCard: React.FC<JourneyCardProps> = ({
  stepNumber,
  title,
  category,
  duration,
  status = 'current',
  score,
  onClick,
  className = '',
}) => {
  const isCompleted = status === 'completed';
  const isCurrent = status === 'current';
  const isLocked = status === 'locked';

  return (
    <Card
      variant={isLocked ? 'subtle' : 'interactive'}
      onClick={!isLocked ? onClick : undefined}
      className={`
        flex items-center justify-between p-4 transition-all
        ${isCurrent ? 'border-primary-500/50 shadow-glow-primary bg-[#13131A]' : ''}
        ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Step Indicator Avatar */}
        <div
          className={`
            w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border
            ${isCompleted ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400' : ''}
            ${isCurrent ? 'bg-primary-600/30 border-primary-500 text-white shadow-glow-primary' : ''}
            ${isLocked ? 'bg-[#16161B] border-[#222228] text-[#636375]' : ''}
          `}
        >
          {isCompleted ? <Check className="w-4 h-4" /> : isLocked ? <Lock className="w-3.5 h-3.5" /> : stepNumber}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#8E8EA0] uppercase tracking-wider">{category}</span>
            {typeof score === 'number' && (
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded">
                {score}% Scored
              </span>
            )}
          </div>
          <h4 className="text-sm font-medium text-white truncate">{title}</h4>
          <span className="text-[11px] text-[#636375]">{duration}</span>
        </div>
      </div>

      <div className="shrink-0 ml-4">
        {!isLocked && <ChevronRight className="w-4 h-4 text-[#8E8EA0]" />}
      </div>
    </Card>
  );
};

export default JourneyCard;
