import React from 'react';
import { Sparkles, HelpCircle, CheckCircle2, MessageSquare } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { InterviewQuestion as QuestionType } from '../../data/mockInterviewQuestions';

export interface InterviewQuestionProps {
  question: QuestionType;
  interviewerName?: string;
  interviewerRole?: string;
  className?: string;
}

export const InterviewQuestion: React.FC<InterviewQuestionProps> = ({
  question,
  interviewerName = 'Dr. Sarah Vance',
  interviewerRole = 'Principal Interviewer (Google L6 Standard)',
  className = '',
}) => {
  return (
    <Card variant="ai" className={`p-6 space-y-4 border-primary-500/30 bg-gradient-to-br from-[#12121B] to-[#0A0A0F] ${className}`}>
      {/* Interviewer Persona Banner */}
      <div className="flex items-center justify-between border-b border-[#1E1E28] pb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-violet-600 flex items-center justify-center font-bold text-xs text-white shadow-glow-primary">
            AI
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">{interviewerName}</h4>
            <span className="text-[10px] text-[#8E8EA0] font-mono">{interviewerRole}</span>
          </div>
        </div>

        <Badge variant="primary" size="xs">
          {question.category || question.type}
        </Badge>
      </div>

      {/* Main Question Text */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase text-primary-400 font-bold">Interview Prompt:</span>
        </div>
        <h3 className="text-base md:text-lg font-bold text-white leading-snug tracking-tight">
          "{question.question}"
        </h3>
      </div>

      {/* Key Evaluation Rubric / Criteria */}
      <div className="p-3.5 rounded-xl bg-[#08080C] border border-[#1A1A24] space-y-1.5">
        <span className="text-[10px] uppercase font-mono text-[#636375] font-bold block">
          What the interviewer expects to see:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#8E8EA0]">
          {question.evaluationCriteria?.map((crit: string, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
              <span className="truncate">{crit}</span>
            </div>
          )) || (
            <>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                <span>Situation context and clear technical ownership</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                <span>Quantified engineering impact (latency, scale, cost)</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};

export default InterviewQuestion;
