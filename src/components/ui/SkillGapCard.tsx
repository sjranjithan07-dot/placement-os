import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { SkillGap } from '../../types/skills';

export interface SkillGapCardProps {
  gap: SkillGap;
  index?: number;
  className?: string;
}

export const SkillGapCard: React.FC<SkillGapCardProps> = ({ gap, index, className = '' }) => {
  const isHigh = gap.priority === 'High';

  return (
    <Card
      variant={isHigh ? 'ai' : 'default'}
      className={`p-6 border-l-4 ${
        isHigh ? 'border-l-red-500 bg-gradient-to-r from-[#121014] to-[#0D0D12]' : 'border-l-amber-500'
      } space-y-4 ${className}`}
    >
      {/* Gap Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {index !== undefined && (
              <span className="w-6 h-6 rounded-md bg-[#161620] border border-[#242432] text-xs font-mono font-bold text-primary-400 flex items-center justify-center">
                0{index + 1}
              </span>
            )}
            <h3 className="text-base font-bold text-white tracking-tight">{gap.skillName}</h3>
            <Badge variant={isHigh ? 'danger' : 'warning'} size="xs">
              {gap.priority} Priority
            </Badge>
          </div>
          <span className="text-[11px] text-[#636375] font-mono block">Domain: {gap.category}</span>
        </div>

        {/* Numerical Gap Score Indicator */}
        <div className="flex items-center gap-4 bg-[#09090D] px-4 py-2 rounded-xl border border-[#1C1C24] shrink-0">
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-[#8E8EA0] block">Current</span>
            <span className="text-sm font-extrabold font-mono text-amber-300">{gap.currentScore}</span>
          </div>
          <span className="text-[#636375] font-mono">→</span>
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-[#8E8EA0] block">Target</span>
            <span className="text-sm font-extrabold font-mono text-emerald-400">{gap.targetScore}</span>
          </div>
          <div className="h-6 w-px bg-[#1F1F2C]" />
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-red-400 font-bold block">Gap</span>
            <span className="text-sm font-extrabold font-mono text-red-400">-{gap.gap}</span>
          </div>
        </div>
      </div>

      {/* Evidence Bullets */}
      <div className="p-4 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-2">
        <span className="text-[10px] uppercase font-mono tracking-wider text-primary-400 font-bold block">
          Diagnostic Evidence & Observations:
        </span>
        <ul className="space-y-1.5 text-xs text-[#8E8EA0]">
          {gap.evidence.map((ev, eIdx) => (
            <li key={eIdx} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
              <span>{ev}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendation & Practice Topics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-8 space-y-2">
          <p className="text-xs text-[#C5C5D8] leading-relaxed">
            <strong className="text-white">Recommendation:</strong> {gap.recommendation}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-mono text-[#636375] uppercase mr-1">Practice Areas:</span>
            {gap.practiceTopics.map((topic, tIdx) => (
              <span
                key={tIdx}
                className="px-2 py-0.5 rounded-md bg-[#161622] border border-[#252538] text-[11px] font-mono text-primary-300"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 flex justify-end">
          <Link to={gap.practiceRoute} className="w-full sm:w-auto">
            <Button variant="primary" size="sm" className="w-full justify-center" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              {gap.practiceCta}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default SkillGapCard;
