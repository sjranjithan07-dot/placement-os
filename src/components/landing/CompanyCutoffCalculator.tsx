import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Building2,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  Layers,
  ChevronRight,
  Target,
  Zap,
} from 'lucide-react';
import AnimatedScore from '../animation/AnimatedScore';

interface CompanyData {
  id: string;
  name: string;
  tier: 'Tier-1 Product' | 'Product SaaS' | 'Enterprise IT' | 'Specialist IT';
  ctcRange: string;
  cutoffScore: number;
  codingWeight: number;
  aptitudeWeight: number;
  commWeight: number;
  rounds: { name: string; type: string; cutoff: number }[];
  highYieldTopics: string[];
  gradient: string;
}

const COMPANIES: CompanyData[] = [
  {
    id: 'google',
    name: 'Google',
    tier: 'Tier-1 Product',
    ctcRange: '₹28 - ₹45 LPA',
    cutoffScore: 84,
    codingWeight: 0.5,
    aptitudeWeight: 0.2,
    commWeight: 0.3,
    rounds: [
      { name: 'Online Coding Assessment', type: 'OA', cutoff: 86 },
      { name: 'Technical Round 1 (DSA)', type: 'Tech', cutoff: 84 },
      { name: 'Technical Round 2 (Algorithms)', type: 'Tech', cutoff: 85 },
      { name: 'Googliness & Leadership', type: 'HR/STAR', cutoff: 80 },
    ],
    highYieldTopics: ['Graphs & Trees', 'Dynamic Programming', 'STAR Rubric Narration', 'Time Complexity Analysis'],
    gradient: 'from-blue-500/20 via-primary-500/10 to-transparent',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    tier: 'Tier-1 Product',
    ctcRange: '₹24 - ₹40 LPA',
    cutoffScore: 82,
    codingWeight: 0.45,
    aptitudeWeight: 0.2,
    commWeight: 0.35,
    rounds: [
      { name: 'Online Assessment (OA 1 & 2)', type: 'OA', cutoff: 84 },
      { name: 'Data Structures & Algorithms', type: 'Tech', cutoff: 82 },
      { name: 'System Design & OOAD', type: 'Tech', cutoff: 80 },
      { name: 'Bar Raiser (16 LP Principles)', type: 'Bar Raiser', cutoff: 85 },
    ],
    highYieldTopics: ['Sliding Window', 'Binary Trees', 'Amazon 16 Leadership Principles', 'BFS/DFS'],
    gradient: 'from-amber-500/20 via-orange-500/10 to-transparent',
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    tier: 'Tier-1 Product',
    ctcRange: '₹22 - ₹38 LPA',
    cutoffScore: 80,
    codingWeight: 0.45,
    aptitudeWeight: 0.25,
    commWeight: 0.3,
    rounds: [
      { name: 'Codility OA Assessment', type: 'OA', cutoff: 82 },
      { name: 'Algorithm Problem Solving', type: 'Tech', cutoff: 80 },
      { name: 'OS, DBMS & Core CS', type: 'Tech', cutoff: 78 },
      { name: 'Hiring Manager Behavioral', type: 'Behavioral', cutoff: 78 },
    ],
    highYieldTopics: ['Linked Lists & Arrays', 'OS Concurrency', 'DBMS Normalization & SQL', 'Code Modularity'],
    gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
  },
  {
    id: 'zoho',
    name: 'Zoho',
    tier: 'Product SaaS',
    ctcRange: '₹6.5 - ₹12 LPA',
    cutoffScore: 76,
    codingWeight: 0.55,
    aptitudeWeight: 0.25,
    commWeight: 0.2,
    rounds: [
      { name: 'Basic Programming Round (C/Java)', type: 'Code', cutoff: 78 },
      { name: 'Advanced Programming & Logic', type: 'Code', cutoff: 80 },
      { name: 'Module System Design (Terminal)', type: 'Design', cutoff: 75 },
      { name: 'General HR & Culture', type: 'HR', cutoff: 70 },
    ],
    highYieldTopics: ['Pure C/Java OOP', 'Custom Data Structures', 'Pattern Printing & String Logic', 'CLI App Design'],
    gradient: 'from-emerald-500/20 via-teal-500/10 to-transparent',
  },
  {
    id: 'adobe',
    name: 'Adobe',
    tier: 'Tier-1 Product',
    ctcRange: '₹25 - ₹42 LPA',
    cutoffScore: 83,
    codingWeight: 0.5,
    aptitudeWeight: 0.2,
    commWeight: 0.3,
    rounds: [
      { name: 'Aptitude & DSA Online Test', type: 'OA', cutoff: 85 },
      { name: 'Advanced Problem Solving', type: 'Tech', cutoff: 84 },
      { name: 'Computer Graphics / Core CS', type: 'Tech', cutoff: 82 },
      { name: 'Managerial & Cultural Fit', type: 'HR', cutoff: 80 },
    ],
    highYieldTopics: ['DP on Trees', 'String Matching Algorithms', 'Object-Oriented Design', 'Memory Profiling'],
    gradient: 'from-rose-500/20 via-pink-500/10 to-transparent',
  },
  {
    id: 'tcs_digital',
    name: 'TCS Digital',
    tier: 'Enterprise IT',
    ctcRange: '₹7.5 - ₹9 LPA',
    cutoffScore: 72,
    codingWeight: 0.35,
    aptitudeWeight: 0.45,
    commWeight: 0.2,
    rounds: [
      { name: 'TCS NQT Advanced Cognitive', type: 'Aptitude', cutoff: 75 },
      { name: 'Advanced Coding (2 Problems)', type: 'Coding', cutoff: 74 },
      { name: 'Technical Interview', type: 'Tech', cutoff: 70 },
      { name: 'Management & HR', type: 'HR', cutoff: 68 },
    ],
    highYieldTopics: ['Permutations & Combinations', 'Data Interpretation', 'Array Operations', 'Core Java/SQL'],
    gradient: 'from-purple-500/20 via-indigo-500/10 to-transparent',
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    tier: 'Enterprise IT',
    ctcRange: '₹4.25 - ₹7.5 LPA',
    cutoffScore: 70,
    codingWeight: 0.35,
    aptitudeWeight: 0.45,
    commWeight: 0.2,
    rounds: [
      { name: 'Capgemini Recruitment Test (CRT)', type: 'Aptitude & Pseudocode', cutoff: 72 },
      { name: 'Game-Based Aptitude & English', type: 'Cognitive', cutoff: 70 },
      { name: 'Technical Interview', type: 'Tech', cutoff: 68 },
      { name: 'HR / Behavioral Interview', type: 'HR', cutoff: 65 },
    ],
    highYieldTopics: ['Pseudocode & Dry Run', 'Game-Based Logical Deductions', 'Core Java/C++ & SQL', 'Clear Technical Communication'],
    gradient: 'from-blue-600/20 via-cyan-500/10 to-transparent',
  },
];

