import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  History,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Building2,
  X,
  Target,
  ArrowUpRight,
  Layers,
  Award,
  BookOpen,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../../services/api';

interface CompanySummaryItem {
  company_id: string;
  company_name: string;
  tier: string;
  assessment_type: string;
  best_session_id: string;
  best_score: number;
  latest_score: number;
  first_score: number;
  total_attempts: number;
  improvement_delta: number;
  progress: 'Improving' | 'Mastered' | 'In Progress' | string;
  progress_color: 'emerald' | 'blue' | 'amber' | string;
  updated_at: string;
}

interface QuestionAnswerItem {
  id: string;
  question_id: string;
  topic: string;
  question_text: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  score_awarded: number;
  feedback?: string;
}

interface AttemptItem {
  session_id: string;
  attempt_number: number;
  assessment_type: string;
  assessment_title: string;
  score: number;
  max_score: number;
  accuracy: number;
  duration_seconds: number;
  duration_minutes: number;
  status: string;
  is_best_attempt: boolean;
  delta_from_previous: number;
  weak_topics: string[];
  strengths: string[];
  topic_breakdown: Record<string, number>;
  ai_feedback: string;
  completed_at: string;
  answers: QuestionAnswerItem[];
  total_questions: number;
  correct_answers: number;
}

interface CompanyHistoryDetail {
  company_id: string;
  company_name: string;
  tier: string;
  summary: {
    total_attempts: number;
    best_score: number;
    latest_score: number;
    first_score: number;
    improvement_delta: number;
    best_session_id?: string;
  };
  attempts: AttemptItem[];
}

