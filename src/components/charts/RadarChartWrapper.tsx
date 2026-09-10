import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';

export interface RadarDataPoint {
  subject: string;
  score: number;
  fullMark?: number;
}

export interface RadarChartWrapperProps {
  data: RadarDataPoint[];
  dataKey?: string;
  name?: string;
  color?: string;
  height?: number | string;
  className?: string;
}

export const RadarChartWrapper: React.FC<RadarChartWrapperProps> = ({
  data,
  dataKey = 'score',
  name = 'Skill Index',
  color = '#6366F1',
  height = 280,
  className = '',
}) => {
  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#222228" />
          <PolarAngleAxis
            dataKey="subject"
            stroke="#8E8EA0"
            tick={{ fill: '#8E8EA0', fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            stroke="#2E2E38"
            tick={{ fill: '#636375', fontSize: 9 }}
          />
          <Radar
            name={name}
            dataKey={dataKey}
            stroke={color}
            fill={color}
            fillOpacity={0.25}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111114',
              borderColor: '#222228',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#FFFFFF',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChartWrapper;
