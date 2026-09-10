import React from 'react';
import Timer from './Timer';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Send, ShieldCheck } from 'lucide-react';

export interface AssessmentHeaderProps {
  title: string;
  category?: string;
  totalTimeSeconds: number;
  onTimeExpire?: () => void;
  onSubmitClick: () => void;
  progressPercentage?: number;
  className?: string;
}

export const AssessmentHeader: React.FC<AssessmentHeaderProps> = ({
  title,
  category = 'Technical Placement Test',
  totalTimeSeconds,
  onTimeExpire,
  onSubmitClick,
  progressPercentage = 45,
  className = '',
}) => {
  return (
    <header
      className={`
        bg-[#0B0B0D] border-b border-[#222228] px-4 md:px-6 py-3 flex items-center justify-between gap-4
        select-none z-20 ${className}
      `}
    >
      {/* Title & Section */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-[#16161B] border border-[#222228] flex items-center justify-center text-primary-400 shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white tracking-tight truncate">{title}</h2>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#8E8EA0] truncate">{category}</span>
            <span className="text-[#4B4B5A]">•</span>
            <span className="text-[11px] font-mono text-emerald-400">{progressPercentage}% Finished</span>
          </div>
        </div>
      </div>

      {/* Timer & Finish Test CTA */}
      <div className="flex items-center gap-3">
        <Timer initialSeconds={totalTimeSeconds} onTimeExpire={onTimeExpire} />

        <Button
          variant="primary"
          size="sm"
          rightIcon={<Send className="w-3.5 h-3.5" />}
          onClick={onSubmitClick}
        >
          Submit Test
        </Button>
      </div>
    </header>
  );
};

export default AssessmentHeader;
