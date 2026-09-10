import React, { useEffect, useState, useRef } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface AnimatedScoreProps {
  value: number;
  from?: number;
  duration?: number; // seconds
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onComplete?: () => void;
}

export const AnimatedScore: React.FC<AnimatedScoreProps> = ({
  value,
  from = 0,
  duration = 1.6,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
  onComplete,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-20px' });
  const isReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(isReducedMotion ? value : from);

  useEffect(() => {
    if (isReducedMotion) {
      setDisplayValue(value);
      onComplete?.();
      return;
    }

    if (!isInView) return;

    let startTime: number | null = null;
    let animationFrame: number;

    const startVal = from;
    const endVal = value;
    const durationMs = duration * 1000;

    const updateScore = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / durationMs, 1);

      // Ease out cubic: 1 - Math.pow(1 - progress, 3)
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * easeProgress;

      setDisplayValue(current);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(updateScore);
      } else {
        setDisplayValue(endVal);
        onComplete?.();
      }
    };

    animationFrame = requestAnimationFrame(updateScore);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isInView, value, from, duration, isReducedMotion, onComplete]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toString();

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export default AnimatedScore;
