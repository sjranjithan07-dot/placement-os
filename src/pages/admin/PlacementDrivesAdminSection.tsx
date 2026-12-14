import React, { useEffect, useState, useCallback } from 'react';
import {
  Briefcase,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
  ChevronRight,
  FileText,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  institutionalService,
  Institution,
  PlacementDrive,
  CreateDriveInput,
  DriveApplication
} from '../../services/institutionalService';

interface PlacementDrivesAdminSectionProps {
  institution: Institution;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

export const PlacementDrivesAdminSection: React.FC<PlacementDrivesAdminSectionProps> = ({
  institution,
  onNotice,
  onError
}) => {
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Create Drive Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [driveForm, setDriveForm] = useState<CreateDriveInput>(() => ({
    companyName: '',
    roleTitle: '',
    jobDescription: '',
    packageLpa: 8.5,
    minCgpa: 7.0,
    eligibleDepartments: institution.branches || [],
    applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    driveDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  }));

  // Applicants Drawer / Modal
  const [activeDriveForApplicants, setActiveDriveForApplicants] = useState<PlacementDrive | null>(null);
  const [applicants, setApplicants] = useState<DriveApplication[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [updatingApplicantId, setUpdatingApplicantId] = useState<string | null>(null);

  const fetchDrives = useCallback(async () => {
    setLoading(true);
    try {
      const data = await institutionalService.listDrives(institution.id);
      setDrives(data);
    } catch (err: any) {
      console.error('Failed to fetch placement drives:', err);
      onError(err?.message || 'Failed to load placement drives.');
    } finally {
      setLoading(false);
    }
  }, [institution.id, onError]);

  useEffect(() => {
    void fetchDrives();
  }, [fetchDrives]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleOpenCreateModal = () => {
    setDriveForm({
      companyName: '',
      roleTitle: '',
      jobDescription: '',
      packageLpa: 8.5,
      minCgpa: 7.0,
      eligibleDepartments: institution.branches && institution.branches.length > 0 ? [...institution.branches] : ['Computer Science and Engineering'],
      applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      driveDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
    });
    setShowCreateModal(true);
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveForm.companyName.trim() || !driveForm.roleTitle.trim()) {
      onError('Please provide company name and role title.');
      return;
    }
    setCreating(true);
    try {
      await institutionalService.createDrive(institution.id, {
        ...driveForm,
        applicationDeadline: new Date(driveForm.applicationDeadline).toISOString(),
        driveDate: driveForm.driveDate ? new Date(driveForm.driveDate).toISOString() : undefined
      });
      onNotice(`Drive for ${driveForm.companyName} created successfully!`);
      setShowCreateModal(false);
      await fetchDrives();
    } catch (err: any) {
      onError(err?.message || 'Failed to create placement drive.');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (driveId: string, newStatus: string) => {
    try {
      await institutionalService.updateDriveStatus(driveId, newStatus);
      onNotice(`Drive status updated to ${newStatus}.`);
      await fetchDrives();
    } catch (err: any) {
      onError(err?.message || 'Failed to update drive status.');
    }
  };

  const handleOpenApplicants = async (drive: PlacementDrive) => {
    setActiveDriveForApplicants(drive);
    setLoadingApplicants(true);
    try {
      const list = await institutionalService.listDriveApplications(drive.id);
      setApplicants(list);
    } catch (err: any) {
      onError(err?.message || 'Failed to load applicants.');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleUpdateApplicantStatus = async (appId: string, newStatus: string) => {
    setUpdatingApplicantId(appId);
    try {
      await institutionalService.updateApplicationStatus(appId, newStatus);
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus as any } : a));
      onNotice(`Application marked as ${newStatus}.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to update applicant status.');
    } finally {
      setUpdatingApplicantId(null);
    }
  };

  const toggleDepartment = (dept: string) => {
    setDriveForm(prev => {
      const exists = prev.eligibleDepartments.includes(dept);
      return {
        ...prev,
        eligibleDepartments: exists
          ? prev.eligibleDepartments.filter(d => d !== dept)
          : [...prev.eligibleDepartments, dept]
      };
    });
  };

  const filteredDrives = drives.filter(d => {
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || d.companyName.toLowerCase().includes(q) || d.roleTitle.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Placement Drives ({drives.length})
            </h4>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            On-campus recruitment drives, eligibility rules, and student applications for {institution.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchDrives()}
            disabled={loading}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh drives"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreateModal}
            className="flex items-center gap-1.5 text-xs shadow-md shadow-[#0070AD]/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Drive</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search company or role title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', 'ACTIVE', 'UPCOMING', 'CLOSED'].map((st) => (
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

      {/* Drives Grid */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-3"
            >
              <div className="h-5 bg-slate-200 dark:bg-white/10 rounded w-1/3" />
              <div className="h-3 bg-slate-100 dark:bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredDrives.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {drives.length === 0 ? 'No Placement Drives Scheduled' : 'No drives match your filters'}
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {drives.length === 0
                ? `Publish your first campus placement drive for ${institution.name} to notify eligible students and collect applications.`
                : 'Try clearing the search or changing status filters.'}
            </p>
          </div>
          {drives.length === 0 && (
            <Button variant="primary" size="sm" onClick={handleOpenCreateModal} className="text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Create First Placement Drive
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDrives.map((drive) => {
            const isDeadlinePassed = new Date(drive.applicationDeadline).getTime() < currentTime;
            return (
              <div
                key={drive.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 transition-all shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h5 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {drive.companyName}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        drive.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : drive.status === 'UPCOMING'
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                          : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {drive.status}
                      </span>
                    </h5>
                    <div className="text-xs font-semibold text-[#0070AD] dark:text-[#00C2FF] mt-0.5">
                      {drive.roleTitle}
                    </div>
                  </div>

                  <select
                    value={drive.status}
                    onChange={(e) => handleStatusChange(drive.id, e.target.value)}
                    className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="UPCOMING">UPCOMING</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>

                {drive.jobDescription && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {drive.jobDescription}
                  </p>
                )}

                {/* Metrics Badges */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-[#1E293B] text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Package</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      ₹{drive.packageLpa} LPA
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Min CGPA</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {drive.minCgpa} / 10.0
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Deadline</span>
                    <span className={`font-semibold text-[11px] ${isDeadlinePassed ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {new Date(drive.applicationDeadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Drive Date</span>
                    <span className="font-semibold text-[11px] text-slate-700 dark:text-slate-300">
                      {drive.driveDate ? new Date(drive.driveDate).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                </div>

                {/* Eligible Departments */}
                {drive.eligibleDepartments.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Eligible:</span>
                    {drive.eligibleDepartments.map((dept, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#1E293B]">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    <Users className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                    <span>{drive.applicantCount} Student Applications</span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenApplicants(drive)}
                    className="text-xs flex items-center gap-1"
                  >
                    <span>View Applicants</span>
                    <ChevronRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Drive Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Schedule Placement Drive
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Publish campus drive requirements for {institution.name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, TCS, Microsoft"
                    value={driveForm.companyName}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, companyName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Associate Software Engineer"
                    value={driveForm.roleTitle}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, roleTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Job Description / Role Overview
                </label>
                <textarea
                  rows={2}
                  placeholder="Responsibilities, eligibility criteria, hiring workflow..."
                  value={driveForm.jobDescription}
                  onChange={(e) => setDriveForm(prev => ({ ...prev, jobDescription: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Package (LPA) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={driveForm.packageLpa}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, packageLpa: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Minimum CGPA Cutoff *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={driveForm.minCgpa}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, minCgpa: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Application Deadline *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={driveForm.applicationDeadline}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, applicationDeadline: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Drive Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={driveForm.driveDate || ''}
                    onChange={(e) => setDriveForm(prev => ({ ...prev, driveDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Eligible Departments
                </label>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
                  {['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication', 'Mechanical Engineering', 'Electrical and Electronics'].map((dept) => {
                    const selected = driveForm.eligibleDepartments.includes(dept);
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => toggleDepartment(dept)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#0070AD] text-white shadow-sm'
                            : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10'
                        }`}
                      >
                        {dept}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  If no departments are selected, all enrolled students meeting the CGPA cutoff can apply.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#1E293B] flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={creating}
                  className="text-xs flex items-center gap-1.5"
                >
                  {creating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{creating ? 'Publishing...' : 'Publish Placement Drive'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants List Modal */}
      {activeDriveForApplicants && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-4xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{activeDriveForApplicants.companyName} — {activeDriveForApplicants.roleTitle}</span>
                  <Badge variant="primary">{applicants.length} Applicants</Badge>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Package: ₹{activeDriveForApplicants.packageLpa} LPA • Cutoff: {activeDriveForApplicants.minCgpa} CGPA
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDriveForApplicants(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 max-h-[500px] overflow-y-auto">
              {loadingApplicants ? (
                <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0070AD]" />
                  Loading candidate applications...
                </div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Users className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    No Applications Yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Eligible students will appear here as they submit their applications.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#1E293B] text-[11px] font-bold uppercase text-slate-400">
                        <th className="pb-2">Student</th>
                        <th className="pb-2">Department</th>
                        <th className="pb-2">CGPA</th>
                        <th className="pb-2">Resume</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Applied At</th>
                        <th className="pb-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                      {applicants.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                          <td className="py-3 font-semibold text-slate-900 dark:text-white">
                            <div>{app.studentName}</div>
                            <div className="text-[11px] text-slate-400 font-normal">{app.studentEmail}</div>
                          </td>
                          <td className="py-3 text-slate-600 dark:text-slate-300">
                            {app.department}
                          </td>
                          <td className="py-3 font-bold text-slate-900 dark:text-white">
                            {app.cgpa}
                          </td>
                          <td className="py-3">
                            {app.resumeUrl ? (
                              <a
                                href={app.resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#0070AD] hover:underline flex items-center gap-1 font-semibold"
                              >
                                <FileText className="w-3 h-3" />
                                <span>View</span>
                              </a>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                              app.status === 'SHORTLISTED'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : app.status === 'OFFERED'
                                ? 'bg-purple-500/10 text-purple-600 font-black'
                                : app.status === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-600'
                                : 'bg-blue-500/10 text-blue-600'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="py-3 text-slate-500">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-right">
                            <select
                              value={app.status}
                              disabled={updatingApplicantId === app.id}
                              onChange={(e) => handleUpdateApplicantStatus(app.id, e.target.value)}
                              className="text-[11px] font-semibold px-2 py-1 rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
                            >
                              <option value="APPLIED">Applied</option>
                              <option value="SHORTLISTED">Shortlist</option>
                              <option value="INTERVIEW_SCHEDULED">Interview</option>
                              <option value="OFFERED">Offer</option>
                              <option value="REJECTED">Reject</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-[#1E293B] bg-slate-50 dark:bg-white/[0.01] flex items-center justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveDriveForApplicants(null)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlacementDrivesAdminSection;
