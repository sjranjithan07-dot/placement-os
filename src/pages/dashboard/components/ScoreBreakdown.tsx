import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import ProgressBar from '../../../components/ui/ProgressBar';

interface ScoreBreakdownProps {
  scores: {
    aptitudeScore: number;
    codingScore: number;
    interviewScore: number;
    resumeScore: number;
  };
}

export const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({ scores }) => {
  const metrics = [
    { label: 'Aptitude & Quant', value: scores.aptitudeScore, path: '/app/assessment' },
    { label: 'Coding & Algorithms', value: scores.codingScore, path: '/app/coding' },
    { label: 'Interview Communication', value: scores.interviewScore, path: '/app/interview' },
    { label: 'ATS Resume Score', value: scores.resumeScore, path: '/app/resume' },
  ];

  return (
    <Card variant="default" className="lg:col-span-8 p-8 space-y-6 dashboard-card border-[#22222A]">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white tracking-tight">Score Breakdown</h4>
        <Link to="/app/progress" className="text-xs text-primary-400 hover:text-white font-medium transition-colors">
          View Detailed Analytics →
        </Link>
      </div>
      
      <div className="space-y-5">
        {metrics.map(({ label, value, path }) => (
          <div key={label} className="space-y-2 group">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8E8EA0] font-medium group-hover:text-[#A0A0B5] transition-colors">{label}</span>
              {value > 0 ? (
                <Link to={path} className="font-mono font-bold text-white hover:text-primary-400 transition-colors">
                  {value}%
                </Link>
              ) : (
                <Link to={path} className="text-[#636375] hover:text-primary-400 transition-colors">
                  Not attempted →
                </Link>
              )}
            </div>
            <ProgressBar
              value={value}
              variant={value >= 80 ? 'success' : value >= 60 ? 'electric' : 'warning'}
              size="sm"
            />
          </div>
        ))}
      </div>
    </Card>
  );
};
