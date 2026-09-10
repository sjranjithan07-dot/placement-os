import React, { useState } from 'react';
import { Send, Sparkles, BookOpen, Layers, Check } from 'lucide-react';
import Button from '../ui/Button';

export interface AnswerEditorProps {
  onSubmit: (answerText: string) => void;
  isSubmitting?: boolean;
  sampleAnswer?: string;
  className?: string;
}

export const AnswerEditor: React.FC<AnswerEditorProps> = ({
  onSubmit,
  isSubmitting = false,
  sampleAnswer,
  className = '',
}) => {
  const [answer, setAnswer] = useState('');

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const charCount = answer.length;

  const insertTemplate = (prefix: string) => {
    setAnswer((prev) => (prev ? `${prev}\n\n${prefix}: ` : `${prefix}: `));
  };

  const handleUseSample = () => {
    if (sampleAnswer) {
      setAnswer(sampleAnswer);
    } else {
      setAnswer(
        'Situation: During our final-year campus portal project, the database server crashed under 3,000 concurrent student logins.\n\nTask: I was responsible for identifying the query bottlenecks and preventing system outages.\n\nAction: I implemented Redis caching for active student session tokens and created composite B-tree indexes on the student grades table.\n\nResult: This reduced database query latency by 82% and allowed the portal to sustain peak traffic without dropped requests.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || isSubmitting) return;
    onSubmit(answer);
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label htmlFor="interview-answer-input" className="text-xs font-bold text-white uppercase tracking-wider font-mono">
          Your Response (STAR Method Recommended):
        </label>

        {/* Quick Structure Framework Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-[#636375] font-mono mr-1">Insert Marker:</span>
          {['Situation', 'Task', 'Action', 'Result'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => insertTemplate(tag)}
              className="px-2 py-0.5 rounded bg-[#161622] border border-[#262638] text-[10px] font-mono text-primary-300 hover:bg-primary-950/40 hover:text-white transition-colors"
            >
              +{tag}
            </button>
          ))}
        </div>
      </div>

      <div className="relative rounded-xl border border-[#242436] bg-[#0A0A0F] focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
        <textarea
          id="interview-answer-input"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Start typing your response here... (Explain Situation, Task, Action you took, and measurable Results)"
          rows={7}
          className="w-full p-4 rounded-xl bg-transparent text-sm text-white placeholder-[#4B4B5A] focus:outline-none resize-y leading-relaxed font-sans"
        />

        <div className="p-3 border-t border-[#1C1C28] flex items-center justify-between text-xs text-[#636375] font-mono">
          <div className="flex items-center gap-3">
            <span>{wordCount} words</span>
            <span>•</span>
            <span>{charCount} characters</span>
            {wordCount >= 40 && (
              <span className="text-emerald-400 font-medium hidden sm:inline">✓ Good depth</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleUseSample}
            className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 font-sans font-medium"
          >
            <Sparkles className="w-3 h-3" />
            <span>Insert Verified STAR Answer</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-[#636375]">
          Press <strong>Submit Answer</strong> when finished speaking or typing.
        </span>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!answer.trim() || isSubmitting}
          isLoading={isSubmitting}
          rightIcon={<Send className="w-3.5 h-3.5" />}
        >
          Submit for AI Evaluation
        </Button>
      </div>
    </form>
  );
};

export default AnswerEditor;
