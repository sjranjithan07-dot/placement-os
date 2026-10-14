import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface FloatingBobProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  duration?: number;
  offset?: number;
  delay?: number;
  className?: string;
}

export const FloatingBob: React.FC<FloatingBobProps> = ({
  children,
  duration = 4.5,
  offset = 8,
  delay = 0,
  className = '',
  ...props
}) => {
  return (
    <motion.div
      animate={{
        y: [0, -offset, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default FloatingBob;
