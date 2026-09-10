import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock, Clock, ArrowRight, Play } from 'lucide-react';
import Badge from './Badge';
import Button from './Button';
import { DailyPlanItem } from '../../services/roadmapService';

export interface RoadmapCardProps {
  day: DailyPlanItem;
  onToggleStatus?: (dayNumber: number) => void;
  className?: string;
}

export const RoadmapCard: React.FC<RoadmapCardProps> = ({
  day,
  onToggleStatus,
  className = '',
}) => {
  const isCompleted = day.status === 'completed';
  const isActive = day.status === 'active';
  const isLocked = day.status === 'locked';

  return (
    <div
      className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        isCompleted
          ? 'bg-[#0A100C] border-emerald-900/40'
          : isActive
          ? 'bg-[#12121D] border-primary-500/60 shadow-glow-primary'
          : 'bg-[#09090C] border-[#1C1C24] opacity-70'
      } ${className}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {/* Status Toggle or Indicator */}
        <button
          type="button"
          disabled={isLocked}
          onClick={() => onToggleStatus && onToggleStatus(day.dayNumber)}
          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
            isCompleted
              ? 'bg-emerald-600 border-emerald-400 text-white'
              : isActive
              ? 'bg-[#1E1E2E] border-primary-400 text-primary-400 hover:bg-primary-600 hover:text-white'
              : 'bg-[#121216] border-[#222228] text-[#4B4B5A] cursor-not-allowed'
          }`}
          title={isCompleted ? 'Mark Active' : isActive ? 'Mark Completed' : 'Locked'}
          aria-label={`Day ${day.dayNumber} status: ${day.status}`}
        >
          {isCompleted ? (
            <Check className="w-4 h-4" />
          ) : isActive ? (
            <span className="text-xs font-mono font-bold">→</span>
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
        </button>

        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-bold text-[#8E8EA0]">
              DAY {day.dayNumber}
            </span>
            <span className="text-[#4B4B5A]">•</span>
            <h4 className="text-sm font-bold text-white truncate">{day.title}</h4>
            <Badge
              variant={isCompleted ? 'success' : isActive ? 'primary' : 'outline'}
              size="xs"
            >
              {isCompleted
                ? `Day ${day.dayNumber} ✓`
                : isActive
                ? `Day ${day.dayNumber} → Active`
                : `Day ${day.dayNumber} Locked`}
            </Badge>
            <Badge variant="subtle" size="xs">
              {day.category}
            </Badge>
          </div>

          <p className="text-xs text-[#8E8EA0] leading-relaxed">{day.description}</p>
        </div>
      </div>

      {/* Right Action & Duration */}
      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1C1C24]">
        <div className="flex items-center gap-1.5 text-xs text-[#636375] font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{day.durationMinutes}m</span>
        </div>

        {isLocked ? (
          <Button variant="secondary" size="xs" disabled>
            Locked
          </Button>
        ) : (
          <Link to={day.practiceRoute}>
            <Button
              variant={isActive ? 'primary' : 'secondary'}
              size="xs"
              rightIcon={<ArrowRight className="w-3 h-3" />}
            >
              {isCompleted ? 'Review' : 'Start'}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default RoadmapCard;
