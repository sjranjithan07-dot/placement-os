import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Info, CheckCircle2, TrendingUp, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import Modal from './Modal';
import ProgressBar from './ProgressBar';
import AnimatedScore from '../animation/AnimatedScore';
import { Link } from 'react-router-dom';

export interface ReadinessScoreBreakdown {
  resume: number;
  aptitude: number;
  coding: number;
  interview: number;
  communication: number;
}

export interface ReadinessScoreProps {
  score?: number;
  delta?: number;
  breakdown?: ReadinessScoreBreakdown;
  primaryGapTitle?: string;
  primaryGapCurrent?: number;
  primaryGapTarget?: number;
  className?: string;
}

export const ReadinessScore: React.FC<ReadinessScoreProps> = ({
  score = 78,
  delta = 12,
  breakdown = {
    resume: 88,
    aptitude: 91,
    coding: 84,
    interview: 69,
    communication: 71,
  },
  primaryGapTitle = 'Technical Interview Communication',
  primaryGapCurrent = 69,
  primaryGapTarget = 80,
  className = '',
}) => {
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false);

  return (
    <>
      <Card
        variant="ai"
        className={`p-6 border-primary-500/30 bg-gradient-to-br from-[#12121A] via-[#0E0E14] to-[#0A0A0E] shadow-glow-primary relative overflow-hidden ${className}`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-radial from-primary-500/15 via-transparent to-transparent blur-3xl pointer-events-none -z-0" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 z-10 relative">
          {/* Main Dial & Label */}
          <div className="flex items-center gap-6">
            {/* Circular Progress Ring */}
            <div
              className="relative flex items-center justify-center shrink-0"
              role="progressbar"
              aria-valuenow={score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Placement Preparation Readiness: ${score} / 100`}
            >
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <path
                  className="text-[#1A1A24]"
                  strokeWidth="3.4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <motion.path
                  className="text-primary-500"
                  initial={{ strokeDasharray: '0, 100' }}
                  animate={{ strokeDasharray: `${score}, 100` }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(99,102,241,0.6))' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-black font-mono text-white tracking-tight">
                  <AnimatedScore value={score} suffix="" duration={1.3} />
                </span>
                <span className="text-[10px] text-[#8E8EA0] uppercase tracking-wider font-mono">/ 100</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono uppercase tracking-wider text-primary-300 font-bold">
                  Preparation Readiness
                </span>
                {delta > 0 && (
                  <Badge variant="success" size="xs" icon={<TrendingUp className="w-3 h-3" />}>
                    ↑ {delta} points since last assessment
                  </Badge>
                )}
              </div>

              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                Placement Preparation Readiness
              </h2>

              <p className="text-xs text-[#8E8EA0] max-w-md leading-relaxed">
                Preparation readiness based on your current assessment performance across coding, aptitude, resume, and communication.
              </p>

              <button
                type="button"
                onClick={() => setIsFormulaModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 font-medium pt-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
              >
                <Info className="w-3.5 h-3.5" />
                <span>How is this calculated?</span>
              </button>
            </div>
          </div>

          {/* Primary Gap Callout Spotlight */}
          <div className="w-full lg:w-80 p-4 rounded-xl bg-[#09090E] border border-amber-500/40 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono font-bold text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                PRIMARY SKILL GAP
              </span>
              <Badge variant="warning" size="xs">High Priority</Badge>
            </div>

            <h4 className="text-xs font-bold text-white leading-snug">{primaryGapTitle}</h4>

            <div className="flex items-center justify-between text-xs font-mono text-[#8E8EA0] pt-1">
              <span>Current: <strong className="text-amber-300 font-bold">{primaryGapCurrent}</strong></span>
              <span>Target: <strong className="text-emerald-400 font-bold">{primaryGapTarget}</strong></span>
              <span>Gap: <strong className="text-red-400 font-bold">-{primaryGapTarget - primaryGapCurrent}</strong></span>
            </div>

            <Link to="/app/skill-gaps" className="block pt-1">
              <Button variant="ghost" size="xs" className="w-full justify-between text-primary-400 p-0 hover:text-white">
                <span>View Gap Diagnostic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* 5-Metric Sub Breakdown */}
        <div className="mt-6 pt-5 border-t border-[#1C1C28] grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs z-10 relative">
          <div>
            <div className="flex justify-between text-[#8E8EA0] mb-1">
              <span>Resume</span>
              <span className="font-mono font-bold text-white">{breakdown.resume}</span>
            </div>
            <ProgressBar value={breakdown.resume} variant="success" size="xs" />
          </div>

          <div>
            <div className="flex justify-between text-[#8E8EA0] mb-1">
              <span>Aptitude</span>
              <span className="font-mono font-bold text-white">{breakdown.aptitude}</span>
            </div>
            <ProgressBar value={breakdown.aptitude} variant="electric" size="xs" />
          </div>

          <div>
            <div className="flex justify-between text-[#8E8EA0] mb-1">
              <span>Coding</span>
              <span className="font-mono font-bold text-white">{breakdown.coding}</span>
            </div>
            <ProgressBar value={breakdown.coding} variant="electric" size="xs" />
          </div>

          <div>
            <div className="flex justify-between text-[#8E8EA0] mb-1">
              <span>Interview</span>
              <span className="font-mono font-bold text-white">{breakdown.interview}</span>
            </div>
            <ProgressBar value={breakdown.interview} variant="warning" size="xs" />
          </div>

          <div>
            <div className="flex justify-between text-[#8E8EA0] mb-1">
              <span>Communication</span>
              <span className="font-mono font-bold text-white">{breakdown.communication}</span>
            </div>
            <ProgressBar value={breakdown.communication} variant="warning" size="xs" />
          </div>
        </div>
      </Card>

      {/* How is this calculated Modal */}
      <Modal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
        title="Placement Preparation Readiness — Calculation Methodology"
        description="Transparent, evidence-based weighting mapped to actual placement test patterns."
        size="lg"
      >
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-primary-950/20 border border-primary-800/40 text-xs text-[#C5C5D8] leading-relaxed">
            <strong className="text-white font-semibold">Important Principle:</strong> This readiness score measures your verified syllabus coverage and skill execution. We intentionally do <em>not</em> claim a "probability of selection," because hiring outcomes depend on external drive quotas and candidate competition.
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase text-[#8E8EA0] font-bold">Category Weightings</h4>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-[#0E0E14] border border-[#1E1E28] flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Algorithmic Coding & Data Structures (30%)</span>
                  <p className="text-[11px] text-[#8E8EA0]">Correctness on hidden test cases, space/time complexity profiling, edge cases.</p>
                </div>
                <span className="font-mono font-bold text-primary-400">30 pts</span>
              </div>

              <div className="p-3 rounded-lg bg-[#0E0E14] border border-[#1E1E28] flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Technical & Behavioral Interview (25%)</span>
                  <p className="text-[11px] text-[#8E8EA0]">STAR framework adherence, technical justification, answer structure, pause cadence.</p>
                </div>
                <span className="font-mono font-bold text-primary-400">25 pts</span>
              </div>

              <div className="p-3 rounded-lg bg-[#0E0E14] border border-[#1E1E28] flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Quantitative Aptitude & Logical Reasoning (20%)</span>
                  <p className="text-[11px] text-[#8E8EA0]">Speed arithmetic, pattern recognition, syllogisms, data interpretation accuracy.</p>
                </div>
                <span className="font-mono font-bold text-primary-400">20 pts</span>
              </div>

              <div className="p-3 rounded-lg bg-[#0E0E14] border border-[#1E1E28] flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">ATS Resume Quality & Project Depth (15%)</span>
                  <p className="text-[11px] text-[#8E8EA0]">Keyword semantic match, measurable engineering metrics, project relevance.</p>
                </div>
                <span className="font-mono font-bold text-primary-400">15 pts</span>
              </div>

              <div className="p-3 rounded-lg bg-[#0E0E14] border border-[#1E1E28] flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Continuous Practice Velocity (10%)</span>
                  <p className="text-[11px] text-[#8E8EA0]">Recent drills completed and weekly consistency streak.</p>
                </div>
                <span className="font-mono font-bold text-primary-400">10 pts</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button variant="secondary" size="sm" onClick={() => setIsFormulaModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ReadinessScore;
