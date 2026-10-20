import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileQuestion,
  BarChart3,
  Bell,
  ShieldCheck,
  ClipboardList,
  Settings,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  X,
  Mail,
  Send,
  UserCheck,
  UserX,
  Sparkles,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ExternalLink,
  ChevronRight,
  Eye,
  Calendar,
  Layers,
  Award,
  BookOpen,
  RotateCcw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { useAuthStore, isAdminUser } from '../../store/authStore';

export type AdminTab = 
  | 'dashboard'
  | 'students'
  | 'companies'
  | 'questions'
  | 'analytics'
  | 'announcements'
  | 'roles'
  | 'audit_logs'
  | 'settings';

interface DashboardAnalytics {
  kpis: {
    total_registered_students: number;
    total_companies: number;
    assessments_completed: number;
    average_score: number;
    student_readiness_percentage: number;
    students_requiring_support: number;
    resumes_uploaded: number;
    active_recovery_plans: number;
  };
  department_performance: {
    department: string;
    students: number;
    average_score: number;
    readiness_percentage: number;
    pass_rate: number;
  }[];
  round_pass_rates: {
    round_name: string;
    round_type: string;
    total_attempts: number;
    passed_attempts: number;
    pass_rate: number;
    average_score: number;
  }[];
  company_progress: {
    company_id: string;
    company_name: string;
    tier: string;
    total_attempts: number;
    passed_attempts: number;
    pass_rate: number;
    average_score: number;
  }[];
  challenging_topics: {
    topic: string;
    average_score: number;
    attempts_count: number;
    difficulty_level: string;
  }[];
  weekly_activity: {
    date: string;
    day: string;
    assessments: number;
    logins: number;
    ai_requests: number;
  }[];
}

interface StudentItem {
  id: string;
  name: string;
  email: string;
  register_no: string;
  department: string;
  degree: string;
  batch: string;
  cgpa: string;
  target_company: string;
  target_role: string;
  status: string;
  is_suspended: boolean;
  total_attempts: number;
  passed_count: number;
  failed_count: number;
  average_score: number | null;
  best_score: number | null;
  aptitude_score: number | null;
  coding_score: number | null;
  interview_score: number | null;
  weak_topics: string[];
  created_at: string;
  last_login_at?: string | null;
}

interface CompanyItem {
  id: string;
  name: string;
  tier: string;
  description: string;
  official_career_url: string;
  source_url: string;
  last_verified_at: string;
  data_notice: string;
  is_active: boolean;
  roles_count: number;
  rounds_count: number;
  questions_count: number;
  attempts_count: number;
}

interface QuestionItem {
  id: string;
  company_id: string;
  company_name: string;
  topic: string;
  question: string;
  question_source: string;
  difficulty: string;
  options: string[] | null;
  correct_answer: string;
  explanation: string;
  created_at: string;
}

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  target_type: string;
  target_value?: string | null;
  priority: string;
  created_by: string;
  created_at: string;
}

interface RoleItem {
  id: string;
  user_id: string;
  user_email: string;
  role: string;
  department?: string | null;
  assigned_by: string;
  created_at: string;
}

interface AuditLogItem {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details: Record<string, any>;
  ip_address?: string;
  timestamp: string;
}

interface SystemSettingsData {
  academic_year: string;
  institution_name: string;
  database_type: string;
  ai_engine: {
    groq_model: string;
    groq_status: string;
    groq_masked_key: string;
    gemini_model: string;
    gemini_status: string;
    gemini_masked_key: string;
    ollama_model: string;
    daily_limit_per_user: number;
  };
  security: {
    secrets_backend_isolated: boolean;
    passwords_hashed: boolean;
    rate_limit_per_minute: number;
    smtp_status: string;
  };
  statistics: {
    total_users: number;
    total_companies: number;
    assigned_admins: number;
  };
}

interface RoadmapEmailPreviewItem {
  student_id: string;
  name: string;
  email: string;
  department: string;
  target_company: string;
  status: 'READY' | 'SKIPPED';
  reason: string | null;
}

interface RoadmapEmailPreviewData {
  total: number;
  ready_to_send: number;
  will_skip: number;
  items: RoadmapEmailPreviewItem[];
}

interface RoadmapEmailDispatchItem {
  id: string;
  student_id: string;
  name: string;
  email: string;
  status: 'SENT' | 'FAILED' | 'SKIPPED';
  reason: string | null;
  error: string | null;
  sent_at: string | null;
  provider?: string;
}

interface RoadmapEmailDispatchResult {
  batch_id: string;
  summary: {
    total: number;
    sent: number;
    failed: number;
    skipped: number;
  };
  results: RoadmapEmailDispatchItem[];
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { user: authUser } = useAuthStore();
  const isAdmin = isAdminUser(authUser);

  // Active Tab synchronized with URL search params
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: AdminTab = useMemo(() => {
    const t = searchParams.get('tab') as AdminTab;
    const validTabs: AdminTab[] = [
      'dashboard',
      'students',
      'companies',
      'questions',
      'analytics',
      'announcements',
      'roles',
      'audit_logs',
      'settings'
    ];
    if (t && validTabs.includes(t)) {
      return t;
    }
    return 'dashboard';
  }, [searchParams]);

  const setActiveTab = (tab: AdminTab) => {
    setSearchParams({ tab });
  };

  // Loading & Feedback
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Data States
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [settingsData, setSettingsData] = useState<SystemSettingsData | null>(null);

