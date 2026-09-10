import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowRight, RotateCcw, AlertTriangle, CheckCircle2, Zap, Play } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export interface InterviewSummaryProps {
  overallScore: number;
  totalQuestions: number;
  biggestGapTitle?: string;
  nextStepTitle?: string;
  onRetake?: () => void;
  className?: string;
}

export const InterviewSummary: React.FC<InterviewSummaryProps> = ({
  overallScore = 72,
  totalQuestions = 5,
  biggestGapTitle = 'STAR Framework & Quantified Business Results',
  nextStepTitle = 'Practice 15-min STAR behavioral exercises on team conflict',
  onRetake,
  className = '',
}) => {
  return (
    <div className={`max-w-3xl mx-auto space-y-6 ${className}`}>
      <Card variant="ai" className="p-8 space-y-6 border-primary-500/40 bg-gradient-to-br from-[#12121D] to-[#0A0A0F]">
        {/* Score Header */}
        <div className="text-center space-y-2">
          <Badge variant="ai" size="sm" className="mx-auto">
            Interview Complete
          </Badge>

          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            YOUR INTERVIEW SCORE
          </h2>

          <div className="py-2">
            <span className="text-5xl font-black font-mono text-primary-400">
              {overallScore}
            </span>
            <span className="text-xl text-[#8E8EA0] font-mono"> / 100</span>
          </div>

          <p className="text-xs text-[#8E8EA0] max-w-md mx-auto">
            Evaluated across {totalQuestions} technical and behavioral questions mapped to Google L6 rubric standards.
          </p>
        </div>

        {/* Identified Gap Box */}
        <div className="p-4 rounded-xl bg-[#0C0C12] border border-amber-500/40 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              YOUR BIGGEST GAP
            </span>
            <Badge variant="warning" size="xs">Needs Improvement</Badge>
          </div>
          <h4 className="text-sm font-bold text-white">{biggestGapTitle}</h4>
          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            Your technical choices were sound, but explanations lacked quantified results (e.g. latency numbers or resource % savings).
          </p>
        </div>

        {/* Next Step Action Box */}
        <div className="p-4 rounded-xl bg-primary-950/30 border border-primary-800/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-primary-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              NEXT STEP RECOMMENDATION
            </span>
            <span className="text-xs font-mono text-emerald-400 font-bold">+6 Pts Potential</span>
          </div>

          <p className="text-xs text-white font-medium">
            {nextStepTitle}
          </p>

          <div className="flex items-center gap-3 pt-1">
            <Link to="/app/practice/interview">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Start Practice
              </Button>
            </Link>

            <Link to="/app/reassessment">
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                Take Reassessment
              </Button>
            </Link>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-[#1C1C28] flex items-center justify-between">
          <Link to="/app/dashboard">
            <Button variant="ghost" size="sm">
              Return to Dashboard
            </Button>
          </Link>

          {onRetake && (
            <Button variant="secondary" size="sm" onClick={onRetake}>
              Retake Interview
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default InterviewSummary;
