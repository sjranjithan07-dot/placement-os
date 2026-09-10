import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export interface BarChartSeries {
  dataKey: string;
  name: string;
  color?: string;
}

export interface BarChartWrapperProps {
  data: Record<string, any>[];
  xAxisKey: string;
  series: BarChartSeries[];
  height?: number | string;
  showGrid?: boolean;
  showLegend?: boolean;
  className?: string;
}

export const BarChartWrapper: React.FC<BarChartWrapperProps> = ({
  data,
  xAxisKey,
  series,
  height = 260,
  showGrid = true,
  showLegend = false,
  className = '',
}) => {
  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1A1A22" />}
          <XAxis
            dataKey={xAxisKey}
            stroke="#636375"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: '#222228' }}
          />
          <YAxis
            stroke="#636375"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: '#222228' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111114',
              borderColor: '#222228',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#FFFFFF',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.7)',
            }}
            itemStyle={{ color: '#E0E7FF' }}
            cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
          />
          {showLegend && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />}
          {series.map((s) => (
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              name={s.name}
              fill={s.color || '#6366F1'}
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChartWrapper;
