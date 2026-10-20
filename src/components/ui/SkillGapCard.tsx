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
  const evidenceList = Array.isArray(gap.evidence) ? gap.evidence : [];
  const practiceTopicsList = Array.isArray(gap.practiceTopics) ? gap.practiceTopics : [];
  const currentScore = gap.currentScore ?? 0;
  const targetScore = gap.targetScore ?? 80;
  const gapScore = gap.gap ?? Math.max(0, targetScore - currentScore);

  return (
    <Card
      variant="default"
      className={`p-6 border-l-4 ${
        isHigh
          ? 'border-l-rose-500 bg-white/95 dark:bg-[#0B1528]/85'
          : 'border-l-amber-500 bg-white/95 dark:bg-[#0B1528]/85'
      } space-y-4 shadow-sm dark:shadow-md ${className}`}
    >
      {/* Gap Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {index !== undefined && (
              <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center">
                0{index + 1}
              </span>
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{gap.skillName}</h3>
            <Badge variant={isHigh ? 'danger' : 'warning'} size="xs">
              {gap.priority || 'Medium'} Priority
            </Badge>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-[#94A3B8] font-mono block">Domain: {gap.category || 'Core'}</span>
        </div>

        {/* Numerical Gap Score Indicator */}
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#070D18] px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 shrink-0">
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#94A3B8] block">Current</span>
            <span className="text-sm font-extrabold font-mono text-amber-600 dark:text-amber-300">{currentScore}</span>
          </div>
          <span className="text-slate-400 dark:text-slate-500 font-mono">→</span>
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#94A3B8] block">Target</span>
            <span className="text-sm font-extrabold font-mono text-emerald-600 dark:text-emerald-400">{targetScore}</span>
          </div>
          <div className="h-6 w-px bg-slate-200 dark:bg-white/10" />
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono text-rose-600 dark:text-rose-400 font-bold block">Gap</span>
            <span className="text-sm font-extrabold font-mono text-rose-600 dark:text-rose-400">-{gapScore}</span>
          </div>
        </div>
      </div>

      {/* Evidence Bullets */}
      {evidenceList.length > 0 && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2">
          <span className="text-[10px] uppercase font-mono tracking-wider text-[#0070AD] dark:text-[#00C2FF] font-bold block">
            Diagnostic Evidence & Observations:
          </span>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {evidenceList.map((ev, eIdx) => (
              <li key={eIdx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400 mt-1.5 shrink-0" />
                <span>{ev}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendation & Practice Topics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-8 space-y-2">
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Recommendation:</strong> {gap.recommendation || 'Continue targeted practice.'}
          </p>

          {practiceTopicsList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase mr-1">Practice Areas:</span>
              {practiceTopicsList.map((topic, tIdx) => (
                <span
                  key={tIdx}
                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-[11px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-medium"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-4 flex justify-end">
          <Link to={gap.practiceRoute || '/app/practice'} className="w-full sm:w-auto">
            <Button variant="primary" size="sm" className="w-full justify-center" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              {gap.practiceCta || 'Start Practice'}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default SkillGapCard;
