import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight, Sparkles, Brain, Award } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import SkillLevel from '../ui/SkillLevel';
import ProgressBar from '../ui/ProgressBar';
import { MockEvaluationResult } from '../../services/interviewService';

export interface InterviewEvaluationProps {
  evaluation: MockEvaluationResult;
  onNext: () => void;
  isLastQuestion?: boolean;
  className?: string;
}

export const InterviewEvaluation: React.FC<InterviewEvaluationProps> = ({
  evaluation,
  onNext,
  isLastQuestion = false,
  className = '',
}) => {
  return (
    <Card variant="ai" className={`p-6 space-y-6 border-emerald-500/40 bg-gradient-to-br from-[#0F1410] to-[#0A0A0E] ${className}`}>
      {/* Header Evaluation Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C261E] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
              Evaluation Complete
            </Badge>
            <SkillLevel level={evaluation.qualitativeLevel} size="xs" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">AI Interviewer Critique & Score</h3>
        </div>

        <div className="flex items-center gap-3 bg-[#080B09] px-4 py-2 rounded-xl border border-[#18281E] shrink-0">
          <span className="text-xs font-mono text-[#8E8EA0]">Question Score:</span>
          <span className="text-2xl font-black font-mono text-emerald-400">
            {evaluation.overallScore} <span className="text-xs text-[#8E8EA0] font-normal">/ 100</span>
          </span>
        </div>
      </div>

      {/* 3 Metric Progress Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-[#090D0A] border border-[#18241A] space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#8E8EA0]">Answer Depth</span>
            <span className="font-bold text-white">{evaluation.depthScore}%</span>
          </div>
          <ProgressBar value={evaluation.depthScore} variant="success" size="xs" />
        </div>

        <div className="p-3.5 rounded-xl bg-[#090D0A] border border-[#18241A] space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#8E8EA0]">STAR Structure</span>
            <span className="font-bold text-white">{evaluation.structureScore}%</span>
          </div>
          <ProgressBar value={evaluation.structureScore} variant="electric" size="xs" />
        </div>

        <div className="p-3.5 rounded-xl bg-[#090D0A] border border-[#18241A] space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#8E8EA0]">Clarity & Framing</span>
            <span className="font-bold text-white">{evaluation.clarityScore}%</span>
          </div>
          <ProgressBar value={evaluation.clarityScore} variant="warning" size="xs" />
        </div>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="p-4 rounded-xl bg-[#0A0E0C] border border-[#1B2B20] space-y-2">
          <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Observed Strengths:
          </span>
          <ul className="space-y-1.5 text-xs text-[#A0B0A6]">
            {evaluation.strengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="p-4 rounded-xl bg-[#0F0E0C] border border-[#2B2418] space-y-2">
          <span className="text-[11px] font-mono font-bold text-amber-400 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Areas for Next Attempt:
          </span>
          <ul className="space-y-1.5 text-xs text-[#B0A69A]">
            {evaluation.improvements.map((imp, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Ideal Answer Snippet Recommendation */}
      <div className="p-4 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-2">
        <span className="text-[10px] uppercase font-mono tracking-wider text-primary-400 font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          High-Scoring Tier-1 Benchmark Answer:
        </span>
        <p className="text-xs text-[#C5C5D8] leading-relaxed italic bg-[#060608] p-3 rounded-lg border border-[#161620]">
          "{evaluation.suggestedAnswerSnippet}"
        </p>
      </div>

      {/* Bottom CTA */}
      <div className="pt-2 flex justify-end">
        <Button variant="primary" size="md" onClick={onNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
          {isLastQuestion ? 'Complete Interview & View Summary' : 'Next Interview Question'}
        </Button>
      </div>
    </Card>
  );
};

export default InterviewEvaluation;
