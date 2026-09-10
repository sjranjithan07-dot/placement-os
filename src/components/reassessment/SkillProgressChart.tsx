import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import Card from '../ui/Card';
import { ReassessmentHistoryPoint } from '../../types/reassessment';

export interface SkillProgressChartProps {
  history: ReassessmentHistoryPoint[];
  className?: string;
}

export const SkillProgressChart: React.FC<SkillProgressChartProps> = ({ history, className = '' }) => {
  return (
    <Card variant="default" className={`p-6 space-y-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-[#1E1E28] pb-3">
        <div>
          <h3 className="text-sm font-bold text-white">Assessment Progression Trajectory</h3>
          <p className="text-[11px] text-[#8E8EA0]">Verified score increases across consecutive diagnostic sessions.</p>
        </div>

        <span className="text-xs font-mono text-emerald-400 font-semibold">+12% Net Velocity</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A1A24" />
            <XAxis dataKey="assessmentDate" stroke="#636375" fontSize={11} tickLine={false} axisLine={{ stroke: '#222228' }} />
            <YAxis domain={[55, 95]} stroke="#636375" fontSize={11} tickLine={false} axisLine={{ stroke: '#222228' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0F0F16',
                borderColor: '#242436',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#FFFFFF',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            <Line type="monotone" dataKey="readiness" name="Overall Readiness" stroke="#6366F1" strokeWidth={3} dot={{ r: 4, fill: '#6366F1' }} />
            <Line type="monotone" dataKey="coding" name="Coding Score" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="communication" name="Communication" stroke="#F59E0B" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="aptitude" name="Aptitude" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default SkillProgressChart;
