import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  X,
  Check,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  FileText,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useUserStore } from '../../store/userStore';
import {
  institutionalService,
  Institution,
  PlacementDrive,
  StudentApplicationSummary
} from '../../services/institutionalService';

export const PlacementDrivesPage: React.FC = () => {
  const { user: authUser } = useAuthStore();
  const { profile } = useUserStore();

  const [activeTab, setActiveTab] = useState<'drives' | 'applications'>('drives');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [myApplications, setMyApplications] = useState<StudentApplicationSummary[]>([]);

  // Loading States
  const [loadingInstitutions, setLoadingInstitutions] = useState(true);
  const [loadingDrives, setLoadingDrives] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'UPCOMING'>('ALL');

  // Application Modal
  const [selectedDriveForApply, setSelectedDriveForApply] = useState<PlacementDrive | null>(null);
  const [applyCgpa, setApplyCgpa] = useState<number>(profile?.cgpa ? parseFloat(String(profile.cgpa)) : 8.0);
  const [applyResumeUrl, setApplyResumeUrl] = useState<string>('');
  const [submittingApply, setSubmittingApply] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // 1. Fetch Institutions
  const fetchInstitutions = useCallback(async () => {
    setLoadingInstitutions(true);
    setError(null);
    try {
      const data = await institutionalService.listInstitutions();
      setInstitutions(data);
      if (data.length > 0 && !selectedInstitutionId) {
        setSelectedInstitutionId(data[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load institutions:', err);
      setError('Unable to connect to institutional services. Please verify that Spring Boot is running.');
    } finally {
      setLoadingInstitutions(false);
    }
  }, [selectedInstitutionId]);

  useEffect(() => {
    void fetchInstitutions();
  }, [fetchInstitutions]);

  // 2. Fetch Drives for Selected Institution
  const fetchDrives = useCallback(async (instId: string) => {
    setLoadingDrives(true);
    setError(null);
    try {
      const data = await institutionalService.listDrives(instId);
      setDrives(data);
    } catch (err: any) {
      console.error('Failed to load placement drives:', err);
      // If student is not enrolled, show informative message
      if (err?.message?.includes('403') || err?.message?.toLowerCase().includes('enrolled')) {
        setError('You are not enrolled in an active cohort at this institution yet.');
      } else {
        setError(err?.message || 'Failed to load placement drives.');
      }
      setDrives([]);
    } finally {
      setLoadingDrives(false);
    }
  }, []);

  useEffect(() => {
    if (selectedInstitutionId) {
      void fetchDrives(selectedInstitutionId);
    }
  }, [selectedInstitutionId, fetchDrives]);

  // 3. Fetch Student's Submitted Applications
  const fetchMyApplications = useCallback(async () => {
    setLoadingApplications(true);
    try {
      const data = await institutionalService.getMyApplications();
      setMyApplications(data);
    } catch (err: any) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoadingApplications(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'applications') {
      void fetchMyApplications();
    }
  }, [activeTab, fetchMyApplications]);

  // Apply Action
  const handleOpenApplyModal = (drive: PlacementDrive) => {
    setSelectedDriveForApply(drive);
    setApplyCgpa(profile?.cgpa ? parseFloat(String(profile.cgpa)) : Math.max(drive.minCgpa, 7.5));
    setApplyResumeUrl('');
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriveForApply) return;

    if (applyCgpa < selectedDriveForApply.minCgpa) {
      setError(`Your CGPA (${applyCgpa}) is below the required cutoff of ${selectedDriveForApply.minCgpa}.`);
      return;
    }

    setSubmittingApply(true);
    try {
      await institutionalService.applyToDrive(selectedDriveForApply.id, {
        cgpa: applyCgpa,
        resumeUrl: applyResumeUrl.trim() || undefined
      });
      setNotice(`Application to ${selectedDriveForApply.companyName} submitted successfully!`);
      setSelectedDriveForApply(null);
      if (selectedInstitutionId) {
        await fetchDrives(selectedInstitutionId);
      }
      await fetchMyApplications();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit application.');
    } finally {
      setSubmittingApply(false);
    }
  };

  const filteredDrives = drives.filter(d => {
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || d.companyName.toLowerCase().includes(q) || d.roleTitle.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const selectedInstitution = institutions.find(i => i.id === selectedInstitutionId);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0D1322] dark:via-[#11192C] dark:to-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                Campus Placement Drives
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Explore recruitment drives, verify department eligibility, and submit direct applications.
              </p>
            </div>
          </div>
        </div>

        {/* Institution Selector */}
        {institutions.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Institution:</span>
            <select
              value={selectedInstitutionId || ''}
              onChange={(e) => setSelectedInstitutionId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#151F33] border border-slate-200 dark:border-[#1E293B] text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
            >
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Notices & Banners */}
      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-3 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl px-4 py-3 flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('drives')}
            className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeTab === 'drives'
                ? 'border-[#0070AD] text-[#0070AD] dark:border-[#00C2FF] dark:text-[#00C2FF]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Available Placement Drives</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 font-mono">
              {drives.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeTab === 'applications'
                ? 'border-[#0070AD] text-[#0070AD] dark:border-[#00C2FF] dark:text-[#00C2FF]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Applications</span>
            {myApplications.length > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] font-mono">
                {myApplications.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'drives' && selectedInstitutionId && (
          <button
            type="button"
            onClick={() => void fetchDrives(selectedInstitutionId)}
            disabled={loadingDrives}
            className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-1.5 cursor-pointer pb-3"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingDrives ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        )}
      </div>

      {/* ────────────────────────────────────────────────────────────
          TAB 1: AVAILABLE DRIVES
      ──────────────────────────────────────────────────────────── */}
      {activeTab === 'drives' && (
        <div className="space-y-4">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search company name, job role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(['ALL', 'ACTIVE', 'UPCOMING'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0070AD] text-white shadow-sm'
                      : 'bg-white dark:bg-[#0D1322] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#1E293B] hover:border-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Drives List */}
          {loadingDrives ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-3"
                >
                  <div className="h-6 bg-slate-200 dark:bg-white/10 rounded w-1/3" />
                  <div className="h-4 bg-slate-100 dark:bg-white/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredDrives.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
              <Briefcase className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {drives.length === 0 ? 'No Campus Drives Active' : 'No drives match your search'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                {drives.length === 0
                  ? `There are currently no scheduled placement drives for ${selectedInstitution?.name || 'this institution'}. Check back soon!`
                  : 'Try modifying your search or filter settings.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDrives.map((drive) => {
                const isDeadlinePassed = new Date(drive.applicationDeadline).getTime() < currentTime;
                const isEligible = drive.eligible !== false;
                const hasApplied = drive.hasApplied === true;

                return (
                  <div
                    key={drive.id}
                    className="p-6 rounded-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 transition-all shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-900 dark:text-white">
                              {drive.companyName}
                            </h3>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              drive.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                            }`}>
                              {drive.status}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] mt-0.5">
                            {drive.roleTitle}
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Package</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            ₹{drive.packageLpa} LPA
                          </span>
                        </div>
                      </div>

                      {drive.jobDescription && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {drive.jobDescription}
                        </p>
                      )}

                      {/* Eligibility & Cutoff Pills */}
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-[#1E293B] space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                            CGPA Cutoff: <strong className="text-slate-800 dark:text-slate-200">{drive.minCgpa}</strong>
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                            Deadline: <strong className={isDeadlinePassed ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'}>
                              {new Date(drive.applicationDeadline).toLocaleDateString()}
                            </strong>
                          </span>
                        </div>

                        {/* Eligibility Status Tag */}
                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-[#1E293B]">
                          {isEligible ? (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              You meet the eligibility criteria
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Check department or CGPA requirement
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Eligible Departments */}
                      {drive.eligibleDepartments && drive.eligibleDepartments.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap text-[10px]">
                          <span className="text-slate-400 font-semibold mr-1">Branches:</span>
                          {drive.eligibleDepartments.map((dept, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium"
                            >
                              {dept}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
                      <div className="text-[11px] text-slate-400">
                        {drive.applicantCount} applied so far
                      </div>

                      {hasApplied ? (
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>Applied ({drive.myApplicationStatus || 'Under Review'})</span>
                          </span>
                        </div>
                      ) : isDeadlinePassed ? (
                        <span className="text-xs text-slate-400 font-semibold">
                          Deadline Closed
                        </span>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenApplyModal(drive)}
                          disabled={!isEligible}
                          className="text-xs flex items-center gap-1 shadow-md shadow-[#0070AD]/20"
                        >
                          <span>{isEligible ? 'Apply to Drive' : 'Ineligible'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────
          TAB 2: MY APPLICATIONS
      ──────────────────────────────────────────────────────────── */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {loadingApplications ? (
            <div className="p-8 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#0070AD]" />
              Loading your submitted applications...
            </div>
          ) : myApplications.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
              <FileText className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No Applications Submitted
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Explore available campus drives and submit your profile to participate in upcoming recruitment rounds.
              </p>
              <Button variant="primary" size="sm" onClick={() => setActiveTab('drives')} className="text-xs">
                Browse Campus Drives
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {myApplications.map((app) => (
                <div
                  key={app.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {app.companyName}
                      </h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        app.status === 'SHORTLISTED'
                          ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                          : app.status === 'OFFERED'
                          ? 'bg-purple-500/10 text-purple-600 border border-purple-500/20 font-black'
                          : app.status === 'REJECTED'
                          ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
                          : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                      }`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-[#0070AD] dark:text-[#00C2FF]">
                      {app.roleTitle} • ₹{app.packageLpa} LPA
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-3 pt-1">
                      <span>Applied on: {new Date(app.appliedAt).toLocaleDateString()}</span>
                      <span>CGPA Submitted: {app.cgpa}</span>
                      {app.driveDate && (
                        <span>Drive Date: {new Date(app.driveDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Drive Status</span>
                    <Badge variant="outline" className="text-xs">
                      {app.driveStatus}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Apply to Drive Modal */}
      {selectedDriveForApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl shadow-2xl overflow-hidden animate-scaleUp">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Apply for {selectedDriveForApply.companyName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Role: {selectedDriveForApply.roleTitle} (₹{selectedDriveForApply.packageLpa} LPA)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDriveForApply(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#0070AD]/5 dark:bg-[#0070AD]/15 border border-[#0070AD]/20 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">
                  Eligibility Requirement
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  Minimum CGPA: <strong>{selectedDriveForApply.minCgpa}</strong>. Your submitted CGPA will be verified by the department placement coordinator.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Current Cumulative GPA (CGPA) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={applyCgpa}
                  onChange={(e) => setApplyCgpa(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Resume Link / Hosted Portfolio <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/... or portfolio link"
                  value={applyResumeUrl}
                  onChange={(e) => setApplyResumeUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#1E293B] flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedDriveForApply(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submittingApply}
                  className="flex items-center gap-1.5"
                >
                  {submittingApply && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submittingApply ? 'Submitting...' : 'Confirm Application'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlacementDrivesPage;
