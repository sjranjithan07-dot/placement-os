import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Zap,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  X,
  Mail,
  Send,
  MessageSquare,
  MessageSquarePlus,
  LoaderCircle,
  UserCheck,
  UserX,
  Sliders,
  Sparkles,
  Layers,
  GraduationCap,
  Building2,
  Calendar,
  Flame,
  ArrowRight,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { useAuthStore, isAdminUser } from '../../store/authStore';

type Tab = 'candidates' | 'suggestions';

interface Overview {
  users: number;
  active_today: number;
  ai_requests_today: number;
  submissions: number;
  violations: number;
  suspended: number;
  attempts_total: number;
  active_recovery: number;
  suggestions: number;
  pending_suggestions: number;
}

interface Candidate {
  id: string;
  name: string;
  email: string;
  created_at: string;
  last_login_at?: string | null;
  login_count?: number;
  suspended: number;
  ai_daily_limit: number | null;
  ai_requests: number;
  submissions: number;
  target_role: string;
  target_companies: string[];
  target_tier: string;
  college?: string;
  degree?: string;
  branch?: string;
  cgpa?: string;
  readiness_score: number;
  skills: string[];
  attempts_count: number;
  passed_count: number;
  failed_count: number;
  plans_count: number;
  suggestions_count: number;
}

interface CandidateDetail {
  user: {
    id: string;
    name: string;
    email: string;
    created_at: string;
    last_login_at?: string | null;
  };
  recent_logins?: string[];
  settings: {
    ai_daily_limit: number | null;
    suspended: number;
  };
  profile: {
    targetRole?: string;
    targetCompanies?: string[];
    targetTier?: string;
    scores?: {
      readiness?: number;
      aptitudeScore?: number;
      codingScore?: number;
      interviewScore?: number;
    };
    skills?: string[];
    college?: string;
    degree?: string;
    branch?: string;
    cgpa?: string;
    gradYear?: string;
  };
  attempts: {
    id: string;
    company_id: string;
    role_id: string;
    round_id: string;
    attempt_no: number;
    score: number;
    outcome: string;
    created_at: string;
  }[];
  recovery_plans: {
    id: string;
    company_id: string;
    failed_round_id: string;
    retake_due: string;
    payload?: {
      weak_topics?: string[];
      days?: { day: number; focus: string; activity: string; completed: boolean }[];
    };
    created_at: string;
  }[];
  emails: {
    id: string;
    email_type: string;
    subject: string;
    body: string;
    scheduled_for: string;
    sent_at: string | null;
    status: string;
    created_at: string;
  }[];
  suggestions: {
    id: string;
    category: string;
    title: string;
    message: string;
    target_company: string | null;
    status: string;
    admin_reply: string | null;
    created_at: string;
  }[];
  submissions: {
    id: string;
    problem_title?: string;
    language: string;
    status: string;
    execution_time: number;
    submitted_at: string;
  }[];
}

interface SuggestionItem {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  category: string;
  title: string;
  message: string;
  target_company: string | null;
  status: string;
  admin_reply: string | null;
  created_at: string;
  last_login_at?: string | null;
  target_role?: string;
  target_tier?: string;
  college?: string;
  readiness_score?: number;
}

