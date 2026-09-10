import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className = '',
}) => {
  const isReducedMotion = useReducedMotion();

  const variants = {
    initial: isReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 8 },
    animate: isReducedMotion
      ? { opacity: 1 }
      : { opacity: 1, y: 0 },
    exit: isReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: -6 },
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      transition={{
        duration: isReducedMotion ? 0.15 : 0.28,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`w-full ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
