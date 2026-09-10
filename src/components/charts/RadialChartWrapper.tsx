import React from 'react';
import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Legend,
  Tooltip,
} from 'recharts';

export interface RadialDataPoint {
  name: string;
  value: number;
  fill: string;
}

export interface RadialChartWrapperProps {
  data: RadialDataPoint[];
  height?: number | string;
  innerRadius?: string | number;
  outerRadius?: string | number;
  showLegend?: boolean;
  className?: string;
}

export const RadialChartWrapper: React.FC<RadialChartWrapperProps> = ({
  data,
  height = 280,
  innerRadius = '20%',
  outerRadius = '90%',
  showLegend = true,
  className = '',
}) => {
  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          barSize={12}
          data={data}
        >
          <RadialBar
            background={{ fill: '#16161B' }}
            dataKey="value"
            cornerRadius={6}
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
          {showLegend && (
            <Legend
              iconSize={8}
              layout="horizontal"
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: '11px', color: '#8E8EA0', paddingTop: '10px' }}
            />
          )}
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadialChartWrapper;
