import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type ProgressVariant = 'primary' | 'electric' | 'success' | 'warning' | 'error' | 'gradient';

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  variant?: ProgressVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  glow?: boolean;
  animated?: boolean;
  className?: string;
}

const variantGradients: Record<ProgressVariant, string> = {
  primary: 'bg-primary-500',
  electric: 'bg-gradient-to-r from-primary-600 to-primary-violet',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-rose-500',
  gradient: 'bg-gradient-to-r from-primary-500 via-purple-500 to-emerald-400',
};

const heightStyles = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3.5',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  variant = 'electric',
  size = 'md',
  showLabel = false,
  label,
  glow = false,
  animated = false,
  className = '',
}) => {
  const isReducedMotion = useReducedMotion();
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const roundedPercent = Math.round(percentage);

  return (
    <div
      role="progressbar"
      aria-valuenow={roundedPercent}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={`${roundedPercent}%`}
      aria-label={label || 'Progress percentage'}
      className={`w-full font-sans flex flex-col gap-1.5 ${className}`}
    >
      {(showLabel || label) && (
        <div className="flex justify-between items-center text-xs font-medium">
          {label && <span className="text-[#8E8EA0]">{label}</span>}
          {showLabel && <span className="text-white font-mono ml-auto">{roundedPercent}%</span>}
        </div>
      )}

      <div className={`w-full bg-[#16161B] rounded-full overflow-hidden border border-[#222228] relative ${heightStyles[size]}`}>
        <motion.div
          initial={isReducedMotion ? { width: `${percentage}%` } : { width: '0%' }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: isReducedMotion ? 0.05 : 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`h-full rounded-full relative ${variantGradients[variant]} ${
            glow ? 'shadow-[0_0_12px_rgba(99,102,241,0.5)]' : ''
          }`}
        >
          {animated && !isReducedMotion && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite] -translate-x-full" />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressBar;

