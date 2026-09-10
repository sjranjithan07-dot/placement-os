import React, { useState } from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export interface TestCaseItem {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  passed?: boolean;
  runtimeMs?: number;
}

export interface TestCasesProps {
  testCases: TestCaseItem[];
  className?: string;
}

export const TestCases: React.FC<TestCasesProps> = ({
  testCases,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState(testCases[0]?.id || '');
  const activeCase = testCases.find((tc) => tc.id === activeTab) || testCases[0];

  return (
    <Card variant="default" className={`p-4 space-y-3 ${className}`}>
      {/* Test Case Tab Headers */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {testCases.map((tc) => {
          const isActive = tc.id === activeTab;
          const hasStatus = typeof tc.passed === 'boolean';

          return (
            <button
              key={tc.id}
              onClick={() => setActiveTab(tc.id)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all shrink-0
                ${isActive
                  ? 'bg-[#1C1C24] text-white border border-[#2E2E38] shadow-sm font-semibold'
                  : 'bg-[#111114] text-[#8E8EA0] border border-[#222228] hover:text-white'
                }
              `}
            >
              {hasStatus && (
                tc.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                )
              )}
              <span>{tc.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Case Details */}
      {activeCase && (
        <div className="space-y-3 pt-1">
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-[#8E8EA0] uppercase">Input</span>
            <div className="p-2.5 rounded-lg bg-[#08080A] border border-[#222228] font-mono text-xs text-white">
              {activeCase.input}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono text-[#8E8EA0] uppercase">Expected Output</span>
            <div className="p-2.5 rounded-lg bg-[#08080A] border border-[#222228] font-mono text-xs text-emerald-400">
              {activeCase.expectedOutput}
            </div>
          </div>

          {activeCase.actualOutput && (
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-[#8E8EA0] uppercase">Your Output</span>
              <div
                className={`p-2.5 rounded-lg bg-[#08080A] border font-mono text-xs ${
                  activeCase.passed ? 'border-emerald-500/40 text-emerald-300' : 'border-rose-500/40 text-rose-300'
                }`}
              >
                {activeCase.actualOutput}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default TestCases;
