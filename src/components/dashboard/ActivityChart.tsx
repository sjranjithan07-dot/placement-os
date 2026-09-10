import React from 'react';
import Card from '../ui/Card';
import { Calendar, Flame } from 'lucide-react';
import Badge from '../ui/Badge';

export interface ActivityDay {
  date: string;
  count: number; // 0 to 4 level
}

export interface ActivityChartProps {
  days?: ActivityDay[];
  currentStreak?: number;
  totalSubmissions?: number;
  className?: string;
}

export const ActivityChart: React.FC<ActivityChartProps> = ({
  days,
  currentStreak = 14,
  totalSubmissions = 248,
  className = '',
}) => {
  // Generate sample 28-day grid if not passed
  const activityData = days || Array.from({ length: 28 }, (_, i) => ({
    date: `Day ${i + 1}`,
    count: Math.floor(Math.random() * 5),
  }));

  const getHeatmapColor = (count: number) => {
    switch (count) {
      case 0: return 'bg-[#16161B] border-[#222228]';
      case 1: return 'bg-primary-950 border-primary-900';
      case 2: return 'bg-primary-800 border-primary-700';
      case 3: return 'bg-primary-600 border-primary-500';
      case 4: return 'bg-primary-400 border-primary-300 shadow-[0_0_8px_rgba(99,102,241,0.5)]';
      default: return 'bg-[#16161B] border-[#222228]';
    }
  };

  return (
    <Card variant="default" className={`p-5 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary-400" />
          <h3 className="text-sm font-semibold text-white">Daily Problem Solving Activity</h3>
        </div>

        <Badge variant="warning" size="sm" icon={<Flame className="w-3.5 h-3.5 text-amber-400" />}>
          {currentStreak} Day Streak
        </Badge>
      </div>

      <div className="flex flex-wrap gap-1.5 justify-start py-2">
        {activityData.map((d, idx) => (
          <div
            key={idx}
            title={`${d.date}: ${d.count} sessions completed`}
            className={`w-4 h-4 rounded-[3px] border transition-transform hover:scale-125 cursor-pointer ${getHeatmapColor(d.count)}`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-[#8E8EA0] pt-3 mt-2 border-t border-[#1C1C24]">
        <span>Total drills completed: <strong className="text-white font-mono">{totalSubmissions}</strong></span>
        <div className="flex items-center gap-1.5 text-[10px]">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#16161B] border border-[#222228]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-primary-800" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-primary-400" />
          <span>More</span>
        </div>
      </div>
    </Card>
  );
};

export default ActivityChart;
