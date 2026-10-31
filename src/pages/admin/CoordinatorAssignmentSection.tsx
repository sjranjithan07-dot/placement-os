import React, { useEffect, useState, useCallback } from 'react';
import {
  UserCheck,
  UserPlus,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  X,
  Mail,
  ShieldCheck,
  Users,
  Building2,
  Check
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  institutionalService,
  Institution,
  CoordinatorDetail,
  EligibleCoordinator
} from '../../services/institutionalService';

interface CoordinatorAssignmentSectionProps {
  institution: Institution;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

export const CoordinatorAssignmentSection: React.FC<CoordinatorAssignmentSectionProps> = ({
  institution,
  onNotice,
  onError
}) => {
  const [coordinators, setCoordinators] = useState<CoordinatorDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [eligibleCoordinators, setEligibleCoordinators] = useState<EligibleCoordinator[]>([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [unassigningId, setUnassigningId] = useState<string | null>(null);

  const fetchCoordinators = useCallback(async () => {
    setLoading(true);
    try {
      const data = await institutionalService.listCoordinators(institution.id);
      setCoordinators(data);
    } catch (err: any) {
      console.error('Failed to fetch coordinators:', err);
      onError(err?.message || 'Failed to load assigned coordinators.');
    } finally {
      setLoading(false);
    }
  }, [institution.id, onError]);

  useEffect(() => {
    void fetchCoordinators();
  }, [fetchCoordinators]);

  const handleOpenAssignModal = async () => {
    setShowAssignModal(true);
    setSelectedUserId(null);
    setLoadingEligible(true);
    try {
      const data = await institutionalService.listEligibleCoordinators(institution.id);
      setEligibleCoordinators(data);
      if (data.length > 0) {
        setSelectedUserId(data[0].userId);
      }
    } catch (err: any) {
      console.error('Failed to fetch eligible coordinators:', err);
      onError(err?.message || 'Failed to load eligible coordinators.');
    } finally {
      setLoadingEligible(false);
    }
  };

  const handleAssignCoordinator = async () => {
    if (!selectedUserId) return;
    setAssigning(true);
    try {
      await institutionalService.assignCoordinator(institution.id, selectedUserId);
      onNotice('Coordinator successfully assigned to institution!');
      setShowAssignModal(false);
      await fetchCoordinators();
    } catch (err: any) {
      onError(err?.message || 'Failed to assign coordinator.');
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassignCoordinator = async (userId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to unassign coordinator "${name}" from ${institution.name}?`)) {
      return;
    }
    setUnassigningId(userId);
    try {
      await institutionalService.unassignCoordinator(institution.id, userId);
      onNotice(`Unassigned ${name} from ${institution.name}.`);
      await fetchCoordinators();
    } catch (err: any) {
      onError(err?.message || 'Failed to unassign coordinator.');
    } finally {
      setUnassigningId(null);
    }
  };

  const filteredCoordinators = coordinators.filter(c => {
    const q = searchQuery.toLowerCase();
    return (
      c.userName.toLowerCase().includes(q) ||
      c.userEmail.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Department Coordinators ({coordinators.length})
            </h4>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Faculty members scoped to oversee branch placement drives and student cohorts for {institution.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchCoordinators()}
            disabled={loading}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAssignModal}
            className="flex items-center gap-1.5 text-xs shadow-md shadow-[#0070AD]/20"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Assign Coordinator</span>
          </Button>
        </div>
      </div>

      {/* Search Input */}
      {coordinators.length > 0 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
          />
        </div>
      )}

      {/* List of Coordinators */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] animate-pulse space-y-2"
            >
              <div className="h-4 bg-slate-200 dark:bg-white/10 rounded w-1/3" />
              <div className="h-3 bg-slate-100 dark:bg-white/5 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : filteredCoordinators.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#0D1322] border border-dashed border-slate-200 dark:border-[#1E293B] text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {coordinators.length === 0 ? 'No Department Coordinators Assigned' : 'No matching coordinators'}
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {coordinators.length === 0
                ? `Assign faculty department coordinators to manage student eligibility, cohort reviews, and placement drive approvals for ${institution.name}.`
                : 'Try adjusting your search criteria.'}
            </p>
          </div>
          {coordinators.length === 0 && (
            <Button variant="primary" size="sm" onClick={handleOpenAssignModal} className="text-xs">
              <UserPlus className="w-3.5 h-3.5 mr-1" />
              Assign First Coordinator
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredCoordinators.map((coord) => (
            <div
              key={coord.userId}
              className="p-4 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {coord.userName}
                    </span>
                    <Badge variant="primary" className="text-[10px]">
                      {coord.department}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <Mail className="w-3 h-3 shrink-0" />
                    <span className="truncate">{coord.userEmail}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleUnassignCoordinator(coord.userId, coord.userName)}
                  disabled={unassigningId === coord.userId}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  title="Unassign coordinator"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-[#1E293B]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  Assigned
                </span>
                <span>{new Date(coord.assignedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Coordinator Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Assign Coordinator to {institution.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select a faculty member with an active department coordinator role.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[400px] overflow-y-auto">
              {loadingEligible ? (
                <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#0070AD]" />
                  Loading eligible coordinators...
                </div>
              ) : eligibleCoordinators.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    No Eligible Coordinators Found
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    All department coordinators are already assigned to this institution, or no users have been given the
                    "Department Coordinator" role yet in the <strong>Admin Roles</strong> tab.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {eligibleCoordinators.map((c) => {
                    const isSelected = selectedUserId === c.userId;
                    return (
                      <div
                        key={c.userId}
                        onClick={() => setSelectedUserId(c.userId)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#0070AD]/5 dark:bg-[#0070AD]/15 border-[#0070AD] dark:border-[#00C2FF]'
                            : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-[#1E293B] hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white">
                              {c.userName}
                            </span>
                            <Badge variant="default" className="text-[10px]">
                              {c.department}
                            </Badge>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {c.userEmail}
                          </div>
                        </div>

                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0070AD] border-[#0070AD] text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-5 py-4 border-t border-slate-100 dark:border-[#1E293B] bg-slate-50 dark:bg-white/[0.01] flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAssignModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleAssignCoordinator}
                disabled={!selectedUserId || assigning || eligibleCoordinators.length === 0}
                className="text-xs flex items-center gap-1.5"
              >
                {assigning && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{assigning ? 'Assigning...' : 'Assign Coordinator'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatorAssignmentSection;