export const CompanyCutoffCalculator: React.FC = () => {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('google');
  const [codingScore, setCodingScore] = useState<number>(76);
  const [aptitudeScore, setAptitudeScore] = useState<number>(82);
  const [commScore, setCommScore] = useState<number>(74);
  const [graduationYear, setGraduationYear] = useState<string>('2026');

  const codingSliderId = useId();
  const aptitudeSliderId = useId();
  const commSliderId = useId();
  const gradYearSelectId = useId();

  const company = COMPANIES.find((c) => c.id === selectedCompanyId) || COMPANIES[0];

  // Calculated composite readiness based on target company weighting
  const calculatedReadiness = Math.round(
    codingScore * company.codingWeight +
    aptitudeScore * company.aptitudeWeight +
    commScore * company.commWeight
  );

  const delta = calculatedReadiness - company.cutoffScore;
  const isCleared = delta >= 0;
  const isBorderline = delta < 0 && delta >= -8;

  // Estimated sprint days needed to clear the cutoff
  const sprintDaysNeeded = isCleared
    ? 7
    : isBorderline
    ? 14
    : Math.min(45, 14 + Math.abs(delta) * 2);

  return (
    <div className="w-full relative overflow-hidden rounded-3xl bg-[#0B0B14]/90 border border-white/[0.09] shadow-2xl p-6 sm:p-10">
      {/* Background ambient glow */}
      <div
        className={`absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gradient-to-br ${company.gradient} blur-[120px] pointer-events-none transition-all duration-700`}
      />

      <div className="relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0070AD]/15 border border-[#00C2FF]/40 text-[11px] font-mono text-[#00C2FF] font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,194,255,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-[#00C2FF] animate-pulse" />
              <span>Interactive Telemetry Simulator</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Dream Company Cutoff & CTC Benchmark Calculator
            </h3>
            <p className="text-sm text-[#94A3B8] max-w-2xl">
              Calibrate your current competencies against real hiring bars across Tier-1 Product, SaaS, and Enterprise IT recruiters.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-[#8E8EA0] self-start md:self-auto bg-white/[0.03] px-3.5 py-1.5 rounded-xl border border-white/[0.06]">
            <span>Drive Cycle:</span>
            <select
              id={gradYearSelectId}
              aria-label="Campus Drive Cycle Graduation Year"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="bg-transparent text-primary-300 font-bold outline-none cursor-pointer"
            >
              <option value="2025" className="bg-[#12121E] text-white">2025 Batch</option>
              <option value="2026" className="bg-[#12121E] text-white">2026 Batch</option>
              <option value="2027" className="bg-[#12121E] text-white">2027 Batch</option>
            </select>
          </div>
        </div>

        {/* ── COMPANY SELECTOR PILLS ── */}
        <div className="space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E8EA0] font-semibold">
            1. Select Target Recruiter:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {COMPANIES.map((c) => {
              const isSelected = c.id === selectedCompanyId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCompanyId(c.id)}
                  className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between space-y-1.5 ${
                    isSelected
                      ? 'bg-[#18182E] border-primary-500 shadow-glow-primary'
                      : 'bg-[#10101C]/80 border-white/[0.07] hover:border-white/[0.2] hover:bg-[#141424]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{c.name}</span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#8E8EA0] font-mono">
                    <span className="truncate">{c.tier.split(' ')[0]}</span>
                    <span className="text-emerald-400 font-semibold">{c.cutoffScore}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── MAIN INTERACTIVE GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Competency Sliders */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0E0E1A]/80 border border-white/[0.07] p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#8E8EA0] font-semibold flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-primary-400" />
                <span>2. Calibrate Your Current Levels</span>
              </span>
              <span className="text-[11px] text-[#8E8EA0]">Drag to calibrate</span>
            </div>

            {/* Slider 1: Coding & DSA */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={codingSliderId} className="text-white font-medium flex items-center gap-1.5 cursor-pointer">
                  <span>Coding & Algorithmic Problem Solving</span>
                  <span className="text-[10px] font-mono text-primary-300">
                    ({Math.round(company.codingWeight * 100)}% Weight)
                  </span>
                </label>
                <span className="font-mono font-bold text-primary-400 text-sm">{codingScore}%</span>
              </div>
              <input
                id={codingSliderId}
                aria-label="Coding & Algorithmic Problem Solving proficiency"
                type="range"
                min="30"
                max="100"
                value={codingScore}
                onChange={(e) => setCodingScore(Number(e.target.value))}
                className="w-full accent-primary-500 h-1.5 bg-[#1B1B2C] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#717188] font-mono">
                <span>Syntax Basics</span>
                <span>Arrays / Hashes</span>
                <span>Trees & DP</span>
                <span>O(1) Production</span>
              </div>
            </div>

            {/* Slider 2: Quantitative Aptitude */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={aptitudeSliderId} className="text-white font-medium flex items-center gap-1.5 cursor-pointer">
                  <span>Quantitative & Logical Aptitude</span>
                  <span className="text-[10px] font-mono text-cyan-300">
                    ({Math.round(company.aptitudeWeight * 100)}% Weight)
                  </span>
                </label>
                <span className="font-mono font-bold text-cyan-400 text-sm">{aptitudeScore}%</span>
              </div>
              <input
                id={aptitudeSliderId}
                aria-label="Quantitative & Logical Aptitude proficiency"
                type="range"
                min="30"
                max="100"
                value={aptitudeScore}
                onChange={(e) => setAptitudeScore(Number(e.target.value))}
                className="w-full accent-cyan-500 h-1.5 bg-[#1B1B2C] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#717188] font-mono">
                <span>Slow Speed</span>
                <span>Standard Speed</span>
                <span>90% Accuracy</span>
                <span>Speed Master</span>
              </div>
            </div>

            {/* Slider 3: Spoken Communication & Behavioral */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={commSliderId} className="text-white font-medium flex items-center gap-1.5 cursor-pointer">
                  <span>Spoken Delivery & STAR Rubric Narration</span>
                  <span className="text-[10px] font-mono text-purple-300">
                    ({Math.round(company.commWeight * 100)}% Weight)
                  </span>
                </label>
                <span className="font-mono font-bold text-purple-400 text-sm">{commScore}%</span>
              </div>
              <input
                id={commSliderId}
                aria-label="Spoken Delivery & STAR Rubric Narration proficiency"
                type="range"
                min="30"
                max="100"
                value={commScore}
                onChange={(e) => setCommScore(Number(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-[#1B1B2C] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#717188] font-mono">
                <span>Filler Words</span>
                <span>Moderate Delivery</span>
                <span>Structured STAR</span>
                <span>Flawless Pitch</span>
              </div>
            </div>

            {/* Target Company High-Yield Topics */}
            <div className="pt-4 border-t border-white/[0.06] space-y-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E8EA0] font-semibold flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                <span>{company.name} High-Yield Topic Sprints:</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {company.highYieldTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-[#D1D1E0]"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Calibration Results */}
          <div className="lg:col-span-5 space-y-5">
            {/* Outcome Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#121226] to-[#0E0E1A] border border-white/[0.1] shadow-xl space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#8E8EA0] font-bold tracking-wider">
                    Target Outcome
                  </span>
                  <h4 className="text-lg font-bold text-white mt-0.5">{company.name} Freshers Bar</h4>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase text-[#8E8EA0] font-bold block">
                    Expected CTC
                  </span>
                  <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md inline-block">
                    {company.ctcRange}
                  </span>
                </div>
              </div>

              {/* Central Comparison Dial */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06] flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[#8E8EA0]">Your Calibrated Score</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold font-mono text-white">
                      <AnimatedScore value={calculatedReadiness} duration={0.8} />
                    </span>
                    <span className="text-xs font-mono text-[#8E8EA0]">/100</span>
                  </div>
                </div>

                <div className="h-10 w-px bg-white/10" />

                <div className="space-y-1 text-right">
                  <span className="text-[10px] font-mono uppercase text-[#8E8EA0]">Company Cutoff</span>
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-3xl font-extrabold font-mono text-primary-400">
                      {company.cutoffScore}
                    </span>
                    <span className="text-xs font-mono text-[#8E8EA0]">/100</span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div
                className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                  isCleared
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : isBorderline
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                {isCleared ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : isBorderline ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-rose-400 shrink-0" />
                )}
                <div className="text-xs">
                  <div className="font-bold">
                    {isCleared
                      ? `Cutoff Cleared! (+${delta}% Above Bar)`
                      : isBorderline
                      ? `Borderline Cutoff (${delta}% Gap)`
                      : `Significant Gap (${delta}% Under Bar)`}
                  </div>
                  <div className="text-[11px] opacity-90 mt-0.5">
                    {isCleared
                      ? `Ready for ${company.name} recruitment drives. Review mock questions.`
                      : `Recommended ${sprintDaysNeeded}-day adaptive roadmap sprint before drive.`}
                  </div>
                </div>
              </div>

              {/* Round-by-Round Breakdown */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E8EA0] font-semibold block">
                  Selection Round Progression Bars:
                </span>
                <div className="space-y-1.5">
                  {company.rounds.map((round) => {
                    const candidateApprox = Math.min(
                      98,
                      Math.round(calculatedReadiness + (round.type === 'OA' ? (codingScore - 70) * 0.2 : 0))
                    );
                    const roundCleared = candidateApprox >= round.cutoff;
                    return (
                      <div
                        key={round.name}
                        className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${roundCleared ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                          <span className="text-[#C4C4D4] font-medium truncate max-w-[190px]">{round.name}</span>
                        </div>
                        <div className="font-mono text-[11px]">
                          <span className={roundCleared ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {candidateApprox}%
                          </span>
                          <span className="text-[#717188] mx-1">/</span>
                          <span className="text-[#8E8EA0]">{round.cutoff}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Button */}
              <Link
                to={`/app/companies`}
                className="os-btn-primary w-full py-3.5 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-glow-primary hover:scale-[1.01] active:scale-[0.99] transition-transform"
              >
                <span>Lock In {company.name} 7-Day Sprint</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyCutoffCalculator;
