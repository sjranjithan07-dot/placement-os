import React, { useId } from 'react';
import {
  ChevronDown,
} from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  helperText?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  options,
  error,
  helperText,
  disabled,
  className = '',
  id,
  ...props
}, ref) => {
  const autoId = useId();
  const selectId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]/g, '-') : `select-${autoId}`);
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const ariaDescribedBy = [
    error ? errorId : null,
    helperText ? helperId : null,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full flex flex-col gap-1.5 font-sans">
      {label && (
        <label htmlFor={selectId} className="text-xs font-medium text-[#8E8EA0] flex items-center justify-between">
          <span>{label}</span>
          {error && (
            <span id={errorId} role="alert" className="text-rose-400 text-[11px] font-medium">
              {error}
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={ariaDescribedBy}
          className={`
            w-full bg-[#0B0B0D] border text-white text-sm rounded-lg px-3.5 py-2.5 pr-9 appearance-none transition-all cursor-pointer
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
            ${error ? 'border-rose-500/60 focus:border-rose-500' : 'border-[#222228] focus:border-primary-500'}
            ${disabled ? 'opacity-50 cursor-not-allowed bg-[#070709]' : 'hover:border-[#2E2E38]'}
            ${className}
          `}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled} className="bg-[#111114] text-white py-1">
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown className="w-4 h-4 text-[#636375] absolute right-3 pointer-events-none" aria-hidden="true" />
      </div>

      {!error && helperText && (
        <p id={helperId} className="text-[11px] text-[#8E8EA0] mt-0.5">{helperText}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;

