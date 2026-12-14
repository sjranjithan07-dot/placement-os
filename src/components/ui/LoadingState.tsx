import React from 'react';
import {
  Sparkles,
  Loader2,
} from 'lucide-react';

export interface LoadingStateProps {
  message?: string;
  subMessage?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Analyzing placement parameters...',
  subMessage = 'Running deterministic scoring benchmarks across verified hiring rubrics.',
  className = '',
}) => {
  return (
    <div className={`p-8 md:p-12 rounded-2xl bg-[#0B0B0E] border border-[#1E1E28] text-center flex flex-col items-center justify-center space-y-4 ${className}`}>
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-primary-950/40 border border-primary-800/40 flex items-center justify-center text-primary-400 animate-pulse">
          <Sparkles className="w-6 h-6" />
        </div>
        <Loader2 className="w-16 h-16 text-primary-500/30 animate-spin absolute -inset-2" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h4 className="text-sm font-bold text-white">{message}</h4>
        <p className="text-xs text-[#8E8EA0] leading-relaxed">{subMessage}</p>
      </div>
    </div>
  );
};

export default LoadingState;
