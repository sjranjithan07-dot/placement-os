import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  ArrowRight,
} from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';

export interface NextActionCardProps {
  badgeText?: string;
  badgeVariant?: 'warning' | 'primary' | 'ai';
  title: string;
  description: string;
  whyReasons: string[];
  durationText?: string;
  modeText?: string;
  primaryActionText: string;
  primaryActionRoute: string;
  secondaryActionText?: string;
  secondaryActionRoute?: string;
  className?: string;
}

export const NextActionCard: React.FC<NextActionCardProps> = ({
  badgeText = 'Highest Preparation ROI',
  badgeVariant = 'warning',
  title,
  description,
  whyReasons,
  durationText = '15 mins',
  modeText = 'Text mode available',
  primaryActionText,
  primaryActionRoute,
  secondaryActionText,
  secondaryActionRoute,
  className = '',
}) => {
  return (
    <Card
      variant="ai"
      className={`p-6 border-l-4 border-l-primary-500 bg-gradient-to-r from-[#12121C] via-[#0E0E16] to-[#0A0A0E] shadow-glow-primary flex flex-col justify-between space-y-4 ${className}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] font-mono font-bold text-primary-300 tracking-wider flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            RECOMMENDED NEXT STEP
          </span>
          <Badge variant={badgeVariant} size="xs">
            {badgeText}
          </Badge>
        </div>

        <div>
          <h3 className="text-lg md:text-xl font-extrabold text-white tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-[#8E8EA0] leading-relaxed mt-1">
            {description}
          </p>
        </div>

        {/* Specific Why Breakdown */}
        {whyReasons.length > 0 && (
          <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A24] space-y-1.5 text-xs">
            <span className="text-[10px] uppercase font-mono text-[#636375] font-bold block">
              Why this is recommended:
            </span>
            <ul className="space-y-1 text-[#8E8EA0] text-[11px]">
              {whyReasons.map((reason, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[#1C1C28] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 text-xs text-[#8E8EA0]">
          {durationText && (
            <>
              <span>Estimated duration:</span>
              <span className="font-mono text-white font-semibold">{durationText}</span>
            </>
          )}
          {durationText && modeText && <span className="text-[#636375]">•</span>}
          {modeText && <span className="text-emerald-400 font-medium">{modeText}</span>}
        </div>

        <div className="flex items-center gap-2">
          {secondaryActionText && secondaryActionRoute && (
            <Link to={secondaryActionRoute}>
              <Button variant="ghost" size="xs">
                {secondaryActionText}
              </Button>
            </Link>
          )}
          <Link to={primaryActionRoute}>
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              {primaryActionText}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default NextActionCard;
