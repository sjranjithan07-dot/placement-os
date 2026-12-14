import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import {
  Bookmark,
} from 'lucide-react';

export interface QuestionOption {
  id: string;
  text: string;
  label?: string; // 'A', 'B', 'C', 'D'
}

export interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  title: string;
  description?: string;
  codeSnippet?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  category?: string;
  options: QuestionOption[];
  selectedOptionId?: string;
  onSelectOption: (id: string) => void;
  isFlagged?: boolean;
  onToggleFlag?: () => void;
  className?: string;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionNumber,
  totalQuestions,
  title,
  description,
  codeSnippet,
  difficulty = 'Medium',
  category = 'Quantitative Aptitude',
  options,
  selectedOptionId,
  onSelectOption,
  isFlagged = false,
  onToggleFlag,
  className = '',
}) => {
  const difficultyBadge = {
    Easy: 'success' as const,
    Medium: 'warning' as const,
    Hard: 'error' as const,
  }[difficulty];

  return (
    <Card variant="default" className={`p-6 space-y-5 ${className}`}>
      {/* Question Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#222228] pb-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-mono font-semibold text-primary-400 bg-primary-950/40 px-2.5 py-1 rounded-md border border-primary-800/40">
            Question {questionNumber} of {totalQuestions}
          </span>
          <Badge variant={difficultyBadge} size="sm">
            {difficulty}
          </Badge>
          <span className="text-xs text-[#8E8EA0]">{category}</span>
        </div>

        <button
          onClick={onToggleFlag}
          className={`
            flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors
            ${isFlagged ? 'bg-amber-950/40 border-amber-600/50 text-amber-400' : 'bg-[#16161B] border-[#222228] text-[#8E8EA0] hover:text-white'}
          `}
          title="Mark question for review"
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
        </button>
      </div>

      {/* Question Body */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white leading-snug tracking-tight">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-[#8E8EA0] leading-relaxed whitespace-pre-line">
            {description}
          </p>
        )}

        {codeSnippet && (
          <div className="p-4 rounded-xl bg-[#08080A] border border-[#222228] font-mono text-xs text-primary-200 overflow-x-auto leading-relaxed">
            <pre>{codeSnippet}</pre>
          </div>
        )}
      </div>

      {/* Multiple Choice Options */}
      <div className="space-y-2.5 pt-2">
        {options.map((option, index) => {
          const isSelected = selectedOptionId === option.id;
          const letter = option.label || String.fromCharCode(65 + index);

          return (
            <div
              key={option.id}
              onClick={() => onSelectOption(option.id)}
              className={`
                flex items-center gap-3.5 p-3.5 rounded-xl border transition-all cursor-pointer select-none
                ${isSelected
                  ? 'bg-primary-950/30 border-primary-500 text-white shadow-glow-primary'
                  : 'bg-[#16161B]/60 border-[#222228] text-[#8E8EA0] hover:bg-[#16161B] hover:text-white hover:border-[#2E2E38]'
                }
              `}
            >
              <div
                className={`
                  w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-semibold shrink-0 border
                  ${isSelected
                    ? 'bg-primary-600 text-white border-primary-400'
                    : 'bg-[#111114] text-[#8E8EA0] border-[#222228]'
                  }
                `}
              >
                {letter}
              </div>

              <span className="text-sm font-medium leading-normal flex-1">
                {option.text}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default QuestionCard;
