import React from 'react';
import Card from '../ui/Card';
import {
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';

export interface StatCardProps {
  label: string;
  value: string | number;
  change?: number; // e.g. +12.5%
  changePeriod?: string; // e.g. 'vs last week'
  icon?: React.ReactNode;
  hint?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  changePeriod = 'this week',
  icon,
  className = '',
}) => {
  const isPositive = typeof change === 'number' && change > 0;
  const isNegative = typeof change === 'number' && change < 0;

  return (
    <Card variant="default" className={`p-4 ${className}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-[#8E8EA0] truncate">{label}</span>
        {icon && (
          <div className="w-7 h-7 rounded-lg bg-[#16161B] border border-[#222228] flex items-center justify-center text-[#8E8EA0] shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="text-2xl font-bold text-white tracking-tight font-sans">
        {value}
      </div>

      {typeof change === 'number' && (
        <div className="flex items-center gap-1 mt-2 text-xs">
          <span
            className={`inline-flex items-center font-medium ${
              isPositive ? 'text-emerald-400' : isNegative ? 'text-rose-400' : 'text-[#8E8EA0]'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : isNegative ? (
              <ArrowDownRight className="w-3.5 h-3.5" />
            ) : (
              <Minus className="w-3.5 h-3.5" />
            )}
            {Math.abs(change)}%
          </span>
          <span className="text-[#636375] truncate">{changePeriod}</span>
        </div>
      )}
    </Card>
  );
};

export default StatCard;
