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

export interface LineChartSeries {
  dataKey: string;
  name: string;
  color?: string;
  strokeWidth?: number;
}

export interface LineChartWrapperProps {
  data: Record<string, any>[];
  xAxisKey: string;
  series: LineChartSeries[];
  height?: number | string;
  showGrid?: boolean;
  showLegend?: boolean;
  className?: string;
}

export const LineChartWrapper: React.FC<LineChartWrapperProps> = ({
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
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
          />
          {showLegend && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />}
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color || '#6366F1'}
              strokeWidth={s.strokeWidth || 2}
              dot={{ fill: s.color || '#6366F1', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: '#FFFFFF', strokeWidth: 1.5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LineChartWrapper;
