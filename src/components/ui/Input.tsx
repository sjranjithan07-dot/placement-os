import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  id,
  ...props
}, ref) => {
  const autoId = useId();
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]/g, '-') : `input-${autoId}`);
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const ariaDescribedBy = [
    error ? errorId : null,
    helperText ? helperId : null,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full flex flex-col gap-1.5 font-sans">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[#8E8EA0] flex items-center justify-between">
          <span>{label}</span>
          {error && (
            <span id={errorId} role="alert" className="text-rose-400 text-[11px] font-medium">
              {error}
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3 text-[#636375] pointer-events-none flex items-center justify-center" aria-hidden="true">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={ariaDescribedBy}
          className={`
            w-full bg-[#0B0B0D] border text-white text-base sm:text-sm rounded-lg px-3.5 py-2.5 transition-all
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
            placeholder:text-[#636375] touch-manipulation min-h-[44px]
            ${leftIcon ? 'pl-9' : ''}
            ${rightIcon ? 'pr-9' : ''}
            ${error ? 'border-rose-500/60 focus:border-rose-500' : 'border-[#222228] focus:border-primary-500'}
            ${disabled ? 'opacity-50 cursor-not-allowed bg-[#070709]' : 'hover:border-[#2E2E38]'}
            ${className}
          `}
          {...props}
        />

        {rightIcon && (
          <div className="absolute right-3 text-[#636375] flex items-center justify-center" aria-hidden="true">
            {rightIcon}
          </div>
        )}
      </div>

      {!error && helperText && (
        <p id={helperId} className="text-[11px] text-[#8E8EA0] mt-0.5">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;

