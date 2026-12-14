import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

export type InsightSeverity = 'critical' | 'improvement' | 'strength' | 'tip';

export interface AIInsightProps {
  title: string;
  description: string;
  type?: InsightSeverity;
  metricImpact?: string; // e.g. "+15% Readiness Boost"
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const severityConfig: Record<InsightSeverity, { icon: React.ReactNode; badgeVariant: 'warning' | 'primary' | 'success' | 'ai'; label: string }> = {
  critical: {
    icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    badgeVariant: 'warning',
    label: 'Focus Priority',
  },
  improvement: {
    icon: <Lightbulb className="w-4 h-4 text-primary-400" />,
    badgeVariant: 'primary',
    label: 'Optimization Area',
  },
  strength: {
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    badgeVariant: 'success',
    label: 'Verified Competency',
  },
  tip: {
    icon: <Sparkles className="w-4 h-4 text-primary-300" />,
    badgeVariant: 'ai',
    label: 'AI Recommendation',
  },
};

export const AIInsight: React.FC<AIInsightProps> = ({
  title,
  description,
  type = 'tip',
  metricImpact = '+12% Target Probability',
  actionLabel = 'Start Recommended Drill',
  onAction,
  className = '',
}) => {
  const config = severityConfig[type];

  return (
    <Card variant="ai" className={`border-l-2 border-l-primary-500 p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2">
          {config.icon}
          <h4 className="text-sm font-semibold text-white tracking-tight">{title}</h4>
        </div>

        <Badge variant={config.badgeVariant} size="sm">
          {config.label}
        </Badge>
      </div>

      <p className="text-xs text-[#8E8EA0] leading-relaxed mb-4">
        {description}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-[#1F1F2C] flex-wrap gap-2">
        <span className="text-xs font-mono font-medium text-primary-300 bg-primary-950/50 px-2 py-0.5 rounded border border-primary-800/40">
          {metricImpact}
        </span>

        {actionLabel && (
          <Button variant="ai" size="xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />} onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    </Card>
  );
};

export default AIInsight;
