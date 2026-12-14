import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Users,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  X,
  Mail,
  Layers,
  ShieldCheck,
  Server,
  UserPlus,
  ChevronRight,
  School,
  Check,
  UserCheck,
  Briefcase,
  Award,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import CoordinatorAssignmentSection from './CoordinatorAssignmentSection';
import PlacementDrivesAdminSection from './PlacementDrivesAdminSection';
import OffersAndNirfSection from './OffersAndNirfSection';
import {
  institutionalService,
  Institution,
  Cohort,
  CreateInstitutionInput,
  CreateCohortInput,
  EnrollmentResult
} from '../../services/institutionalService';
import { useAuthStore, isAdminUser } from '../../store/authStore';

export interface StudentPickerItem {
  id: string;
  name: string;
  email: string;
  register_no?: string;
  department?: string;
}

interface InstitutionsCohortsSectionProps {
  students?: StudentPickerItem[];
}

export const InstitutionsCohortsSection: React.FC<InstitutionsCohortsSectionProps> = ({
  students = []
}) => {
  const { user: authUser } = useAuthStore();
  const isAdmin = isAdminUser(authUser);

  // Data States
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);

  // Loading & Feedback
  const [loadingInstitutions, setLoadingInstitutions] = useState(true);
  const [loadingCohorts, setLoadingCohorts] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'connected' | 'offline'>('checking');

  // Search & Filter
  const [institutionSearch, setInstitutionSearch] = useState('');
  const [cohortDepartmentFilter, setCohortDepartmentFilter] = useState('ALL');
  const [cohortYearFilter, setCohortYearFilter] = useState('ALL');
  const [activeSubTab, setActiveSubTab] = useState<'cohorts' | 'coordinators' | 'drives' | 'offers_nirf'>('cohorts');

  // Modal Controls
  const [showCreateInstitutionModal, setShowCreateInstitutionModal] = useState(false);
  const [showCreateCohortModal, setShowCreateCohortModal] = useState(false);
  const [showBulkEnrollModal, setShowBulkEnrollModal] = useState(false);
  const [targetCohortForEnroll, setTargetCohortForEnroll] = useState<Cohort | null>(null);

  // Form States - Create Institution
  const [institutionForm, setInstitutionForm] = useState({
    name: '',
    aisheCode: '',
    branchesInput: 'Main Campus',
    contactEmail: ''
  });
  const [institutionFormError, setInstitutionFormError] = useState<string | null>(null);

  // Form States - Create Cohort
  const [cohortForm, setCohortForm] = useState({
    institutionId: '',
    name: '',
    department: 'Computer Science and Engineering',
    batchYear: new Date().getFullYear(),
    section: 'A'
  });
  const [cohortFormError, setCohortFormError] = useState<string | null>(null);

  // Form States - Bulk Enroll
  const [enrollForm, setEnrollForm] = useState({
    cohortId: '',
    rawIds: '',
    selectedPickerIds: [] as string[]
  });
  const [enrollFormError, setEnrollFormError] = useState<string | null>(null);
  const [enrollResult, setEnrollResult] = useState<EnrollmentResult | null>(null);
  const [studentDirectorySearch, setStudentDirectorySearch] = useState('');

  // ────────────────────────────────────────────────────────────
  // 1. Data Fetching
  // ────────────────────────────────────────────────────────────

  const fetchInstitutions = useCallback(async (selectFirst = false) => {
    setLoadingInstitutions(true);
    setError(null);
    try {
      const data = await institutionalService.listInstitutions();
      setInstitutions(data);
      setServiceStatus('connected');
      if (data.length > 0) {
        setSelectedInstitutionId((prev) => {
          if (prev && data.some((i) => i.id === prev)) return prev;
          return selectFirst || !prev ? data[0].id : prev;
        });
      } else {
        setSelectedInstitutionId(null);
      }
    } catch (err: any) {
      console.error('Failed to fetch institutions:', err);
      setServiceStatus('offline');
      setError(
        err?.message ||
          'Failed to load institutions from Spring Boot service. Ensure services/institutional-service is running on port 8081.'
      );
    } finally {
      setLoadingInstitutions(false);
    }
  }, []);

  const fetchCohorts = useCallback(async (institutionId: string) => {
    if (!institutionId) {
      setCohorts([]);
      return;
    }
    setLoadingCohorts(true);
    try {
      const data = await institutionalService.listCohorts(institutionId);
      setCohorts(data);
    } catch (err: any) {
      console.error('Failed to fetch cohorts:', err);
      setError(err?.message || 'Failed to load cohorts for selected institution.');
    } finally {
      setLoadingCohorts(false);
    }
  }, []);

  useEffect(() => {
    void fetchInstitutions(true);
  }, [fetchInstitutions]);

  useEffect(() => {
    if (selectedInstitutionId) {
      void fetchCohorts(selectedInstitutionId);
    } else {
      setCohorts([]);
    }
  }, [selectedInstitutionId, fetchCohorts]);

  // Selected institution object
  const selectedInstitution = useMemo(() => {
    return institutions.find((i) => i.id === selectedInstitutionId) || null;
  }, [institutions, selectedInstitutionId]);

  // Total enrolled students across cohorts
  const totalEnrolledStudents = useMemo(() => {
    return cohorts.reduce((sum, c) => sum + (c.studentCount || 0), 0);
  }, [cohorts]);

  // Unique departments for filter
  const departments = useMemo(() => {
    const set = new Set<string>();
    cohorts.forEach((c) => {
      if (c.department) set.add(c.department);
    });
    return Array.from(set).sort();
  }, [cohorts]);

  // Unique batch years for filter
  const batchYears = useMemo(() => {
    const set = new Set<number>();
    cohorts.forEach((c) => {
      if (c.batchYear) set.add(c.batchYear);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [cohorts]);

  // Filtered institutions
  const filteredInstitutions = useMemo(() => {
    if (!institutionSearch.trim()) return institutions;
    const q = institutionSearch.toLowerCase();
    return institutions.filter(
      (inst) =>
        inst.name.toLowerCase().includes(q) ||
        (inst.aisheCode && inst.aisheCode.toLowerCase().includes(q)) ||
        (inst.contactEmail && inst.contactEmail.toLowerCase().includes(q))
    );
  }, [institutions, institutionSearch]);

  // Filtered cohorts
  const filteredCohorts = useMemo(() => {
    return cohorts.filter((cohort) => {
      if (cohortDepartmentFilter !== 'ALL' && cohort.department !== cohortDepartmentFilter) {
        return false;
      }
      if (cohortYearFilter !== 'ALL' && cohort.batchYear !== Number(cohortYearFilter)) {
        return false;
      }
      return true;
    });
  }, [cohorts, cohortDepartmentFilter, cohortYearFilter]);

  // Parsed student IDs from textarea + picker
  const parsedStudentIds = useMemo(() => {
    const textIds = enrollForm.rawIds
      .split(/[\n,; \t]+/)
      .map((id) => id.trim())
      .filter((id) => id.length > 0);
    const combined = Array.from(new Set([...textIds, ...enrollForm.selectedPickerIds]));
    return combined;
  }, [enrollForm.rawIds, enrollForm.selectedPickerIds]);

  // ────────────────────────────────────────────────────────────
  // 2. Handlers: Create Institution
  // ────────────────────────────────────────────────────────────

  const handleOpenCreateInstitution = () => {
    setInstitutionForm({
      name: '',
      aisheCode: '',
      branchesInput: 'Main Campus',
      contactEmail: ''
    });
    setInstitutionFormError(null);
    setShowCreateInstitutionModal(true);
  };

  const handleSubmitInstitution = async (e: FormEvent) => {
    e.preventDefault();
    setInstitutionFormError(null);

    const name = institutionForm.name.trim();
    if (!name) {
      setInstitutionFormError('Institution name is required.');
      return;
    }
    if (name.length > 200) {
      setInstitutionFormError('Institution name cannot exceed 200 characters.');
      return;
    }

    const branches = institutionForm.branchesInput
      .split(/[,;\n]+/)
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    if (branches.length === 0) {
      setInstitutionFormError('Please specify at least one branch or campus.');
      return;
    }

    const email = institutionForm.contactEmail.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInstitutionFormError('Please enter a valid contact email address.');
      return;
    }

    const payload: CreateInstitutionInput = {
      name,
      aisheCode: institutionForm.aisheCode.trim() || undefined,
      branches,
      contactEmail: email || undefined
    };

    setActionLoading(true);
    try {
      const created = await institutionalService.createInstitution(payload);
      setNotice(`Institution "${created.name}" registered successfully.`);
      setShowCreateInstitutionModal(false);
      await fetchInstitutions();
      setSelectedInstitutionId(created.id);
    } catch (err: any) {
      console.error('Failed to create institution:', err);
      setInstitutionFormError(err?.message || 'Failed to register institution in Spring Boot service.');
    } finally {
      setActionLoading(false);
    }
  };

  // ────────────────────────────────────────────────────────────
  // 3. Handlers: Create Cohort
  // ────────────────────────────────────────────────────────────

  const handleOpenCreateCohort = (targetInstId?: string) => {
    const instId = targetInstId || selectedInstitutionId || (institutions[0]?.id ?? '');
    setCohortForm({
      institutionId: instId,
      name: '',
      department: 'Computer Science and Engineering',
      batchYear: new Date().getFullYear(),
      section: 'A'
    });
    setCohortFormError(null);
    setShowCreateCohortModal(true);
  };

  const handleSubmitCohort = async (e: FormEvent) => {
    e.preventDefault();
    setCohortFormError(null);

    if (!cohortForm.institutionId) {
      setCohortFormError('Please select an institution for this cohort.');
      return;
    }

    const name = cohortForm.name.trim();
    if (!name) {
      setCohortFormError('Cohort name is required.');
      return;
    }
    if (name.length > 160) {
      setCohortFormError('Cohort name cannot exceed 160 characters.');
      return;
    }

    const department = cohortForm.department.trim();
    if (!department) {
      setCohortFormError('Department is required.');
      return;
    }

    const year = Number(cohortForm.batchYear);
    if (!year || year < 2000 || year > 2200) {
      setCohortFormError('Batch year must be between 2000 and 2200.');
      return;
    }

    const section = cohortForm.section.trim();
    if (!section) {
      setCohortFormError('Section is required (e.g. A, B, Alpha).');
      return;
    }

    const payload: CreateCohortInput = {
      name,
      department,
      batchYear: year,
      section
    };

    setActionLoading(true);
    try {
      const created = await institutionalService.createCohort(cohortForm.institutionId, payload);
      setNotice(`Cohort "${created.name}" created successfully.`);
      setShowCreateCohortModal(false);
      if (selectedInstitutionId === cohortForm.institutionId) {
        await fetchCohorts(cohortForm.institutionId);
      } else {
        setSelectedInstitutionId(cohortForm.institutionId);
      }
    } catch (err: any) {
      console.error('Failed to create cohort:', err);
      setCohortFormError(err?.message || 'Failed to create cohort in Spring Boot service.');
    } finally {
      setActionLoading(false);
    }
  };

  // ────────────────────────────────────────────────────────────
  // 4. Handlers: Bulk Enroll Students
  // ────────────────────────────────────────────────────────────

  const handleOpenBulkEnroll = (cohort?: Cohort) => {
    const targetCohort = cohort || cohorts[0] || null;
    setTargetCohortForEnroll(targetCohort);
    setEnrollForm({
      cohortId: targetCohort ? targetCohort.id : cohorts[0]?.id || '',
      rawIds: '',
      selectedPickerIds: []
    });
    setEnrollFormError(null);
    setEnrollResult(null);
    setShowBulkEnrollModal(true);
  };

  const handleTogglePickerStudent = (studentId: string) => {
    setEnrollForm((prev) => {
      const exists = prev.selectedPickerIds.includes(studentId);
      const updated = exists
        ? prev.selectedPickerIds.filter((id) => id !== studentId)
        : [...prev.selectedPickerIds, studentId];
      return { ...prev, selectedPickerIds: updated };
    });
  };

  const handleSelectAllFilteredStudents = (studentsToSelect: StudentPickerItem[]) => {
    setEnrollForm((prev) => {
      const newIds = studentsToSelect.map((s) => s.id);
      const merged = Array.from(new Set([...prev.selectedPickerIds, ...newIds]));
      return { ...prev, selectedPickerIds: merged };
    });
  };

  const handleSubmitBulkEnroll = async (e: FormEvent) => {
    e.preventDefault();
    setEnrollFormError(null);
    setEnrollResult(null);

    const cohortId = enrollForm.cohortId;
    if (!cohortId) {
      setEnrollFormError('Please select a target cohort.');
      return;
    }

    if (parsedStudentIds.length === 0) {
      setEnrollFormError('Please provide at least one valid student ID or select from the directory.');
      return;
    }

    if (parsedStudentIds.length > 500) {
      setEnrollFormError(`Maximum batch size is 500 students. You have selected ${parsedStudentIds.length}.`);
      return;
    }

    setActionLoading(true);
    try {
      const result = await institutionalService.enrollStudents(cohortId, parsedStudentIds);
      setEnrollResult(result);
      setNotice(
        `Enrollment completed: ${result.enrolled} student(s) enrolled into cohort (${result.alreadyEnrolled} already enrolled).`
      );
      if (selectedInstitutionId) {
        await fetchCohorts(selectedInstitutionId);
      }
    } catch (err: any) {
      console.error('Failed to bulk enroll students:', err);
      setEnrollFormError(err?.message || 'Failed to bulk-enroll students in Spring Boot service.');
    } finally {
      setActionLoading(false);
    }
  };

  // If student is trying to access, show unauthorized guard
  if (!isAdmin) {
    return (
      <div className="p-8 text-center bg-white dark:bg-[#070D18] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
        <ShieldCheck className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Institutional Access Restricted</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Institutional and cohort administrative actions require authorized Super Admin or Placement Officer credentials.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Top Section Header & KPI Metric Strip ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-[#070D18] border border-slate-200 dark:border-white/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#0070AD] to-[#00C2FF] flex items-center justify-center text-white shadow-sm shadow-[#0070AD]/25">
              <School className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Institutional & Cohort Management
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
                  SPRING BOOT 3.5
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                PostgreSQL schema <code className="font-mono text-[#0070AD] dark:text-[#00C2FF]">institutional</code> · Managed via Java Institutional Microservice
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons & Backend Status */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Spring Boot Microservice Health Pill */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
              serviceStatus === 'connected'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : serviceStatus === 'offline'
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                serviceStatus === 'connected'
                  ? 'bg-emerald-500 animate-pulse'
                  : serviceStatus === 'offline'
                  ? 'bg-rose-500'
                  : 'bg-amber-500 animate-ping'
              }`}
            />
            <span className="font-mono">
              {serviceStatus === 'connected'
                ? 'Spring Service :8081 Active'
                : serviceStatus === 'offline'
                ? 'Spring Service Disconnected'
                : 'Checking Spring :8081...'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void fetchInstitutions()}
            disabled={loadingInstitutions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Institutions & Cohorts"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingInstitutions ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreateInstitution}
            className="flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Institution</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenCreateCohort()}
            disabled={institutions.length === 0}
            className="flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Create Cohort</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleOpenBulkEnroll()}
            disabled={cohorts.length === 0}
            className="flex items-center gap-1.5 bg-[#0070AD]/10 text-[#0070AD] hover:bg-[#0070AD]/20 dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Bulk Enroll</span>
          </Button>
        </div>
      </div>

      {/* ── Banners: Feedback & Errors ── */}
      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="hover:opacity-75 cursor-pointer text-emerald-600 dark:text-emerald-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3 flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void fetchInstitutions()}
              className="underline hover:no-underline font-semibold cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setError(null)}
              className="hover:opacity-75 cursor-pointer text-rose-600 dark:text-rose-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Metric Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Registered Institutions</span>
            <Building2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {loadingInstitutions ? '...' : institutions.length}
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Active college entities in registry
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Cohorts</span>
            <Layers className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {loadingCohorts ? '...' : cohorts.length}
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Department & batch sections
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Enrolled Students</span>
            <Users className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {loadingCohorts ? '...' : totalEnrolledStudents}
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Total candidate cohort assignments
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-[#94A3B8]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Spring Service Sync</span>
            <Server className="w-4 h-4 text-[#00C2FF]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                serviceStatus === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span className="text-base font-bold text-slate-900 dark:text-white">
              {serviceStatus === 'connected' ? 'PostgreSQL Flyway v1' : 'Service Offline'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Audit logging: <span className="text-emerald-500 font-semibold">Enabled</span>
          </p>
        </div>
      </div>

      {/* ── Main Layout: Institutions Master + Cohorts Detail ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Institutions Master List (4 Cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
              Institutions ({filteredInstitutions.length})
            </h3>
            <button
              type="button"
              onClick={handleOpenCreateInstitution}
              className="text-xs text-[#0070AD] hover:text-[#005a8c] dark:text-[#00C2FF] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>New</span>
            </button>
          </div>

          {/* Search Institution */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by name, AISHE code..."
              value={institutionSearch}
              onChange={(e) => setInstitutionSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
            />
          </div>

          {/* Institutions List Cards */}
          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {loadingInstitutions ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-2"
                  >
                    <div className="h-4 bg-slate-200 dark:bg-white/10 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 dark:bg-white/5 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredInstitutions.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
                <School className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {institutions.length === 0
                    ? 'No institutions registered yet in Spring Boot database.'
                    : 'No institutions match your search query.'}
                </p>
                <Button variant="primary" size="sm" onClick={handleOpenCreateInstitution} className="text-xs">
                  <Plus className="w-3 h-3 mr-1" />
                  Register First Institution
                </Button>
              </div>
            ) : (
              filteredInstitutions.map((inst) => {
                const isSelected = inst.id === selectedInstitutionId;
                return (
                  <div
                    key={inst.id}
                    onClick={() => setSelectedInstitutionId(inst.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0070AD]/5 dark:bg-[#0070AD]/15 border-[#0070AD] dark:border-[#00C2FF] shadow-sm'
                        : 'bg-white dark:bg-[#0D1322] border-slate-200 dark:border-[#1E293B] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {inst.name}
                        </h4>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {inst.aisheCode ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                              AISHE: {inst.aisheCode}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">No AISHE</span>
                          )}
                          <span className="text-[10px] text-slate-400">
                            {inst.branches?.length || 0} branch(es)
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-[#0070AD] dark:text-[#00C2FF] translate-x-0.5' : 'text-slate-400'
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Institution Cohorts & Detail (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {selectedInstitution ? (
            <>
              {/* Institution Header Card */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {selectedInstitution.name}
                      </h3>
                      {selectedInstitution.aisheCode && (
                        <Badge variant="primary">AISHE: {selectedInstitution.aisheCode}</Badge>
                      )}
                    </div>
                    {selectedInstitution.contactEmail && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{selectedInstitution.contactEmail}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenCreateCohort(selectedInstitution.id)}
                      className="text-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Cohort</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenBulkEnroll()}
                      disabled={cohorts.length === 0}
                      className="text-xs flex items-center gap-1.5 bg-[#0070AD]/10 text-[#0070AD] hover:bg-[#0070AD]/20 dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Bulk Enroll</span>
                    </Button>
                  </div>
                </div>

                {/* Branches Chips */}
                {selectedInstitution.branches && selectedInstitution.branches.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 dark:border-[#1E293B]">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Campuses & Branches:
                    </span>
                    {selectedInstitution.branches.map((branch, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                      >
                        {branch}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Institution Sub-Navigation Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('cohorts')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === 'cohorts'
                      ? 'bg-white dark:bg-[#151F33] text-[#0070AD] dark:text-[#00C2FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Cohorts & Students</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-white/10 font-mono">
                    {cohorts.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('coordinators')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === 'coordinators'
                      ? 'bg-white dark:bg-[#151F33] text-[#0070AD] dark:text-[#00C2FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Department Coordinators</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('drives')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === 'drives'
                      ? 'bg-white dark:bg-[#151F33] text-[#0070AD] dark:text-[#00C2FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Placement Drives</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('offers_nirf')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === 'offers_nirf'
                      ? 'bg-white dark:bg-[#151F33] text-[#0070AD] dark:text-[#00C2FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Offers & NIRF</span>
                </button>
              </div>

              {activeSubTab === 'cohorts' && (
                <>
                  {/* Cohorts Filter Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B]">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Cohorts ({filteredCohorts.length})
                      </span>
                    </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {departments.length > 0 && (
                    <select
                      value={cohortDepartmentFilter}
                      onChange={(e) => setCohortDepartmentFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
                    >
                      <option value="ALL">All Departments</option>
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  )}

                  {batchYears.length > 0 && (
                    <select
                      value={cohortYearFilter}
                      onChange={(e) => setCohortYearFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
                    >
                      <option value="ALL">All Batch Years</option>
                      {batchYears.map((yr) => (
                        <option key={yr} value={yr}>
                          Batch {yr}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => void fetchCohorts(selectedInstitution.id)}
                    disabled={loadingCohorts}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
                    title="Refresh Cohorts"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingCohorts ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Cohorts Table / Cards */}
              {loadingCohorts ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-2"
                    >
                      <div className="h-4 bg-slate-200 dark:bg-white/10 rounded w-1/3" />
                      <div className="h-3 bg-slate-100 dark:bg-white/5 rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : filteredCohorts.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
                  <Layers className="w-10 h-10 text-slate-400 mx-auto" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      No Cohorts Found
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                      Create departmental cohorts (e.g. CSE Batch 2026 Section A) to group candidates and track placement analytics.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenCreateCohort(selectedInstitution.id)}
                    className="text-xs"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Create First Cohort
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredCohorts.map((cohort) => (
                    <div
                      key={cohort.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:border-slate-300 dark:hover:border-white/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {cohort.name}
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20">
                            Section {cohort.section}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                            Batch {cohort.batchYear}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {cohort.department}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                            <Users className="w-3.5 h-3.5 text-purple-500" />
                            {cohort.studentCount} Student{cohort.studentCount === 1 ? '' : 's'} Enrolled
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenBulkEnroll(cohort)}
                          className="text-xs flex items-center gap-1.5 bg-[#0070AD]/10 text-[#0070AD] hover:bg-[#0070AD]/20 dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Enroll Students</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
                </>
              )}

              {activeSubTab === 'coordinators' && (
                <CoordinatorAssignmentSection
                  institution={selectedInstitution}
                  onNotice={(msg) => setNotice(msg)}
                  onError={(msg) => setError(msg)}
                />
              )}

              {activeSubTab === 'drives' && (
                <PlacementDrivesAdminSection
                  institution={selectedInstitution}
                  onNotice={(msg) => setNotice(msg)}
                  onError={(msg) => setError(msg)}
                />
              )}

              {activeSubTab === 'offers_nirf' && (
                <OffersAndNirfSection
                  institution={selectedInstitution}
                  onNotice={(msg) => setNotice(msg)}
                  onError={(msg) => setError(msg)}
                />
              )}
            </>
          ) : (
            <div className="p-12 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-center space-y-3">
              <School className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No Institution Selected
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Select an institution from the left or register a new one to manage departmental cohorts and student enrollments.
              </p>
              <Button variant="primary" size="sm" onClick={handleOpenCreateInstitution} className="text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" />
                Register Institution
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          MODAL 1: REGISTER INSTITUTION
      ============================================================ */}
      {showCreateInstitutionModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                <School className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Register New Institution
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateInstitutionModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {institutionFormError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{institutionFormError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitInstitution} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Institution Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  placeholder="e.g. Easwari Engineering College"
                  value={institutionForm.name}
                  onChange={(e) => setInstitutionForm({ ...institutionForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    AISHE Code <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    placeholder="e.g. C-16624"
                    value={institutionForm.aisheCode}
                    onChange={(e) => setInstitutionForm({ ...institutionForm, aisheCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    Contact Email <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    maxLength={254}
                    placeholder="placement@eec.srmrmp.edu.in"
                    value={institutionForm.contactEmail}
                    onChange={(e) => setInstitutionForm({ ...institutionForm, contactEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Branches / Campuses <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Campus, Ramapuram, Chennai (comma separated)"
                  value={institutionForm.branchesInput}
                  onChange={(e) => setInstitutionForm({ ...institutionForm, branchesInput: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Separate multiple campus or branch locations with commas.
                </p>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setShowCreateInstitutionModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={actionLoading}
                  className="flex items-center gap-1.5"
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Register Institution</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 2: CREATE COHORT
      ============================================================ */}
      {showCreateCohortModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Departmental Cohort
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateCohortModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cohortFormError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{cohortFormError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitCohort} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Parent Institution <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={cohortForm.institutionId}
                  onChange={(e) => setCohortForm({ ...cohortForm, institutionId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                >
                  <option value="" disabled>Select an Institution</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name} {inst.aisheCode ? `(${inst.aisheCode})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Cohort Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  placeholder="e.g. CSE Batch 2026 - Section A"
                  value={cohortForm.name}
                  onChange={(e) => setCohortForm({ ...cohortForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Department <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  list="department-suggestions"
                  placeholder="e.g. Computer Science and Engineering"
                  value={cohortForm.department}
                  onChange={(e) => setCohortForm({ ...cohortForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
                <datalist id="department-suggestions">
                  <option value="Computer Science and Engineering" />
                  <option value="Information Technology" />
                  <option value="Electronics and Communication Engineering" />
                  <option value="Electrical and Electronics Engineering" />
                  <option value="Mechanical Engineering" />
                  <option value="Civil Engineering" />
                  <option value="Artificial Intelligence and Data Science" />
                  <option value="Artificial Intelligence and Machine Learning" />
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    Batch Year <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2200}
                    value={cohortForm.batchYear}
                    onChange={(e) => setCohortForm({ ...cohortForm, batchYear: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    Section <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    placeholder="e.g. A, B, Alpha"
                    value={cohortForm.section}
                    onChange={(e) => setCohortForm({ ...cohortForm, section: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setShowCreateCohortModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={actionLoading}
                  className="flex items-center gap-1.5"
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Cohort</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 3: BULK ENROLL STUDENTS
      ============================================================ */}
      {showBulkEnrollModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 my-8 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Bulk-Enroll Students into Cohort
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Supports up to 500 student IDs per batch transaction with audit logging
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkEnrollModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {enrollFormError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{enrollFormError}</span>
              </div>
            )}

            {/* Success Result Breakdown */}
            {enrollResult && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Bulk Enrollment Batch Completed!</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase">Requested</div>
                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {enrollResult.requested}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase">Newly Enrolled</div>
                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {enrollResult.enrolled}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase">Already In Cohort</div>
                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {enrollResult.alreadyEnrolled}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitBulkEnroll} className="space-y-4 text-xs">
              {/* Target Cohort Selector */}
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Target Cohort <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={enrollForm.cohortId}
                  onChange={(e) => setEnrollForm({ ...enrollForm, cohortId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                >
                  <option value="" disabled>Select Target Cohort</option>
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.department} (Batch {c.batchYear}, Section {c.section}) [{c.studentCount} currently enrolled]
                    </option>
                  ))}
                </select>
              </div>

              {/* Student IDs Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 dark:text-slate-300 font-semibold">
                    Paste Student IDs <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        parsedStudentIds.length > 500
                          ? 'text-rose-500'
                          : parsedStudentIds.length > 0
                          ? 'text-[#0070AD] dark:text-[#00C2FF]'
                          : 'text-slate-400'
                      }`}
                    >
                      {parsedStudentIds.length} / 500 IDs Detected
                    </span>
                  </div>
                </div>

                <textarea
                  rows={4}
                  placeholder="Paste student UUIDs or user IDs here (separated by newlines, commas, or spaces)...&#10;e.g.&#10;ecee8315-68f7-4acd-ada3-d5d583ce9083&#10;d2e03576-205a-4a8e-9900-4299f3934f01"
                  value={enrollForm.rawIds}
                  onChange={(e) => setEnrollForm({ ...enrollForm, rawIds: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 font-mono text-[11px] focus:outline-none focus:border-[#0070AD]"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Whitespace, comma, semicolon, or newline delimited student user IDs.
                </p>
              </div>

              {/* Quick Pick Helper from Platform Student Directory */}
              {students.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-[#1E293B] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                      <span className="font-bold text-slate-900 dark:text-white">
                        Quick Pick from Platform Students ({students.length})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {students.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const filtered = students.filter((s) => {
                              if (!studentDirectorySearch.trim()) return true;
                              const q = studentDirectorySearch.toLowerCase();
                              return (
                                s.name.toLowerCase().includes(q) ||
                                s.email.toLowerCase().includes(q) ||
                                (s.register_no && s.register_no.toLowerCase().includes(q)) ||
                                (s.department && s.department.toLowerCase().includes(q)) ||
                                s.id.toLowerCase().includes(q)
                              );
                            }).slice(0, 50);
                            handleSelectAllFilteredStudents(filtered);
                          }}
                          className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] hover:underline cursor-pointer font-semibold"
                        >
                          Select Filtered
                        </button>
                      )}
                      {enrollForm.selectedPickerIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setEnrollForm({ ...enrollForm, selectedPickerIds: [] })}
                          className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                        >
                          Clear ({enrollForm.selectedPickerIds.length})
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search student by name, register number, email, or department..."
                      value={studentDirectorySearch}
                      onChange={(e) => setStudentDirectorySearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                    />
                  </div>

                  {/* Student Directory Grid */}
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {students
                      .filter((s) => {
                        if (!studentDirectorySearch.trim()) return true;
                        const q = studentDirectorySearch.toLowerCase();
                        return (
                          s.name.toLowerCase().includes(q) ||
                          s.email.toLowerCase().includes(q) ||
                          (s.register_no && s.register_no.toLowerCase().includes(q)) ||
                          (s.department && s.department.toLowerCase().includes(q)) ||
                          s.id.toLowerCase().includes(q)
                        );
                      })
                      .slice(0, 50)
                      .map((std) => {
                        const isChecked =
                          enrollForm.selectedPickerIds.includes(std.id) ||
                          enrollForm.rawIds.includes(std.id);
                        return (
                          <div
                            key={std.id}
                            onClick={() => handleTogglePickerStudent(std.id)}
                            className={`p-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              isChecked
                                ? 'bg-[#0070AD]/10 border-[#0070AD] text-[#0070AD] dark:text-[#00C2FF]'
                                : 'bg-white dark:bg-[#0D1322] border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="font-semibold">{std.name}</span>
                              <span className="text-[10px] text-slate-400 ml-1.5 font-mono">
                                ({std.register_no || std.email})
                              </span>
                              {std.department && (
                                <span className="text-[10px] text-slate-400 ml-1">
                                  · {std.department}
                                </span>
                              )}
                            </div>
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                isChecked
                                  ? 'bg-[#0070AD] border-[#0070AD] text-white'
                                  : 'border-slate-300 dark:border-white/20'
                              }`}
                            >
                              {isChecked && <Check className="w-3 h-3" />}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setShowBulkEnrollModal(false)}
                  disabled={actionLoading}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={actionLoading || parsedStudentIds.length === 0 || parsedStudentIds.length > 500}
                  className="flex items-center gap-1.5"
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Enrolling...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Enroll {parsedStudentIds.length} Student{parsedStudentIds.length === 1 ? '' : 's'}</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionsCohortsSection;
