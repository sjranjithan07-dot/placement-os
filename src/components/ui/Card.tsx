import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export type CardVariant = 'default' | 'interactive' | 'ai' | 'subtle';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  glow?: boolean;
}

const getVariantClass = (variant: CardVariant) => {
  return {
    default:     'bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 backdrop-blur-md shadow-sm dark:shadow-xl text-slate-900 dark:text-white',
    interactive: 'bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 backdrop-blur-md hover:bg-slate-50 dark:hover:bg-[#101E38] hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 hover:shadow-md dark:hover:shadow-[0_8px_30px_rgba(0,194,255,0.15)] cursor-pointer transition-all duration-300 active:scale-[0.995] text-slate-900 dark:text-white',
    ai:          'bg-gradient-to-b from-sky-50/80 via-white to-sky-50/40 dark:from-[#0070AD]/25 dark:via-[#071326]/90 dark:to-[#0B1528]/90 border-sky-200 dark:border-[#00C2FF]/30 shadow-md dark:shadow-[0_8px_30px_rgba(0,194,255,0.18)] text-slate-900 dark:text-white',
    subtle:      'bg-slate-50/90 dark:bg-[#070D18]/80 border-slate-200/80 dark:border-white/[0.06] text-slate-600 dark:text-[#94A3B8]',
  }[variant];
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({
  children,
  variant = 'default',
  glow = false,
  className = '',
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`
        border rounded-xl p-5 relative overflow-hidden transition-all duration-200
        ${getVariantClass(variant)}
        ${glow ? 'shadow-glow-ai border-primary-500/40' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

export interface MotionCardProps extends HTMLMotionProps<'div'> {
  variant?: CardVariant;
  glow?: boolean;
}

export const MotionCard = React.forwardRef<HTMLDivElement, MotionCardProps>(({
  children,
  variant = 'default',
  glow = false,
  className = '',
  ...props
}, ref) => {
  return (
    <motion.div
      ref={ref}
      className={`
        border rounded-xl p-5 relative overflow-hidden transition-colors duration-200
        ${getVariantClass(variant)}
        ${glow ? 'shadow-glow-ai border-primary-500/40' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
});

MotionCard.displayName = 'MotionCard';

export default Card;
