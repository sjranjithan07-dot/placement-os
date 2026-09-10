import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import AnimatedScore from '../animation/AnimatedScore';

export interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number; // diameter in px
  strokeWidth?: number;
  variant?: 'primary' | 'success' | 'warning' | 'violet';
  showValue?: boolean;
  label?: string;
  glow?: boolean;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 72,
  strokeWidth = 6,
  variant = 'primary',
  showValue = true,
  label,
  glow = false,
  className = '',
}) => {
  const isReducedMotion = useReducedMotion();
  const percentage = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const strokeColors = {
    primary: '#6366F1',
    success: '#10B981',
    warning: '#F59E0B',
    violet: '#7C3AED',
  };

  const glowColors = {
    primary: 'drop-shadow(0 0 6px rgba(99,102,241,0.5))',
    success: 'drop-shadow(0 0 6px rgba(16,185,129,0.5))',
    warning: 'drop-shadow(0 0 6px rgba(245,158,11,0.5))',
    violet: 'drop-shadow(0 0 6px rgba(124,58,237,0.5))',
  };

  const roundedPercent = Math.round(percentage);

  return (
    <div
      role="progressbar"
      aria-valuenow={roundedPercent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${roundedPercent}%`}
      aria-label={label || 'Progress percentage'}
      className={`relative inline-flex flex-col items-center justify-center ${className}`}
    >
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        aria-hidden="true"
        style={{ filter: glow ? glowColors[variant] : undefined }}
      >
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1E1E26"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Progress Value Stroke */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColors[variant]}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={isReducedMotion ? { strokeDashoffset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: isReducedMotion ? 0.05 : 1.2, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="round"
          fill="transparent"
        />
      </svg>

      {/* Center Label */}
      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none" aria-hidden="true">
          <span className="text-sm font-semibold text-white tracking-tight leading-none font-mono">
            <AnimatedScore value={percentage} suffix="%" duration={1.2} />
          </span>
          {label && (
            <span className="text-[10px] text-[#8E8EA0] uppercase tracking-wider mt-0.5">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgressRing;

