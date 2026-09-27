import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export type CardVariant = 'default' | 'interactive' | 'ai' | 'subtle';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  glow?: boolean;
}

const getVariantClass = (variant: CardVariant) => {
  return {
    default:     'bg-white border-slate-200 shadow-sm',
    interactive: 'bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300 hover:shadow-md cursor-pointer transition-all duration-200 active:scale-[0.995]',
    ai:          'bg-gradient-to-b from-indigo-50 to-white border-indigo-200',
    subtle:      'bg-slate-50 border-slate-200',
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
