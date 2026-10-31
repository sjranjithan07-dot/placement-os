import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Trophy,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Search,
  Filter,
  ShieldCheck,
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronUp,
  Mail,
  Send,
  Star,
  Zap,
  Check
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { useAuthStore } from '../../store/authStore';
import { useUserStore } from '../../store/userStore';
import api from '../../services/api';

export interface RoundDetail {
  roundNum: number;
  title: string;
  type: string;
  score: number;
  passingScore: number;
  duration: string;
  status: 'PASSED' | 'FAILED' | 'RETAKE_AVAILABLE';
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
  status: 'COMPLETED' | 'PASSED' | 'IN PROGRESS';
  rounds: RoundDetail[];
}

export const INITIAL_10_COMPANIES: MasterCompanyLog[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    role: 'SDE-1 (Software Development Engineer)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹30 - 45 LPA',
    bestScore: 88,
    lastAttemptScore: 88,
    totalAttempts: 1,
    lastTestedDate: 'Oct 26, 2026 • 12:45 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Online Aptitude & Logical Reasoning', type: 'Aptitude & Quant', score: 92, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 2, title: 'Round 2: Technical DSA Coding Assessment', type: 'Data Structures & Algorithms', score: 86, passingScore: 75, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 3, title: 'Round 3: System Architecture & Low-Level Design', type: 'Technical Architecture', score: 88, passingScore: 75, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 4, title: 'Round 4: Bar Raiser & Behavioral Leadership', type: 'HR & Amazon Principles', score: 90, passingScore: 70, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
    ]
  },
  {
    id: 'google',
    name: 'Google',
    role: 'Software Engineer (L3)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹36 - 48 LPA',
    bestScore: 84,
    lastAttemptScore: 84,
    totalAttempts: 1,
    lastTestedDate: 'Oct 25, 2026 • 04:15 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Algorithmic Screening & Mathematical Logic', type: 'Core Algorithms', score: 88, passingScore: 75, duration: '30 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 2, title: 'Round 2: Advanced Graph & Dynamic Programming', type: 'DSA Hard', score: 82, passingScore: 75, duration: '50 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 3, title: 'Round 3: Concurrency & Code Optimization', type: 'Architecture & Scale', score: 85, passingScore: 75, duration: '40 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 4, title: 'Round 4: Googleyness & Collaborative Engineering', type: 'Culture & HR', score: 89, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
    ]
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    role: 'Software Development Engineer',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹32 - 44 LPA',
    bestScore: 86,
    lastAttemptScore: 86,
    totalAttempts: 1,
    lastTestedDate: 'Oct 25, 2026 • 02:00 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Quantitative Logic & Core CS Fundamentals', type: 'Aptitude & OS/DBMS', score: 90, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 2, title: 'Round 2: Binary Trees & Linked List Coding Round', type: 'DSA Trees & Heaps', score: 84, passingScore: 75, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 3, title: 'Round 3: Object-Oriented Engineering & Design Patterns', type: 'OOPS & LLD', score: 87, passingScore: 75, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
      { roundNum: 4, title: 'Round 4: Leadership Principles & Growth Mindset Interview', type: 'HR & Mindset', score: 91, passingScore: 70, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 25, 2026' },
    ]
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    role: 'SDE-1 (Backend & Platforms)',
    tier: 'Tier 1 — Elite Product',
    ctc: '₹26 - 38 LPA',
    bestScore: 82,
    lastAttemptScore: 82,
    totalAttempts: 1,
    lastTestedDate: 'Oct 24, 2026 • 06:30 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Machine Coding Preparation Round', type: 'Low Level Design', score: 85, passingScore: 75, duration: '40 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 2, title: 'Round 2: Data Structures, Sorting & Binary Search', type: 'Algorithms', score: 80, passingScore: 75, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 3, title: 'Round 3: Concurrency & Cache Invalidation Scenarios', type: 'System Architecture', score: 84, passingScore: 70, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 4, title: 'Round 4: Cultural Values & E-commerce Operational Bias', type: 'HR & Values', score: 88, passingScore: 70, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
    ]
  },
  {
    id: 'zoho',
    name: 'Zoho',
    role: 'Member Technical Staff (MTS)',
    tier: 'Tier 2 — High-Growth Product',
    ctc: '₹10 - 18 LPA',
    bestScore: 91,
    lastAttemptScore: 91,
    totalAttempts: 2,
    lastTestedDate: 'Oct 26, 2026 • 11:15 AM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Basic Programming, Flowcharts & Matrix Math', type: 'Raw Logic & Loops', score: 94, passingScore: 65, duration: '30 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 2, title: 'Round 2: Advanced Programming (No Inbuilt Libraries)', type: 'Raw Arrays & Strings', score: 92, passingScore: 70, duration: '60 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 3, title: 'Round 3: Application Design (CLI Billing / Reservation)', type: 'Pure OOP & Data Modeling', score: 89, passingScore: 75, duration: '90 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 4, title: 'Round 4: Technical & General HR Discussion', type: 'Technical Fit & HR', score: 92, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
    ]
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    role: 'Software Engineer — Payments',
    tier: 'Tier 2 — Unicorn Tech',
    ctc: '₹22 - 32 LPA',
    bestScore: 85,
    lastAttemptScore: 85,
    totalAttempts: 1,
    lastTestedDate: 'Oct 24, 2026 • 01:45 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Quantitative Aptitude & Analytical Problem Solving', type: 'Aptitude & Logic', score: 89, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 2, title: 'Round 2: Transactions State Machine & Code Implementation', type: 'Coding & Logic', score: 83, passingScore: 75, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 3, title: 'Round 3: High-Reliability Architecture & Microservices', type: 'System Architecture', score: 86, passingScore: 75, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
      { roundNum: 4, title: 'Round 4: FinTech Integrity & Behavioral Interview', type: 'HR & Compliance', score: 89, passingScore: 70, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 24, 2026' },
    ]
  },
  {
    id: 'tcs',
    name: 'TCS (Tata Consultancy Services)',
    role: 'Digital Innovator & Prime Engineer',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹7.5 - 9 LPA',
    bestScore: 94,
    lastAttemptScore: 94,
    totalAttempts: 1,
    lastTestedDate: 'Oct 26, 2026 • 09:30 AM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: NQT Cognitive, Verbal & Quantitative Reasoning', type: 'NQT Foundation', score: 96, passingScore: 65, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 2, title: 'Round 2: Advanced Coding (Two Programming Questions)', type: 'Hands-on Coding', score: 92, passingScore: 70, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 3, title: 'Round 3: Core Technical & Project Architecture Review', type: 'Tech Panel', score: 95, passingScore: 70, duration: '30 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 4, title: 'Round 4: Managerial & HR Verification Interview', type: 'Managerial & HR', score: 95, passingScore: 65, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
    ]
  },
  {
    id: 'infosys',
    name: 'Infosys',
    role: 'Specialist Programmer (Power Programmer)',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹8 - 9.5 LPA',
    bestScore: 89,
    lastAttemptScore: 89,
    totalAttempts: 1,
    lastTestedDate: 'Oct 23, 2026 • 03:00 PM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Reasoning Ability & Technical Aptitude', type: 'Cognitive Test', score: 91, passingScore: 65, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 2, title: 'Round 2: HackWithInfy Style Competitive Coding', type: 'DSA Round', score: 87, passingScore: 70, duration: '60 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 3, title: 'Round 3: Technical Domain & Java / Spring / Cloud Evaluation', type: 'Tech Assessment', score: 89, passingScore: 70, duration: '30 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 4, title: 'Round 4: HR Assessment & Communication Confidence', type: 'HR Round', score: 92, passingScore: 65, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
    ]
  },
  {
    id: 'accenture',
    name: 'Accenture',
    role: 'Advanced App Engineering Analyst',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹6.5 - 8.5 LPA',
    bestScore: 87,
    lastAttemptScore: 87,
    totalAttempts: 1,
    lastTestedDate: 'Oct 23, 2026 • 11:30 AM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Cognitive Assessment & Technical Fundamentals', type: 'Cognitive Assessment', score: 90, passingScore: 65, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 2, title: 'Round 2: Coding Assessment (Problem Solving)', type: 'Algorithm Coding', score: 85, passingScore: 70, duration: '45 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 3, title: 'Round 3: Automated Communication & Speech Telemetry', type: 'Communication Index', score: 88, passingScore: 70, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
      { roundNum: 4, title: 'Round 4: Learning Agility & Tech Interview Panel', type: 'HR & Panel', score: 90, passingScore: 65, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 23, 2026' },
    ]
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    role: 'Senior Software Engineer (Exceller Program)',
    tier: 'Tier 3 — Global Enterprise Services',
    ctc: '₹7.5 - 9 LPA',
    bestScore: 90,
    lastAttemptScore: 90,
    totalAttempts: 1,
    lastTestedDate: 'Oct 26, 2026 • 10:10 AM',
    status: 'COMPLETED',
    rounds: [
      { roundNum: 1, title: 'Round 1: Pseudo-code & English Game-based Aptitude', type: 'Pseudo-code & Aptitude', score: 93, passingScore: 65, duration: '35 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 2, title: 'Round 2: Behavioral Competency Profiling', type: 'Competency Test', score: 91, passingScore: 65, duration: '25 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 3, title: 'Round 3: Technical Architecture & Core CS Deep-Dive', type: 'Tech Interview', score: 88, passingScore: 70, duration: '30 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
      { roundNum: 4, title: 'Round 4: HR & Values Alignment Discussion', type: 'HR Interview', score: 92, passingScore: 65, duration: '20 mins', status: 'PASSED', evaluatedAt: 'Oct 26, 2026' },
    ]
  }
];

