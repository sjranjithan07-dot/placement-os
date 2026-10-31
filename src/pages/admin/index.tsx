import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Users,
  MessageSquare,
  Search,
  RefreshCw,
  Mail,
  Send,
  CheckCircle2,
  Clock,
  Sparkles,
  GraduationCap,
  AlertTriangle,
  Building2,
  Filter,
  CheckCircle,
  Clock3,
  Calendar,
  Layers,
  Bug,
  Code2,
  MessageCircle,
  UserCheck,
  UserX,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export type AdminTab = 'students' | 'feedback';

interface StudentLoginItem {
  id: string;
  name: string;
  email: string;
  created_at: string;
  last_login_at: string | null;
  login_count?: number;
  attempts_count?: number;
  passed_count?: number;
  failed_count?: number;
  college?: string;
  degree?: string;
  branch?: string;
  target_role?: string;
  readiness_score?: number;
  suspended?: number | boolean;
}

interface StudentFeedbackItem {
  id: string;
  user_id: string;
  category: string;
  title: string;
  message: string;
  target_company: string | null;
  status: 'PENDING' | 'REVIEWED' | 'PLANNED' | 'IMPLEMENTED' | 'REJECTED';
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_email: string;
  college?: string;
  target_role?: string;
}

export const AdminPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: AdminTab = rawTab === 'feedback' ? 'feedback' : 'students';

  // ── 1. STUDENTS / LOGINS STATE ──
  const [students, setStudents] = useState<StudentLoginItem[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState<'all' | 'recent' | 'active'>('all');

  // ── 2. FEEDBACK STATE ──
  const [feedbacks, setFeedbacks] = useState<StudentFeedbackItem[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<string>('all');
  const [replyText, setReplyText] = useState<{ [id: string]: string }>({});
  const [updatingFeedbackId, setUpdatingFeedbackId] = useState<string | null>(null);
  const [activeFeedbackModal, setActiveFeedbackModal] = useState<StudentFeedbackItem | null>(null);

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Switch tabs
  const handleTabChange = (tab: AdminTab) => {
    setSearchParams({ tab });
  };

  // Fetch logged in students / candidate list (Spring Boot first, fallback to FastAPI)
  const fetchStudents = useCallback(async () => {
    setLoadingStudents(true);
    try {
      let res;
      const queryParams = studentSearch.trim() ? { search: studentSearch.trim() } : undefined;
      try {
        res = await api.get<{ data: StudentLoginItem[] }>('/api/institutional/admin/students', queryParams);
      } catch {
        res = await api.get<{ data: StudentLoginItem[] }>('/api/admin/students', queryParams);
      }
      const list = Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
      setStudents(list);
    } catch {
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  }, [studentSearch]);

  // Fetch student suggestions / feedback (Spring Boot first, fallback to FastAPI)
  const fetchFeedbacks = useCallback(async () => {
    setLoadingFeedback(true);
    try {
      let res;
      try {
        res = await api.get<{ data: StudentFeedbackItem[] }>('/api/institutional/admin/feedback');
      } catch {
        res = await api.get<{ data: StudentFeedbackItem[] }>('/api/admin/suggestions');
      }
      const list = Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
      setFeedbacks(list);
    } catch {
      setFeedbacks([]);
    } finally {
      setLoadingFeedback(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents();
    } else {
      fetchFeedbacks();
    }
  }, [activeTab, fetchStudents, fetchFeedbacks]);

  // Reply or update status of student feedback
  const handleUpdateFeedback = async (id: string, newStatus: string, replyMessage?: string) => {
    setUpdatingFeedbackId(id);
    try {
      try {
        await api.patch(`/api/institutional/admin/feedback/${id}`, {
          status: newStatus,
          admin_reply: replyMessage || replyText[id] || undefined
        });
      } catch {
        await api.patch(`/api/admin/suggestions/${id}`, {
          status: newStatus,
          admin_reply: replyMessage || replyText[id] || undefined
        });
      }
      showNotification('success', 'Student feedback status updated successfully via Spring Boot!');
      // Refresh feedbacks
      fetchFeedbacks();
      if (activeFeedbackModal && activeFeedbackModal.id === id) {
        setActiveFeedbackModal((prev) => prev ? { ...prev, status: newStatus as any, admin_reply: replyMessage || replyText[id] || prev.admin_reply } : null);
      }
    } catch (err: any) {
      showNotification('error', err?.response?.data?.detail || 'Failed to update feedback status.');
    } finally {
      setUpdatingFeedbackId(null);
    }
  };

  // Filter students
  const filteredStudents = useMemo(() => {
    let list = [...students];
    if (studentSearch.trim()) {
      const q = studentSearch.toLowerCase();
      list = list.filter((s) =>
        s.name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.branch?.toLowerCase().includes(q) ||
        s.college?.toLowerCase().includes(q)
      );
    }
    if (studentFilter === 'recent') {
      list = list.filter((s) => s.last_login_at);
      list.sort((a, b) => new Date(b.last_login_at || 0).getTime() - new Date(a.last_login_at || 0).getTime());
    } else if (studentFilter === 'active') {
      list = list.filter((s) => (s.attempts_count || 0) > 0);
    }
    return list;
  }, [students, studentSearch, studentFilter]);

  // Filter feedbacks
  const filteredFeedbacks = useMemo(() => {
    let list = [...feedbacks];
    if (feedbackStatusFilter !== 'all') {
      list = list.filter((f) => f.status === feedbackStatusFilter);
    }
    return list;
  }, [feedbacks, feedbackStatusFilter]);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Never logged in';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'feature':
        return <Sparkles className="w-4 h-4 text-sky-400" />;
      case 'bug':
        return <Bug className="w-4 h-4 text-rose-400" />;
      case 'questions':
        return <Code2 className="w-4 h-4 text-emerald-400" />;
      case 'ui_ux':
        return <Layers className="w-4 h-4 text-violet-400" />;
      default:
        return <MessageCircle className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/20">
              <ShieldCheck className="w-3.5 h-3.5" /> PlacementOS Administration
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor registered candidate logins and review student feedback.
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-white/[0.06] rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
          <button
            onClick={() => handleTabChange('students')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'students'
                ? 'bg-white dark:bg-[#0070AD] text-[#0070AD] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Candidate Logins</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/20 font-mono">
              {students.length}
            </span>
          </button>

          <button
            onClick={() => handleTabChange('feedback')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'feedback'
                ? 'bg-white dark:bg-[#0070AD] text-[#0070AD] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Student Feedback</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-mono">
              {feedbacks.length}
            </span>
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between shadow-sm animate-fade-in ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-3 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: CANDIDATE LOGINS & PROFILES
          ───────────────────────────────────────────────────────────── */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Total Registered Users
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {students.length}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500">
                  <Users className="w-6 h-6" />
                </div>
              </div>
            </Card>

            <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Active Logins Recorded
                  </p>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                    {students.filter((s) => s.last_login_at).length}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                  <Clock className="w-6 h-6" />
                </div>
              </div>
            </Card>

            <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    With Practice Attempts
                  </p>
                  <p className="text-2xl font-black text-violet-600 dark:text-violet-400 mt-1">
                    {students.filter((s) => (s.attempts_count || 0) > 0).length}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-500">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>
            </Card>
          </div>

          {/* Search and Filters Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#0A1222] p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search candidates by name, email, department or college..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0070AD]/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={studentFilter}
                onChange={(e) => setStudentFilter(e.target.value as any)}
                aria-label="Filter students by status"
                className="px-3 py-2 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">All Registered Students</option>
                <option value="recent">Recently Logged In First</option>
                <option value="active">Active Test Takers Only</option>
              </select>

              <button
                onClick={fetchStudents}
                disabled={loadingStudents}
                className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 transition-colors"
                title="Refresh candidate list"
              >
                <RefreshCw className={`w-4 h-4 ${loadingStudents ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Students Login Table */}
          <Card className="overflow-hidden border-slate-200 dark:border-white/10 bg-white dark:bg-[#070D18]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-white/[0.03] text-xs uppercase tracking-wider font-semibold text-slate-700 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
                  <tr>
                    <th scope="col" className="px-6 py-3.5">Candidate Details</th>
                    <th scope="col" className="px-6 py-3.5">Department / College</th>
                    <th scope="col" className="px-6 py-3.5">Last Login Time</th>
                    <th scope="col" className="px-6 py-3.5 text-center">Attempts</th>
                    <th scope="col" className="px-6 py-3.5">Target Role</th>
                    <th scope="col" className="px-6 py-3.5 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {loadingStudents ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0070AD]" />
                        <span>Loading candidate login records…</span>
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <span>No candidate login records match the current filter.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((st) => (
                      <tr
                        key={st.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
                              {st.name ? st.name.charAt(0).toUpperCase() : 'C'}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <span>{st.name || 'Candidate'}</span>
                                {st.last_login_at && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" title="Has active login history" />
                                )}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3" />
                                <span>{st.email}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="text-slate-900 dark:text-white font-medium text-xs">
                            {st.branch || st.degree || 'General CS / IT'}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {st.college || 'Institution Candidate'}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          {st.last_login_at ? (
                            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{formatDate(st.last_login_at)}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">Not recorded yet</span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 font-mono">
                            {st.attempts_count || 0}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.04] px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">
                            {st.target_role || 'Software Engineer'}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right text-xs text-slate-500 dark:text-slate-400 font-mono">
                          {formatDate(st.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 2: STUDENT FEEDBACK & SUGGESTIONS
          ───────────────────────────────────────────────────────────── */}
      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Feedback Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card className="p-4 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Total Feedbacks</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{feedbacks.length}</p>
            </Card>

            <Card className="p-4 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-amber-600 dark:text-amber-400">Pending Review</p>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {feedbacks.filter((f) => f.status === 'PENDING').length}
              </p>
            </Card>

            <Card className="p-4 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-sky-600 dark:text-sky-400">Reviewed / Planned</p>
              <p className="text-2xl font-black text-sky-600 dark:text-sky-400 mt-1">
                {feedbacks.filter((f) => f.status === 'REVIEWED' || f.status === 'PLANNED').length}
              </p>
            </Card>

            <Card className="p-4 border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0B1528]/80 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-emerald-600 dark:text-emerald-400">Implemented</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {feedbacks.filter((f) => f.status === 'IMPLEMENTED').length}
              </p>
            </Card>
          </div>

          {/* Status Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#0A1222] p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              {['all', 'PENDING', 'REVIEWED', 'PLANNED', 'IMPLEMENTED'].map((stat) => (
                <button
                  key={stat}
                  onClick={() => setFeedbackStatusFilter(stat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    feedbackStatusFilter === stat
                      ? 'bg-[#0070AD] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {stat === 'all' ? 'All Feedbacks' : stat}
                </button>
              ))}
            </div>

            <button
              onClick={fetchFeedbacks}
              disabled={loadingFeedback}
              className="p-2 self-end sm:self-auto rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 transition-colors"
              title="Refresh feedbacks"
            >
              <RefreshCw className={`w-4 h-4 ${loadingFeedback ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Feedbacks Grid */}
          {loadingFeedback ? (
            <div className="py-16 text-center text-slate-400 bg-white dark:bg-[#070D18] rounded-xl border border-slate-200 dark:border-white/10">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0070AD]" />
              <p className="text-sm">Loading student feedback submissions…</p>
            </div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="py-16 text-center text-slate-400 bg-white dark:bg-[#070D18] rounded-xl border border-slate-200 dark:border-white/10">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-40 text-amber-500" />
              <p className="text-base font-semibold text-slate-700 dark:text-slate-300">No Student Feedback Found</p>
              <p className="text-xs text-slate-500 mt-1">Students have not submitted feedback for this status category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFeedbacks.map((item) => (
                <Card
                  key={item.id}
                  className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1222] flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  {/* Top Bar: Category & Status */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10">
                        {getCategoryIcon(item.category)}
                        <span className="capitalize">{item.category}</span>
                      </div>

                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          item.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/30'
                            : item.status === 'IMPLEMENTED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    {/* Feedback Title & Message */}
                    <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                      {item.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap line-clamp-4">
                      {item.message}
                    </p>

                    {item.target_company && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-[#0070AD] dark:text-[#00C2FF] font-medium">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Target: {item.target_company}</span>
                      </div>
                    )}

                    {/* Student Info */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {item.user_name || 'Anonymous Student'}
                        </span>
                        <div className="text-[11px] text-slate-400">{item.user_email}</div>
                      </div>
                      <div className="text-right">
                        <div>{formatDate(item.created_at)}</div>
                      </div>
                    </div>

                    {/* Existing Admin Reply if any */}
                    {item.admin_reply && (
                      <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-200">
                        <span className="font-bold flex items-center gap-1 text-emerald-700 dark:text-emerald-400 mb-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Admin Reply:
                        </span>
                        {item.admin_reply}
                      </div>
                    )}
                  </div>

                  {/* Actions: Quick Reply / Update Status */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="Write quick reply to student..."
                        value={replyText[item.id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [item.id]: e.target.value })}
                        className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0070AD]"
                      />
                      <button
                        onClick={() => handleUpdateFeedback(item.id, 'REVIEWED', replyText[item.id])}
                        disabled={updatingFeedbackId === item.id}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#0070AD] hover:bg-[#005a8c] text-white rounded-lg flex items-center gap-1 shrink-0 transition-colors"
                      >
                        <Send className="w-3 h-3" /> Reply
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">Mark Status:</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleUpdateFeedback(item.id, 'REVIEWED')}
                          className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-100 text-[11px] font-medium"
                        >
                          Reviewed
                        </button>
                        <button
                          onClick={() => handleUpdateFeedback(item.id, 'PLANNED')}
                          className="px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-100 text-[11px] font-medium"
                        >
                          Planned
                        </button>
                        <button
                          onClick={() => handleUpdateFeedback(item.id, 'IMPLEMENTED')}
                          className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-[11px] font-medium"
                        >
                          Implemented
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
