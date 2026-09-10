import React from 'react';
import Card from '../ui/Card';

export type QuestionStatus = 'answered' | 'flagged' | 'current' | 'unvisited';

export interface QuestionNavItem {
  id: string;
  number: number;
  status: QuestionStatus;
}

export interface QuestionNavigatorProps {
  questions: QuestionNavItem[];
  currentQuestionNumber: number;
  onSelectQuestion: (number: number) => void;
  className?: string;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  questions,
  currentQuestionNumber,
  onSelectQuestion,
  className = '',
}) => {
  const answeredCount = questions.filter((q) => q.status === 'answered').length;
  const flaggedCount = questions.filter((q) => q.status === 'flagged').length;

  const getButtonStyles = (q: QuestionNavItem) => {
    if (q.number === currentQuestionNumber) {
      return 'bg-primary-600 text-white border-primary-400 ring-2 ring-primary-500/40 font-bold';
    }
    switch (q.status) {
      case 'answered':
        return 'bg-emerald-950/50 border-emerald-600/50 text-emerald-400 font-semibold';
      case 'flagged':
        return 'bg-amber-950/50 border-amber-600/50 text-amber-400 font-semibold';
      default:
        return 'bg-[#16161B] border-[#222228] text-[#8E8EA0] hover:text-white hover:border-[#2E2E38]';
    }
  };

  return (
    <Card variant="default" className={`p-4 space-y-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-[#222228] pb-3">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Question Palette
        </h4>
        <span className="text-xs font-mono text-[#8E8EA0]">
          {answeredCount}/{questions.length} Answered
        </span>
      </div>

      {/* Grid of numbers */}
      <div className="grid grid-cols-5 gap-2 max-h-[300px] overflow-y-auto pr-1">
        {questions.map((q) => (
          <button
            key={q.id}
            onClick={() => onSelectQuestion(q.number)}
            className={`
              w-9 h-9 rounded-lg border text-xs font-mono flex items-center justify-center transition-all
              ${getButtonStyles(q)}
            `}
          >
            {q.number}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#1F1F28] text-[11px] text-[#8E8EA0]">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span>Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span>Flagged ({flaggedCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-primary-500" />
          <span>Current Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#222228]" />
          <span>Unvisited</span>
        </div>
      </div>
    </Card>
  );
};

export default QuestionNavigator;
