import React, { useState } from 'react';
import Card from './Card';
import SkillLevel from './SkillLevel';
import Button from './Button';
import Modal from './Modal';
import EvidenceBreakdown from './EvidenceBreakdown';
import { QualitativeLevel, EvidenceItem } from '../../types/skills';
import { Info, ChevronRight, TrendingUp } from 'lucide-react';
import AnimatedScore from '../animation/AnimatedScore';

export interface ScoreCardProps {
  title: string;
  score: number;
  level: QualitativeLevel;
  benchmarkScore?: number;
  subtitle?: string;
  category?: string;
  evidence: EvidenceItem[];
  recommendation?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({
  title,
  score,
  level,
  benchmarkScore = 80,
  subtitle,
  category,
  evidence,
  recommendation,
  icon,
  className = '',
}) => {
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);

  return (
    <>
      <Card variant="interactive" className={`p-5 flex flex-col justify-between space-y-4 ${className}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <div className="w-9 h-9 rounded-lg bg-[#16161B] border border-[#222228] flex items-center justify-center text-primary-400 shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white truncate">{title}</h4>
              {category && <span className="text-[10px] text-[#636375] uppercase tracking-wider font-mono block">{category}</span>}
            </div>
          </div>

          <SkillLevel level={level} size="xs" />
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
              <AnimatedScore value={score} suffix="%" duration={1.2} />
            </span>
            {benchmarkScore && (
              <span className="text-xs text-[#636375] font-mono">
                / Target {benchmarkScore}%
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-[#8E8EA0] mt-1 line-clamp-2">{subtitle}</p>}
        </div>

        <div className="pt-3 border-t border-[#1C1C24] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsEvidenceOpen(true)}
            className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
          >
            <Info className="w-3.5 h-3.5" />
            <span>View evidence</span>
          </button>

          <span className="text-[11px] text-[#636375] font-mono">
            {evidence.length} criteria audited
          </span>
        </div>
      </Card>

      {/* Evidence Breakdown Modal */}
      <Modal
        isOpen={isEvidenceOpen}
        onClose={() => setIsEvidenceOpen(false)}
        title={`${title} — Score Evidence`}
        description={`Current score: ${score}% (${level}). Evaluated against Tier-1 recruitment standards.`}
        size="lg"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#09090D] border border-[#1C1C24]">
            <div>
              <span className="text-xs text-[#8E8EA0] uppercase tracking-wider font-mono block">Evaluated Score</span>
              <div className="text-2xl font-extrabold font-mono text-white mt-0.5">{score} / 100</div>
            </div>
            <SkillLevel level={level} size="md" />
          </div>

          <EvidenceBreakdown items={evidence} recommendation={recommendation} />

          <div className="pt-2 flex justify-end">
            <Button variant="secondary" size="sm" onClick={() => setIsEvidenceOpen(false)}>
              Close Evidence
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ScoreCard;
