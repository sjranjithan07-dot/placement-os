import React from 'react';
import Card from '../ui/Card';
import {
  Terminal,
  Trash2,
} from 'lucide-react';

export interface ConsoleOutputProps {
  logs: string[];
  runtimeMs?: number;
  memoryKb?: number;
  onClear?: () => void;
  className?: string;
}

export const Console: React.FC<ConsoleOutputProps> = ({
  logs,
  runtimeMs,
  memoryKb,
  onClear,
  className = '',
}) => {
  return (
    <Card variant="default" className={`p-4 space-y-2 bg-[#070709] font-mono ${className}`}>
      <div className="flex items-center justify-between border-b border-[#1C1C24] pb-2 text-xs">
        <div className="flex items-center gap-2 text-[#8E8EA0]">
          <Terminal className="w-3.5 h-3.5 text-primary-400" />
          <span className="font-semibold text-white">Execution Console</span>
        </div>

        <div className="flex items-center gap-3">
          {typeof runtimeMs === 'number' && (
            <span className="text-[11px] text-emerald-400">{runtimeMs} ms</span>
          )}
          {typeof memoryKb === 'number' && (
            <span className="text-[11px] text-primary-300">{memoryKb} KB</span>
          )}
          {onClear && (
            <button
              onClick={onClear}
              className="text-[#636375] hover:text-white transition-colors"
              title="Clear output"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-[#8E8EA0] min-h-[100px] max-h-[160px] overflow-y-auto space-y-1 pt-1 leading-relaxed">
        {logs.length === 0 ? (
          <span className="text-[#4B4B5A] italic">Click "Run Code" to compile and test output...</span>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="text-primary-100">
              {log}
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default Console;
