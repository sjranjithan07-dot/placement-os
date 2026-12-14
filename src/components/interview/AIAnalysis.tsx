import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import {
  Sparkles,
  Gauge,
  Mic,
  Eye,
  Zap,
} from 'lucide-react';

export interface AIAnalysisMetric {
  label: string;
  value: string;
  score: number; // 0 to 100
  status: 'optimal' | 'moderate' | 'needs_work';
  icon: React.ReactNode;
}

export interface AIAnalysisProps {
  metrics?: AIAnalysisMetric[];
  feedbackSummary?: string;
  fillerWordCount?: number;
  className?: string;
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({
  metrics = [
    { label: 'Speaking Pace', value: '135 wpm (Optimal)', score: 92, status: 'optimal', icon: <Gauge className="w-3.5 h-3.5" /> },
    { label: 'Confidence & Pitch', value: 'High Modulation', score: 86, status: 'optimal', icon: <Mic className="w-3.5 h-3.5" /> },
    { label: 'Eye Contact & Posture', value: '88% Screen Focus', score: 88, status: 'optimal', icon: <Eye className="w-3.5 h-3.5" /> },
    { label: 'Technical Depth (STAR)', value: 'Strong Situation/Action', score: 79, status: 'moderate', icon: <Zap className="w-3.5 h-3.5" /> },
  ],
  feedbackSummary = 'Strong articulation of trade-offs. Reduced filler words by 40% compared to previous baseline.',
  fillerWordCount = 3,
  className = '',
}) => {
  return (
    <Card variant="ai" className={`p-4 space-y-3.5 ${className}`}>
      <div className="flex items-center justify-between border-b border-[#1F1F2C] pb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary-300" />
          <h4 className="text-xs font-semibold text-white tracking-tight">Real-time AI Speech Diagnostics</h4>
        </div>

        <Badge variant="ai" size="sm">
          {fillerWordCount} Fillers Detected
        </Badge>
      </div>

      {/* Metrics List */}
      <div className="space-y-2.5">
        {metrics.map((m, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[#8E8EA0]">
                {m.icon}
                {m.label}
              </span>
              <span className="text-white font-medium font-mono text-[11px]">{m.value}</span>
            </div>

            <div className="w-full bg-[#08080A] h-1.5 rounded-full overflow-hidden border border-[#1C1C24]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  m.score >= 80 ? 'bg-emerald-400' : m.score >= 60 ? 'bg-amber-400' : 'bg-rose-400'
                }`}
                style={{ width: `${m.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 text-xs text-[#8E8EA0] border-t border-[#1F1F2C] leading-relaxed">
        <strong className="text-primary-300">AI Observation:</strong> {feedbackSummary}
      </div>
    </Card>
  );
};

export default AIAnalysis;
