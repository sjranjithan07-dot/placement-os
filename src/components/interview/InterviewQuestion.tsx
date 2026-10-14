import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        variant="default"
        className={`p-6 sm:p-7 space-y-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/90 border-slate-200/90 dark:border-white/10 backdrop-blur-md shadow-sm dark:shadow-2xl transition-all ${className}`}
      >
        {/* Interviewer Persona Banner */}
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] flex items-center justify-center font-bold text-xs text-white shadow-md">
                AI
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0B1528]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">{interviewerName}</h4>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/40">
                  Verified Evaluator
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{interviewerRole}</span>
            </div>
          </div>

          <Badge variant="primary" size="sm">
            {question.category || question.type}
          </Badge>
        </div>

        {/* Main Question Text */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            <span className="text-[11px] font-mono uppercase text-[#0070AD] dark:text-[#00C2FF] font-bold tracking-wider">
              Interview Prompt:
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
            "{question.question}"
          </h3>
        </div>

        {/* Key Evaluation Rubric / Criteria */}
        <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 font-bold tracking-wider block">
            What the interviewer evaluates in your response:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            {question.evaluationCriteria?.map((crit: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] shrink-0" />
                <span className="truncate">{crit}</span>
              </div>
            )) || (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] shrink-0" />
                  <span>Situation context and clear technical ownership</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] shrink-0" />
                  <span>Quantified engineering impact (latency, scale, cost)</span>
                </div>
              </>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default InterviewQuestion;
