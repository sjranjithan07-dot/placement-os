import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Check,
  Star,
  Building2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { MOCK_COMPANIES } from '../../data/companies';
import { useUserStore } from '../../store/userStore';
import api from '../../services/api';

interface TargetCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (targets: string[], primary: string) => void;
}

const ITEMS_PER_PAGE = 8;

export const TargetCompanyModal: React.FC<TargetCompanyModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const { profile, updateProfile } = useUserStore();
  const currentTargets = profile.targetCompanies?.length
    ? profile.targetCompanies
    : ['amazon', 'google', 'tcs'];
  const currentPrimary = profile.targetCompany || currentTargets[0] || 'amazon';

  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(currentTargets);
  const [primaryCompany, setPrimaryCompany] = useState<string>(currentPrimary);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Sync latest profile targets whenever modal opens (placed before early return to obey Rules of Hooks)
  useEffect(() => {
    if (isOpen) {
      const latestTargets = (profile.targetCompanies?.length
        ? profile.targetCompanies
        : ['amazon', 'google', 'tcs']
      ).map((c) => c.toLowerCase());
      const latestPrimary = (profile.targetCompany || latestTargets[0] || 'amazon').toLowerCase();
      setSelectedCompanies(Array.from(new Set(latestTargets)));
      setPrimaryCompany(latestTargets.includes(latestPrimary) ? latestPrimary : latestTargets[0]);
      setErrorMsg(null);
    }
  }, [isOpen, profile.targetCompanies, profile.targetCompany]);

  const handleToggleCompany = (companyId: string) => {
    setErrorMsg(null);
    const id = companyId.toLowerCase();

    if (selectedCompanies.includes(id)) {
      if (selectedCompanies.length === 1) {
        setErrorMsg('You must maintain at least 1 target company.');
        return;
      }
      const updated = selectedCompanies.filter((c) => c !== id);
      setSelectedCompanies(updated);
      if (primaryCompany === id) {
        setPrimaryCompany(updated[0]);
      }
    } else {
      const updated = [...selectedCompanies, id];
      setSelectedCompanies(updated);
    }
  };

  const handleSetPrimary = (e: React.MouseEvent, companyId: string) => {
    e.stopPropagation();
    const id = companyId.toLowerCase();
    if (!selectedCompanies.includes(id)) {
      setSelectedCompanies([...selectedCompanies, id]);
    }
    setPrimaryCompany(id);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    const finalPrimary = primaryCompany || selectedCompanies[0];
    try {
      await api.post('/api/me/targets', {
        companies: selectedCompanies,
        primary_company: finalPrimary,
      });
    } catch (err: any) {
      console.warn('Backend sync warning, saving locally:', err);
    } finally {
      const store = useUserStore.getState();
      store.setTargetCompanies(selectedCompanies);
      store.setTargetCompany(finalPrimary);
      updateProfile({
        targetCompanies: selectedCompanies,
        targetCompany: finalPrimary,
      });

      if (onSaved) {
        onSaved(selectedCompanies, finalPrimary);
      }
      setSaving(false);
      onClose();
    }
  };

  // Filter companies
  const filteredCompanies = useMemo(() => {
    return MOCK_COMPANIES.filter((comp) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        comp.name.toLowerCase().includes(q) ||
        comp.role.toLowerCase().includes(q) ||
        comp.id.toLowerCase().includes(q);

      const matchesTier =
        selectedTier === 'ALL' ||
        comp.tier === selectedTier ||
        (selectedTier === 'TIER_1' && comp.tier === 'Tier-1 Product') ||
        (selectedTier === 'TIER_2' && comp.tier === 'High Growth') ||
        (selectedTier === 'TIER_3' && comp.tier === 'Enterprise');

      const matchesType =
        selectedType === 'ALL' ||
        comp.company_type === selectedType;

      return matchesSearch && matchesTier && matchesType;
    });
  }, [searchQuery, selectedTier, selectedType]);

  const totalPages = Math.ceil(filteredCompanies.length / ITEMS_PER_PAGE) || 1;
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCompanies.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCompanies, currentPage]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleTierChange = (tier: string) => {
    setSelectedTier(tier);
    setCurrentPage(1);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  const getTierDisplay = (tier: string) => {
    if (tier === 'TIER_1' || tier === 'Tier-1 Product') {
      return { label: '🥇 Tier 1', badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30' };
    }
    if (tier === 'TIER_2' || tier === 'High Growth') {
      return { label: '🥈 Tier 2', badgeClass: 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border-[#0070AD]/30' };
    }
    return { label: '🥉 Tier 3', badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Target Company Portfolio
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select target companies for automated roadmap recalibration. The <span className="text-amber-500 font-bold">Primary</span> target tunes readiness weights and mock interviews.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#121A2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Tier/Type Filter Bar */}
        <div className="p-4 bg-slate-50/60 dark:bg-[#10172A] border-b border-slate-100 dark:border-[#1E293B] space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by company or role (Google, Amazon, TCS, Microsoft, Razorpay...)"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
              />
            </div>

            {/* Company Type Dropdown */}
            <select
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="py-2.5 px-3 text-xs rounded-xl bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#0070AD]"
            >
              <option value="ALL">All Sectors</option>
              <option value="Product">Product Tech</option>
              <option value="Service">IT Services</option>
              <option value="GCC / Finance">GCC / FinTech</option>
              <option value="Startup">High-Growth Startup</option>
            </select>

            <div className="text-xs font-semibold px-3 py-2.5 rounded-xl bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-300 whitespace-nowrap text-center">
              <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">
                {selectedCompanies.length}
              </span> Active
            </div>
          </div>

          {/* Tier Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
            {[
              { id: 'ALL', label: `All Companies (${MOCK_COMPANIES.length})` },
              { id: 'TIER_1', label: '🥇 Tier 1 Product' },
              { id: 'TIER_2', label: '🥈 Tier 2 Growth' },
              { id: 'TIER_3', label: '🥉 Tier 3 Services' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTierChange(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedTier === tab.id
                    ? 'bg-[#0070AD] text-white shadow-sm font-semibold'
                    : 'bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Company Selection List (Paginated 8 items/page) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {paginatedCompanies.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
              No companies match your search and filter criteria.
            </div>
          ) : (
            paginatedCompanies.map((comp) => {
              const isSelected = selectedCompanies.includes(comp.id.toLowerCase());
              const isPrimary = primaryCompany === comp.id.toLowerCase();
              const tierInfo = getTierDisplay(comp.tier);

              return (
                <div
                  key={comp.id}
                  onClick={() => handleToggleCompany(comp.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#0070AD]/5 dark:bg-[#0070AD]/10 border-[#0070AD] shadow-sm'
                      : 'bg-white dark:bg-[#121A2D] border-slate-200 dark:border-[#1E293B] hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Left Column: Logo & Clean Typography */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center font-bold text-sm shrink-0 border shadow-sm ${comp.logoBg}`}
                    >
                      {comp.logoLetter}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {comp.name}
                        </h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold border whitespace-nowrap ${tierInfo.badgeClass}`}>
                          {tierInfo.label}
                        </span>
                        {comp.company_type && (
                          <span className="text-[10px] px-2 py-0.5 rounded font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                            {comp.company_type}
                          </span>
                        )}
                        {comp.research_status === 'Verified' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck className="w-3 h-3" />
                            Verified Blueprint
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        <span>{comp.role}</span>
                        {comp.avgPackage && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{comp.avgPackage}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions (Primary star + selection checkbox) */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {isSelected && (
                      <button
                        type="button"
                        onClick={(e) => handleSetPrimary(e, comp.id)}
                        title={isPrimary ? 'Primary target driving readiness weights' : 'Click to make Primary'}
                        className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all ${
                          isPrimary
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-amber-500 hover:border-amber-400'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPrimary ? 'fill-slate-950 text-slate-950' : 'text-slate-400'}`} />
                        <span>{isPrimary ? 'Primary' : 'Make Primary'}</span>
                      </button>
                    )}

                    <div
                      className={`w-6 h-6 rounded-xl border flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-[#0070AD] border-[#0070AD] text-white shadow-sm'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Strip (if > 1 page) */}
        {totalPages > 1 && (
          <div className="px-4 py-2 bg-slate-50/70 dark:bg-[#10172A] border-t border-slate-100 dark:border-[#1E293B] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredCompanies.length)} of {filteredCompanies.length} companies
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E293B] disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-[#121A2D]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-semibold text-slate-700 dark:text-slate-200 px-1">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1E293B] disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-[#121A2D]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Footer & Action Bar */}
        <div className="p-4 bg-slate-50 dark:bg-[#10172A] border-t border-slate-100 dark:border-[#1E293B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <span className="text-slate-400 text-[10px] font-medium mr-1 uppercase">Active:</span>
            {selectedCompanies.map((cid) => {
              const comp = MOCK_COMPANIES.find((c) => c.id.toLowerCase() === cid.toLowerCase());
              const isP = primaryCompany === cid.toLowerCase();
              return (
                <span
                  key={cid}
                  className={`px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1 border ${
                    isP
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                      : 'bg-white dark:bg-[#121A2D] border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isP && <Star className="w-2.5 h-2.5 fill-current" />}
                  {comp?.name || cid.toUpperCase()}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Apply Targets'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
