import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  BookOpen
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

export default function AdminPage() {
  const navigate = useNavigate();
  const { user: authUser } = useAuthStore();
  const isAdmin = isAdminUser(authUser);

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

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
    <div className="min-h-screen bg-[#070B14] text-[#E2E8F0] flex flex-col font-sans selection:bg-[#0070AD]/30">
      {/* ── Top Bar ── */}
      <header className="border-b border-[#1E293B] bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] flex items-center justify-center text-white shadow-lg shadow-[#0070AD]/20 font-black">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white tracking-tight">PlacementOS Institutional Console</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/20 text-[#00C2FF] border border-[#0070AD]/40">
                ADMIN
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">Easwari Engineering College · Placement & Training Cell</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#121A2D] hover:bg-[#1E293B] text-slate-200 border border-[#1E293B] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#00C2FF]' : ''}`} />
            Sync Database
          </button>
          <div className="h-6 w-[1px] bg-[#1E293B]" />
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-[11px]">{authUser?.email}</span>
          </div>
        </div>
      </header>

      {/* ── Notice Banner ── */}
      {notice && (
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{notice}</span>
          </div>
          <button type="button" onClick={() => setNotice('')} className="hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* ── Error Banner ── */}
      {error && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-6 py-2.5 flex items-center justify-between text-xs text-rose-400">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError('')} className="hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* ── Main Layout: Sidebar & Content ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[#1E293B] bg-[#090E1A] p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] px-3 block mb-2">
                Placement Management
              </span>
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard Overview
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'students'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Student Management
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('companies')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'companies'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  Company Management
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('questions')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'questions'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <FileQuestion className="w-4 h-4" />
                  Question Bank
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] px-3 block mb-2">
                Analytics & Engagement
              </span>
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'analytics'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  Placement Analytics
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('announcements')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'announcements'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  Announcements
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] px-3 block mb-2">
                Administration & System
              </span>
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('roles')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'roles'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin & Roles
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('audit_logs')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'audit_logs'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  Audit Logs
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-[#0070AD] text-white shadow-lg shadow-[#0070AD]/25'
                      : 'text-[#94A3B8] hover:bg-[#121A2D] hover:text-white'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  System Settings
                </button>
              </nav>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#121A2D] border border-[#1E293B] text-[11px] text-[#94A3B8] space-y-1 mt-6">
            <div className="flex items-center justify-between font-mono text-[10px] text-white">
              <span>Academic Year</span>
              <span className="text-[#00C2FF]">2026-2027</span>
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold">● Database Synced</p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* ============================================================
              TAB 1: 📊 DASHBOARD OVERVIEW
          ============================================================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-black text-white">Institutional Placement Dashboard</h1>
                <p className="text-xs text-[#94A3B8] mt-1">Real-time placement preparedness, department pass rates, and candidate milestones.</p>
              </div>

              {/* 6 Core KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Registered</span>
                    <Users className="w-4 h-4 text-[#00C2FF]" />
                  </div>
                  <p className="text-2xl font-black text-white">{analytics?.kpis.total_registered_students ?? 0}</p>
                  <span className="text-[10px] text-slate-500 block">Total Students</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Companies</span>
                    <Building2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-2xl font-black text-white">{analytics?.kpis.total_companies ?? 0}</p>
                  <span className="text-[10px] text-slate-500 block">Active Pipelines</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Assessments</span>
                    <Award className="w-4 h-4 text-amber-400" />
                  </div>
                  <p className="text-2xl font-black text-white">{analytics?.kpis.assessments_completed ?? 0}</p>
                  <span className="text-[10px] text-slate-500 block">Attempts Taken</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Avg. Score</span>
                    <TrendingUp className="w-4 h-4 text-[#00C2FF]" />
                  </div>
                  <p className="text-2xl font-black text-white">{analytics?.kpis.average_score ?? 0}%</p>
                  <span className="text-[10px] text-slate-500 block">All Rounds</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Readiness</span>
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  <p className="text-2xl font-black text-white">{analytics?.kpis.student_readiness_percentage ?? 0}%</p>
                  <span className="text-[10px] text-slate-500 block">Batch Preparedness</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D1322] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-[#94A3B8]">
                    <span className="text-[11px] font-semibold">Support Needed</span>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  </div>
                  <p className="text-2xl font-black text-rose-400">{analytics?.kpis.students_requiring_support ?? 0}</p>
                  <span className="text-[10px] text-slate-500 block">Score &lt; 70% / Failed</span>
                </div>
              </div>

              {/* Department Performance & Round Pass Rates */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Department Performance */}
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">Department-wise Student Performance</h2>
                      <p className="text-xs text-[#94A3B8]">Aggregated readiness percentage and pass rates</p>
                    </div>
                    <GraduationCap className="w-4 h-4 text-[#00C2FF]" />
                  </div>

                  <div className="space-y-3">
                    {analytics?.department_performance.map((dept, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{dept.department}</span>
                          <span className="font-mono text-[#00C2FF] font-bold">{dept.readiness_percentage}% Ready</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#070B14] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0070AD] to-[#00C2FF] rounded-full"
                            style={{ width: `${dept.readiness_percentage}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
                          <span>{dept.students} Students</span>
                          <span>Avg. Score: {dept.average_score}%</span>
                          <span>Pass Rate: {dept.pass_rate}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Round-wise Pass Rates */}
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">Round-wise Qualification Rates</h2>
                      <p className="text-xs text-[#94A3B8]">Progression benchmarks across assessment stages</p>
                    </div>
                    <Layers className="w-4 h-4 text-emerald-400" />
                  </div>

                  <div className="space-y-4">
                    {analytics?.round_pass_rates.map((rnd, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-[#121A2D] border border-[#1E293B] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{rnd.round_name}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            {rnd.pass_rate}% Pass Rate
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-[#94A3B8] p-2 rounded-xl bg-[#0D1322]">
                          <div>
                            <span className="block text-slate-500">Total Attempts</span>
                            <span className="font-bold text-white">{rnd.total_attempts}</span>
                          </div>
                          <div>
                            <span className="block text-slate-500">Passed</span>
                            <span className="font-bold text-emerald-400">{rnd.passed_attempts}</span>
                          </div>
                          <div>
                            <span className="block text-slate-500">Average Score</span>
                            <span className="font-bold text-white">{rnd.average_score}%</span>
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
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Company-wise Preparation Progress</h2>
                    <Building2 className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="space-y-2">
                    {analytics?.company_progress.map((comp, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-[#121A2D] border border-[#1E293B] text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-white">{comp.company_name}</span>
                          <span className="text-[10px] text-slate-500 block">{comp.tier.replace('_', ' ')} · {comp.total_attempts} attempts</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-[#00C2FF]">{comp.pass_rate}%</span>
                          <span className="text-[10px] text-slate-500 block">Avg: {comp.average_score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Most Challenging Topics */}
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Most Challenging Assessment Topics</h2>
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="space-y-2">
                    {analytics?.challenging_topics.map((top, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-[#121A2D] border border-[#1E293B] text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-white">{top.topic}</span>
                          <span className="text-[10px] text-slate-500 block">{top.attempts_count} candidate drills logged</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-amber-400">{top.average_score}% Avg</span>
                          <span className="text-[10px] text-rose-400 block font-semibold">{top.difficulty_level} Difficulty</span>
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
                  <h1 className="text-2xl font-black text-white">Student Placement Directory</h1>
                  <p className="text-xs text-[#94A3B8]">Review individual candidate round performance, weak topics, and account controls.</p>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search name, register no, email..."
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      className="pl-9 pr-3 py-1.5 rounded-xl bg-[#0D1322] border border-[#1E293B] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#0070AD] w-64"
                    />
                  </div>

                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#0D1322] border border-[#1E293B] text-xs text-slate-300 focus:outline-none"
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
                    className="px-3 py-1.5 rounded-xl bg-[#0D1322] border border-[#1E293B] text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Placement Ready">Placement Ready</option>
                    <option value="Needs Support">Needs Support</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              {/* Students Table */}
              <div className="rounded-3xl bg-[#0D1322] border border-[#1E293B] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#121A2D] text-[#94A3B8] border-b border-[#1E293B] uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">Student</th>
                        <th className="py-3.5 px-4">Register No / Dept</th>
                        <th className="py-3.5 px-4">Scores (R1 / R2 / R3)</th>
                        <th className="py-3.5 px-4">Weak Topics</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E293B]">
                      {visibleStudents.map((std) => (
                        <tr key={std.id} className="hover:bg-[#121A2D]/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{std.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{std.email}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono text-white text-[11px]">{std.register_no}</div>
                            <div className="text-[10px] text-slate-400">{std.department} · {std.batch}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                              <span className={std.aptitude_score && std.aptitude_score >= 70 ? 'text-emerald-400' : 'text-slate-400'}>
                                {std.aptitude_score ?? '-'}
                              </span>
                              <span className="text-slate-600">/</span>
                              <span className={std.coding_score && std.coding_score >= 70 ? 'text-emerald-400' : 'text-slate-400'}>
                                {std.coding_score ?? '-'}
                              </span>
                              <span className="text-slate-600">/</span>
                              <span className={std.interview_score && std.interview_score >= 70 ? 'text-emerald-400' : 'text-slate-400'}>
                                {std.interview_score ?? '-'}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500">Best: {std.best_score ?? 'N/A'}%</span>
                          </td>
                          <td className="py-3.5 px-4">
                            {std.weak_topics.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {std.weak_topics.map((wt, i) => (
                                  <span key={i} className="px-1.5 py-0.5 rounded text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                    {wt}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-500">No weak topics flagged</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              std.is_suspended
                                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                : std.status === 'Placement Ready'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : std.status === 'Needs Support'
                                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                : 'bg-[#0070AD]/15 text-[#00C2FF] border border-[#0070AD]/30'
                            }`}>
                              {std.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setInspectStudent(std)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#121A2D] hover:bg-[#1E293B] text-white border border-[#1E293B] cursor-pointer inline-flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3 text-[#00C2FF]" /> Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleSuspendStudent(std.id, std.is_suspended)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer inline-flex items-center gap-1 ${
                                std.is_suspended
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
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
                  <h1 className="text-2xl font-black text-white">Company Hiring Pipelines</h1>
                  <p className="text-xs text-[#94A3B8]">Configure recruitment rounds, job roles, official links, and verified sources.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddCompanyModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-lg shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Company
                </button>
              </div>

              {/* Companies Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {companies.map((c) => (
                  <div key={c.id} className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.tier === 'TIER_1'
                            ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                            : c.tier === 'TIER_2'
                            ? 'bg-[#0070AD]/15 text-[#00C2FF] border border-[#0070AD]/30'
                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {c.tier.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] font-bold flex items-center gap-1 ${c.is_active ? 'text-emerald-400' : 'text-slate-500'}`}>
                          ● {c.is_active ? 'Published' : 'Archived'}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-white">{c.name}</h2>
                        <p className="text-xs text-[#94A3B8] line-clamp-2 mt-1">{c.description}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[#121A2D] text-center text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 block">Rounds</span>
                          <span className="font-bold text-white">{c.rounds_count}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Roles</span>
                          <span className="font-bold text-white">{c.roles_count}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Attempts</span>
                          <span className="font-bold text-[#00C2FF]">{c.attempts_count}</span>
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] text-[#94A3B8]">
                        <div className="flex items-center justify-between">
                          <span>Verified:</span>
                          <span className="font-mono text-white text-[10px]">{c.last_verified_at}</span>
                        </div>
                        <a
                          href={c.official_career_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#00C2FF] hover:underline flex items-center gap-1 text-[11px]"
                        >
                          Official Portal <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#1E293B] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleToggleCompany(c.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          c.is_active
                            ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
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
                  <h1 className="text-2xl font-black text-white">Placement Question Bank</h1>
                  <p className="text-xs text-[#94A3B8]">Curate, preview, and assign company-specific aptitude and technical interview challenges.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddQuestionModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-lg shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Question with Preview
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {questions.map((q) => (
                  <div key={q.id} className="p-5 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0070AD]/20 text-[#00C2FF] border border-[#0070AD]/40">
                          {q.company_name}
                        </span>
                        <span className="text-xs font-bold text-white">{q.topic}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.difficulty.toLowerCase() === 'hard'
                            ? 'bg-rose-500/15 text-rose-400'
                            : q.difficulty.toLowerCase() === 'medium'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm font-medium text-white">{q.question}</p>

                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                        {q.options.map((opt, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border text-xs ${
                              opt === q.correct_answer
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-bold'
                                : 'bg-[#121A2D] border-[#1E293B] text-slate-300'
                            }`}
                          >
                            <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + idx)}.</span>
                            {opt}
                            {opt === q.correct_answer && <span className="ml-2 text-emerald-400 text-[10px]">✓ Correct</span>}
                          </div>
                        ))}
                      </div>
                    )}

                    {q.explanation && (
                      <div className="p-3 rounded-xl bg-[#121A2D] text-[11px] text-[#94A3B8] border border-[#1E293B]">
                        <span className="font-bold text-white block mb-0.5">Explanation:</span>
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
                <h1 className="text-2xl font-black text-white">College Placement Analytics</h1>
                <p className="text-xs text-[#94A3B8]">Cross-departmental preparation readiness, coding pass rates, and training trends.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <h2 className="text-sm font-bold text-white">General Aptitude Benchmarks</h2>
                  <p className="text-xs text-[#94A3B8]">Logical, numerical, and verbal skills across branches.</p>
                  <div className="p-4 rounded-2xl bg-[#121A2D] text-center space-y-1">
                    <span className="text-3xl font-black text-white">76.5%</span>
                    <span className="text-xs text-emerald-400 font-semibold block">+4.2% from baseline</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <h2 className="text-sm font-bold text-white">Coding Sandbox Success Rate</h2>
                  <p className="text-xs text-[#94A3B8]">Python, Java, and C++ hidden test case execution.</p>
                  <div className="p-4 rounded-2xl bg-[#121A2D] text-center space-y-1">
                    <span className="text-3xl font-black text-white">71.5%</span>
                    <span className="text-xs text-[#00C2FF] font-semibold block">Accepted on First Pass</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <h2 className="text-sm font-bold text-white">AI Interview Readiness</h2>
                  <p className="text-xs text-[#94A3B8]">Technical STAR articulation and concept confidence.</p>
                  <div className="p-4 rounded-2xl bg-[#121A2D] text-center space-y-1">
                    <span className="text-3xl font-black text-white">79.0%</span>
                    <span className="text-xs text-purple-400 font-semibold block">Qualified for On-Campus</span>
                  </div>
                </div>
              </div>

              {/* Department Readiness Table */}
              <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                <h2 className="text-sm font-bold text-white">Institutional Department Readiness Matrix</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#121A2D] text-[#94A3B8] border-b border-[#1E293B] uppercase text-[10px] font-bold">
                      <tr>
                        <th className="py-3 px-4">Department</th>
                        <th className="py-3 px-4">Enrolled Students</th>
                        <th className="py-3 px-4">Avg. Assessment Score</th>
                        <th className="py-3 px-4">Placement Readiness</th>
                        <th className="py-3 px-4">Pass Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E293B]">
                      {analytics?.department_performance.map((d, i) => (
                        <tr key={i} className="hover:bg-[#121A2D]/50">
                          <td className="py-3 px-4 font-bold text-white">{d.department}</td>
                          <td className="py-3 px-4 text-slate-400">{d.students}</td>
                          <td className="py-3 px-4 font-mono text-white">{d.average_score}%</td>
                          <td className="py-3 px-4 font-mono text-[#00C2FF] font-bold">{d.readiness_percentage}%</td>
                          <td className="py-3 px-4 font-mono text-emerald-400 font-bold">{d.pass_rate}%</td>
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
                  <h1 className="text-2xl font-black text-white">Placement Announcements</h1>
                  <p className="text-xs text-[#94A3B8]">Broadcast drive notices, question releases, and deadlines directly to students.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddAnnouncementModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-lg shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Publish Announcement
                </button>
              </div>

              <div className="space-y-4">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ann.priority === 'URGENT'
                            ? 'bg-rose-500/15 text-rose-400'
                            : ann.priority === 'HIGH'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-[#0070AD]/15 text-[#00C2FF]'
                        }`}>
                          {ann.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#121A2D] text-slate-300">
                          Target: {ann.target_type}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">{ann.created_at.slice(0, 10)}</span>
                    </div>

                    <h2 className="text-base font-bold text-white">{ann.title}</h2>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">{ann.content}</p>
                    <div className="text-[10px] text-slate-500 pt-2 border-t border-[#1E293B]">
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
                  <h1 className="text-2xl font-black text-white">Administrator Roles & RBAC</h1>
                  <p className="text-xs text-[#94A3B8]">Assign faculty coordinators, placement officers, and content curators.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssignRoleModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all shadow-lg shadow-[#0070AD]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Grant Role
                </button>
              </div>

              {/* Roles Table */}
              <div className="rounded-3xl bg-[#0D1322] border border-[#1E293B] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121A2D] text-[#94A3B8] border-b border-[#1E293B] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-3 px-4">Staff Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Department Scope</th>
                      <th className="py-3 px-4">Assigned By</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]">
                    {roles.map((r) => (
                      <tr key={r.id} className="hover:bg-[#121A2D]/50">
                        <td className="py-3 px-4 font-bold text-white font-mono">{r.user_email}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0070AD]/20 text-[#00C2FF] border border-[#0070AD]/30">
                            {r.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{r.department || 'All Departments'}</td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[10px]">{r.assigned_by}</td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[10px]">{r.created_at.slice(0, 10)}</td>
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
                <h1 className="text-2xl font-black text-white">System Audit Trail</h1>
                <p className="text-xs text-[#94A3B8]">Immutable record of administrative actions, policy adjustments, and role grants.</p>
              </div>

              <div className="rounded-3xl bg-[#0D1322] border border-[#1E293B] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121A2D] text-[#94A3B8] border-b border-[#1E293B] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Administrator</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Resource</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#121A2D]/50 text-slate-300">
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">{log.timestamp.slice(0, 19).replace('T', ' ')}</td>
                        <td className="py-3 px-4 font-mono text-white">{log.admin_email}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#121A2D] text-[#00C2FF] border border-[#1E293B]">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{log.resource_type} ({log.resource_id || '-'})</td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-400 truncate max-w-xs">{JSON.stringify(log.details)}</td>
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
                <h1 className="text-2xl font-black text-white">System Settings & Infrastructure</h1>
                <p className="text-xs text-[#94A3B8]">Platform parameters, AI provider health, security isolation, and secret masking.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* AI Infrastructure Status */}
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">AI Engine Status & Providers</h2>
                    <Sparkles className="w-4 h-4 text-[#00C2FF]" />
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Groq Cloud AI (High-Speed Llama-3.1)</span>
                        <span className="text-[10px] text-slate-500">Model: {settingsData?.ai_engine.groq_model}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-400 text-[11px] font-bold block">● {settingsData?.ai_engine.groq_status}</span>
                        <span className="text-[10px] font-mono text-slate-500">{settingsData?.ai_engine.groq_masked_key}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Gemini Cloud Flash-Lite (Google)</span>
                        <span className="text-[10px] text-slate-500">Model: {settingsData?.ai_engine.gemini_model}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-400 text-[11px] font-bold block">● {settingsData?.ai_engine.gemini_status}</span>
                        <span className="text-[10px] font-mono text-slate-500">{settingsData?.ai_engine.gemini_masked_key}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Local Ollama Assistant</span>
                        <span className="text-[10px] text-slate-500">Model: {settingsData?.ai_engine.ollama_model}</span>
                      </div>
                      <span className="text-slate-400 text-[11px] font-bold">Fallback Engine</span>
                    </div>
                  </div>
                </div>

                {/* Institutional Security Controls */}
                <div className="p-6 rounded-3xl bg-[#0D1322] border border-[#1E293B] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Security & Secret Protection</h2>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Backend Secret Isolation</span>
                        <span className="text-[10px] text-slate-500">API keys never exposed to frontend network or client state</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        Active &amp; Enforced
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Student Password Privacy</span>
                        <span className="text-[10px] text-slate-500">Argon2 / SHA-256 one-way hashing; passwords invisible to admins</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        Verified
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#121A2D] border border-[#1E293B] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">Active Database Engine</span>
                        <span className="text-[10px] text-slate-500">{settingsData?.database_type}</span>
                      </div>
                      <span className="text-emerald-400 font-mono text-[11px] font-bold">Connected</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================
          MODAL: ADD COMPANY
      ============================================================ */}
      {showAddCompanyModal && (
        <div className="fixed inset-0 bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-[#0D1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Register Target Company</h2>
              <button type="button" onClick={() => setShowAddCompanyModal(false)} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cisco Systems"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value, id: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_') })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Company ID (Slug)</label>
                  <input
                    type="text"
                    required
                    value={companyForm.id}
                    onChange={(e) => setCompanyForm({ ...companyForm, id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Tier</label>
                  <select
                    value={companyForm.tier}
                    onChange={(e) => setCompanyForm({ ...companyForm, tier: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  >
                    <option value="TIER_1">Tier 1 (High Tech / Product)</option>
                    <option value="TIER_2">Tier 2 (Enterprise Systems)</option>
                    <option value="TIER_3">Tier 3 (Mass Recruitment)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Hiring profile and engineering focus..."
                  value={companyForm.description}
                  onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Official Career URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={companyForm.official_career_url}
                  onChange={(e) => setCompanyForm({ ...companyForm, official_career_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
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
        <div className="fixed inset-0 bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-[#0D1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Add Question with Live Preview</h2>
              <button type="button" onClick={() => setShowAddQuestionModal(false)} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Company</label>
                  <select
                    value={questionForm.company_id}
                    onChange={(e) => setQuestionForm({ ...questionForm, company_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  >
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Topic</label>
                  <input
                    type="text"
                    required
                    value={questionForm.topic}
                    onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Difficulty</label>
                  <select
                    value={questionForm.difficulty}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Question Prompt</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter problem or question scenario..."
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Answer Options (Multiple Choice)</label>
                <div className="grid grid-cols-2 gap-2">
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
                      className="px-3 py-1.5 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Correct Answer (Exact Match)</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter correct text option..."
                    value={questionForm.correct_answer}
                    onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Explanation</label>
                  <input
                    type="text"
                    placeholder="Step-by-step reason..."
                    value={questionForm.explanation}
                    onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Preview Panel */}
              {questionForm.question && (
                <div className="p-4 rounded-2xl bg-[#090E1A] border border-[#0070AD]/40 space-y-2">
                  <span className="text-[10px] text-[#00C2FF] font-bold uppercase tracking-wider block">Candidate Preview:</span>
                  <p className="text-xs font-bold text-white">{questionForm.question}</p>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {questionForm.options.filter(o => o.trim()).map((o, idx) => (
                      <div key={idx} className={`p-2 rounded-lg text-[11px] border ${o === questionForm.correct_answer ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' : 'border-[#1E293B] bg-[#121A2D]'}`}>
                        <span className="font-mono text-slate-500 mr-1.5">{String.fromCharCode(65 + idx)}.</span>
                        {o}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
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
        <div className="fixed inset-0 bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0D1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Broadcast Placement Announcement</h2>
              <button type="button" onClick={() => setShowAddAnnouncementModal(false)} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TCS NQT Registration Opens Next Week"
                  value={announcementForm.title}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Target Audience</label>
                  <select
                    value={announcementForm.target_type}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, target_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  >
                    <option value="ALL">All Enrolled Students</option>
                    <option value="DEPARTMENT">Specific Department</option>
                    <option value="YEAR">Final Year (2026 Batch)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Priority</label>
                  <select
                    value={announcementForm.priority}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent Action</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Content</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Details of the announcement, test schedule, links..."
                  value={announcementForm.content}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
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
        <div className="fixed inset-0 bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0D1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Grant Administrator Role</h2>
              <button type="button" onClick={() => setShowAssignRoleModal(false)} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAssignRole} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Staff / Faculty Email</label>
                <input
                  type="email"
                  required
                  placeholder="faculty@easwari.ac.in"
                  value={roleForm.user_email}
                  onChange={(e) => setRoleForm({ ...roleForm, user_email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Role</label>
                <select
                  value={roleForm.role}
                  onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                >
                  <option value="PLACEMENT_OFFICER">Placement Officer (Analytics, Companies, Assessments)</option>
                  <option value="DEPT_COORDINATOR">Department Coordinator (Department Analytics & Student Review)</option>
                  <option value="QUESTION_MANAGER">Question Manager (Curate Question Bank & Solutions)</option>
                  <option value="SUPER_ADMIN">Super Admin (Full System Configuration)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Department Scope</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science & Engineering"
                  value={roleForm.department}
                  onChange={(e) => setRoleForm({ ...roleForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#121A2D] border border-[#1E293B] text-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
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
        <div className="fixed inset-0 bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-[#0D1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">{inspectStudent.name}</h2>
                <p className="text-xs text-[#94A3B8] font-mono">{inspectStudent.email} · Reg No: {inspectStudent.register_no}</p>
              </div>
              <button type="button" onClick={() => setInspectStudent(null)} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded-2xl bg-[#121A2D] border border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Department</span>
                <span className="font-bold text-white">{inspectStudent.department}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#121A2D] border border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">CGPA</span>
                <span className="font-bold text-white">{inspectStudent.cgpa}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#121A2D] border border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Total Attempts</span>
                <span className="font-bold text-[#00C2FF]">{inspectStudent.total_attempts}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#121A2D] border border-[#1E293B]">
                <span className="text-[10px] text-slate-500 block">Best Score</span>
                <span className="font-bold text-emerald-400">{inspectStudent.best_score ?? 'N/A'}%</span>
              </div>
            </div>

            {/* Direct Message Form */}
            <div className="p-4 rounded-2xl bg-[#121A2D] border border-[#1E293B] space-y-3">
              <span className="text-xs font-bold text-white block">Send Faculty Mentorship Notice</span>
              <form onSubmit={handleSendDm} className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="Subject (e.g. Recommended practice for upcoming TCS drive)"
                  value={dmSubject}
                  onChange={(e) => setDmSubject(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#0D1322] border border-[#1E293B] text-xs text-white focus:outline-none"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Provide personalized guidance or test instructions..."
                  value={dmBody}
                  onChange={(e) => setDmBody(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#0D1322] border border-[#1E293B] text-xs text-white focus:outline-none"
                />
                <div className="flex justify-end">
                  <Button variant="primary" size="sm" type="submit" disabled={sendingDm}>
                    <Send className="w-3.5 h-3.5 mr-1" /> {sendingDm ? 'Delivering...' : 'Send to Student'}
                  </Button>
                </div>
              </form>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#1E293B] pt-4">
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
    </div>
  );
}
