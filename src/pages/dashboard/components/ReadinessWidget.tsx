import React from 'react';
import Card from '../../../components/ui/Card';

interface ReadinessWidgetProps {
  readiness: number;
}

export const ReadinessWidget: React.FC<ReadinessWidgetProps> = ({ readiness }) => {
  const isExcellent = readiness >= 80;
  const isGood = readiness >= 60;
  const strokeColor = isExcellent ? '#10B981' : isGood ? '#6366F1' : '#F59E0B';
  const label = isExcellent ? 'Tier-1 Ready 🎯' : isGood ? 'Making Good Progress' : 'Keep Practicing!';

  return (
    <Card variant="ai" className="lg:col-span-4 p-8 flex flex-col items-center justify-center space-y-5 border-primary-500/30 text-center relative overflow-hidden group hover:border-primary-500/50 transition-colors dashboard-card">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-radial from-primary-500/10 via-transparent to-transparent opacity-50 pointer-events-none group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <defs>
            <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isExcellent ? '#34D399' : isGood ? '#818CF8' : '#FBBF24'} />
              <stop offset="100%" stopColor={strokeColor} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <circle cx="60" cy="60" r="52" fill="none" stroke="#12121A" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="52" fill="none"
            stroke="url(#score-gradient)"
            strokeWidth="8"
            strokeDasharray={`${(readiness / 100) * 326.7} 326.7`}
            strokeLinecap="round"
            filter="url(#glow)"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-white tracking-tighter">{readiness}</span>
          <span className="text-[10px] font-mono font-semibold text-[#8E8EA0] uppercase mt-1 tracking-wider">Index</span>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-bold text-white tracking-tight">Overall Readiness</h4>
        <p className="text-xs text-primary-300 font-medium mt-1">
          {label}
        </p>
      </div>
    </Card>
  );
};
