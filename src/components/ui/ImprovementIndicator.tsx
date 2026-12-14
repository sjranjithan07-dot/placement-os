import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  Minus,
} from 'lucide-react';

export interface ImprovementIndicatorProps {
  delta: number;
  suffix?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ImprovementIndicator: React.FC<ImprovementIndicatorProps> = ({
  delta,
  suffix = '%',
  size = 'sm',
  className = '',
}) => {
  const isPositive = delta > 0;
  const isNeutral = delta === 0;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5 font-bold',
  }[size];

  if (isNeutral) {
    return (
      <span className={`inline-flex items-center gap-1 font-mono rounded-md bg-[#1C1C24] text-[#8E8EA0] border border-[#2A2A36] ${sizeClasses} ${className}`}>
        <Minus className="w-3 h-3" />
        <span>0{suffix}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-medium rounded-md border ${
        isPositive
          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
          : 'bg-red-950/40 text-red-400 border-red-800/40'
      } ${sizeClasses} ${className}`}
    >
      {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
      <span>
        {isPositive ? `+${delta}` : delta}
        {suffix}
      </span>
    </span>
  );
};

export default ImprovementIndicator;
