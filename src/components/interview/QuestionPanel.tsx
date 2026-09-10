import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { Volume2, Sparkles, MessageSquare } from 'lucide-react';

export interface QuestionPanelProps {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  category: string;
  targetCompetencies: string[];
  onPlayAudio?: () => void;
  className?: string;
}

export const QuestionPanel: React.FC<QuestionPanelProps> = ({
  questionNumber,
  totalQuestions,
  questionText,
  category,
  targetCompetencies,
  onPlayAudio,
  className = '',
}) => {
  return (
    <Card variant="default" className={`p-5 space-y-4 ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-[#222228] pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary-400" />
          <span className="text-xs font-semibold text-white">
            Interview Prompt {questionNumber} of {totalQuestions}
          </span>
          <Badge variant="primary" size="sm">
            {category}
          </Badge>
        </div>

        <button
          onClick={onPlayAudio}
          className="flex items-center gap-1.5 text-xs text-[#8E8EA0] hover:text-white px-2.5 py-1 rounded-lg bg-[#16161B] border border-[#222228] transition-colors"
          title="Play AI Voice Audio"
        >
          <Volume2 className="w-3.5 h-3.5 text-primary-400" />
          <span>Play Voice</span>
        </button>
      </div>

      <h3 className="text-base font-medium text-white leading-relaxed tracking-tight">
        "{questionText}"
      </h3>

      <div className="pt-2">
        <span className="text-[11px] font-medium text-[#636375] uppercase tracking-wider block mb-1.5">
          Evaluating Competencies
        </span>
        <div className="flex flex-wrap gap-1.5">
          {targetCompetencies.map((comp, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#16161B] border border-[#222228] text-primary-200"
            >
              {comp}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default QuestionPanel;
