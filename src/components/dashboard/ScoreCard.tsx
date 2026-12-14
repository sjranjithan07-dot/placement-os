import React from 'react';
import Card from '../ui/Card';
import ProgressRing from '../ui/ProgressRing';
import Badge from '../ui/Badge';
import {
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export interface ScoreCategory {
  name: string;
  score: number;
  weight?: string;
}

export interface ScoreCardProps {
  score: number;
  tier?: string;
  percentile?: number;
  breakdown?: ScoreCategory[];
  title?: string;
  className?: string;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({
  score,
  tier = 'Tier-1 Target Ready',
  percentile = 94,
  breakdown = [
    { name: 'DSA & Algorithms', score: 85 },
    { name: 'System Design & OS', score: 78 },
    { name: 'Aptitude & Reasoning', score: 92 },
    { name: 'ATS Resume Impact', score: 88 },
  ],
  title = 'AI Placement Readiness Index',
  className = '',
}) => {
  return (
    <Card variant="default" className={`os-score-container ${className}`}>
      {/* Subtle ambient gradient highlight */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-radial from-primary-500/10 via-transparent to-transparent -z-10 blur-2xl pointer-events-none" />

      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-white tracking-tight">{title}</span>
            <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
              Live AI Model
            </Badge>
          </div>
          <p className="text-xs text-[#8E8EA0]">
            Comprehensive candidate evaluation mapped against 120+ tech recruitment benchmarks.
          </p>
        </div>

        <Badge variant="success" size="sm" icon={<TrendingUp className="w-3 h-3" />}>
          Top {100 - percentile}%
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
        {/* Progress Ring */}
        <div className="shrink-0 flex flex-col items-center">
          <ProgressRing value={score} size={96} strokeWidth={8} variant="primary" glow />
          <span className="text-xs font-medium text-[#8E8EA0] mt-2">{tier}</span>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 w-full space-y-2.5">
          {breakdown.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#8E8EA0]">{item.name}</span>
                <span className="text-white font-mono font-medium">{item.score}/100</span>
              </div>
              <div className="w-full bg-[#16161B] h-1.5 rounded-full overflow-hidden border border-[#222228]">
                <div
                  className="h-full bg-gradient-to-r from-primary-600 to-primary-violet rounded-full transition-all duration-500"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default ScoreCard;
