import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  RotateCcw,
  Search,
  ChevronDown,
  ChevronUp,
  Play,
  ArrowRight
} from 'lucide-react';
import Card from '../ui/Card';
import api from '../../services/api';

export interface RoundDetail {
  roundNum: number;
  title: string;
  type: string;
  score: number;
  passingScore: number;
  duration: string;
  status: 'PASSED' | 'FAILED' | 'RETAKE_AVAILABLE' | 'LOCKED' | 'PENDING';
  evaluatedAt: string;
}

export interface MasterCompanyLog {
  id: string;
  name: string;
  role: string;
  tier: string;
  ctc: string;
  bestScore: number;
  lastAttemptScore: number;
  totalAttempts: number;
  lastTestedDate: string;
  status: 'COMPLETED' | 'PASSED' | 'IN PROGRESS' | 'NOT ATTEMPTED';
  rounds: RoundDetail[];
}

export const BASE_10_COMPANIES: MasterCompanyLog[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    role: 'SDE-1 (Software Development Engineer)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹30 - 45 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Online Aptitude & Logical Reasoning', type: 'Aptitude & Quant', score: 0, passingScore: 70, duration: '25 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Technical DSA Coding Assessment', type: 'Data Structures & Algorithms', score: 0, passingScore: 75, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: System Architecture & Low-Level Design', type: 'Technical Architecture', score: 0, passingScore: 75, duration: '35 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Bar Raiser & Behavioral Leadership', type: 'HR & Amazon Principles', score: 0, passingScore: 70, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'google',
    name: 'Google',
    role: 'Software Engineer (L3)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹36 - 48 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Algorithmic Screening & Mathematical Logic', type: 'Core Algorithms', score: 0, passingScore: 75, duration: '30 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Advanced Graph & Dynamic Programming', type: 'DSA Hard', score: 0, passingScore: 75, duration: '50 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Concurrency & Code Optimization', type: 'Architecture & Scale', score: 0, passingScore: 75, duration: '40 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Googleyness & Collaborative Engineering', type: 'Culture & HR', score: 0, passingScore: 70, duration: '25 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    role: 'Software Development Engineer',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹32 - 44 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Quantitative Logic & Core CS Fundamentals', type: 'Aptitude & OS/DBMS', score: 0, passingScore: 70, duration: '25 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Binary Trees & Linked List Coding Round', type: 'DSA Trees & Heaps', score: 0, passingScore: 75, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Object-Oriented Engineering & Design Patterns', type: 'OOPS & LLD', score: 0, passingScore: 75, duration: '35 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Leadership Principles & Growth Mindset Interview', type: 'HR & Mindset', score: 0, passingScore: 70, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    role: 'SDE-1 (Backend & Platforms)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹26 - 38 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Machine Coding Preparation Round', type: 'Low Level Design', score: 0, passingScore: 75, duration: '40 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Data Structures, Sorting & Binary Search', type: 'Algorithms', score: 0, passingScore: 75, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Concurrency & Cache Invalidation Scenarios', type: 'System Architecture', score: 0, passingScore: 70, duration: '35 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Cultural Values & E-commerce Operational Bias', type: 'HR & Values', score: 0, passingScore: 70, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'zoho',
    name: 'Zoho',
    role: 'Member Technical Staff (MTS)',
    tier: 'Tier 2 — High-Growth Product',
    ctc: '₹10 - 18 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Basic Programming, Flowcharts & Matrix Math', type: 'Raw Logic & Loops', score: 0, passingScore: 65, duration: '30 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Advanced Programming (No Inbuilt Libraries)', type: 'Raw Arrays & Strings', score: 0, passingScore: 70, duration: '60 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Application Design (CLI Billing / Reservation)', type: 'Pure OOP & Data Modeling', score: 0, passingScore: 75, duration: '90 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Technical & General HR Discussion', type: 'Technical Fit & HR', score: 0, passingScore: 70, duration: '25 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    role: 'Software Engineer — Payments',
    tier: 'Tier 2 — Unicorn Tech',
    ctc: '₹22 - 32 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Quantitative Aptitude & Analytical Problem Solving', type: 'Aptitude & Logic', score: 0, passingScore: 70, duration: '25 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Transactions State Machine & Code Implementation', type: 'Coding & Logic', score: 0, passingScore: 75, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: High-Reliability Architecture & Microservices', type: 'System Architecture', score: 0, passingScore: 75, duration: '35 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: FinTech Integrity & Behavioral Interview', type: 'HR & Compliance', score: 0, passingScore: 70, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'tcs',
    name: 'TCS (Tata Consultancy Services)',
    role: 'Digital Innovator & Prime Engineer',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹7.5 - 9 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: NQT Cognitive, Verbal & Quantitative Reasoning', type: 'NQT Foundation', score: 0, passingScore: 65, duration: '45 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Advanced Coding (Two Programming Questions)', type: 'Hands-on Coding', score: 0, passingScore: 70, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Core Technical & Project Architecture Review', type: 'Tech Panel', score: 0, passingScore: 70, duration: '30 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Managerial & HR Verification Interview', type: 'Managerial & HR', score: 0, passingScore: 65, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'infosys',
    name: 'Infosys',
    role: 'Specialist Programmer (Power Programmer)',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹8 - 9.5 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Reasoning Ability & Technical Aptitude', type: 'Cognitive Test', score: 0, passingScore: 65, duration: '35 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: HackWithInfy Style Competitive Coding', type: 'DSA Round', score: 0, passingScore: 70, duration: '60 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Technical Domain & Java / Spring / Cloud Evaluation', type: 'Tech Assessment', score: 0, passingScore: 70, duration: '30 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: HR Assessment & Communication Confidence', type: 'HR Round', score: 0, passingScore: 65, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'accenture',
    name: 'Accenture',
    role: 'Advanced App Engineering Analyst',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹6.5 - 8.5 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Cognitive Assessment & Technical Fundamentals', type: 'Cognitive Assessment', score: 0, passingScore: 65, duration: '35 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Coding Assessment (Problem Solving)', type: 'Algorithm Coding', score: 0, passingScore: 70, duration: '45 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Automated Communication & Speech Telemetry', type: 'Communication Index', score: 0, passingScore: 70, duration: '25 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: Learning Agility & Tech Interview Panel', type: 'HR & Panel', score: 0, passingScore: 65, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    role: 'Senior Software Engineer (Exceller Program)',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹7.5 - 9 LPA',
    bestScore: 0,
    lastAttemptScore: 0,
    totalAttempts: 0,
    lastTestedDate: 'Not Attempted',
    status: 'NOT ATTEMPTED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Pseudo-code & English Game-based Aptitude', type: 'Pseudo-code & Aptitude', score: 0, passingScore: 65, duration: '35 mins', status: 'PENDING', evaluatedAt: '--' },
      { roundNum: 2, title: 'Round 2: Behavioral Competency Profiling', type: 'Competency Test', score: 0, passingScore: 65, duration: '25 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 3, title: 'Round 3: Technical Architecture & Core CS Deep-Dive', type: 'Tech Interview', score: 0, passingScore: 70, duration: '30 mins', status: 'LOCKED', evaluatedAt: '--' },
      { roundNum: 4, title: 'Round 4: HR & Values Alignment Discussion', type: 'HR Interview', score: 0, passingScore: 65, duration: '20 mins', status: 'LOCKED', evaluatedAt: '--' },
    ]
  }
];