function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return 'Never';
  const diff = Date.now() - new Date(dateStr).getTime();
  if (isNaN(diff)) return 'Recently';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { user: authUser } = useAuthStore();
  const isAdmin = isAdminUser(authUser);

  const [tab, setTab] = useState<Tab>('candidates');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);

  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Deep Candidate Inspector Modal
  const [inspectUserId, setInspectUserId] = useState<string | null>(null);
  const [candidateDetail, setCandidateDetail] = useState<CandidateDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [customAiLimit, setCustomAiLimit] = useState<string>('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Direct Message to Student state
  const [dmSubject, setDmSubject] = useState('');
  const [dmBody, setDmBody] = useState('');
  const [sendingDm, setSendingDm] = useState(false);

  // Suggestion review modal state
  const [inspectSuggestion, setInspectSuggestion] = useState<SuggestionItem | null>(null);
  const [suggestionStatus, setSuggestionStatus] = useState<string>('REVIEWED');
  const [suggestionReply, setSuggestionReply] = useState('');
  const [savingSuggestion, setSavingSuggestion] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [o, u, sug] = await Promise.all([
        api.get<Overview>('/api/admin/overview'),
        api.get<Candidate[]>('/api/admin/users'),
        api.get<SuggestionItem[]>('/api/admin/suggestions'),
      ]);
      setOverview(o.data);
      setCandidates(u.data || []);
      setSuggestions(sug.data || []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const loadCandidateDetail = async (userId: string) => {
    setInspectUserId(userId);
    setLoadingDetail(true);
    try {
      const res = await api.get<CandidateDetail>(`/api/admin/users/${userId}/detail`);
      setCandidateDetail(res.data);
      setCustomAiLimit(res.data.settings.ai_daily_limit !== null ? String(res.data.settings.ai_daily_limit) : '');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not fetch candidate details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!inspectUserId) return;
    setSavingSettings(true);
    try {
      const parsedLimit = customAiLimit.trim() === '' ? null : Number(customAiLimit);
      await api.patch(`/api/admin/users/${inspectUserId}/settings`, {
        ai_daily_limit: parsedLimit,
      });
      setNotice('Candidate AI quota limits updated successfully!');
      await load();
      await loadCandidateDetail(inspectUserId);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to update user quota settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleSuspend = async () => {
    if (!candidateDetail) return;
    const nextSuspended = !Boolean(candidateDetail.settings.suspended);
    try {
      await api.patch(`/api/admin/users/${candidateDetail.user.id}/settings`, {
        suspended: nextSuspended,
      });
      setNotice(nextSuspended ? 'Account suspended.' : 'Account reactivated.');
      await load();
      await loadCandidateDetail(candidateDetail.user.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not change account suspension state.');
    }
  };

  const handleSendDm = async (e: FormEvent) => {
    e.preventDefault();
    if (!inspectUserId || !dmSubject.trim() || !dmBody.trim()) return;
    setSendingDm(true);
    try {
      await api.post(`/api/admin/users/${inspectUserId}/message`, {
        subject: dmSubject.trim(),
        body: dmBody.trim(),
      });
      setNotice(`Direct notification delivered to candidate!`);
      setDmSubject('');
      setDmBody('');
      await loadCandidateDetail(inspectUserId);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not deliver message.');
    } finally {
      setSendingDm(false);
    }
  };

  const handleUpdateSuggestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!inspectSuggestion) return;
    setSavingSuggestion(true);
    try {
      await api.patch(`/api/admin/suggestions/${inspectSuggestion.id}`, {
        status: suggestionStatus,
        admin_reply: suggestionReply.trim() || null,
      });
      setNotice(`Suggestion status updated to ${suggestionStatus}!`);
      setInspectSuggestion(null);
      await load();
      if (inspectUserId) {
        await loadCandidateDetail(inspectUserId);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not update suggestion.');
    } finally {
      setSavingSuggestion(false);
    }
  };

  const visibleCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.college && c.college.toLowerCase().includes(q)) ||
        (c.target_role && c.target_role.toLowerCase().includes(q));

      const matchesTier =
        tierFilter === 'ALL' ||
        (c.target_tier && c.target_tier.toLowerCase().includes(tierFilter.toLowerCase()));

      const isToday = (dateStr?: string | null) => {
        if (!dateStr) return false;
        try {
          return new Date(dateStr).toDateString() === new Date().toDateString();
        } catch {
          return false;
        }
      };

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'SUSPENDED' && Boolean(c.suspended)) ||
        (statusFilter === 'ACTIVE' && !Boolean(c.suspended)) ||
        (statusFilter === 'LOGGED_IN_TODAY' && isToday(c.last_login_at));

      return matchesQuery && matchesTier && matchesStatus;
    });
  }, [candidates, query, tierFilter, statusFilter]);

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Admin Access Restricted</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          This portal is reserved for platform owners. Your current email ({authUser?.email}) does not match the configured admin address.
        </p>
        <Button variant="primary" size="md" onClick={() => navigate('/app/dashboard')} className="mt-6">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* ── Page Header ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-[#0070AD]/15 text-[#0070AD] dark:bg-[#00C2FF]/15 dark:text-[#00C2FF] border border-[#0070AD]/30">
              Admin Console
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              s.j.ranjithan.07@gmail.com
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            User Details & Usage Statistics
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Complete real-time directory of registered candidates, academic profiles, AI telemetry, and activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#0070AD]' : ''}`} />
          Refresh Stats
        </button>
      </header>

      {/* ── Platform & Usage Metric Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Total Users</span>
            <Users className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
          </div>
          <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">{overview?.users ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Registered students</p>
        </Card>

        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Active Today</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <p className="mt-2 text-xl font-black text-amber-600 dark:text-amber-400">{overview?.active_today ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Active with AI today</p>
        </Card>

        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">AI Usage Today</span>
            <BarChart3 className="w-3.5 h-3.5 text-cyan-500" />
          </div>
          <p className="mt-2 text-xl font-black text-cyan-600 dark:text-cyan-400">{overview?.ai_requests_today ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Cloud AI requests</p>
        </Card>

        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Submissions</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-600 dark:text-emerald-400">{overview?.submissions ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Code submissions</p>
        </Card>

        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Tests Taken</span>
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <p className="mt-2 text-xl font-black text-indigo-600 dark:text-indigo-400">{overview?.attempts_total ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Assessments completed</p>
        </Card>

        <Card className="p-3.5 border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Messages Inbox</span>
            <MessageSquarePlus className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <p className="mt-2 text-xl font-black text-purple-600 dark:text-purple-400">{overview?.suggestions ?? 0}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">{overview?.pending_suggestions ?? 0} pending review</p>
        </Card>
      </div>

      {/* Notifications / Alerts */}
      {error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="p-1 hover:text-white cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="p-1 hover:text-white cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </p>
      )}

      {/* ── Focused 2 Tabs ── */}
      <nav className="flex gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setTab('candidates')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            tab === 'candidates'
              ? 'bg-[#0070AD] text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users Directory & Usage Telemetry</span>
          <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20 text-current font-bold">
            {candidates.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('suggestions')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            tab === 'suggestions'
              ? 'bg-[#0070AD] text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Student Messages & Feedback</span>
          {(overview?.pending_suggestions ?? 0) > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-amber-400 text-slate-950 font-black">
              {overview?.pending_suggestions}
            </span>
          )}
        </button>
      </nav>

      {/* ================= TAB 1: USERS DIRECTORY & USAGE ================= */}
      {tab === 'candidates' && (
        <Card className="overflow-hidden border-slate-200/80 dark:border-white/10 shadow-lg">
          {/* Table Header Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 p-4 bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, college, role…"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD] shadow-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-[#0070AD]"
              >
                <option value="ALL">All Target Tiers</option>
                <option value="Tier-1">Tier-1 Product</option>
                <option value="Tier-2">Tier-2 Growth/SaaS</option>
                <option value="Tier-3">Tier-3 Enterprise IT</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-[#0070AD]"
              >
                <option value="ALL">All Status</option>
                <option value="LOGGED_IN_TODAY">🟢 Active Today</option>
                <option value="ACTIVE">Active Accounts</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>

          {/* User Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 dark:bg-[#070D18] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="p-3 font-semibold">User Details</th>
                  <th className="p-3 font-semibold">Academic Profile</th>
                  <th className="p-3 font-semibold">Target Goal & Tier</th>
                  <th className="p-3 font-semibold">AI Usage (Requests)</th>
                  <th className="p-3 font-semibold">Activity & Tests</th>
                  <th className="p-3 font-semibold">Account Status</th>
                  <th className="p-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {visibleCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 px-4 text-center">
                      <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400">
                          <Users className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Zero Registered Students
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                            No candidate accounts have logged in or registered yet. As soon as a student registers, their profile, degree, CGPA, target tier, and placement telemetry will appear here in real-time.
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleCandidates.map((cand) => {
                    const isSuspended = Boolean(cand.suspended);
                    const tier = cand.target_tier || 'Tier-1';
                    const tierBadgeClass =
                      tier === 'Tier-1'
                        ? 'border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10'
                        : tier === 'Tier-2'
                        ? 'border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10'
                        : 'border-teal-500/30 text-teal-600 dark:text-teal-400 bg-teal-500/10';

                    return (
                      <tr
                        key={cand.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        {/* 1. User Name & Email */}
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => void loadCandidateDetail(cand.id)}
                            className="text-left group cursor-pointer"
                          >
                            <span className="block font-bold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors">
                              {cand.name}
                            </span>
                            <span className="font-mono text-xs text-[#0070AD] dark:text-[#00C2FF] font-semibold underline underline-offset-2">
                              {cand.email}
                            </span>
                          </button>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {cand.last_login_at ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span>Logged in {formatRelativeTime(cand.last_login_at)}</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-mono">
                                Joined {new Date(cand.created_at).toLocaleDateString()}
                              </span>
                            )}
                            {Boolean(cand.login_count && cand.login_count > 1) && (
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                                · {cand.login_count} logins
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 2. Academic Info */}
                        <td className="p-3">
                          <span className="block font-semibold text-slate-800 dark:text-slate-200">
                            {cand.college || '—'}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {cand.degree || 'B.Tech'} {cand.branch ? `· ${cand.branch}` : ''}
                            {cand.cgpa ? ` · ${cand.cgpa} CGPA` : ''}
                          </span>
                        </td>

                        {/* 3. Target Track & Tier */}
                        <td className="p-3">
                          <span className="block font-semibold text-slate-800 dark:text-slate-200">
                            {cand.target_role || 'Software Engineer'}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${tierBadgeClass}`}>
                              {tier}
                            </span>
                            {cand.target_companies && cand.target_companies.length > 0 && (
                              <span className="text-[10px] text-slate-500 font-mono">
                                ({cand.target_companies.length} companies)
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 4. AI Usage */}
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                              {cand.ai_requests}
                            </span>
                            <span className="text-[10px] text-slate-500">requests</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                            {cand.ai_daily_limit !== null ? `Limit: ${cand.ai_daily_limit}/day` : 'Default quota'}
                          </span>
                        </td>

                        {/* 5. Activity & Readiness */}
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                              {cand.attempts_count} tests
                            </span>
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                              ({cand.passed_count} passed)
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            {cand.submissions} code submissions · {cand.readiness_score}% readiness
                          </span>
                        </td>

                        {/* 6. Account Status */}
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isSuspended
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {isSuspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>

                        {/* 7. Action Button */}
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void loadCandidateDetail(cand.id)}
                              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-[#0070AD]/10 text-slate-600 dark:text-slate-300 hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-semibold"
                              title="Send In-App Message to Student"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                              <span>Message</span>
                            </button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => void loadCandidateDetail(cand.id)}
                              className="cursor-pointer text-xs"
                            >
                              View Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ================= TAB 2: STUDENT MESSAGES & FEEDBACK ================= */}
      {tab === 'suggestions' && (
        <Card className="overflow-hidden border-slate-200/80 dark:border-white/10 shadow-lg">
          <div className="border-b border-slate-200 dark:border-white/10 p-4 bg-slate-50/50 dark:bg-white/[0.02]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Student Suggestions & Direct Feedback Inbox
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Messages submitted by candidates across the platform. You can review and send direct responses.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/5">
            {suggestions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No feedback or suggestions submitted yet.
              </div>
            ) : (
              suggestions.map((sug) => (
                <div
                  key={sug.id}
                  className="p-5 hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {sug.title}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-bold">
                        {sug.category}
                      </span>
                      {sug.target_company && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                          {sug.target_company}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          sug.status === 'IMPLEMENTED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : sug.status === 'REVIEWED'
                            ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {sug.status}
                      </span>
                    </div>

                    {/* Candidate Identity, Academic & Live Progress Strip */}
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100/70 dark:bg-white/[0.02] p-2 rounded-xl border border-slate-200/80 dark:border-white/5">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        👤 {sug.user_name} ({sug.user_email})
                      </span>
                      {sug.college && <span>🎓 {sug.college}</span>}
                      <span>🎯 {sug.target_role || 'Software Engineer'} ({sug.target_tier || 'Tier-1'})</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF]">
                        📊 {sug.readiness_score ?? 0}% Readiness
                      </span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        🟢 Login: {formatRelativeTime(sug.last_login_at)}
                      </span>
                      <span className="text-slate-400 font-mono">
                        ⏱ Submitted {new Date(sug.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs">
                      {sug.message}
                    </p>

                    {sug.admin_reply && (
                      <div className="p-3 rounded-xl bg-gradient-to-r from-[#0070AD]/10 to-blue-500/10 text-xs text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/25 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[10px] uppercase font-mono tracking-wider flex items-center gap-1.5">
                            <Mail className="w-3 h-3" />
                            Admin In-App Response Delivered:
                          </span>
                          <span className="text-[10px] text-emerald-500 font-semibold">✓ Visible to student in-app</span>
                        </div>
                        <p className="text-slate-800 dark:text-slate-200">{sug.admin_reply}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setInspectSuggestion(sug);
                        setSuggestionStatus(sug.status === 'PENDING' ? 'REVIEWED' : sug.status);
                        setSuggestionReply(sug.admin_reply || '');
                      }}
                      rightIcon={<Send className="w-3.5 h-3.5" />}
                      className="cursor-pointer text-xs"
                    >
                      {sug.admin_reply ? 'Update Response' : 'Reply & Send Message'}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {/* ================= MODAL: CANDIDATE DEEP DOSSIER & USAGE ================= */}
      {inspectUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF] block">
                  Student Profile & Usage Dossier
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {candidateDetail?.user.name || 'Candidate Details'}
                </h3>
                <p className="font-mono text-xs text-[#0070AD] dark:text-[#00C2FF] font-semibold mt-0.5">
                  {candidateDetail?.user.email}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setInspectUserId(null);
                  setCandidateDetail(null);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingDetail || !candidateDetail ? (
              <div className="py-20 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <LoaderCircle className="w-6 h-6 animate-spin text-[#0070AD]" />
                <span>Loading student records and activity…</span>
              </div>
            ) : (
              <div className="space-y-6 text-xs">
                {/* 1. Academic & Target Blueprint Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Academic Details
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {candidateDetail.profile.college || 'College not updated'}
                    </p>
                    <p className="text-slate-500">
                      {candidateDetail.profile.degree || 'B.Tech'} {candidateDetail.profile.branch ? `· ${candidateDetail.profile.branch}` : ''}
                    </p>
                    <p className="text-slate-500 font-mono">
                      {candidateDetail.profile.cgpa ? `CGPA: ${candidateDetail.profile.cgpa}` : ''}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Target Role & Tier
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {candidateDetail.profile.targetRole || 'Software Engineer'}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                        {candidateDetail.profile.targetTier || 'Tier-1'}
                      </span>
                    </div>
                    {candidateDetail.profile.targetCompanies && candidateDetail.profile.targetCompanies.length > 0 && (
                      <p className="text-slate-500 text-[11px] truncate">
                        Target: {candidateDetail.profile.targetCompanies.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Account & Live Status
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-black text-slate-900 dark:text-white">
                        {candidateDetail.profile.scores?.readiness ?? 0}%
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleSuspend}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer transition-colors ${
                          candidateDetail.settings.suspended
                            ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                            : 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                        }`}
                      >
                        {candidateDetail.settings.suspended ? 'Suspended (Click to Reactivate)' : 'Active (Click to Suspend)'}
                      </button>
                    </div>
                    <div className="pt-1 space-y-0.5 font-mono text-[10px]">
                      <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Last Login: {candidateDetail.user.last_login_at ? formatRelativeTime(candidateDetail.user.last_login_at) : 'Never'}</span>
                      </div>
                      <span className="text-slate-400 block">
                        Joined: {new Date(candidateDetail.user.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Diagnostic Scores Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-[#0070AD]/5 dark:bg-[#0070AD]/10 border border-[#0070AD]/20">
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium block">Overall Readiness</span>
                    <span className="text-base font-extrabold text-[#0070AD] dark:text-[#00C2FF] font-mono">
                      {candidateDetail.profile.scores?.readiness ?? 0}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium block">Aptitude Score</span>
                    <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                      {candidateDetail.profile.scores?.aptitudeScore ?? 0}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium block">Coding Score</span>
                    <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                      {candidateDetail.profile.scores?.codingScore ?? 0}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium block">Interview Score</span>
                    <span className="text-base font-extrabold text-purple-600 dark:text-purple-400 font-mono">
                      {candidateDetail.profile.scores?.interviewScore ?? 0}%
                    </span>
                  </div>
                </div>

                {/* 2. AI Usage & Daily Limit Controller */}
                <form onSubmit={handleSaveSettings} className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                      <Sliders className="w-3.5 h-3.5 text-cyan-500" />
                      Candidate AI Daily Quota
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Leave empty to use global default (100 requests/day). Set to 0 to disable AI.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      value={customAiLimit}
                      onChange={(e) => setCustomAiLimit(e.target.value)}
                      placeholder="Default"
                      className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD]"
                    />
                    <Button variant="primary" size="sm" type="submit" isLoading={savingSettings}>
                      Save Limit
                    </Button>
                  </div>
                </form>

                {/* 3. Tests & Assessment History */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Assessment Attempts History ({candidateDetail.attempts.length})
                  </h4>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-[#070D18] text-slate-500">
                        <tr>
                          <th className="p-2.5">Company / Round</th>
                          <th className="p-2.5">Score</th>
                          <th className="p-2.5">Outcome</th>
                          <th className="p-2.5">Attempt #</th>
                          <th className="p-2.5">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                        {candidateDetail.attempts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-slate-400">
                              No assessment attempts logged yet.
                            </td>
                          </tr>
                        ) : (
                          candidateDetail.attempts.map((att) => (
                            <tr key={att.id}>
                              <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                                {att.company_id.toUpperCase()} · {att.round_id}
                              </td>
                              <td className="p-2.5 font-mono font-bold">{att.score}%</td>
                              <td className="p-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    att.outcome.includes('PASS')
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                  }`}
                                >
                                  {att.outcome}
                                </span>
                              </td>
                              <td className="p-2.5 text-slate-400">Attempt {att.attempt_no}</td>
                              <td className="p-2.5 text-slate-400 font-mono">
                                {new Date(att.created_at).toLocaleString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. Coding Submissions */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Code Practice Submissions ({candidateDetail.submissions.length})
                  </h4>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-[#070D18] text-slate-500">
                        <tr>
                          <th className="p-2.5">Problem</th>
                          <th className="p-2.5">Language</th>
                          <th className="p-2.5">Status</th>
                          <th className="p-2.5">Exec Time</th>
                          <th className="p-2.5">Submitted</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                        {candidateDetail.submissions.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-slate-400">
                              No code practice submissions logged yet.
                            </td>
                          </tr>
                        ) : (
                          candidateDetail.submissions.map((sub) => (
                            <tr key={sub.id}>
                              <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                                {sub.problem_title || 'Coding Drill'}
                              </td>
                              <td className="p-2.5 font-mono uppercase">{sub.language}</td>
                              <td className="p-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    sub.status === 'Accepted'
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                  }`}
                                >
                                  {sub.status}
                                </span>
                              </td>
                              <td className="p-2.5 font-mono">{sub.execution_time}ms</td>
                              <td className="p-2.5 text-slate-400 font-mono">
                                {new Date(sub.submitted_at).toLocaleString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 5. Direct Message / Email to Student */}
                <form
                  onSubmit={handleSendDm}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                        Send In-App & Email Message to {candidateDetail.user.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] font-bold border border-[#0070AD]/25">
                      From: s.j.ranjithan.07@gmail.com
                    </span>
                  </div>

                  <input
                    type="text"
                    value={dmSubject}
                    onChange={(e) => setDmSubject(e.target.value)}
                    placeholder="Subject (e.g. Assessment Feedback & Practice Guidance)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD]"
                    required
                  />

                  <textarea
                    rows={3}
                    value={dmBody}
                    onChange={(e) => setDmBody(e.target.value)}
                    placeholder="Write message… Delivered directly as an in-app message on the student's website and outbox email from s.j.ranjithan.07@gmail.com"
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD]"
                    required
                  />

                  <div className="flex justify-end">
                    <Button variant="primary" size="sm" type="submit" isLoading={sendingDm} rightIcon={<Send className="w-3.5 h-3.5" />}>
                      Deliver In-App & Email Message
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: SUGGESTION REVIEW ================= */}
      {inspectSuggestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Reply & Deliver In-App Message</h4>
                <p className="text-[11px] text-slate-500">Delivered directly into candidate's web notification feed</p>
              </div>
              <button onClick={() => setInspectSuggestion(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Candidate Progress Snapshot */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-xs">
                  {inspectSuggestion.user_name}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {inspectSuggestion.user_email} {inspectSuggestion.college ? `· ${inspectSuggestion.college}` : ''}
                </span>
                <span className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-semibold block mt-0.5">
                  Target: {inspectSuggestion.target_role || 'Software Engineer'} ({inspectSuggestion.target_tier || 'Tier-1'})
                </span>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-[#0070AD] dark:text-[#00C2FF] block">
                  {inspectSuggestion.readiness_score ?? 0}%
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Readiness</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Suggestion Subject</span>
              <p className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{inspectSuggestion.title}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Candidate's Message</span>
              <p className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap mt-0.5 max-h-32 overflow-y-auto">
                {inspectSuggestion.message}
              </p>
            </div>

            <form onSubmit={handleUpdateSuggestion} className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                  Resolution Status
                </label>
                <select
                  value={suggestionStatus}
                  onChange={(e) => setSuggestionStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD]"
                >
                  <option value="PENDING">PENDING (Under Review)</option>
                  <option value="REVIEWED">REVIEWED (Accepted by Administrator)</option>
                  <option value="PLANNED">PLANNED (Scheduled for Implementation)</option>
                  <option value="IMPLEMENTED">IMPLEMENTED (Feature Shipped!)</option>
                  <option value="REJECTED">REJECTED / CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                  Your Response (Delivered to candidate as in-app message)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g., Thank you! I reviewed your DSA progress and added new company blueprints..."
                  value={suggestionReply}
                  onChange={(e) => setSuggestionReply(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setInspectSuggestion(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={savingSuggestion} rightIcon={<Send className="w-3.5 h-3.5" />}>
                  Deliver In-App Message
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
