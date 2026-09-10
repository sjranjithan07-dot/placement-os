import React from 'react';
import { ArrowRight, TrendingUp } from 'lucide-react';
import Card from '../ui/Card';
import ImprovementIndicator from '../ui/ImprovementIndicator';
import { SkillComparisonItem } from '../../types/reassessment';

export interface ImprovementCardProps {
  item: SkillComparisonItem;
  className?: string;
}

export const ImprovementCard: React.FC<ImprovementCardProps> = ({ item, className = '' }) => {
  return (
    <Card variant="interactive" className={`p-5 space-y-3 flex flex-col justify-between ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <span className="text-[10px] font-mono uppercase text-[#636375] block">{item.category}</span>
          <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
        </div>
        <ImprovementIndicator delta={item.delta} suffix=" pts" size="sm" />
      </div>

      <div className="p-3 rounded-xl bg-[#09090D] border border-[#1C1C24] flex items-center justify-between font-mono text-xs">
        <div>
          <span className="text-[10px] text-[#8E8EA0] uppercase block">Baseline</span>
          <span className="text-white font-semibold">{item.initialScore}</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-[#636375]" />
        <div>
          <span className="text-[10px] text-[#8E8EA0] uppercase block">Current</span>
          <span className="text-emerald-400 font-extrabold">{item.currentScore}</span>
        </div>
      </div>
    </Card>
  );
};

export default ImprovementCard;
