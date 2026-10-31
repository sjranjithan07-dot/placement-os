import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Award,
  TrendingUp,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  RefreshCw,
  Plus,
  Building2,
  GraduationCap,
  Briefcase,
  FileSpreadsheet,
  Check,
  X,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  institutionalService,
  Institution,
  PlacementOffer,
  NirfReportSummary,
  CreateOfferInput
} from '../../services/institutionalService';

interface OffersAndNirfSectionProps {
  institution: Institution;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

export const OffersAndNirfSection: React.FC<OffersAndNirfSectionProps> = ({
  institution,
  onNotice,
  onError
}) => {
  // Batch year selection
  const [batchYear, setBatchYear] = useState<number>(2025);

  // Data states
  const [nirfReport, setNirfReport] = useState<NirfReportSummary | null>(null);
  const [offers, setOffers] = useState<PlacementOffer[]>([]);
  const [loadingReport, setLoadingReport] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Add Offer Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingOffer, setAddingOffer] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newOffer, setNewOffer] = useState<CreateOfferInput>({
    companyName: '',
    roleTitle: '',
    ctcLpa: 10.0,
    department: institution.branches?.[0] || 'Computer Science and Engineering',
    offerType: 'ON_CAMPUS',
    joiningDate: new Date().toISOString().slice(0, 10),
    offerLetterUrl: ''
  });

  // Action Note Modal (for reject or flag)
  const [actionModal, setActionModal] = useState<{
    offer: PlacementOffer;
    action: 'REJECT' | 'FLAG';
  } | null>(null);
  const [actionNotes, setActionNotes] = useState('');

  // Fetch NIRF Report
  const fetchReport = useCallback(async () => {
    setLoadingReport(true);
    try {
      const data = await institutionalService.getNirfReport(institution.id, batchYear);
      setNirfReport(data);
    } catch (err: any) {
      console.error('Failed to fetch NIRF statistics:', err);
      onError(err?.message || 'Failed to generate NIRF placement statistics.');
    } finally {
      setLoadingReport(false);
    }
  }, [institution.id, batchYear, onError]);

  // Fetch Offers
  const fetchOffers = useCallback(async () => {
    setLoadingOffers(true);
    try {
      const data = await institutionalService.listOffers(institution.id, {
        department: departmentFilter !== 'ALL' ? departmentFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: searchQuery.trim() || undefined
      });
      setOffers(data);
    } catch (err: any) {
      console.error('Failed to fetch placement offers:', err);
      onError(err?.message || 'Failed to load verified placement offers.');
    } finally {
      setLoadingOffers(false);
    }
  }, [institution.id, departmentFilter, statusFilter, searchQuery, onError]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  // Export CSV handler with Bearer token
  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const token = localStorage.getItem('placement_os_token');
      const response = await fetch(
        institutionalService.getNirfCsvExportUrl(institution.id, batchYear),
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );
      if (!response.ok) {
        throw new Error(`CSV Export failed with status ${response.status}`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NIRF_DCS_Placement_Report_${institution.name.replace(/\s+/g, '_')}_${batchYear}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      onNotice('NIRF DCS audit CSV downloaded successfully.');
    } catch (err: any) {
      console.error('Failed to export NIRF CSV:', err);
      onError(err?.message || 'Failed to download NIRF CSV audit file.');
    } finally {
      setExportingCsv(false);
    }
  };

  // Verification Handlers
  const handleVerify = async (offer: PlacementOffer) => {
    setActionLoadingId(offer.id);
    try {
      await institutionalService.verifyOffer(offer.id, {
        status: 'VERIFIED',
        notes: 'Verified by Institution Authority'
      });
      onNotice(`Offer from ${offer.companyName} for ${offer.studentName} marked as VERIFIED.`);
      await Promise.all([fetchOffers(), fetchReport()]);
    } catch (err: any) {
      console.error('Failed to verify offer:', err);
      onError(err?.message || 'Failed to update offer verification status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmActionWithNotes = async () => {
    if (!actionModal) return;
    const { offer, action } = actionModal;
    setActionLoadingId(offer.id);
    try {
      const status = action === 'REJECT' ? 'REJECTED' : 'FLAGGED';
      await institutionalService.verifyOffer(offer.id, {
        status,
        notes: actionNotes.trim() || undefined
      });
      onNotice(`Offer marked as ${status}.`);
      setActionModal(null);
      setActionNotes('');
      await Promise.all([fetchOffers(), fetchReport()]);
    } catch (err: any) {
      console.error(`Failed to ${action.toLowerCase()} offer:`, err);
      onError(err?.message || `Failed to update offer.`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Add Offer Form Submit
  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newOffer.companyName.trim()) {
      setFormError('Company name is required.');
      return;
    }
    if (!newOffer.roleTitle.trim()) {
      setFormError('Job role title is required.');
      return;
    }
    if (newOffer.ctcLpa <= 0) {
      setFormError('CTC package must be greater than 0 LPA.');
      return;
    }

    setAddingOffer(true);
    try {
      const created = await institutionalService.createOffer(institution.id, newOffer);
      onNotice(`Recorded placement offer with ${created.companyName} (${created.ctcLpa} LPA).`);
      setShowAddModal(false);
      setNewOffer({
        companyName: '',
        roleTitle: '',
        ctcLpa: 10.0,
        department: institution.branches?.[0] || 'Computer Science and Engineering',
        offerType: 'ON_CAMPUS',
        joiningDate: new Date().toISOString().slice(0, 10),
        offerLetterUrl: ''
      });
      await Promise.all([fetchOffers(), fetchReport()]);
    } catch (err: any) {
      console.error('Failed to create offer:', err);
      setFormError(err?.message || 'Failed to record placement offer.');
    } finally {
      setAddingOffer(false);
    }
  };

  const availableDepartments = useMemo(() => {
    const set = new Set<string>();
    if (institution.branches) {
      institution.branches.forEach((b) => set.add(b));
    }
    offers.forEach((o) => {
      if (o.department) set.add(o.department);
    });
    return Array.from(set);
  }, [institution.branches, offers]);

  return (
    <div className="space-y-6">
      {/* ── Top Bar: NIRF Academic Batch Selector & CSV Download ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                NIRF & AICTE Placement Auditing
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Spring Boot Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Official institutional metrics compliant with NIRF Data Capturing System (DCS).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B]">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Batch:</span>
            <select
              value={batchYear}
              onChange={(e) => setBatchYear(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              {[2023, 2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y} className="bg-white dark:bg-[#0D1322] text-slate-900 dark:text-white">
                  {y} Graduating Class
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={exportingCsv || loadingReport}
            className="text-xs flex items-center gap-1.5 bg-[#0070AD]/10 text-[#0070AD] hover:bg-[#0070AD]/20 dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/20"
          >
            {exportingCsv ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5" />
            )}
            <span>Export NIRF CSV</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowAddModal(true)}
            className="text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Offer</span>
          </Button>
        </div>
      </div>

      {/* ── KPI Grid: Official NIRF Parameters ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Official Placement Rate */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Placement Rate</span>
            <TrendingUp className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {loadingReport ? '—' : `${nirfReport?.placementPercentage ?? 0}%`}
            </span>
            <span className="text-xs text-slate-400">
              {nirfReport ? `(${nirfReport.totalPlacedStudents} / ${nirfReport.totalGraduatingStudents})` : ''}
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Number(nirfReport?.placementPercentage || 0))}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Verified offers counted for NIRF DCS
          </p>
        </div>

        {/* Card 2: Median Salary LPA */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Median Package</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {loadingReport ? '—' : `₹${nirfReport?.medianSalaryLpa ?? 0}`}
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">LPA</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Key metric for institutional rankings
          </p>
        </div>

        {/* Card 3: Average CTC */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Mean Average CTC</span>
            <Briefcase className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {loadingReport ? '—' : `₹${nirfReport?.averageSalaryLpa ?? 0}`}
            </span>
            <span className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF]">LPA</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Across all verified student selections
          </p>
        </div>

        {/* Card 4: Highest Package */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Highest Package</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {loadingReport ? '—' : `₹${nirfReport?.highestSalaryLpa ?? 0}`}
            </span>
            <span className="text-xs font-bold text-amber-500">LPA</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Campus marquee placement record
          </p>
        </div>
      </div>

      {/* ── Two Column Insights: Department Breakdown & Top Recruiters ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department-wise Metrics (7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Department Performance Breakdown
            </h4>
            <span className="text-[11px] text-slate-400">
              {nirfReport?.departmentMetrics?.length || 0} Departments Active
            </span>
          </div>

          {loadingReport ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-100 dark:bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : !nirfReport || nirfReport.departmentMetrics.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No verified placement data recorded for this academic year yet.
            </div>
          ) : (
            <div className="space-y-3">
              {nirfReport.departmentMetrics.map((dept) => (
                <div
                  key={dept.department}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {dept.department}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500 dark:text-slate-400 font-mono">
                        {dept.placed} Placed
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                        {dept.placementRate}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#0070AD] dark:bg-[#00C2FF] h-full rounded-full"
                      style={{ width: `${Math.min(100, dept.placementRate)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    <span>Average: <strong className="text-slate-800 dark:text-slate-200">₹{dept.averageLpa} LPA</strong></span>
                    <span>Max: <strong className="text-emerald-600 dark:text-emerald-400">₹{dept.maxLpa} LPA</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Recruiters (5 Cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Recruiting Partners
            </h4>
            <span className="text-[11px] text-slate-400">Verified Offers</span>
          </div>

          {loadingReport ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-slate-100 dark:bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : !nirfReport || nirfReport.topRecruiters.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No verified recruiters recorded.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
              {nirfReport.topRecruiters.map((recruiter, idx) => (
                <div key={recruiter.companyName} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-white/10 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {recruiter.companyName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {recruiter.offersCount} {recruiter.offersCount === 1 ? 'candidate' : 'candidates'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      ₹{recruiter.averageCtc} LPA
                    </span>
                    <p className="text-[10px] text-slate-400">Avg CTC</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Offers Verification Management Table ── */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Placement Offers & Letter Verification ({offers.length})
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Audit and verify student job offer claims before submitting for official NIRF credit.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOffers}
            className="text-xs text-[#0070AD] hover:text-[#005a8c] dark:text-[#00C2FF] font-semibold flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOffers ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search candidate, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
          >
            <option value="ALL">All Verification Statuses</option>
            <option value="PENDING">Pending Audit</option>
            <option value="VERIFIED">Verified (Official)</option>
            <option value="FLAGGED">Flagged for Review</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0070AD]"
          >
            <option value="ALL">All Departments</option>
            {availableDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Offers Table */}
        <div className="overflow-x-auto">
          {loadingOffers ? (
            <div className="p-8 text-center space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-[#0070AD] dark:text-[#00C2FF] mx-auto" />
              <p className="text-xs text-slate-400">Loading placement offers...</p>
            </div>
          ) : offers.length === 0 ? (
            <div className="p-10 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
              <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No placement offers match your filters.
              </p>
              <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)} className="text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" />
                Record First Placement Offer
              </Button>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#121A2D] text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Candidate</th>
                  <th className="px-4 py-3">Company & Role</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right rounded-r-xl">Audit Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                {offers.map((offer) => {
                  const isProcessing = actionLoadingId === offer.id;
                  return (
                    <tr key={offer.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {offer.studentName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {offer.department}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {offer.companyName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {offer.roleTitle}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                          ₹{offer.ctcLpa} LPA
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                          {offer.offerType || 'ON_CAMPUS'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {offer.verificationStatus === 'VERIFIED' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" />
                            VERIFIED
                          </span>
                        )}
                        {offer.verificationStatus === 'PENDING' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            <Clock className="w-3 h-3" />
                            PENDING
                          </span>
                        )}
                        {offer.verificationStatus === 'FLAGGED' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                            <AlertTriangle className="w-3 h-3" />
                            FLAGGED
                          </span>
                        )}
                        {offer.verificationStatus === 'REJECTED' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                            <XCircle className="w-3 h-3" />
                            REJECTED
                          </span>
                        )}
                        {offer.verificationNotes && (
                          <p className="text-[10px] text-slate-400 italic mt-0.5 max-w-xs truncate">
                            {offer.verificationNotes}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {offer.verificationStatus !== 'VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => handleVerify(offer)}
                              disabled={isProcessing}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] border border-emerald-500/20 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Mark as officially verified"
                            >
                              <Check className="w-3 h-3" />
                              <span>Verify</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setActionModal({ offer, action: 'FLAG' })}
                            disabled={isProcessing}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                            title="Flag offer for discrepancy"
                          >
                            Flag
                          </button>

                          {offer.verificationStatus !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => setActionModal({ offer, action: 'REJECT' })}
                              disabled={isProcessing}
                              className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-semibold text-[11px] border border-rose-500/20 cursor-pointer disabled:opacity-50"
                              title="Reject offer claim"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Modal: Record New Placement Offer ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Record Placement Offer
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateOffer} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Recruiting Company <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Goldman Sachs, TCS, Zoho"
                  value={newOffer.companyName}
                  onChange={(e) => setNewOffer({ ...newOffer, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Designation / Role Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Development Engineer"
                  value={newOffer.roleTitle}
                  onChange={(e) => setNewOffer({ ...newOffer, roleTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    CTC (INR LPA) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="150"
                    required
                    value={newOffer.ctcLpa}
                    onChange={(e) => setNewOffer({ ...newOffer, ctcLpa: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    Offer Type
                  </label>
                  <select
                    value={newOffer.offerType}
                    onChange={(e) => setNewOffer({ ...newOffer, offerType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                  >
                    <option value="ON_CAMPUS">On Campus Drive</option>
                    <option value="OFF_CAMPUS">Off Campus / Referral</option>
                    <option value="PPO">Pre-Placement Offer (PPO)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Department
                </label>
                <select
                  value={newOffer.department}
                  onChange={(e) => setNewOffer({ ...newOffer, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD]"
                >
                  {institution.branches?.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                  <option value="Computer Science and Engineering">Computer Science and Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics and Communication Engineering">Electronics and Communication Engineering</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  Offer Letter Document URL <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://storage.cloud/offer-letters/..."
                  value={newOffer.offerLetterUrl || ''}
                  onChange={(e) => setNewOffer({ ...newOffer, offerLetterUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1E293B]">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={addingOffer}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={addingOffer}
                  className="flex items-center gap-1.5"
                >
                  {addingOffer ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Recording...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Record Offer</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Flag or Reject Note Modal ── */}
      {actionModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-[#05070E]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                {actionModal.action === 'REJECT' ? (
                  <XCircle className="w-5 h-5 text-rose-500" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-purple-500" />
                )}
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {actionModal.action === 'REJECT' ? 'Reject Placement Offer' : 'Flag Placement Offer'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Provide an audit reason for {actionModal.offer.studentName}’s offer with{' '}
              <strong>{actionModal.offer.companyName}</strong>.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. Discrepancy between stated CTC and offer letter annexure..."
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setActionModal(null)}
              >
                Cancel
              </Button>
              <Button
                variant={actionModal.action === 'REJECT' ? 'danger' : 'primary'}
                size="sm"
                onClick={handleConfirmActionWithNotes}
              >
                Confirm {actionModal.action === 'REJECT' ? 'Rejection' : 'Flag'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OffersAndNirfSection;
