import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { EvidenceItem } from '../../types/skills';
import Badge from './Badge';

export interface EvidenceBreakdownProps {
  title?: string;
  subtitle?: string;
  items: EvidenceItem[];
  recommendation?: string;
  className?: string;
}

export const EvidenceBreakdown: React.FC<EvidenceBreakdownProps> = ({
  title = 'Score Calculation & Evidence',
  subtitle = 'Objective criteria extracted from your latest assessment diagnostics.',
  items,
  recommendation,
  className = '',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {(title || subtitle) && (
        <div className="space-y-1">
          {title && <h4 className="text-sm font-bold text-white tracking-tight">{title}</h4>}
          {subtitle && <p className="text-xs text-[#8E8EA0]">{subtitle}</p>}
        </div>
      )}

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const isGood = item.status === 'good';
          const isModerate = item.status === 'moderate';

          return (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[#09090D] border border-[#1C1C24] flex items-start gap-3 text-xs"
            >
              <div className="mt-0.5 shrink-0">
                {isGood ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : isModerate ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400" />
                )}
              </div>

              <div className="space-y-0.5 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate">{item.label}</span>
                  <Badge
                    variant={isGood ? 'success' : isModerate ? 'warning' : 'danger'}
                    size="xs"
                  >
                    {isGood ? 'Good' : isModerate ? 'Moderate' : 'Needs Improvement'}
                  </Badge>
                </div>
                <p className="text-[11px] text-[#8E8EA0] leading-relaxed">{item.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      {recommendation && (
        <div className="p-3.5 rounded-xl bg-primary-950/30 border border-primary-800/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary-300">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>AI Recommendation</span>
          </div>
          <p className="text-xs text-[#C5C5D8] leading-relaxed">{recommendation}</p>
        </div>
      )}
    </div>
  );
};

export default EvidenceBreakdown;