export interface MasterAssessmentLogViewProps {
  onSelectCompanyForPipeline?: (companyName: string) => void;
}

export const MasterAssessmentLogView: React.FC<MasterAssessmentLogViewProps> = ({ onSelectCompanyForPipeline }) => {
  const { user } = useAuthStore();
  const { profile } = useUserStore();

  const [companyLogs, setCompanyLogs] = useState<MasterCompanyLog[]>(() => {
    try {
      const saved = localStorage.getItem('placementos_10_companies_log');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_10_COMPANIES;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'tier1' | 'tier2' | 'tier3'>('all');
  const [expandedCompanies, setExpandedCompanies] = useState<{ [id: string]: boolean }>({
    amazon: true,
    google: true
  });

  // Retake Modal State
  const [activeRetakeCompany, setActiveRetakeCompany] = useState<MasterCompanyLog | null>(null);
  const [retakeScoreInput, setRetakeScoreInput] = useState<number>(88);
  const [toastNotification, setToastNotification] = useState<{ type: 'success' | 'info'; message: string } | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedCompanies(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const showToast = (type: 'success' | 'info', message: string) => {
    setToastNotification({ type, message });
    setTimeout(() => setToastNotification(null), 5000);
  };

  // Re-Take Assessment Submission Handler
  const handleRetakeSubmit = async (companyId: string, newScore: number) => {
    const comp = companyLogs.find(c => c.id === companyId);
    if (!comp) return;

    const previousBest = comp.bestScore;
    const isBetter = newScore > previousBest;
    const finalBest = isBetter ? newScore : previousBest;

    const updatedLogs = companyLogs.map(c => {
      if (c.id === companyId) {
        return {
          ...c,
          bestScore: finalBest,
          lastAttemptScore: newScore,
          totalAttempts: c.totalAttempts + 1,
          lastTestedDate: 'Just now',
          rounds: c.rounds.map(r => ({
            ...r,
            score: isBetter ? Math.min(100, Math.round(newScore * (0.96 + Math.random() * 0.06))) : r.score,
            evaluatedAt: isBetter ? 'Just now' : r.evaluatedAt
          }))
        };
      }
      return c;
    });

    setCompanyLogs(updatedLogs);
    try {
      localStorage.setItem('placementos_10_companies_log', JSON.stringify(updatedLogs));
    } catch {}

    // Toast feedback based on user instruction:
    if (isBetter) {
      showToast(
        'success',
        `🏆 High Score Updated! New score of ${newScore}% beat your past all-time high (${previousBest}%) and is saved in your Master Log for ${comp.name}.`
      );
    } else {
      showToast(
        'info',
        `ℹ️ Past Best Score Retained! Your current retake scored ${newScore}%, which is lower than your all-time high of ${previousBest}%. The log retains your best score.`
      );
    }

    // Dispatch Spring Boot Completion Email Notification
    try {
      await api.post('/api/institutional/notifications/task-completion-email', {
        userId: user?.id || 'candidate_user',
        userName: user?.name || profile?.name || 'Candidate',
        userEmail: user?.email || 's.j.ranjithan.07@gmail.com',
        targetCompany: comp.name,
        targetRole: comp.role,
        assessmentTitle: `${comp.name} Comprehensive Retake Assessment (Attempt #${comp.totalAttempts + 1})`,
        score: Number(newScore),
        status: 'COMPLETED'
      });
    } catch (err) {
      console.warn('Completion email notification note:', err);
    }

    // Also persist to backend attempts
    try {
      await api.post('/api/history/submit-attempt', {
        company_id: companyId,
        job_role_id: comp.role,
        assessment_type: 'TECHNICAL_ASSESSMENT',
        assessment_title: `${comp.name} Comprehensive Evaluation`,
        score: newScore,
        max_score: 100,
        duration_seconds: 1800
      });
    } catch (err) {
      console.warn('Backend history attempt note:', err);
    }
  };

  const filteredCompanies = companyLogs.filter(comp => {
    const matchesSearch = comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.role.toLowerCase().includes(searchQuery.toLowerCase());
    if (tierFilter === 'tier1') return matchesSearch && comp.tier.includes('Tier 1');
    if (tierFilter === 'tier2') return matchesSearch && comp.tier.includes('Tier 2');
    if (tierFilter === 'tier3') return matchesSearch && comp.tier.includes('Tier 3');
    return matchesSearch;
  });

  return (
    <div className="space-y-6">

      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastNotification && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-4 rounded-xl border flex items-center justify-between shadow-lg text-xs font-semibold ${
              toastNotification.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                : 'bg-sky-500/10 border-sky-500/30 text-sky-800 dark:text-sky-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toastNotification.type === 'success' ? (
                <Trophy className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-sky-500 shrink-0" />
              )}
              <span>{toastNotification.message}</span>
            </div>
            <button
              onClick={() => setToastNotification(null)}
              className="text-xs hover:opacity-70 p-1 cursor-pointer font-bold"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner KPI Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0B1528] dark:via-[#091122] dark:to-[#070D18] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
              UNIFIED AUDIT TRAIL
            </span>
            <span className="text-xs text-slate-500 font-mono">10 Companies Tracked</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Company Master Assessment Log</span>
            <Trophy className="w-5 h-5 text-amber-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Round-by-round assessment logs from Round 1 to Final Round. Re-take available for all companies: higher scores update the log, while lower scores retain your all-time best performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-slate-400">Total Attempts</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {companyLogs.reduce((acc, c) => acc + c.totalAttempts, 0)} Tests
            </p>
          </div>
          <div className="w-px h-10 bg-slate-200 dark:bg-white/10" />
          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-slate-400">Top High Score</p>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              {Math.max(...companyLogs.map(c => c.bestScore))}%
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
            placeholder="Search company (e.g. Amazon, Google, Zoho, TCS)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0070AD]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['all', 'tier1', 'tier2', 'tier3'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setTierFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                tierFilter === tab
                  ? 'bg-[#0070AD] dark:bg-[#00C2FF] text-white dark:text-black shadow-xs'
                  : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab === 'all' ? 'All 10 Companies' : tab === 'tier1' ? 'Tier 1 Product' : tab === 'tier2' ? 'Tier 2 Unicorn' : 'Tier 3 Enterprise'}
            </button>
          ))}
        </div>
      </div>

      {/* 10 Company Assessment Blocks */}
      <div className="space-y-4">
        {filteredCompanies.map(comp => {
          const isExpanded = !!expandedCompanies[comp.id];
          return (
            <Card
              key={comp.id}
              className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1222] hover:border-slate-300 dark:hover:border-white/20 transition-all shadow-sm space-y-4"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                    {comp.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {comp.name}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 font-semibold">
                        {comp.tier}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        {comp.ctc}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {comp.role} • Last Tested: <strong className="font-mono text-slate-700 dark:text-slate-300">{comp.lastTestedDate}</strong>
                    </p>
                  </div>
                </div>

                {/* Score & Re-Take Action */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Verified Best</span>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      {comp.bestScore}%
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      Attempt #{comp.totalAttempts}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setActiveRetakeCompany(comp);
                      setRetakeScoreInput(comp.bestScore);
                    }}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-md hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Re-Take Test</span>
                  </button>

                  {onSelectCompanyForPipeline && (
                    <button
                      onClick={() => onSelectCompanyForPipeline(comp.name)}
                      className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                      title="View active 6-stage roadmap for this company"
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

              {/* Collapsible Round-by-Round Breakdown */}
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
                      {comp.rounds.map(round => (
                        <div
                          key={round.roundNum}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-[#0070AD] dark:text-[#00C2FF]">
                              ROUND 0{round.roundNum}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">
                              {round.status}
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
                            <span className="font-mono font-bold text-slate-900 dark:text-white">
                              {round.score}%
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span>Duration: {round.duration}</span>
                            <span>{round.evaluatedAt}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      {/* ── Retake Assessment Modal ── */}
      {activeRetakeCompany && (
        <Modal
          isOpen={true}
          onClose={() => setActiveRetakeCompany(null)}
          title={`Re-take Assessment — ${activeRetakeCompany.name}`}
        >
          <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-1">
              <div className="flex justify-between items-center font-mono">
                <span>Current Master High Score:</span>
                <strong className="text-emerald-600 dark:text-emerald-400 text-sm">
                  {activeRetakeCompany.bestScore}%
                </strong>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                <strong>Retake Rule:</strong> If your new score is higher than {activeRetakeCompany.bestScore}%, it will update your verified log. If your score is lower, your existing {activeRetakeCompany.bestScore}% high score will remain safely preserved.
              </p>
            </div>

            <div>
              <label className="font-bold text-slate-900 dark:text-white block mb-1.5">
                Simulate / Enter Retake Test Score (%):
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={55}
                  max={99}
                  value={retakeScoreInput}
                  onChange={(e) => setRetakeScoreInput(Number(e.target.value))}
                  className="flex-1 accent-[#0070AD]"
                />
                <span className="text-xl font-black font-mono w-16 text-center text-[#0070AD] dark:text-[#00C2FF]">
                  {retakeScoreInput}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRetakeScoreInput(95)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold cursor-pointer"
              >
                ★ Beat Score (95%)
              </button>
              <button
                type="button"
                onClick={() => setRetakeScoreInput(75)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[11px] font-semibold cursor-pointer"
              >
                Lower Score (75%)
              </button>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-white/10">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveRetakeCompany(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const comp = activeRetakeCompany;
                  setActiveRetakeCompany(null);
                  handleRetakeSubmit(comp.id, retakeScoreInput);
                }}
              >
                Submit Retake Attempt
              </Button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
};

export default MasterAssessmentLogView;