  // Filters
  const [studentQuery, setStudentQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [studentStatusFilter, setStudentStatusFilter] = useState('ALL');

  // Modals
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [showAddAnnouncementModal, setShowAddAnnouncementModal] = useState(false);
  const [showAssignRoleModal, setShowAssignRoleModal] = useState(false);
  const [inspectStudent, setInspectStudent] = useState<StudentItem | null>(null);

  // Roadmap Email Multi-Select & Modal States
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [showRoadmapEmailModal, setShowRoadmapEmailModal] = useState(false);
  const [emailPreviewLoading, setEmailPreviewLoading] = useState(false);
  const [emailPreviewData, setEmailPreviewData] = useState<RoadmapEmailPreviewData | null>(null);
  const [forceEmailCooldown, setForceEmailCooldown] = useState(false);
  const [emailDispatching, setEmailDispatching] = useState(false);
  const [emailDispatchResult, setEmailDispatchResult] = useState<RoadmapEmailDispatchResult | null>(null);
  const [retryingFailed, setRetryingFailed] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Form states
  const [companyForm, setCompanyForm] = useState({
    id: '',
    name: '',
    tier: 'TIER_1',
    description: '',
    official_career_url: '',
    source_url: '',
    data_notice: 'Verified official campus recruitment track.'
  });

  const [questionForm, setQuestionForm] = useState({
    company_id: 'tcs',
    topic: 'Quantitative Aptitude',
    difficulty: 'medium',
    question: '',
    options: ['', '', '', ''],
    correct_answer: '',
    explanation: ''
  });

  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    target_type: 'ALL',
    priority: 'NORMAL'
  });

  const [roleForm, setRoleForm] = useState({
    user_email: '',
    role: 'PLACEMENT_OFFICER',
    department: 'Computer Science & Engineering'
  });

  // Direct Message to Student Modal State
  const [dmSubject, setDmSubject] = useState('');
  const [dmBody, setDmBody] = useState('');
  const [sendingDm, setSendingDm] = useState(false);

  // Load Main Data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, stdRes, compRes, qRes, annRes, rolesRes, auditRes, setRes] = await Promise.all([
        api.get<DashboardAnalytics>('/api/admin/dashboard-analytics'),
        api.get<StudentItem[]>('/api/admin/students'),
        api.get<CompanyItem[]>('/api/admin/companies/management'),
        api.get<QuestionItem[]>('/api/admin/questions/all'),
        api.get<AnnouncementItem[]>('/api/admin/announcements'),
        api.get<RoleItem[]>('/api/admin/roles'),
        api.get<AuditLogItem[]>('/api/admin/audit-logs'),
        api.get<SystemSettingsData>('/api/admin/system-settings')
      ]);

      setAnalytics(dashRes.data);
      setStudents(stdRes.data || []);
      setCompanies(compRes.data || []);
      setQuestions(qRes.data || []);
      setAnnouncements(annRes.data || []);
      setRoles(rolesRes.data || []);
      setAuditLogs(auditRes.data || []);
      setSettingsData(setRes.data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load administrative telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Handle Create Company
  const handleCreateCompany = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/companies', companyForm);
      setNotice(`Company ${companyForm.name} registered successfully!`);
      setShowAddCompanyModal(false);
      setCompanyForm({ id: '', name: '', tier: 'TIER_1', description: '', official_career_url: '', source_url: '', data_notice: 'Verified official campus recruitment track.' });
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to register company.');
    }
  };

  // Toggle Company Active
  const handleToggleCompany = async (companyId: string) => {
    try {
      await api.patch(`/api/admin/companies/${companyId}/toggle-active`, {});
      setNotice('Company status updated.');
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to toggle company status.');
    }
  };

  // Handle Create Question
  const handleCreateQuestion = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/questions/comprehensive', {
        ...questionForm,
        options: questionForm.options.filter(o => o.trim() !== '')
      });
      setNotice('Question added to placement bank successfully!');
      setShowAddQuestionModal(false);
      setQuestionForm({ company_id: 'tcs', topic: 'Quantitative Aptitude', difficulty: 'medium', question: '', options: ['', '', '', ''], correct_answer: '', explanation: '' });
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to add question.');
    }
  };

  // Handle Delete Question
  const handleDeleteQuestion = async (questionId: string) => {
    if (!window.confirm('Are you sure you want to remove this question?')) return;
    try {
      await api.delete(`/api/admin/questions/${questionId}`);
      setNotice('Question removed.');
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete question.');
    }
  };

  // Handle Create Announcement
  const handleCreateAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/announcements', announcementForm);
      setNotice('Announcement published and sent to student outboxes!');
      setShowAddAnnouncementModal(false);
      setAnnouncementForm({ title: '', content: '', target_type: 'ALL', priority: 'NORMAL' });
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to publish announcement.');
    }
  };

  // Handle Assign Role
  const handleAssignRole = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/roles', roleForm);
      setNotice(`Role ${roleForm.role} granted to ${roleForm.user_email}.`);
      setShowAssignRoleModal(false);
      setRoleForm({ user_email: '', role: 'PLACEMENT_OFFICER', department: 'Computer Science & Engineering' });
      void loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to assign role.');
    }
  };

  // Handle Suspend/Unsuspend Student
  const handleToggleSuspendStudent = async (studentId: string, currentSuspended: boolean) => {
    try {
      await api.patch(`/api/admin/users/${studentId}`, { suspended: !currentSuspended });
      setNotice(`Student account ${!currentSuspended ? 'suspended' : 'reactivated'}.`);
      void loadData();
      if (inspectStudent && inspectStudent.id === studentId) {
        setInspectStudent({ ...inspectStudent, is_suspended: !currentSuspended });
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update student account status.');
    }
  };

  // Handle Send Direct Message
  const handleSendDm = async (e: FormEvent) => {
    e.preventDefault();
    if (!inspectStudent) return;
    setSendingDm(true);
    try {
      await api.post(`/api/admin/users/${inspectStudent.id}/message`, {
        subject: dmSubject,
        body: dmBody
      });
      setNotice(`Notification delivered to ${inspectStudent.email}!`);
      setDmSubject('');
      setDmBody('');
    } catch (err: any) {
      setError(err?.message || 'Failed to deliver message.');
    } finally {
      setSendingDm(false);
    }
  };

  // Roadmap Email Action Handlers
  const canForceCooldown = authUser?.role === 'SUPER_ADMIN' || authUser?.role === 'PLACEMENT_OFFICER';

  const handleOpenRoadmapEmailModal = async () => {
    if (selectedStudentIds.length === 0) return;
    setShowRoadmapEmailModal(true);
    setEmailPreviewLoading(true);
    setEmailDispatchResult(null);
    setEmailError(null);
    try {
      const res = await api.post<RoadmapEmailPreviewData>('/api/admin/roadmap-email/preview', {
        student_ids: selectedStudentIds,
        force: forceEmailCooldown,
      });
      setEmailPreviewData(res.data);
    } catch (err: any) {
      setEmailError(err?.response?.data?.detail || 'Failed to load email preview.');
    } finally {
      setEmailPreviewLoading(false);
    }
  };

  const handleToggleForceCooldown = async (checked: boolean) => {
    setForceEmailCooldown(checked);
    setEmailPreviewLoading(true);
    try {
      const res = await api.post<RoadmapEmailPreviewData>('/api/admin/roadmap-email/preview', {
        student_ids: selectedStudentIds,
        force: checked,
      });
      setEmailPreviewData(res.data);
    } catch (err: any) {
      setEmailError(err?.response?.data?.detail || 'Failed to recalculate preview.');
    } finally {
      setEmailPreviewLoading(false);
    }
  };

  const handleDispatchRoadmapEmails = async () => {
    if (selectedStudentIds.length === 0) return;
    setEmailDispatching(true);
    setEmailError(null);
    try {
      const res = await api.post<RoadmapEmailDispatchResult>('/api/admin/roadmap-email', {
        student_ids: selectedStudentIds,
        force: forceEmailCooldown,
      });
      setEmailDispatchResult(res.data);
      setSelectedStudentIds([]);
    } catch (err: any) {
      setEmailError(err?.response?.data?.detail || 'Failed to dispatch roadmap emails.');
    } finally {
      setEmailDispatching(false);
    }
  };

  const handleRetryFailedEmails = async () => {
    if (!emailDispatchResult?.batch_id) return;
    setRetryingFailed(true);
    setEmailError(null);
    try {
      const res = await api.post<{ batch_id: string; summary: any; results: RoadmapEmailDispatchItem[] }>(
        '/api/admin/roadmap-email/retry-failed',
        { batch_id: emailDispatchResult.batch_id }
      );
      setEmailDispatchResult((prev) => {
        if (!prev) return prev;
        const newResultsMap = new Map(res.data.results.map((r) => [r.id, r]));
        const merged = prev.results.map((item) => newResultsMap.get(item.id) || item);
        const sent = merged.filter((i) => i.status === 'SENT').length;
        const failed = merged.filter((i) => i.status === 'FAILED').length;
        const skipped = merged.filter((i) => i.status === 'SKIPPED').length;
        return {
          ...prev,
          summary: { total: merged.length, sent, failed, skipped },
          results: merged,
        };
      });
    } catch (err: any) {
      setEmailError(err?.response?.data?.detail || 'Failed to retry failed emails.');
    } finally {
      setRetryingFailed(false);
    }
  };

  // Filtered Students List
  const visibleStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return students.filter(s => {
      const matchQuery = !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.register_no.toLowerCase().includes(q);
      const matchDept = deptFilter === 'ALL' || s.department.toLowerCase().includes(deptFilter.toLowerCase());
      const matchStatus = studentStatusFilter === 'ALL' || s.status === studentStatusFilter;
      return matchQuery && matchDept && matchStatus;
    });
  }, [students, studentQuery, deptFilter, studentStatusFilter]);

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Institutional Access Restricted</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          This portal is reserved for college placement administrators and authorized department coordinators.
        </p>
        <Button variant="primary" size="md" onClick={() => navigate('/app/dashboard')} className="mt-6">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* ── Institutional Header Banner ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 md:p-5 rounded-2xl bg-white dark:bg-[#070D18] border border-slate-200 dark:border-white/10 shadow-sm transition-colors">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] flex items-center justify-center text-white shadow-md shadow-[#0070AD]/25 font-black text-lg shrink-0">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                PlacementOS Institutional Console
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Easwari Engineering College · Placement & Training Cell
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <span>Academic Year:</span>
            <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">2026-2027</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Database Synced</span>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0070AD] hover:bg-[#005a8c] text-white shadow-sm shadow-[#0070AD]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Database</span>
          </button>
        </div>
      </div>

      {/* ── Notice Banner ── */}
      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{notice}</span>
          </div>
          <button type="button" onClick={() => setNotice('')} className="hover:opacity-75 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Error Banner ── */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3 flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button type="button" onClick={() => setError('')} className="hover:opacity-75 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
          {/* ============================================================
              TAB 1: 📊 DASHBOARD OVERVIEW
          ============================================================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Institutional Placement Dashboard</h1>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">Real-time placement preparedness, department pass rates, and candidate milestones.</p>
              </div>

              {/* 6 Core KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Registered</span>
                    <Users className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.kpis.total_registered_students ?? 0}</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Total Students</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Companies</span>
                    <Building2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.kpis.total_companies ?? 0}</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Active Pipelines</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Assessments</span>
                    <Award className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.kpis.assessments_completed ?? 0}</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Attempts Taken</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Avg. Score</span>
                    <TrendingUp className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.kpis.average_score ?? 0}%</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">All Rounds</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Readiness</span>
                    <Sparkles className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.kpis.student_readiness_percentage ?? 0}%</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Batch Preparedness</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Support Needed</span>
                    <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                  </div>
                  <p className="text-2xl font-black text-rose-500 dark:text-rose-400">{analytics?.kpis.students_requiring_support ?? 0}</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Score &lt; 70% / Failed</span>
                </div>
              </div>

              {/* Department Performance & Round Pass Rates */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Department Performance */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">Department-wise Student Performance</h2>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Aggregated readiness percentage and pass rates</p>
                    </div>
                    <GraduationCap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  </div>

                  <div className="space-y-3">
                    {analytics?.department_performance.map((dept, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">{dept.department}</span>
                          <span className="font-mono text-[#0070AD] dark:text-[#00C2FF] font-bold">{dept.readiness_percentage}% Ready</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-[#070B14] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0070AD] to-[#00C2FF] rounded-full"
                            style={{ width: `${dept.readiness_percentage}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#94A3B8]">
                          <span>{dept.students} Students</span>
                          <span>Avg. Score: {dept.average_score}%</span>
                          <span>Pass Rate: {dept.pass_rate}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Round-wise Pass Rates */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">Round-wise Qualification Rates</h2>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Progression benchmarks across assessment stages</p>
                    </div>
                    <Layers className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                  </div>

                  <div className="space-y-4">
                    {analytics?.round_pass_rates.map((rnd, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{rnd.round_name}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            {rnd.pass_rate}% Pass Rate
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500 dark:text-[#94A3B8] p-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200/60 dark:border-transparent">
                          <div>
                            <span className="block text-slate-400 dark:text-slate-500">Total Attempts</span>
                            <span className="font-bold text-slate-900 dark:text-white">{rnd.total_attempts}</span>
                          </div>
                          <div>
                            <span className="block text-slate-400 dark:text-slate-500">Passed</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{rnd.passed_attempts}</span>
                          </div>
                          <div>
                            <span className="block text-slate-400 dark:text-slate-500">Average Score</span>
                            <span className="font-bold text-slate-900 dark:text-white">{rnd.average_score}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Company Progress & Challenging Topics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Company-wise Progress */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Company-wise Preparation Progress</h2>
                    <Building2 className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                  </div>
                  <div className="space-y-2">
                    {analytics?.company_progress.map((comp, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 dark:text-white">{comp.company_name}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{comp.tier.replace('_', ' ')} · {comp.total_attempts} attempts</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-[#0070AD] dark:text-[#00C2FF]">{comp.pass_rate}%</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Avg: {comp.average_score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Most Challenging Topics */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Most Challenging Assessment Topics</h2>
                    <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  </div>
                  <div className="space-y-2">
                    {analytics?.challenging_topics.map((top, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 dark:text-white">{top.topic}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{top.attempts_count} candidate drills logged</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{top.average_score}% Avg</span>
                          <span className="text-[10px] text-rose-500 dark:text-rose-400 block font-semibold">{top.difficulty_level} Difficulty</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 2: 👨🎓 STUDENT MANAGEMENT
          ============================================================ */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Student Placement Directory</h1>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Review individual candidate round performance, weak topics, and account controls.</p>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search name, register no, email..."
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      className="pl-9 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0070AD] w-64 shadow-sm"
                    />
                  </div>

                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-700 dark:text-slate-300 focus:outline-none shadow-sm"
                  >
                    <option value="ALL">All Departments</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">ECE</option>
                    <option value="Artificial Intelligence">AI & DS</option>
                  </select>

                  <select
                    value={studentStatusFilter}
                    onChange={(e) => setStudentStatusFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-700 dark:text-slate-300 focus:outline-none shadow-sm"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Placement Ready">Placement Ready</option>
                    <option value="Needs Support">Needs Support</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Suspended">Suspended</option>
                  </select>

                  <button
                    type="button"
                    disabled={selectedStudentIds.length === 0}
                    onClick={handleOpenRoadmapEmailModal}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      selectedStudentIds.length > 0
                        ? 'bg-[#0070AD] hover:bg-[#005a8c] text-white shadow-[#0070AD]/25'
                        : 'bg-slate-100 dark:bg-[#1E293B] text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send 7-Day Plan {selectedStudentIds.length > 0 ? `(${selectedStudentIds.length})` : ''}</span>
                  </button>
                </div>
              </div>

              {/* Students Table */}
              <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-600 dark:text-[#94A3B8] border-b border-slate-200 dark:border-[#1E293B] uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={visibleStudents.length > 0 && selectedStudentIds.length === visibleStudents.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedStudentIds(visibleStudents.map((s) => s.id));
                              } else {
                                setSelectedStudentIds([]);
                              }
                            }}
                            className="rounded border-slate-300 dark:border-slate-700 text-[#0070AD] focus:ring-[#0070AD] cursor-pointer"
                          />
                        </th>
                        <th className="py-3.5 px-4">Student</th>
                        <th className="py-3.5 px-4">Register No / Dept</th>
                        <th className="py-3.5 px-4">Scores (R1 / R2 / R3)</th>
                        <th className="py-3.5 px-4">Weak Topics</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B]">
                      {visibleStudents.map((std) => (
                        <tr key={std.id} className="hover:bg-slate-50/80 dark:hover:bg-[#121A2D]/50 transition-colors">
                          <td className="py-3.5 px-4 w-10">
                            <input
                              type="checkbox"
                              checked={selectedStudentIds.includes(std.id)}
                              onChange={() => {
                                setSelectedStudentIds((prev) =>
                                  prev.includes(std.id) ? prev.filter((id) => id !== std.id) : [...prev, std.id]
                                );
                              }}
                              className="rounded border-slate-300 dark:border-slate-700 text-[#0070AD] focus:ring-[#0070AD] cursor-pointer"
                            />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">{std.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{std.email}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono text-slate-800 dark:text-white text-[11px] font-semibold">{std.register_no}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">{std.department} · {std.batch}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                              <span className={std.aptitude_score && std.aptitude_score >= 70 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500'}>
                                {std.aptitude_score ?? '-'}
                              </span>
                              <span className="text-slate-400 dark:text-slate-600">/</span>
                              <span className={std.coding_score && std.coding_score >= 70 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500'}>
                                {std.coding_score ?? '-'}
                              </span>
                              <span className="text-slate-400 dark:text-slate-600">/</span>
                              <span className={std.interview_score && std.interview_score >= 70 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500'}>
                                {std.interview_score ?? '-'}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">Best: {std.best_score ?? 'N/A'}%</span>
                          </td>
                          <td className="py-3.5 px-4">
                            {std.weak_topics.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {std.weak_topics.map((wt, i) => (
                                  <span key={i} className="px-1.5 py-0.5 rounded text-[9px] bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 font-medium">
                                    {wt}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 dark:text-slate-500">No weak topics flagged</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              std.is_suspended
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                                : std.status === 'Placement Ready'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                : std.status === 'Needs Support'
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                : 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30'
                            }`}>
                              {std.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setInspectStudent(std)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-[#121A2D] dark:hover:bg-[#1E293B] text-slate-700 dark:text-white border border-slate-200 dark:border-[#1E293B] cursor-pointer inline-flex items-center gap-1 transition-colors"
                            >
                              <Eye className="w-3 h-3 text-[#0070AD] dark:text-[#00C2FF]" /> Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleSuspendStudent(std.id, std.is_suspended)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer inline-flex items-center gap-1 transition-colors ${
                                std.is_suspended
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                              }`}
                            >
                              {std.is_suspended ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                              {std.is_suspended ? 'Reactivate' : 'Suspend'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 3: 🏢 COMPANY MANAGEMENT
          ============================================================ */}
          {activeTab === 'companies' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Company Hiring Pipelines</h1>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Configure recruitment rounds, job roles, official links, and verified sources.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddCompanyModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-md shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Company
                </button>
              </div>

              {/* Companies Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {companies.map((c) => (
                  <div key={c.id} className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.tier === 'TIER_1'
                            ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30'
                            : c.tier === 'TIER_2'
                            ? 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {c.tier.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] font-bold flex items-center gap-1 ${c.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                          ● {c.is_active ? 'Published' : 'Archived'}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{c.name}</h2>
                        <p className="text-xs text-slate-500 dark:text-[#94A3B8] line-clamp-2 mt-1">{c.description}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200/80 dark:border-transparent text-center text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Rounds</span>
                          <span className="font-bold text-slate-900 dark:text-white">{c.rounds_count}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Roles</span>
                          <span className="font-bold text-slate-900 dark:text-white">{c.roles_count}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Attempts</span>
                          <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">{c.attempts_count}</span>
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                        <div className="flex items-center justify-between">
                          <span>Verified:</span>
                          <span className="font-mono text-slate-800 dark:text-white text-[10px]">{c.last_verified_at}</span>
                        </div>
                        <a
                          href={c.official_career_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0070AD] dark:text-[#00C2FF] hover:underline flex items-center gap-1 text-[11px] font-medium"
                        >
                          Official Portal <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleToggleCompany(c.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          c.is_active
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        {c.is_active ? 'Archive Pipeline' : 'Publish Pipeline'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 4: 📝 QUESTION BANK MANAGEMENT
          ============================================================ */}
          {activeTab === 'questions' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Placement Question Bank</h1>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Curate, preview, and assign company-specific aptitude and technical interview challenges.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddQuestionModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-md shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Question with Preview
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {questions.map((q) => (
                  <div key={q.id} className="p-5 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                          {q.company_name}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{q.topic}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.difficulty.toLowerCase() === 'hard'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : q.difficulty.toLowerCase() === 'medium'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>

                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                        {q.options.map((opt, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border text-xs ${
                              opt === q.correct_answer
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold'
                                : 'bg-slate-50 dark:bg-[#121A2D] border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span className="font-mono text-slate-400 dark:text-slate-500 mr-2">{String.fromCharCode(65 + idx)}.</span>
                            {opt}
                            {opt === q.correct_answer && <span className="ml-2 text-emerald-600 dark:text-emerald-400 text-[10px]">✓ Correct</span>}
                          </div>
                        ))}
                      </div>
                    )}

                    {q.explanation && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] text-[11px] text-slate-600 dark:text-[#94A3B8] border border-slate-200 dark:border-[#1E293B]">
                        <span className="font-bold text-slate-900 dark:text-white block mb-0.5">Explanation:</span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 5: 📈 PLACEMENT ANALYTICS
          ============================================================ */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">College Placement Analytics</h1>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Cross-departmental preparation readiness, coding pass rates, and training trends.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">General Aptitude Benchmarks</h2>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Logical, numerical, and verbal skills across branches.</p>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200/80 dark:border-transparent text-center space-y-1">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">76.5%</span>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block">+4.2% from baseline</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">Coding Sandbox Success Rate</h2>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Python, Java, and C++ hidden test case execution.</p>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200/80 dark:border-transparent text-center space-y-1">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">71.5%</span>
                    <span className="text-xs text-[#0070AD] dark:text-[#00C2FF] font-semibold block">Accepted on First Pass</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">AI Interview Readiness</h2>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Technical STAR articulation and concept confidence.</p>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200/80 dark:border-transparent text-center space-y-1">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">79.0%</span>
                    <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold block">Qualified for On-Campus</span>
                  </div>
                </div>
              </div>

              {/* Department Readiness Table */}
              <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Institutional Department Readiness Matrix</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-600 dark:text-[#94A3B8] border-b border-slate-200 dark:border-[#1E293B] uppercase text-[10px] font-bold">
                      <tr>
                        <th className="py-3 px-4">Department</th>
                        <th className="py-3 px-4">Enrolled Students</th>
                        <th className="py-3 px-4">Avg. Assessment Score</th>
                        <th className="py-3 px-4">Placement Readiness</th>
                        <th className="py-3 px-4">Pass Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B]">
                      {analytics?.department_performance.map((d, i) => (
                        <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-[#121A2D]/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{d.department}</td>
                          <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{d.students}</td>
                          <td className="py-3 px-4 font-mono text-slate-800 dark:text-white">{d.average_score}%</td>
                          <td className="py-3 px-4 font-mono text-[#0070AD] dark:text-[#00C2FF] font-bold">{d.readiness_percentage}%</td>
                          <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-bold">{d.pass_rate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 6: 🔔 ANNOUNCEMENTS
          ============================================================ */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Placement Announcements</h1>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Broadcast drive notices, question releases, and deadlines directly to students.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddAnnouncementModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-md shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Publish Announcement
                </button>
              </div>

              <div className="space-y-4">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ann.priority === 'URGENT'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : ann.priority === 'HIGH'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF]'
                        }`}>
                          {ann.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-[#121A2D] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-transparent">
                          Target: {ann.target_type}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{ann.created_at.slice(0, 10)}</span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900 dark:text-white">{ann.title}</h2>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">{ann.content}</p>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-200 dark:border-[#1E293B]">
                      Published by: {ann.created_by}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 7: 👥 ADMIN ROLES & RBAC PERMISSIONS
          ============================================================ */}
          {activeTab === 'roles' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">Administrator Roles & RBAC</h1>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Assign faculty coordinators, placement officers, and content curators.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssignRoleModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-md shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Grant Role
                </button>
              </div>

              {/* Roles Table */}
              <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-600 dark:text-[#94A3B8] border-b border-slate-200 dark:border-[#1E293B] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-3 px-4">Staff Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Department Scope</th>
                      <th className="py-3 px-4">Assigned By</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B]">
                    {roles.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/80 dark:hover:bg-[#121A2D]/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white font-mono">{r.user_email}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                            {r.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{r.department || 'All Departments'}</td>
                        <td className="py-3 px-4 text-slate-400 dark:text-slate-500 font-mono text-[10px]">{r.assigned_by}</td>
                        <td className="py-3 px-4 text-slate-400 dark:text-slate-500 font-mono text-[10px]">{r.created_at.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 8: 📋 AUDIT LOGS
          ============================================================ */}
          {activeTab === 'audit_logs' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">System Audit Trail</h1>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Immutable record of administrative actions, policy adjustments, and role grants.</p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-600 dark:text-[#94A3B8] border-b border-slate-200 dark:border-[#1E293B] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Administrator</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Resource</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-[#121A2D]/50 text-slate-700 dark:text-slate-300 transition-colors">
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-400 dark:text-slate-500">{log.timestamp.slice(0, 19).replace('T', ' ')}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white">{log.admin_email}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-[#121A2D] text-[#0070AD] dark:text-[#00C2FF] border border-slate-200 dark:border-[#1E293B]">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{log.resource_type} ({log.resource_id || '-'})</td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-xs">{JSON.stringify(log.details)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 9: ⚙️ SYSTEM SETTINGS
          ============================================================ */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">System Settings & Infrastructure</h1>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Platform parameters, AI provider health, security isolation, and secret masking.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* AI Infrastructure Status */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">AI Engine Status & Providers</h2>
                    <Sparkles className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Groq Cloud AI (High-Speed Llama-3.1)</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Model: {settingsData?.ai_engine.groq_model}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold block">● {settingsData?.ai_engine.groq_status}</span>
                        <span className="text-[10px] font-mono text-slate-500">{settingsData?.ai_engine.groq_masked_key}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Gemini Cloud Flash-Lite (Google)</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Model: {settingsData?.ai_engine.gemini_model}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold block">● {settingsData?.ai_engine.gemini_status}</span>
                        <span className="text-[10px] font-mono text-slate-500">{settingsData?.ai_engine.gemini_masked_key}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Local Ollama Assistant</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Model: {settingsData?.ai_engine.ollama_model}</span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 text-[11px] font-bold">Fallback Engine</span>
                    </div>
                  </div>
                </div>

                {/* Institutional Security Controls */}
                <div className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Security & Secret Protection</h2>
                    <ShieldCheck className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Backend Secret Isolation</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">API keys never exposed to frontend network or client state</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        Active &amp; Enforced
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Student Password Privacy</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Argon2 / SHA-256 one-way hashing; passwords invisible to admins</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        Verified
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Active Database Engine</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{settingsData?.database_type}</span>
                      </div>
                      <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-bold">Connected</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

      {/* ============================================================
          MODAL: ADD COMPANY
      ============================================================ */}
      {showAddCompanyModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1E293B]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Register Target Company</h2>
              <button type="button" onClick={() => setShowAddCompanyModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cisco Systems"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value, id: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_') })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Company ID (Slug)</label>
                  <input
                    type="text"
                    required
                    value={companyForm.id}
                    onChange={(e) => setCompanyForm({ ...companyForm, id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Tier</label>
                  <select
                    value={companyForm.tier}
                    onChange={(e) => setCompanyForm({ ...companyForm, tier: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="TIER_1">Tier 1 (High Tech / Product)</option>
                    <option value="TIER_2">Tier 2 (Enterprise Systems)</option>
                    <option value="TIER_3">Tier 3 (Mass Recruitment)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  placeholder="Hiring profile and engineering focus..."
                  value={companyForm.description}
                  onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Official Career URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={companyForm.official_career_url}
                  onChange={(e) => setCompanyForm({ ...companyForm, official_career_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setShowAddCompanyModal(false)}>Cancel</Button>
                <Button variant="primary" size="sm" type="submit">Save Company</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: ADD QUESTION WITH LIVE PREVIEW
      ============================================================ */}
      {showAddQuestionModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1E293B]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Add Question with Live Preview</h2>
              <button type="button" onClick={() => setShowAddQuestionModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Company</label>
                  <select
                    value={questionForm.company_id}
                    onChange={(e) => setQuestionForm({ ...questionForm, company_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Topic</label>
                  <input
                    type="text"
                    required
                    value={questionForm.topic}
                    onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Difficulty</label>
                  <select
                    value={questionForm.difficulty}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Question Prompt</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter problem or question scenario..."
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Answer Options (Multiple Choice)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {questionForm.options.map((opt, i) => (
                    <input
                      key={i}
                      type="text"
                      placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...questionForm.options];
                        newOpts[i] = e.target.value;
                        setQuestionForm({ ...questionForm, options: newOpts });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Correct Answer (Exact Match)</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter correct text option..."
                    value={questionForm.correct_answer}
                    onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Explanation</label>
                  <input
                    type="text"
                    placeholder="Step-by-step reason..."
                    value={questionForm.explanation}
                    onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              {/* Live Preview Panel */}
              {questionForm.question && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#090E1A] border border-[#0070AD]/30 space-y-2">
                  <span className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-bold uppercase tracking-wider block">Candidate Preview:</span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{questionForm.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                    {questionForm.options.filter(o => o.trim()).map((o, idx) => (
                      <div key={idx} className={`p-2 rounded-lg text-[11px] border ${o === questionForm.correct_answer ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium' : 'border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#121A2D] text-slate-700 dark:text-slate-200'}`}>
                        <span className="font-mono text-slate-400 mr-1.5">{String.fromCharCode(65 + idx)}.</span>
                        {o}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setShowAddQuestionModal(false)}>Cancel</Button>
                <Button variant="primary" size="sm" type="submit">Publish to Question Bank</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: ADD ANNOUNCEMENT
      ============================================================ */}
      {showAddAnnouncementModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1E293B]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Broadcast Placement Announcement</h2>
              <button type="button" onClick={() => setShowAddAnnouncementModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TCS NQT Registration Opens Next Week"
                  value={announcementForm.title}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Target Audience</label>
                  <select
                    value={announcementForm.target_type}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, target_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="ALL">All Enrolled Students</option>
                    <option value="DEPARTMENT">Specific Department</option>
                    <option value="YEAR">Final Year (2026 Batch)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Priority</label>
                  <select
                    value={announcementForm.priority}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent Action</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Content</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Details of the announcement, test schedule, links..."
                  value={announcementForm.content}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setShowAddAnnouncementModal(false)}>Cancel</Button>
                <Button variant="primary" size="sm" type="submit">Broadcast Now</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: GRANT ADMIN ROLE
      ============================================================ */}
      {showAssignRoleModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1E293B]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Grant Administrator Role</h2>
              <button type="button" onClick={() => setShowAssignRoleModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAssignRole} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Staff / Faculty Email</label>
                <input
                  type="email"
                  required
                  placeholder="faculty@easwari.ac.in"
                  value={roleForm.user_email}
                  onChange={(e) => setRoleForm({ ...roleForm, user_email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Role</label>
                <select
                  value={roleForm.role}
                  onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                >
                  <option value="PLACEMENT_OFFICER">Placement Officer (Analytics, Companies, Assessments)</option>
                  <option value="DEPT_COORDINATOR">Department Coordinator (Department Analytics & Student Review)</option>
                  <option value="QUESTION_MANAGER">Question Manager (Curate Question Bank & Solutions)</option>
                  <option value="SUPER_ADMIN">Super Admin (Full System Configuration)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-medium">Department Scope</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science & Engineering"
                  value={roleForm.department}
                  onChange={(e) => setRoleForm({ ...roleForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setShowAssignRoleModal(false)}>Cancel</Button>
                <Button variant="primary" size="sm" type="submit">Assign Privilege</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: DEEP INSPECT STUDENT
      ============================================================ */}
      {inspectStudent && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E293B] pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{inspectStudent.name}</h2>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8] font-mono">{inspectStudent.email} · Reg No: {inspectStudent.register_no}</p>
              </div>
              <button type="button" onClick={() => setInspectStudent(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Department</span>
                <span className="font-bold text-slate-900 dark:text-white truncate block">{inspectStudent.department}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">CGPA</span>
                <span className="font-bold text-slate-900 dark:text-white">{inspectStudent.cgpa}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Total Attempts</span>
                <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">{inspectStudent.total_attempts}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Best Score</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{inspectStudent.best_score ?? 'N/A'}%</span>
              </div>
            </div>

            {/* Direct Message Form */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] space-y-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">Send Faculty Mentorship Notice</span>
              <form onSubmit={handleSendDm} className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="Subject (e.g. Recommended practice for upcoming TCS drive)"
                  value={dmSubject}
                  onChange={(e) => setDmSubject(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Provide personalized guidance or test instructions..."
                  value={dmBody}
                  onChange={(e) => setDmBody(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
                <div className="flex justify-end">
                  <Button variant="primary" size="sm" type="submit" disabled={sendingDm}>
                    <Send className="w-3.5 h-3.5 mr-1" /> {sendingDm ? 'Delivering...' : 'Send to Student'}
                  </Button>
                </div>
              </form>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B] pt-4">
              <Button
                variant={inspectStudent.is_suspended ? 'primary' : 'danger'}
                size="sm"
                onClick={() => handleToggleSuspendStudent(inspectStudent.id, inspectStudent.is_suspended)}
              >
                {inspectStudent.is_suspended ? 'Reactivate Student Account' : 'Suspend Account'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setInspectStudent(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: SEND 7-DAY ROADMAP EMAIL (ADMIN-TRIGGERED)
      ============================================================ */}
      {showRoadmapEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-7 space-y-5 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <Mail className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>Dispatch 7-Day Placement Preparation Roadmap</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Send personalized 7-day sprint schedules, weak topic drills, and test links to student emails via API provider.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowRoadmapEmailModal(false);
                  setEmailDispatchResult(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner */}
            {emailError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">{emailError}</div>
              </div>
            )}

            {/* Loading Preview */}
            {emailPreviewLoading && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin text-[#0070AD]" />
                <span className="font-semibold">Evaluating student eligibility, roadmap status, and 24h cooldown...</span>
              </div>
            )}

            {/* Post-Dispatch Results View */}
            {!emailPreviewLoading && emailDispatchResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Targeted</span>
                    <span className="text-lg font-black text-slate-900 dark:text-white">{emailDispatchResult.summary.total}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block uppercase font-bold">Sent Successfully</span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{emailDispatchResult.summary.sent}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 block uppercase font-bold">Skipped</span>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400">{emailDispatchResult.summary.skipped}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <span className="text-[10px] text-rose-600 dark:text-rose-400 block uppercase font-bold">Failed</span>
                    <span className="text-lg font-black text-rose-600 dark:text-rose-400">{emailDispatchResult.summary.failed}</span>
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {emailDispatchResult.results.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{r.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{r.email}</div>
                        {r.reason && <div className="text-[10px] text-amber-500 mt-0.5">{r.reason}</div>}
                        {r.error && <div className="text-[10px] text-rose-500 mt-0.5 font-mono">{r.error}</div>}
                      </div>
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            r.status === 'SENT'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              : r.status === 'FAILED'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
                  {emailDispatchResult.summary.failed > 0 ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleRetryFailedEmails}
                      disabled={retryingFailed}
                      className="bg-rose-600 hover:bg-rose-700"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 mr-1 ${retryingFailed ? 'animate-spin' : ''}`} />
                      {retryingFailed ? 'Retrying Failed...' : `Retry Failed (${emailDispatchResult.summary.failed})`}
                    </Button>
                  ) : <div />}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowRoadmapEmailModal(false);
                      setEmailDispatchResult(null);
                    }}
                  >
                    Done
                  </Button>
                </div>
              </div>
            )}

            {/* Pre-Dispatch Confirm View */}
            {!emailPreviewLoading && !emailDispatchResult && emailPreviewData && (
              <div className="space-y-4">
                {/* Stats cards */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Selected</span>
                    <span className="text-lg font-black text-slate-900 dark:text-white">{emailPreviewData.total}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block uppercase font-bold">Ready to Dispatch</span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{emailPreviewData.ready_to_send}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 block uppercase font-bold">Will Be Skipped</span>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400">{emailPreviewData.will_skip}</span>
                  </div>
                </div>

                {/* Candidate preview table */}
                <div className="border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200 dark:border-[#1E293B]">
                      <tr>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Target Company</th>
                        <th className="py-2.5 px-3 text-right">Dispatch Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-[#1E293B]">
                      {emailPreviewData.items.map((item) => (
                        <tr key={item.student_id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.01]">
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{item.email}</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                            {item.target_company}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {item.status === 'READY' ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                Ready
                              </span>
                            ) : (
                              <div className="text-right">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                  Skipped
                                </span>
                                <div className="text-[9px] text-amber-500/90 mt-0.5 max-w-[200px] ml-auto truncate" title={item.reason || ''}>
                                  {item.reason}
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Force 24h cooldown toggle for Super Admin / Placement Officer */}
                {canForceCooldown && (
                  <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={forceEmailCooldown}
                      onChange={(e) => handleToggleForceCooldown(e.target.checked)}
                      className="rounded border-slate-300 text-[#0070AD] focus:ring-[#0070AD]"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">Bypass 24-hour cooldown</span>
                      <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                        Force re-send to candidates emailed in the last 24h (Super Admin / Placement Officer privilege).
                      </span>
                    </div>
                  </label>
                )}

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 text-[11px] text-slate-500">
                  ℹ️ Emails are sent sequentially via the configured transactional provider (Resend/Brevo/SendGrid) with rate-limit protection. Real roadmap contents (days & tasks) are loaded directly from the database.
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRoadmapEmailModal(false)}
                    disabled={emailDispatching}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDispatchRoadmapEmails}
                    disabled={emailDispatching || (emailPreviewData.ready_to_send === 0 && !forceEmailCooldown)}
                  >
                    <Send className={`w-3.5 h-3.5 mr-1 ${emailDispatching ? 'animate-pulse' : ''}`} />
                    {emailDispatching
                      ? 'Dispatching Emails...'
                      : `Confirm & Dispatch (${emailPreviewData.ready_to_send} Emails)`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
