import React from 'react';
import { ArrowRight, CheckCircle2, TrendingUp, Calendar, Zap, ArrowDown } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { ReassessmentData } from '../../types/reassessment';

export interface ProgressComparisonProps {
  data: ReassessmentData;
  className?: string;
}

export const ProgressComparison: React.FC<ProgressComparisonProps> = ({ data, className = '' }) => {
  return (
    <Card variant="ai" className={`p-6 border-primary-500/40 bg-gradient-to-r from-[#111119] via-[#0E0E14] to-[#0A0A0E] shadow-glow-primary ${className}`}>
      {/* 3-Stage Visual Pipeline: Initial -> Practice -> Current */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Initial Baseline Assessment */}
        <div className="p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-2 text-center">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E8EA0]">Stage 01</span>
            <Badge variant="outline" size="xs">Baseline</Badge>
          </div>

          <h4 className="text-xs font-bold text-[#8E8EA0] uppercase tracking-wider">Initial Assessment</h4>

          <div className="text-3xl font-black font-mono text-white pt-1">
            {data.initialReadiness} <span className="text-xs text-[#636375] font-normal">/ 100</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8E8EA0] font-mono pt-1">
            <Calendar className="w-3 h-3" />
            <span>{data.initialDate}</span>
          </div>
        </div>

        {/* Practice Period Transition Beam */}
        <div className="flex flex-col items-center justify-center space-y-2 text-center px-2">
          <div className="w-full flex items-center justify-center gap-2">
            <div className="h-px bg-gradient-to-r from-transparent via-primary-500 to-transparent flex-1" />
            <div className="w-9 h-9 rounded-xl bg-primary-950/40 border border-primary-500/40 flex items-center justify-center text-primary-400">
              <Zap className="w-4 h-4" />
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-primary-500 to-transparent flex-1" />
          </div>

          <div>
            <span className="text-xs font-bold text-white block">PRACTICE PERIOD</span>
            <span className="text-[11px] text-emerald-400 font-mono font-medium">
              {data.totalDrillsCompleted} recorded attempts
            </span>
          </div>

          <span className="text-[10px] text-[#636375] font-mono">
            {data.daysBetween} days between first and latest
          </span>
        </div>

        {/* Current Reassessment */}
        <div className="p-4 rounded-xl bg-[#0B120E] border border-emerald-800/40 space-y-2 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Stage 02</span>
            <Badge variant="success" size="xs">Verified</Badge>
          </div>

          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Current Assessment</h4>

          <div className="text-3xl font-black font-mono text-emerald-400 pt-1">
            {data.currentReadiness} <span className="text-xs text-emerald-600 font-normal">/ 100</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-300/80 font-mono pt-1">
            <Calendar className="w-3 h-3" />
            <span>{data.currentDate}</span>
          </div>
        </div>
      </div>

      {/* Improvement Highlight Banner */}
      <div className="mt-6 pt-5 border-t border-[#1C1C28] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-extrabold text-white">
              {data.readinessImprovement >= 0 ? '+' : ''}{data.readinessImprovement} Points Change Since First Attempt
            </span>
            <p className="text-[11px] text-[#8E8EA0]">
              Based on {data.totalDrillsCompleted} recorded attempt{data.totalDrillsCompleted === 1 ? '' : 's'}.
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-xs font-mono font-bold text-emerald-400">
          Current: {data.currentReadiness} / 100
        </span>
      </div>
    </Card>
  );
};

export default ProgressComparison;
