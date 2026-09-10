import React from 'react';
import Card from '../ui/Card';
import ProgressRing from '../ui/ProgressRing';
import Badge from '../ui/Badge';
import { Award, CheckCircle, Target } from 'lucide-react';

export interface ScoreDimension {
  dimension: string;
  score: number; // 0-100
  notes: string;
}

export interface InterviewScoreProps {
  overallScore: number; // 0-100
  recommendation: 'Strong Hire' | 'Hire' | 'Borderline' | 'Needs Preparation';
  dimensions?: ScoreDimension[];
  className?: string;
}

export const InterviewScore: React.FC<InterviewScoreProps> = ({
  overallScore,
  recommendation = 'Strong Hire',
  dimensions = [
    { dimension: 'Technical Depth & Architecture', score: 88, notes: 'Clear understanding of indexing & replication.' },
    { dimension: 'Structured Communication (STAR)', score: 92, notes: 'Precise results-driven explanations.' },
    { dimension: 'Confidence & Demeanor', score: 85, notes: 'Kept consistent composure through hard follow-ups.' },
    { dimension: 'Problem Deconstruction', score: 90, notes: 'Clarified constraints before writing solution.' },
  ],
  className = '',
}) => {
  const isHire = recommendation === 'Strong Hire' || recommendation === 'Hire';

  return (
    <Card variant="default" className={`p-6 space-y-6 ${className}`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-[#222228] pb-6">
        <div className="flex items-center gap-4">
          <ProgressRing value={overallScore} size={88} strokeWidth={8} variant="primary" glow />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-semibold text-white tracking-tight">Mock Evaluation Final</h3>
              <Badge variant={isHire ? 'success' : 'warning'} size="sm">
                {recommendation}
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0]">
              Candidate demonstrates top-percentile behavioral and system-level interview readiness.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-800/40 px-3 py-1.5 rounded-lg shrink-0">
          <Award className="w-4 h-4" />
          <span>Verdict: Tier-1 Cleared</span>
        </div>
      </div>

      {/* Dimensions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dimensions.map((dim, idx) => (
          <div key={idx} className="p-3.5 rounded-xl bg-[#0B0B0D] border border-[#222228] space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">{dim.dimension}</span>
              <span className="font-mono font-bold text-primary-300">{dim.score}/100</span>
            </div>
            <p className="text-[11px] text-[#8E8EA0] leading-relaxed">{dim.notes}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default InterviewScore;