export interface MasterAssessmentLogViewProps {
  onSelectCompanyForPipeline?: (companyName: string) => void;
}

export const MasterAssessmentLogView: React.FC<MasterAssessmentLogViewProps> = ({ onSelectCompanyForPipeline }) => {
  const navigate = useNavigate();

  const [companyLogs, setCompanyLogs] = useState<MasterCompanyLog[]>(BASE_10_COMPANIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'tier1' | 'tier2' | 'tier3'>('all');
  const [expandedCompanies, setExpandedCompanies] = useState<{ [id: string]: boolean }>({});

  // Sync real candidate telemetry on mount
  useEffect(() => {
    try {
      localStorage.removeItem('placementos_10_companies_log');
    } catch {}

    const fetchRealSummary = async () => {
      try {
        const res = await api.get<{ companies: any[] }>('/api/history/company-summary');
        const realCompanies = res.data?.companies || [];

        setCompanyLogs((prevLogs) => {
          return prevLogs.map((comp) => {
            const rows = realCompanies.filter(
              (r: any) =>
                r.company_id?.toLowerCase() === comp.id.toLowerCase() ||
                r.company_name?.toLowerCase().includes(comp.name.toLowerCase())
            );
            const real = rows.length
              ? {
                  best_score: Math.max(...rows.map((r: any) => Number(r.best_score) || 0)),
                  latest_score: rows[0].latest_score,
                  total_attempts: rows.reduce((sum: number, r: any) => sum + (Number(r.total_attempts) || 0), 0),
                  updated_at: rows[0].updated_at,
                }
              : null;

            if (real && real.total_attempts > 0) {
              const bestSc = Math.round(real.best_score);
              const passed = bestSc >= 70;
              const dateStr = real.updated_at
                ? new Date(real.updated_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })
                : 'Recently';

              return {
                ...comp,
                bestScore: bestSc,
                lastAttemptScore: Math.round(real.latest_score),
                totalAttempts: real.total_attempts,
                lastTestedDate: dateStr,
                status: passed ? 'PASSED' : 'IN PROGRESS',
                rounds: comp.rounds.map((r) => {
                  if (r.roundNum === 1) {
                    return {
                      ...r,
                      score: bestSc,
                      status: passed ? 'PASSED' : 'RETAKE_AVAILABLE',
                      evaluatedAt: dateStr
                    };
                  } else if (r.roundNum === 2) {
                    return {
                      ...r,
                      status: passed ? 'RETAKE_AVAILABLE' : 'LOCKED'
                    };
                  }
                  return r;
                })
              };
            }
            return comp;
          });
        });

        // Auto-expand companies that have real attempts
        const autoExpanded: { [id: string]: boolean } = {};
        realCompanies.forEach((r: any) => {
          if (r.company_id && r.total_attempts > 0) {
            autoExpanded[r.company_id.toLowerCase()] = true;
          }
        });
        if (Object.keys(autoExpanded).length > 0) {
          setExpandedCompanies(autoExpanded);
        }
      } catch (err) {
        console.warn('Failed to load company summary:', err);
      }
    };

    fetchRealSummary();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedCompanies((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartOrRetake = (company: MasterCompanyLog) => {
    if (onSelectCompanyForPipeline) {
      onSelectCompanyForPipeline(company.name);
    } else {
      navigate(`/app/companies/${company.id}/journey`);
    }
  };

  const filteredCompanies = companyLogs.filter((comp) => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.role.toLowerCase().includes(searchQuery.toLowerCase());
    if (tierFilter === 'tier1') return matchesSearch && comp.tier.includes('Tier 1');
    if (tierFilter === 'tier2') return matchesSearch && comp.tier.includes('Tier 2');
    if (tierFilter === 'tier3') return matchesSearch && comp.tier.includes('Tier 3');
    return matchesSearch;
  });

  const totalAttemptCount = companyLogs.reduce((acc, c) => acc + c.totalAttempts, 0);
  const attemptedCompanies = companyLogs.filter((c) => c.totalAttempts > 0);
  const highestScore = attemptedCompanies.length > 0 ? Math.max(...attemptedCompanies.map((c) => c.bestScore)) : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner KPI Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0B1528] dark:via-[#091122] dark:to-[#070D18] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
              REAL CANDIDATE TELEMETRY
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {attemptedCompanies.length} of {companyLogs.length} Companies Attempted
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Company Master Assessment Log</span>
            <Trophy className="w-5 h-5 text-amber-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Real candidate audit trail. Displays strictly assessments you have actually attempted. Unattempted companies start from Round 1.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-slate-400">Total Attempts</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {totalAttemptCount} {totalAttemptCount === 1 ? 'Test' : 'Tests'}
            </p>
          </div>
          <div className="w-px h-10 bg-slate-200 dark:bg-white/10" />
          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-slate-400">Top Best Score</p>
            <p className={`text-lg font-black font-mono ${highestScore > 0 ? (highestScore >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500') : 'text-slate-400'}`}>
              {highestScore > 0 ? `${highestScore}%` : '--'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#0A1222] border border-slate-200 dark:border-white/10 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company (Amazon, Google, Zoho, TCS)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0070AD]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['all', 'tier1', 'tier2', 'tier3'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTierFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                tierFilter === tab
                  ? 'bg-[#0070AD] dark:bg-[#00C2FF] text-white dark:text-black shadow-xs'
                  : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab === 'all'
                ? 'All 10 Companies'
                : tab === 'tier1'
                ? 'Tier 1 Product'
                : tab === 'tier2'
                ? 'Tier 2 Unicorn'
                : 'Tier 3 Enterprise'}
            </button>
          ))}
        </div>
      </div>

      {/* Company Assessment Blocks */}
      <div className="space-y-4">
        {filteredCompanies.map((comp) => {
          const isExpanded = !!expandedCompanies[comp.id];
          const hasAttempt = comp.totalAttempts > 0;
          const isPassed = comp.bestScore >= 70;

          return (
            <Card
              key={comp.id}
              className={`p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1222] hover:border-slate-300 dark:hover:border-white/20 transition-all shadow-sm space-y-4 ${
                hasAttempt ? (isPassed ? 'ring-1 ring-emerald-500/20' : 'ring-1 ring-amber-500/20') : ''
              }`}
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                    {comp.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{comp.name}</h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 font-semibold">
                        {comp.tier}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        {comp.ctc}
                      </span>
                      {!hasAttempt && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 font-medium">
                          Not Attempted
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {comp.role} • Last Tested:{' '}
                      <strong className="font-mono text-slate-700 dark:text-slate-300">
                        {comp.lastTestedDate}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Score & Action Buttons */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Verified Best</span>
                    <span
                      className={`text-xl font-black font-mono ${
                        hasAttempt
                          ? isPassed
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-500'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {hasAttempt ? `${comp.bestScore}%` : '--'}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {hasAttempt ? `Attempt #${comp.totalAttempts}` : '0 Attempts'}
                    </span>
                  </div>

                  {hasAttempt ? (
                    <button
                      onClick={() => handleStartOrRetake(comp)}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-md hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Re-Take Test</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartOrRetake(comp)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:shadow-md hover:shadow-blue-500/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Round 1</span>
                    </button>
                  )}

                  {onSelectCompanyForPipeline && (
                    <button
                      onClick={() => onSelectCompanyForPipeline(comp.name)}
                      className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                      title="View 6-stage roadmap for this company"
                    >
                      <span>Roadmap</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  <button
                    onClick={() => toggleExpand(comp.id)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                    title={isExpanded ? 'Collapse round breakdown' : 'Expand round breakdown'}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Collapsible Round Breakdown */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2.5 overflow-hidden"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono px-1">
                      <span>4-Round Hiring Sequence (Round 1 to Final Round)</span>
                      <span>Passing Benchmark: ≥ 70%</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {comp.rounds.map((round) => {
                        const isLocked = round.status === 'LOCKED';
                        const isRoundPassed = round.status === 'PASSED';
                        const isAttempted = round.score > 0;

                        return (
                          <div
                            key={round.roundNum}
                            className={`p-3.5 rounded-xl border space-y-1.5 transition-all ${
                              isLocked
                                ? 'bg-slate-50/50 dark:bg-white/[0.01] border-slate-200/40 dark:border-white/[0.03] opacity-60'
                                : isRoundPassed
                                ? 'bg-emerald-500/[0.04] border-emerald-500/20'
                                : isAttempted
                                ? 'bg-amber-500/[0.04] border-amber-500/20'
                                : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200/70 dark:border-white/[0.06]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono font-bold text-[#0070AD] dark:text-[#00C2FF]">
                                ROUND 0{round.roundNum}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                                  isRoundPassed
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : isLocked
                                    ? 'bg-slate-100 dark:bg-white/[0.05] text-slate-400'
                                    : isAttempted
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                    : 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                                }`}
                              >
                                {isLocked ? 'LOCKED' : isRoundPassed ? 'PASSED' : isAttempted ? 'NEEDS RETEST' : 'PENDING'}
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                              {round.title.split(':')[1]?.trim() || round.title}
                            </h4>

                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              Type: {round.type}
                            </p>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-white/[0.04] text-xs">
                              <span className="text-slate-400 text-[10px]">Score:</span>
                              <span
                                className={`font-mono font-bold ${
                                  isAttempted
                                    ? isRoundPassed
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-amber-500'
                                    : 'text-slate-400'
                                }`}
                              >
                                {isAttempted ? `${round.score}%` : '--'}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                              <span>Duration: {round.duration}</span>
                              <span>{round.evaluatedAt}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default MasterAssessmentLogView;
