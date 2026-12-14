import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import {
  Loader2,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'ai';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-[#0070AD] hover:bg-[#005a8c] text-white shadow-md active:scale-[0.98]',
  secondary: 'bg-slate-100 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-[#101E38] active:scale-[0.98]',
  outline: 'bg-transparent border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:text-white hover:bg-[#0070AD] hover:border-[#0070AD] active:scale-[0.98]',
  ghost: 'bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 active:scale-[0.98]',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-md active:scale-[0.98]',
  ai: 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-lg hover:brightness-110 active:scale-[0.98]',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-xs gap-1.5 rounded-md min-h-[32px] sm:min-h-auto',
  sm: 'px-3 py-1.5 text-xs font-medium gap-1.5 rounded-lg min-h-[38px] sm:min-h-auto',
  md: 'px-4 py-2 text-sm font-medium gap-2 rounded-lg min-h-[42px]',
  lg: 'px-5 py-2.5 text-base font-medium gap-2.5 rounded-xl min-h-[46px]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  ...props
}, ref) => {
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading ? 'true' : undefined}
      aria-disabled={isDisabled ? 'true' : undefined}
      className={`
        inline-flex items-center justify-center font-sans tracking-wide transition-all duration-150 select-none touch-manipulation
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${isDisabled ? 'opacity-50 cursor-not-allowed transform-none shadow-none pointer-events-none' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" aria-hidden="true" />
          <span className="sr-only">Loading...</span>
        </>
      ) : leftIcon ? (
        <span className="shrink-0" aria-hidden="true">{leftIcon}</span>
      ) : null}
      
      <span>{children}</span>

      {!isLoading && rightIcon && (
        <span className="shrink-0" aria-hidden="true">{rightIcon}</span>
      )}
    </button>
  );
});

Button.displayName = 'Button';

export interface MotionButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const MotionButton = React.forwardRef<HTMLButtonElement, MotionButtonProps>(({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  ...props
}, ref) => {
  const isDisabled = disabled || isLoading;
  const isReducedMotion = useReducedMotion();

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading ? 'true' : undefined}
      aria-disabled={isDisabled ? 'true' : undefined}
      whileTap={isDisabled || isReducedMotion ? undefined : { scale: 0.98 }}
      whileHover={isDisabled || isReducedMotion ? undefined : { scale: 1.01 }}
      transition={{ duration: 0.12 }}
      className={`
        inline-flex items-center justify-center font-sans tracking-wide transition-colors duration-150 select-none touch-manipulation
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${isDisabled ? 'opacity-50 cursor-not-allowed transform-none shadow-none pointer-events-none' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" aria-hidden="true" />
          <span className="sr-only">Loading...</span>
        </>
      ) : leftIcon ? (
        <span className="shrink-0" aria-hidden="true">{leftIcon}</span>
      ) : null}
      
      <span>{children}</span>

      {!isLoading && rightIcon && (
        <span className="shrink-0" aria-hidden="true">{rightIcon}</span>
      )}
    </motion.button>
  );
});

MotionButton.displayName = 'MotionButton';

export default Button;

