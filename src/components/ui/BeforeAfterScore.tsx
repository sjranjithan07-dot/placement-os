import React from 'react';
import {
  ArrowRight,
} from 'lucide-react';
import ImprovementIndicator from './ImprovementIndicator';

export interface BeforeAfterScoreProps {
  label: string;
  initialScore: number;
  currentScore: number;
  delta?: number;
  category?: string;
  className?: string;
}

export const BeforeAfterScore: React.FC<BeforeAfterScoreProps> = ({
  label,
  initialScore,
  currentScore,
  delta,
  category,
  className = '',
}) => {
  const calculatedDelta = delta !== undefined ? delta : currentScore - initialScore;

  return (
    <div className={`flex items-center justify-between p-3.5 rounded-xl bg-[#0E0E14] border border-[#1F1F2C] hover:border-[#2C2C3E] transition-colors ${className}`}>
      <div className="space-y-0.5 min-w-0">
        <h4 className="text-xs font-semibold text-white truncate">{label}</h4>
        {category && <span className="text-[10px] text-[#636375] font-mono block">{category}</span>}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-[#8E8EA0]">{initialScore}</span>
          <ArrowRight className="w-3 h-3 text-[#636375]" />
          <span className="text-white font-bold">{currentScore}</span>
        </div>

        <ImprovementIndicator delta={calculatedDelta} suffix=" pts" size="sm" />
      </div>
    </div>
  );
};

export default BeforeAfterScore;
