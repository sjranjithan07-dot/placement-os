import React from 'react';

export type BadgeVariant = 'default' | 'primary' | 'ai' | 'success' | 'warning' | 'error' | 'danger' | 'subtle' | 'outline';
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 dark:bg-[#16161B] text-slate-700 dark:text-[#8E8EA0] border-slate-200 dark:border-[#222228]',
  subtle: 'bg-slate-100 dark:bg-[#16161B] text-slate-700 dark:text-[#8E8EA0] border-slate-200 dark:border-[#222228]',
  primary: 'bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 border-primary-200 dark:border-primary-800/50',
  ai: 'bg-primary-50 dark:bg-gradient-to-r dark:from-primary-500/15 dark:to-purple-500/15 text-primary-700 dark:text-primary-200 border-primary-200 dark:border-primary-500/30 shadow-[0_0_12px_-3px_rgba(99,102,241,0.25)]',
  success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40',
  warning: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40',
  error: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/40',
  danger: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/40',
  outline: 'bg-transparent text-slate-700 dark:text-[#8E8EA0] border-slate-300 dark:border-[#2E2E38]',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-[#8E8EA0]',
  subtle: 'bg-[#8E8EA0]',
  primary: 'bg-primary-400',
  ai: 'bg-primary-300',
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  error: 'bg-rose-400',
  danger: 'bg-rose-400',
  outline: 'bg-[#8E8EA0]',
};

const sizeStyles: Record<BadgeSize, string> = {
  xs: 'text-[10px] px-1.5 py-0.2',
  sm: 'text-[11px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  pulse = false,
  icon,
  className = '',
  ...props
}) => {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 border font-sans font-medium rounded-full select-none
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5">
          {pulse && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColors[variant]}`} />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColors[variant]}`} />
        </span>
      )}

      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
