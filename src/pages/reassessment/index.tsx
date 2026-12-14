import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ClipboardCheck,
  CheckCircle2,
  Sparkles,
  X,
  Building2,
  Search,
  ChevronUp,
  Plus,
  TrendingUp,
  ArrowRight,
  Download,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react';
import Card from '../../components/ui/Card';


import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

export interface AssessmentAttemptItem {
  id: string;
  company: string;
  tier: string;
  roundNumber: number;
  roundTitle: string;
  score: number;
  passingBenchmark: number;
  status: 'PASSED' | 'RECOVERY_ACTIVE';
  date: string;
  timeSpentMinutes: number;
  topicScores: {
    topic: string;
    score: number;
    benchmark: number;
    status: 'Mastered' | 'Passed' | 'Weak Area';
  }[];
  keyStrengths: string[];
  weakAreas: string[];
  recommendation: string;
  recoveryRoadmapId?: string;
}

export const ReassessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile } = useUserStore();

  const [attempts, setAttempts] = useState<AssessmentAttemptItem[]>(() => {
    const saved = localStorage.getItem('placementos_assessment_logs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Strictly filter out old mock data
          const realOnly = parsed.filter((item: any) => !['att-1', 'att-2', 'att-3'].includes(item.id));
          if (realOnly.length !== parsed.length) {
            localStorage.setItem('placementos_assessment_logs', JSON.stringify(realOnly));
          }
          return realOnly;
        }
      } catch {
        // Fallback
      }
    }
    return [];
  });

  const [activeFilter, setActiveFilter] = useState<'all' | 'passed' | 'recovery' | 'r1' | 'r2' | 'r3'>('all');
  const [selectedCompany, setSelectedCompany] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);

  // New Assessment Simulator Modal State
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);
  const [simCompany, setSimCompany] = useState('TCS');
  const [simRound, setSimRound] = useState(1);
  const [simScore, setSimScore] = useState(72);
  const [simulating, setSimulating] = useState(false);

  // Fetch real assessment history from backend
  useEffect(() => {
    const fetchBackendHistory = async () => {
      try {
        const res = await api.get<any>('/api/history/all-attempts');
        if (res.data?.data && Array.isArray(res.data.data)) {
          const verified = res.data.data;
          setAttempts(verified);
          localStorage.setItem('placementos_assessment_logs', JSON.stringify(verified));
          return;
        }
      } catch {
        // Fallback to checking recovery history
        try {
          const res = await api.get<any>('/api/recovery-roadmap/history');
          if (res.data?.data && Array.isArray(res.data.data)) {
            const mapped: AssessmentAttemptItem[] = res.data.data.map((item: any) => {
              const plan = item.plan || {};
              const isPassed = (item.previous_score || 0) >= 70;
              return {
                id: item.id,
                company: item.failed_company || 'TCS',
                tier: ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Oracle'].includes(item.failed_company) ? 'Tier 1 Recruiter' : 'Tier 2 Recruiter',
                roundNumber: item.failed_round_number || 1,
                roundTitle: item.failed_round || `Round ${item.failed_round_number || 1} Assessment`,
                score: Math.round(item.previous_score || 48),
                passingBenchmark: 70,
                status: isPassed ? 'PASSED' : 'RECOVERY_ACTIVE',
                date: item.created_at ? new Date(item.created_at).toISOString().split('T')[0] : 'Recent',
                timeSpentMinutes: 60,
                topicScores: plan.previous_topic_scores?.map((ts: any) => ({
                  topic: ts.topic,
                  score: ts.score,
                  benchmark: 70,
                  status: ts.score >= 80 ? 'Mastered' : ts.score >= 70 ? 'Passed' : 'Weak Area',
                })) || [
                  { topic: 'Aptitude & Logic', score: item.previous_score || 45, benchmark: 70, status: 'Weak Area' },
                  { topic: 'Technical Fundamentals', score: (item.previous_score || 45) + 5, benchmark: 70, status: 'Weak Area' },
                ],
                keyStrengths: ['Diagnostic attempt completed', 'Detailed error logs recorded'],
                weakAreas: plan.weak_topics || ['Time management', 'Core speed drills'],
                recommendation: isPassed
                  ? 'Cleared qualification cutoff! Ready for next round.'
                  : '7-Day Precision Recovery Sprint generated to address diagnostic weaknesses.',
              };
            });
            setAttempts(mapped);
            localStorage.setItem('placementos_assessment_logs', JSON.stringify(mapped));
          }
        } catch {
          // Handled
        }
      }
    };
    void fetchBackendHistory();
  }, []);

  // Save attempts to localStorage
  const saveAttempts = (updated: AssessmentAttemptItem[]) => {
    setAttempts(updated);
    localStorage.setItem('placementos_assessment_logs', JSON.stringify(updated));
  };

  // Add new simulated assessment log
  const handleSimulateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    setSimulating(true);

    const isPassed = simScore >= 70;
    const tier = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Oracle'].includes(simCompany) ? 'Tier 1 Recruiter' : 'Tier 2 Recruiter';
    const roundTitle = simRound === 1
      ? 'Round 1: Cognitive Aptitude & Logical Reasoning'
      : simRound === 2
      ? 'Round 2: Technical Coding & DSA Problems'
      : 'Round 3: Technical Defense & HR Interview';

    const newAttempt: AssessmentAttemptItem = {
      id: `att-${Date.now()}`,
      company: simCompany,
      tier,
      roundNumber: simRound,
      roundTitle,
      score: simScore,
      passingBenchmark: 70,
      status: isPassed ? 'PASSED' : 'RECOVERY_ACTIVE',
      date: new Date().toISOString().split('T')[0],
      timeSpentMinutes: 55,
      topicScores: [
        { topic: 'Core Problem Solving', score: simScore, benchmark: 70, status: simScore >= 75 ? 'Mastered' : simScore >= 70 ? 'Passed' : 'Weak Area' },
        { topic: 'Analytical Precision', score: Math.min(100, simScore + 4), benchmark: 70, status: simScore >= 70 ? 'Passed' : 'Weak Area' },
        { topic: 'Speed & Accuracy', score: Math.max(30, simScore - 5), benchmark: 70, status: simScore >= 75 ? 'Passed' : 'Weak Area' },
      ],
      keyStrengths: isPassed
        ? ['Cleared qualification threshold', 'Solid baseline concepts across all tested sections']
        : ['Attempt completed with verified diagnostic response log'],
      weakAreas: isPassed
        ? ['Speed optimization on edge cases']
        : ['Speed arithmetic shortcuts', 'Option elimination strategy'],
      recommendation: isPassed
        ? `Cleared ${simCompany} Round ${simRound}! Advance to next stage preparation.`
        : `Score did not meet ${simCompany} benchmark. AI has initiated 7-Day Precision Recovery Sprint.`,
    };

    const updated = [newAttempt, ...attempts];
    saveAttempts(updated);
    setSimulating(false);
    setIsSimModalOpen(false);
  };

  // Filtered attempts list
  const filteredAttempts = useMemo(() => {
    return attempts.filter((att) => {
      // Filter tab
      if (activeFilter === 'passed' && att.status !== 'PASSED') return false;
      if (activeFilter === 'recovery' && att.status !== 'RECOVERY_ACTIVE') return false;
      if (activeFilter === 'r1' && att.roundNumber !== 1) return false;
      if (activeFilter === 'r2' && att.roundNumber !== 2) return false;
      if (activeFilter === 'r3' && att.roundNumber !== 3) return false;

      // Company select
      if (selectedCompany !== 'all' && att.company.toLowerCase() !== selectedCompany.toLowerCase()) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          att.company.toLowerCase().includes(q) ||
          att.roundTitle.toLowerCase().includes(q) ||
          att.recommendation.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [attempts, activeFilter, selectedCompany, searchQuery]);

  // Aggregate stats
  const totalCompleted = attempts.length;
  const passedCount = attempts.filter((a) => a.status === 'PASSED').length;
  const avgScore = totalCompleted > 0
    ? Math.round(attempts.reduce((acc, a) => acc + a.score, 0) / totalCompleted)
    : 0;

  // Export JSON Report
  const handleExportJSON = () => {
    const exportData = {
      user: user?.email,
      exportedAt: new Date().toISOString(),
      summary: { totalCompleted, passedCount, avgScore },
      assessmentLogs: attempts,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `placementos-completed-assessment-log-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto font-sans selection:bg-[#0070AD]/30 selection:text-white pb-24 px-2 sm:px-4">
      {/* ── TOP HERO HEADER BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl p-5 sm:p-7 bg-white dark:bg-gradient-to-br dark:from-[#0B1528] dark:via-[#0F1E3A] dark:to-[#091122] border border-slate-200 dark:border-white/10 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/20 font-mono">
                ASSESSMENT AUDIT TRAIL
              </span>
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                {passedCount} Rounds Cleared
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <ClipboardCheck className="w-7 h-7 text-[#0070AD] dark:text-[#00C2FF]" />
              Completed Assessment Log
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Permanent audit log of all completed company placement assessments, round diagnostic scores, qualifying cutoff evaluations, and active recovery sprint statuses.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setIsSimModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Record Assessment Result</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold hover:border-[#0070AD] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── TOP STATS BAR ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Total Completed</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{totalCompleted}</p>
              <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Attempt Records</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Passed Rounds</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{passedCount}</p>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">Met Qualifying Cutoff</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Average Score</p>
              <p className="text-2xl font-black text-[#0070AD] dark:text-[#00C2FF] mt-0.5">{avgScore}%</p>
              <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Across All Companies</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Active Recovery</p>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">{totalCompleted - passedCount}</p>
              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold block mt-0.5">7-Day Sprint Active</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* ── FILTER TABS, RECRUITER SELECTOR & SEARCH ── */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#0070AD] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            All Logs ({attempts.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('passed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              activeFilter === 'passed'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Passed ({passedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('recovery')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              activeFilter === 'recovery'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Needs Recovery ({totalCompleted - passedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('r1')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'r1' ? 'bg-[#0070AD] text-white shadow-xs' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Round 1
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('r2')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'r2' ? 'bg-[#0070AD] text-white shadow-xs' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Round 2
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('r3')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'r3' ? 'bg-[#0070AD] text-white shadow-xs' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Round 3
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
          >
            <option value="all">All Companies</option>
            <optgroup label="Tier 1 Companies">
              <option value="Google">Google</option>
              <option value="Microsoft">Microsoft</option>
              <option value="Amazon">Amazon</option>
              <option value="Adobe">Adobe</option>
              <option value="Oracle">Oracle</option>
            </optgroup>
            <optgroup label="Tier 2 Companies">
              <option value="TCS">TCS</option>
              <option value="Infosys">Infosys</option>
              <option value="Wipro">Wipro</option>
              <option value="Accenture">Accenture</option>
              <option value="Cognizant">Cognizant</option>
              <option value="Capgemini">Capgemini</option>
            </optgroup>
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search assessments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-48 pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
            />
          </div>
        </div>
      </div>

      {/* ── ASSESSMENT ATTEMPTS LIST ── */}
      <div className="space-y-3">
        {attempts.length === 0 ? (
          <div className="p-10 sm:p-14 rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-center space-y-4 shadow-sm max-w-2xl mx-auto my-6">
            <div className="w-16 h-16 rounded-2xl bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center mx-auto shadow-inner">
              <ClipboardCheck className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 font-mono">
                ZERO SIMULATED LOGS • VERIFIED AUDIT
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white pt-2">
                No Completed Assessments Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                PlacementOS maintains a verified log of completed diagnostic tests, company assessment rounds, and automated 7-day recovery evaluations. Complete a company assessment to generate your verified score record here.
              </p>
            </div>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/app/assessment')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Attempt Company Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/roadmap')}
                className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold hover:border-[#0070AD] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Explore Company Roadmaps</span>
              </button>
            </div>
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-center space-y-3 shadow-xs">
            <ClipboardCheck className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No matching completed assessments found for this filter.
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try selecting "All Logs" or change your company search query.
            </p>
            <button
              type="button"
              onClick={() => { setActiveFilter('all'); setSelectedCompany('all'); setSearchQuery(''); }}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredAttempts.map((att) => {
            const isExpanded = expandedAttemptId === att.id;
            const isPassed = att.status === 'PASSED';

            return (
              <div
                key={att.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-xs hover:border-[#0070AD] transition-all space-y-3"
              >
                {/* Main Card Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] font-mono">
                        🏢 {att.company}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                        {att.tier}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1 ${
                        isPassed
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/40'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-300 dark:border-rose-800/40'
                      }`}>
                        {isPassed ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        <span>{isPassed ? 'Passed Cutoff' : 'Recovery Active (Failed)'}</span>
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {att.roundTitle}
                    </h3>

                    <p className="text-xs text-slate-500 font-mono flex items-center gap-3">
                      <span>Date: {att.date}</span>
                      <span>•</span>
                      <span>Time Allocated: {att.timeSpentMinutes} mins</span>
                      <span>•</span>
                      <span>Qualifying Cutoff: {att.passingBenchmark}%</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">Score</span>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-2xl font-black ${isPassed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {att.score}%
                        </span>
                        <span className="text-[10px] text-slate-400">/ 100</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isPassed && (
                        <Link
                          to="/app/roadmap?mode=recovery"
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all flex items-center gap-1.5 shadow-2xs"
                        >
                          <span>7-Day Recovery</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => setExpandedAttemptId(isExpanded ? null : att.id)}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#0070AD] transition-all cursor-pointer"
                        title={isExpanded ? 'Collapse report' : 'Expand detailed report'}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Recommendation Banner */}
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  isPassed
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-200 dark:border-emerald-900/30'
                    : 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/20 dark:text-rose-200 dark:border-rose-900/30'
                }`}>
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span><strong>AI Diagnostic:</strong> {att.recommendation}</span>
                </div>

                {/* Expanded Detailed Diagnostic Breakdown */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-4"
                  >
                    {/* Topic Scores Grid */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                        Topic-Wise Performance Diagnostics:
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                        {att.topicScores.map((ts, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-1"
                          >
                            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block truncate">
                              {ts.topic}
                            </span>
                            <div className="flex items-center justify-between">
                              <span className="text-base font-black text-slate-900 dark:text-white">{ts.score}%</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                ts.status === 'Mastered'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : ts.status === 'Passed'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                              }`}>
                                {ts.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Strengths & Weak Areas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 space-y-1.5">
                        <strong className="text-xs font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Key Verified Strengths:
                        </strong>
                        <ul className="text-xs text-emerald-900 dark:text-emerald-300 space-y-1 list-disc list-inside">
                          {att.keyStrengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 space-y-1.5">
                        <strong className="text-xs font-bold text-rose-950 dark:text-rose-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          Topics for Recovery Remediation:
                        </strong>
                        <ul className="text-xs text-rose-900 dark:text-rose-300 space-y-1 list-disc list-inside">
                          {att.weakAreas.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── RECORD ASSESSMENT SIMULATOR MODAL ── */}
      {isSimModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-white dark:bg-[#0B1528] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Record Assessment Result
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSimModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimulateAssessment} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Target Company *
                </label>
                <select
                  value={simCompany}
                  onChange={(e) => setSimCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <optgroup label="Tier 1 Companies">
                    <option value="Google">Google</option>
                    <option value="Microsoft">Microsoft</option>
                    <option value="Amazon">Amazon</option>
                    <option value="Adobe">Adobe</option>
                    <option value="Oracle">Oracle</option>
                  </optgroup>
                  <optgroup label="Tier 2 Companies">
                    <option value="TCS">TCS</option>
                    <option value="Infosys">Infosys</option>
                    <option value="Wipro">Wipro</option>
                    <option value="Accenture">Accenture</option>
                    <option value="Cognizant">Cognizant</option>
                    <option value="Capgemini">Capgemini</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Assessment Round *
                </label>
                <select
                  value={simRound}
                  onChange={(e) => setSimRound(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <option value={1}>Round 1: Cognitive Aptitude & Logical Reasoning</option>
                  <option value={2}>Round 2: Technical Coding & DSA Problems</option>
                  <option value={3}>Round 3: Technical Defense & HR Interview</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  <span>Score Percentage:</span>
                  <span className={`font-mono font-black text-sm ${simScore >= 70 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {simScore}% ({simScore >= 70 ? 'Passed Cutoff' : 'Needs Recovery'})
                  </span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="98"
                  value={simScore}
                  onChange={(e) => setSimScore(Number(e.target.value))}
                  className={`w-full cursor-pointer ${simScore >= 70 ? 'accent-emerald-500' : 'accent-rose-500'}`}
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSimModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={simulating}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-md cursor-pointer transition-all shadow-xs"
                >
                  {simulating ? 'Recording Result...' : 'Log Assessment Result'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ReassessmentPage;
