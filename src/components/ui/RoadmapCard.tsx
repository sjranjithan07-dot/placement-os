import React from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Lock,
  Clock,
  ArrowRight,
} from 'lucide-react';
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
          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-500/30 text-slate-900 dark:text-white'
          : isActive
          ? 'bg-white dark:bg-[#0B1528]/90 border-[#0070AD]/40 dark:border-[#00C2FF]/50 shadow-md dark:shadow-[0_0_15px_rgba(0,194,255,0.18)] text-slate-900 dark:text-white'
          : 'bg-slate-50/80 dark:bg-[#070D18]/80 border-slate-200 dark:border-white/[0.08] opacity-85 text-slate-700 dark:text-slate-300'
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
              ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border-[#0070AD] dark:border-[#00C2FF] text-[#0070AD] dark:text-[#00C2FF] hover:bg-[#0070AD] hover:text-white'
              : 'bg-slate-100 dark:bg-[#070D18] border-slate-300 dark:border-white/10 text-slate-400 dark:text-slate-500 cursor-not-allowed'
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
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-[#94A3B8]">
              DAY {day.dayNumber}
            </span>
            <span className="text-slate-300 dark:text-white/20">•</span>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{day.title}</h4>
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

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{day.description}</p>
        </div>
      </div>

      {/* Right Action & Duration */}
      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#94A3B8] font-mono">
          <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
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
