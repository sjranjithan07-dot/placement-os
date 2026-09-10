import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Code2,
  Video,
  FileCheck,
  RotateCcw,
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useAssessmentStore } from '../../store/assessmentStore';

export interface AssessmentLockGuardProps {
  type: 'coding' | 'interview';
  children: React.ReactNode;
}

export const AssessmentLockGuard: React.FC<AssessmentLockGuardProps> = ({ type, children }) => {
  const navigate = useNavigate();
  const {
    aptitudePassed,
    codingPassed,
    passAptitude,
    failAptitude,
    passCoding,
    failCoding,
    unlockAllAssessments,
    resetAssessmentProgress,
  } = useAssessmentStore();

  const isLocked = type === 'coding' ? !aptitudePassed : !codingPassed;

  if (!isLocked) {
    return <>{children}</>;
  }

  const isCoding = type === 'coding';

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-xl w-full">
        <Card
          variant="ai"
          className="p-6 sm:p-8 border-amber-500/30 bg-gradient-to-br from-[#121218] via-[#0E0E14] to-[#0A0A0E] shadow-2xl relative overflow-hidden text-center space-y-6"
        >
          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/2 translate-x-1/2 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          {/* Glowing Lock Icon */}
          <div className="relative inline-flex items-center justify-center z-10">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/20 via-rose-500/20 to-purple-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.25)]">
              <Lock className="w-10 h-10" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-2 border-[#0A0A0E] flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5 text-black" />
            </div>
          </div>

          {/* Heading and Description */}
          <div className="space-y-2 z-10 relative">
            <div className="flex items-center justify-center gap-2">
              <Badge variant="warning" size="sm" dot pulse>
                Prerequisite Locked
              </Badge>
              <Badge variant="outline" size="sm">
                Round 0{isCoding ? '2' : '3'} Gatekeeper
              </Badge>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {isCoding
                ? 'Round 02: Coding Assessment Locked'
                : 'Round 03: AI Mock Interview Locked'}
            </h1>

            <p className="text-xs sm:text-sm text-[#8E8EA0] leading-relaxed max-w-md mx-auto">
              {isCoding
                ? 'You must complete and clear Round 01 (Aptitude & Logic) with a benchmark score of ≥ 70% before unlocking live algorithmic code assessments.'
                : 'You must successfully clear and submit Round 02 (Algorithmic Coding) before attempting the final AI-proctored behavioral & technical interview.'}
            </p>
          </div>

          {/* Progression Milestone Stepper */}
          <div className="p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] text-left space-y-3 z-10 relative">
            <span className="text-[10px] font-mono uppercase text-[#636375] block tracking-wider">
              Recruitment Pipeline Gateways
            </span>

            <div className="space-y-2.5 text-xs">
              {/* Step 1: Aptitude */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#111116] border border-[#20202A]">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                      aptitudePassed
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    {aptitudePassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : '1'}
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Round 01: Aptitude & Logic</span>
                    <span className="text-[10px] text-[#8E8EA0]">Speed, quant & verbal deduction</span>
                  </div>
                </div>
                <Badge variant={aptitudePassed ? 'success' : 'warning'} size="sm">
                  {aptitudePassed ? 'PASSED (88%)' : 'REQUIRED'}
                </Badge>
              </div>

              {/* Step 2: Coding */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#111116] border border-[#20202A]">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                      codingPassed
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : !aptitudePassed
                        ? 'bg-[#1C1C26] text-[#636375]'
                        : 'bg-primary-500/20 text-primary-400 border border-primary-500/40'
                    }`}
                  >
                    {codingPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : '2'}
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Round 02: Algorithmic Coding</span>
                    <span className="text-[10px] text-[#8E8EA0]">Monaco sandbox & edge test suite</span>
                  </div>
                </div>
                <Badge
                  variant={
                    codingPassed
                      ? 'success'
                      : !aptitudePassed
                      ? 'outline'
                      : 'primary'
                  }
                  size="sm"
                >
                  {codingPassed ? 'CLEARED' : !aptitudePassed ? 'LOCKED' : 'READY'}
                </Badge>
              </div>

              {/* Step 3: Interview */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#111116] border border-[#20202A]">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                      codingPassed
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                        : 'bg-[#1C1C26] text-[#636375]'
                    }`}
                  >
                    3
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Round 03: AI Mock Interview</span>
                    <span className="text-[10px] text-[#8E8EA0]">Live STAR & speech telemetry</span>
                  </div>
                </div>
                <Badge variant={codingPassed ? 'primary' : 'outline'} size="sm">
                  {codingPassed ? 'READY' : 'LOCKED'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 z-10 relative">
            {isCoding ? (
              <Button
                variant="primary"
                size="md"
                className="w-full sm:w-auto"
                onClick={() => navigate('/app/aptitude')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Go to Round 01 Aptitude
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                className="w-full sm:w-auto"
                onClick={() => navigate('/app/coding')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Go to Round 02 Coding
              </Button>
            )}

            <Button
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => navigate('/app/dashboard')}
            >
              Back to Cockpit
            </Button>
          </div>

          {/* Evaluator / Demo Simulation Control */}
          <div className="pt-3 border-t border-[#1C1C26] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8E8EA0] z-10 relative">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-400" />
              <span>Placement Demo Controls:</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => (isCoding ? passAptitude() : passCoding())}
                className="px-2.5 py-1 rounded-lg bg-[#181824] hover:bg-[#202030] text-emerald-400 hover:text-white border border-emerald-500/30 transition-colors font-mono flex items-center gap-1"
              >
                <Unlock className="w-3 h-3" />
                <span>Simulate Passing Round</span>
              </button>

              <button
                onClick={() => (isCoding ? failAptitude() : failCoding())}
                className="px-2.5 py-1 rounded-lg bg-[#181824] hover:bg-[#202030] text-[#8E8EA0] hover:text-white border border-[#2A2A3E] transition-colors font-mono flex items-center gap-1"
                title="Reset lock condition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Lock</span>
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AssessmentLockGuard;
