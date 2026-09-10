import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { CheckCircle2, XCircle, AlertOctagon, Clock } from 'lucide-react';

export type SubmissionStatus = 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error' | 'Evaluating';

export interface SubmissionResultProps {
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  runtimeMs?: number;
  memoryMb?: number;
  beatsPercent?: number;
  className?: string;
}

export const SubmissionResult: React.FC<SubmissionResultProps> = ({
  status,
  passedCount,
  totalCount,
  runtimeMs = 42,
  memoryMb = 14.8,
  beatsPercent = 89.4,
  className = '',
}) => {
  const isSuccess = status === 'Accepted';
  const isTle = status === 'Time Limit Exceeded';

  return (
    <Card
      variant="default"
      className={`
        p-4 border transition-all
        ${isSuccess ? 'border-emerald-500/40 bg-emerald-950/15 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : ''}
        ${!isSuccess && !isTle ? 'border-rose-500/40 bg-rose-950/15' : ''}
        ${isTle ? 'border-amber-500/40 bg-amber-950/15' : ''}
        ${className}
      `}
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2.5">
          {isSuccess ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : isTle ? (
            <Clock className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}

          <div>
            <h4
              className={`text-base font-bold font-sans ${
                isSuccess ? 'text-emerald-400' : isTle ? 'text-amber-400' : 'text-rose-400'
              }`}
            >
              {status}
            </h4>
            <span className="text-xs font-mono text-[#8E8EA0]">
              {passedCount}/{totalCount} Test Cases Passed
            </span>
          </div>
        </div>

        {isSuccess && beatsPercent && (
          <Badge variant="success" size="sm">
            Beats {beatsPercent}% of submissions
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1C1C24] text-xs font-mono">
        <div className="p-2 rounded-lg bg-[#08080A] border border-[#222228] flex justify-between">
          <span className="text-[#8E8EA0]">Runtime:</span>
          <span className="text-white font-semibold">{runtimeMs} ms</span>
        </div>
        <div className="p-2 rounded-lg bg-[#08080A] border border-[#222228] flex justify-between">
          <span className="text-[#8E8EA0]">Memory:</span>
          <span className="text-white font-semibold">{memoryMb} MB</span>
        </div>
      </div>
    </Card>
  );
};

export default SubmissionResult;