export const CompanyAttemptHistory: React.FC = () => {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState<CompanySummaryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected company history modal
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [historyDetail, setHistoryDetail] = useState<CompanyHistoryDetail | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Expandable question review within attempt card
  const [expandedAttempt, setExpandedAttempt] = useState<number | null>(null);

  // Smart Revision Queue Modal state
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [revisionData, setRevisionData] = useState<any>(null);
  const [revisionLoading, setRevisionLoading] = useState(false);
  const [selectedRevisionTopic, setSelectedRevisionTopic] = useState<string>('ALL');

  // Real Skill Gap Modal state
  const [skillGapModalOpen, setSkillGapModalOpen] = useState(false);
  const [skillGapData, setSkillGapData] = useState<any>(null);
  const [skillGapLoading, setSkillGapLoading] = useState(false);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/api/history/company-summary');
      const data = res.data?.companies || res.companies || [];
      setSummaries(data);
    } catch {
      // Default demo data fallback
      setSummaries([
        {
          company_id: 'tcs',
          company_name: 'TCS (Tata Consultancy Services)',
          tier: 'TIER_3',
          assessment_type: 'TECHNICAL_ASSESSMENT',
          best_session_id: 'sess_tcs_2',
          best_score: 88.0,
          latest_score: 72.0,
          first_score: 65.0,
          total_attempts: 3,
          improvement_delta: 23.0,
          progress: 'Mastered',
          progress_color: 'emerald',
          updated_at: new Date().toISOString(),
        },
        {
          company_id: 'infosys',
          company_name: 'Infosys',
          tier: 'TIER_3',
          assessment_type: 'TECHNICAL_ASSESSMENT',
          best_session_id: 'sess_infy_2',
          best_score: 82.0,
          latest_score: 82.0,
          first_score: 75.0,
          total_attempts: 2,
          improvement_delta: 7.0,
          progress: 'Improving',
          progress_color: 'blue',
          updated_at: new Date().toISOString(),
        },
        {
          company_id: 'accenture',
          company_name: 'Accenture',
          tier: 'TIER_2',
          assessment_type: 'TECHNICAL_ASSESSMENT',
          best_session_id: 'sess_acc_1',
          best_score: 68.0,
          latest_score: 68.0,
          first_score: 68.0,
          total_attempts: 1,
          improvement_delta: 0.0,
          progress: 'In Progress',
          progress_color: 'amber',
          updated_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenHistory = async (companyId: string) => {
    setSelectedCompanyId(companyId);
    setHistoryLoading(true);
    setExpandedAttempt(null);
    try {
      const res: any = await api.get(`/api/history/${companyId}/attempts`);
      const detail = res.data || res;
      setHistoryDetail(detail);
    } catch {
      setHistoryDetail(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const toggleExpandAttempt = (attemptNum: number) => {
    setExpandedAttempt((prev) => (prev === attemptNum ? null : attemptNum));
  };

  const handleOpenRevisionQueue = async (companyId?: string) => {
    setRevisionModalOpen(true);
    setRevisionLoading(true);
    setSelectedRevisionTopic('ALL');
    try {
      const url = companyId ? `/api/history/revision-queue?company_id=${companyId}` : '/api/history/revision-queue';
      const res: any = await api.get(url);
      setRevisionData(res.data || res);
    } catch {
      setRevisionData(null);
    } finally {
      setRevisionLoading(false);
    }
  };

  const handleOpenSkillGap = async (companyId: string) => {
    setSkillGapModalOpen(true);
    setSkillGapLoading(true);
    try {
      const res: any = await api.get(`/api/history/${companyId}/skill-gap`);
      setSkillGapData(res.data || res);
    } catch {
      setSkillGapData(null);
    } finally {
      setSkillGapLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Main Dashboard Card: My Company Preparation */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-6 shadow-sm overflow-hidden relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/30 text-amber-500 border border-amber-500/30 font-bold">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  My Company Preparation
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                  <History className="w-3 h-3" />
                  All Attempts Preserved
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#9CA3AF] mt-0.5">
                Every attempt is permanently archived. Your personal best score is highlighted with 🏆 and tracked independently from your latest score.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleOpenRevisionQueue()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold transition-all shadow-sm"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Smart Revision Queue</span>
            </button>
            <Link
              to="/app/companies"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] hover:underline"
            >
              <span>Explore Target Companies</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Table / Grid View */}
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">Loading attempt records...</div>
        ) : summaries.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500">No company attempts recorded yet. Start a test to begin tracking!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4 text-center">Attempts</th>
                  <th className="py-3 px-4 text-center">🏆 Best Score</th>
                  <th className="py-3 px-4 text-center">Latest Score</th>
                  <th className="py-3 px-4 text-center">Improvement</th>
                  <th className="py-3 px-4 text-center">Progress Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {summaries.map((item) => {
                  return (
                    <motion.tr
                      key={item.company_id}
                      whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
                      className="group transition-colors"
                    >
                      {/* Company Name & Tier */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white font-bold text-xs border border-slate-200 dark:border-white/10">
                            {item.company_name.slice(0, 1)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white text-xs">
                              {item.company_name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {item.tier ? item.tier.replace('_', ' ') : 'Campus Drive'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Total Attempts */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                          <Layers className="w-3 h-3 text-[#0070AD] dark:text-[#00C2FF]" />
                          {item.total_attempts} {item.total_attempts === 1 ? 'Attempt' : 'Attempts'}
                        </span>
                      </td>

                      {/* 🏆 Best Score */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-amber-500/15 to-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          {item.best_score}/100
                        </span>
                      </td>

                      {/* Latest Score */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {item.latest_score}/100
                        </span>
                      </td>

                      {/* Improvement Delta */}
                      <td className="py-3.5 px-4 text-center">
                        {item.improvement_delta > 0 ? (
                          <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{item.improvement_delta} pts
                          </span>
                        ) : item.improvement_delta === 0 && item.total_attempts > 1 ? (
                          <span className="text-slate-500 font-medium">0 pts</span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Baseline</span>
                        )}
                      </td>

                      {/* Progress Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            item.progress === 'Mastered'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : item.progress === 'Improving'
                              ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {item.progress}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenSkillGap(item.company_id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-600 dark:text-purple-400 font-semibold text-[11px] transition-all"
                            title="View Skill Gap vs Company Requirements"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Skill Gaps</span>
                          </button>
                          <button
                            onClick={() => handleOpenHistory(item.company_id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 bg-[#0070AD]/10 hover:bg-[#0070AD]/20 border border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] font-semibold text-[11px] transition-all"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>History</span>
                          </button>
                          <Link
                            to={`/app/companies/${item.company_id}/journey`}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-semibold text-[11px] transition-all"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Retake</span>
                          </Link>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =========================================================================
          MODAL 2: Deep Chronological Attempt History Drilldown
      ========================================================================== */}
      <AnimatePresence>
        {selectedCompanyId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between p-6 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#070D18]">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/30 text-amber-500 border border-amber-500/30 font-bold text-xl">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {historyDetail?.company_name || selectedCompanyId.toUpperCase()} • Attempt History
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                        {historyDetail?.tier ? historyDetail.tier.replace('_', ' ') : 'Target Employer'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Chronological log of all test attempts. Even if a subsequent attempt has a lower score, your personal best is locked in.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedCompanyId(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Summary Metrics Bar */}
              {historyDetail?.summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-100/70 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-center">
                  <div className="p-2 rounded-xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Total Attempts</div>
                    <div className="text-lg font-black text-slate-900 dark:text-white">
                      {historyDetail.summary.total_attempts}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                    <div className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-500" />
                      <span>Best Score</span>
                    </div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {historyDetail.summary.best_score}/100
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Latest Score</div>
                    <div className="text-lg font-black text-slate-900 dark:text-white">
                      {historyDetail.summary.latest_score}/100
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Overall Gain</div>
                    <div className="text-lg font-black text-blue-600 dark:text-[#00C2FF]">
                      +{historyDetail.summary.improvement_delta} pts
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Body: Attempts Timeline */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {historyLoading ? (
                  <div className="py-12 text-center text-xs text-slate-500">Loading attempt history...</div>
                ) : !historyDetail?.attempts || historyDetail.attempts.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-500">No attempts logged yet for this company.</div>
                ) : (
                  historyDetail.attempts.map((att) => {
                    const isExpanded = expandedAttempt === att.attempt_number;

                    return (
                      <div
                        key={att.session_id}
                        className={`rounded-2xl border transition-all ${
                          att.is_best_attempt
                            ? 'border-emerald-500/40 bg-emerald-500/5 shadow-md shadow-emerald-500/5'
                            : 'border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#070D18]'
                        } p-5 space-y-3.5`}
                      >
                        {/* Attempt Card Top Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white font-black text-xs">
                              #{att.attempt_number}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                  {att.assessment_title || 'Technical Assessment'}
                                </h4>
                                {att.is_best_attempt && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-emerald-500 text-white shadow-sm">
                                    <Trophy className="w-3 h-3 text-amber-200" />
                                    <span>Personal Best Score</span>
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                                <Clock className="w-3 h-3" />
                                <span>{att.duration_minutes} mins duration</span>
                                <span>•</span>
                                <span>{new Date(att.completed_at).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            {/* Delta from previous attempt */}
                            {att.attempt_number > 1 && (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold border ${
                                  att.delta_from_previous >= 0
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                }`}
                              >
                                {att.delta_from_previous >= 0 ? `+${att.delta_from_previous} pts` : `${att.delta_from_previous} pts`}
                              </span>
                            )}

                            {/* Score Display */}
                            <div className="text-right">
                              <div className="text-base font-black text-slate-900 dark:text-white">
                                {att.score}/100
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Accuracy: {att.accuracy}%
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Topic Breakdown Bars */}
                        {att.topic_breakdown && Object.keys(att.topic_breakdown).length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                            {Object.entries(att.topic_breakdown).map(([topic, sc]) => (
                              <div
                                key={topic}
                                className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10"
                              >
                                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                                  <span className="truncate">{topic}</span>
                                  <span className="font-bold text-slate-900 dark:text-white">{sc}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      sc >= 80 ? 'bg-emerald-500' : sc >= 60 ? 'bg-blue-500' : 'bg-amber-500'
                                    }`}
                                    style={{ width: `${Math.min(sc, 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Weak Topics & Strengths */}
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                          {att.weak_topics?.length > 0 && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Weak:
                              </span>
                              {att.weak_topics.map((wt) => (
                                <span
                                  key={wt}
                                  className="px-2 py-0.5 rounded text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 font-medium"
                                >
                                  {wt}
                                </span>
                              ))}
                            </div>
                          )}

                          {att.strengths?.length > 0 && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Strong:
                              </span>
                              {att.strengths.map((st) => (
                                <span
                                  key={st}
                                  className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium"
                                >
                                  {st}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* AI Feedback */}
                        {att.ai_feedback && (
                          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                            <div className="leading-relaxed">
                              <strong>AI Feedback:</strong> {att.ai_feedback}
                            </div>
                          </div>
                        )}

                        {/* Expandable Question-by-Question Review */}
                        {att.answers && att.answers.length > 0 && (
                          <div>
                            <button
                              onClick={() => toggleExpandAttempt(att.attempt_number)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0070AD] dark:text-[#00C2FF] hover:underline"
                            >
                              <span>
                                {isExpanded ? 'Hide Question Breakdown' : `Review Questions & Answers (${att.answers.length})`}
                              </span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>

                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-3 space-y-2 border-t border-slate-200 dark:border-white/10 pt-3"
                              >
                                {att.answers.map((ans, aIdx) => (
                                  <div
                                    key={ans.id || aIdx}
                                    className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        Q{aIdx + 1}: {ans.question_text}
                                      </span>
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                                          ans.is_correct
                                            ? 'bg-emerald-500/15 text-emerald-400'
                                            : 'bg-rose-500/15 text-rose-400'
                                        }`}
                                      >
                                        {ans.is_correct ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                        {ans.is_correct ? 'Correct (+1)' : 'Incorrect (0)'}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                      <div className="p-2 rounded bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/5">
                                        <span className="text-slate-400 font-medium">Your Answer: </span>
                                        <span className={ans.is_correct ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                          {ans.user_answer || 'No Answer'}
                                        </span>
                                      </div>
                                      <div className="p-2 rounded bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/5">
                                        <span className="text-slate-400 font-medium">Correct Answer: </span>
                                        <span className="text-emerald-400 font-bold">
                                          {ans.correct_answer}
                                        </span>
                                      </div>
                                    </div>

                                    {ans.feedback && (
                                      <div className="text-[10px] text-slate-400 italic">
                                        {ans.feedback}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18]">
                <span className="text-xs text-slate-500">
                  Target Company: <strong>{historyDetail?.company_name || selectedCompanyId.toUpperCase()}</strong>
                </span>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedCompanyId(null)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-white"
                  >
                    Close
                  </button>
                  <Link
                    to={`/app/companies/${selectedCompanyId}/journey`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 active:scale-95 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake Assessment for {selectedCompanyId.toUpperCase()}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* =========================================================================
            MODAL 3: Smart Revision Queue (Targeted Practice on Past Mistakes)
        ========================================================================== */}
        {revisionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      Smart Revision Queue
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 font-bold">
                        {revisionData?.total_mistakes || 0} Questions to Drill
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Aggregated questions you answered incorrectly in past assessment attempts. Re-test and master them.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setRevisionModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {revisionLoading ? (
                  <div className="py-16 text-center text-xs text-slate-500">Compiling revision queue from past attempts...</div>
                ) : !revisionData || revisionData.total_mistakes === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-500 mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Clean Slate! No Unresolved Mistakes</div>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      All your previous assessment answers were correct, or you have not yet completed an assessment.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Topic Filters */}
                    {revisionData.topic_distribution && (
                      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100 dark:border-white/5">
                        <span className="text-xs font-semibold text-slate-500">Filter Topic:</span>
                        <button
                          onClick={() => setSelectedRevisionTopic('ALL')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                            selectedRevisionTopic === 'ALL'
                              ? 'bg-[#0070AD] text-white shadow-sm'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          All ({revisionData.total_mistakes})
                        </button>
                        {Object.entries(revisionData.topic_distribution).map(([topic, count]: [string, any]) => (
                          <button
                            key={topic}
                            onClick={() => setSelectedRevisionTopic(topic)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                              selectedRevisionTopic === topic
                                ? 'bg-[#0070AD] text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            }`}
                          >
                            {topic} ({count})
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Question List */}
                    <div className="space-y-3">
                      {revisionData.questions
                        .filter((q: any) => selectedRevisionTopic === 'ALL' || q.topic === selectedRevisionTopic)
                        .map((q: any, qIdx: number) => (
                          <div
                            key={q.id || qIdx}
                            className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {qIdx + 1}. {q.question_text}
                              </span>
                              <div className="flex gap-1.5 shrink-0">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-500">
                                  {q.topic}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 uppercase">
                                  {q.company_id}
                                </span>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-2 text-[11px] pt-1">
                              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 font-medium">
                                <strong>❌ Your Answer:</strong> {q.user_answer || '(Left Blank)'}
                              </div>
                              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-medium">
                                <strong>✅ Correct Answer:</strong> {q.correct_answer}
                              </div>
                            </div>

                            {q.feedback && (
                              <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-white/50 dark:bg-white/5 p-2 rounded-lg border border-slate-200 dark:border-white/10">
                                💡 <strong>Explanation:</strong> {q.feedback}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Tip: Re-testing your incorrect answers reinforces long-term retention before campus interviews.
                </span>
                <button
                  onClick={() => setRevisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all"
                >
                  Close Queue
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* =========================================================================
            MODAL 4: Company Readiness & Skill Gap Analyzer
        ========================================================================== */}
        {skillGapModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      Company Readiness & Skill Gap Analyzer
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-bold uppercase">
                        {skillGapData?.company_name}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Calculated directly from your verified assessment performance against company hiring standards.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSkillGapModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {skillGapLoading ? (
                  <div className="py-16 text-center text-xs text-slate-500">Analyzing company skill competencies...</div>
                ) : !skillGapData ? (
                  <div className="py-16 text-center text-xs text-slate-500">Could not retrieve skill gap data.</div>
                ) : (
                  <>
                    {/* Top Metric Cards */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500">🏆 Verified Best Score</div>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                          {skillGapData.overall_best_score}/100
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500">Assessment Status</div>
                        <div className="text-xs font-bold mt-1">
                          {skillGapData.ready_for_interview ? (
                            <span className="text-emerald-500">Interview Ready (≥75%)</span>
                          ) : (
                            <span className="text-amber-500">In Preparation (&lt;75%)</span>
                          )}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500">Recorded Attempts</div>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                          {skillGapData.total_attempts} Practice Runs
                        </div>
                      </div>
                    </div>

                    {/* Skill Breakdown Table */}
                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>Required Skill Competencies</span>
                        <span className="text-[11px] text-slate-500 font-normal">Based on test history</span>
                      </div>

                      <div className="space-y-2">
                        {skillGapData.skills?.map((item: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#070D18] space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {item.skill}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                                  {item.proficiency_score}%
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                    item.status === 'Strong'
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                      : item.status === 'Developing'
                                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              {item.recommendation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {skillGapData?.summary_note}
                </span>
                <button
                  onClick={() => setSkillGapModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all"
                >
                  Close Analysis
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CompanyAttemptHistory;
