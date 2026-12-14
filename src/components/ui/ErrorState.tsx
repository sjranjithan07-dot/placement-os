import React from 'react';
import {
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import Button from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to Load Diagnostics',
  message = 'We encountered an issue reading your local assessment data. Please retry or restart the test.',
  onRetry,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`p-8 md:p-12 rounded-2xl bg-red-950/20 border border-red-800/40 text-center flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-red-950/40 border border-red-800/50 flex items-center justify-center text-red-400">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h4 className="text-sm font-bold text-white">{title}</h4>
        <p className="text-xs text-red-200/80 leading-relaxed">{message}</p>
      </div>

      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
          Retry Diagnostics
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
