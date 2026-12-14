import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import {
  Building2,
  ArrowRight,
} from 'lucide-react';

export interface CompanyCardProps {
  name: string;
  role: string;
  fitScore: number; // 0 to 100
  ctcRange: string; // e.g. "₹24 - 32 LPA"
  keyTopics: string[];
  hiringStatus?: 'Actively Hiring' | 'Upcoming Drive' | 'Shortlisting';
  onActionClick?: () => void;
  className?: string;
}

export const CompanyCard: React.FC<CompanyCardProps> = ({
  name,
  role,
  fitScore,
  ctcRange,
  keyTopics,
  hiringStatus = 'Actively Hiring',
  onActionClick,
  className = '',
}) => {
  const isHighFit = fitScore >= 80;

  return (
    <Card variant="interactive" className={`flex flex-col justify-between p-5 ${className}`}>
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#16161B] border border-[#222228] flex items-center justify-center font-bold text-white text-sm shrink-0">
              <Building2 className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white tracking-tight">{name}</h4>
              <p className="text-xs text-[#8E8EA0]">{role}</p>
            </div>
          </div>

          <Badge variant={isHighFit ? 'success' : 'primary'} size="sm">
            {fitScore}% Match
          </Badge>
        </div>

        <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-[#0B0B0D] border border-[#1C1C24] mb-3">
          <span className="text-[#8E8EA0]">Compensation</span>
          <span className="text-white font-mono font-medium">{ctcRange}</span>
        </div>

        <div className="space-y-1.5 mb-4">
          <span className="text-[11px] font-medium text-[#636375] uppercase tracking-wider">
            Critical Assessment Topics
          </span>
          <div className="flex flex-wrap gap-1.5">
            {keyTopics.map((topic, i) => (
              <span
                key={i}
                className="text-[11px] px-2 py-0.5 rounded-md bg-[#16161B] text-[#8E8EA0] border border-[#222228]"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#1C1C24] flex items-center justify-between">
        <span className="text-[11px] text-emerald-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          {hiringStatus}
        </span>

        <Button variant="ghost" size="xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />} onClick={onActionClick}>
          Simulate Test
        </Button>
      </div>
    </Card>
  );
};

export default CompanyCard;
