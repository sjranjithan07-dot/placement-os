import React, { useState } from 'react';
import { X, Search, Check, Star, Building2, AlertCircle, Sparkles } from 'lucide-react';
import { MOCK_COMPANIES } from '../../data/companies';
import { useUserStore } from '../../store/userStore';
import api from '../../services/api';

interface TargetCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (targets: string[], primary: string) => void;
}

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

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
      if (selectedCompanies.length >= 3) {
        setErrorMsg('Maximum 3 target companies allowed. Deselect one first.');
        return;
      }
      const updated = [...selectedCompanies, id];
      setSelectedCompanies(updated);
    }
  };

  const handleSetPrimary = (e: React.MouseEvent, companyId: string) => {
    e.stopPropagation();
    const id = companyId.toLowerCase();
    if (!selectedCompanies.includes(id)) {
      if (selectedCompanies.length >= 3) {
        setErrorMsg('Maximum 3 target companies allowed.');
        return;
      }
      setSelectedCompanies([...selectedCompanies, id]);
    }
    setPrimaryCompany(id);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      // 1. Call backend API endpoint
      await api.post('/api/me/targets', {
        companies: selectedCompanies,
        primary_company: primaryCompany || selectedCompanies[0],
      });

      // 2. Update local Zustand state
      updateProfile({
        targetCompanies: selectedCompanies,
        targetCompany: primaryCompany || selectedCompanies[0],
      });

      if (onSaved) {
        onSaved(selectedCompanies, primaryCompany || selectedCompanies[0]);
      }
      onClose();
    } catch (err: any) {
      console.warn('Backend sync warning, saving locally:', err);
      // Fallback local save in store so UI is never blocked
      updateProfile({
        targetCompanies: selectedCompanies,
        targetCompany: primaryCompany || selectedCompanies[0],
      });
      if (onSaved) {
        onSaved(selectedCompanies, primaryCompany || selectedCompanies[0]);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  // Filter companies
  const filteredCompanies = MOCK_COMPANIES.filter((comp) => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.role.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedTier === 'ALL') return matchesSearch;
    if (selectedTier === 'TIER_1') return matchesSearch && comp.tier.includes('Tier-1');
    if (selectedTier === 'TIER_2') return matchesSearch && (comp.tier.includes('High Growth') || comp.difficulty === 'Medium');
    if (selectedTier === 'ENTERPRISE') return matchesSearch && (comp.tier.includes('Enterprise') || comp.difficulty === 'Moderate');
    return matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-[#1E293B] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-[#1E293B] flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                <Building2 className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Select Target Companies
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pick up to <span className="font-semibold text-slate-700 dark:text-slate-200">3 companies</span>. The <span className="text-amber-500 font-semibold">Primary</span> company customizes your readiness weights and mock interview tracks.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#121A2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Tier Filter Bar */}
        <div className="p-4 bg-slate-50/50 dark:bg-[#10172A] border-b border-slate-100 dark:border-[#1E293B] space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search company (Google, Amazon, TCS, Zoho...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD]"
              />
            </div>
            <div className="text-xs font-semibold px-3 py-2 rounded-xl bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-300 whitespace-nowrap">
              <span className={`font-bold ${selectedCompanies.length === 3 ? 'text-amber-500' : 'text-[#0070AD] dark:text-[#00C2FF]'}`}>
                {selectedCompanies.length}
              </span> / 3 Selected
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
            {[
              { id: 'ALL', label: 'All Companies' },
              { id: 'TIER_1', label: 'Tier-1 Product' },
              { id: 'TIER_2', label: 'High Growth / Tech' },
              { id: 'ENTERPRISE', label: 'Enterprise / Mass' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTier(tab.id)}
                className={`px-3 py-1 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedTier === tab.id
                    ? 'bg-[#0070AD] text-white shadow-sm'
                    : 'bg-white dark:bg-[#121A2D] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs animate-shake">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Company Selection List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredCompanies.map((comp) => {
            const isSelected = selectedCompanies.includes(comp.id.toLowerCase());
            const isPrimary = primaryCompany === comp.id.toLowerCase();

            return (
              <div
                key={comp.id}
                onClick={() => handleToggleCompany(comp.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#0070AD]/5 dark:bg-[#0070AD]/10 border-[#0070AD] shadow-sm'
                    : 'bg-white dark:bg-[#121A2D] border-slate-200 dark:border-[#1E293B] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center font-bold text-sm shrink-0 border ${comp.logoBg}`}
                  >
                    {comp.logoLetter}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {comp.name}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                        {comp.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {comp.role} · <span className="text-emerald-600 dark:text-emerald-400 font-medium">{comp.avgPackage}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isSelected && (
                    <button
                      type="button"
                      onClick={(e) => handleSetPrimary(e, comp.id)}
                      title={isPrimary ? 'Primary target driving readiness weights' : 'Click to make Primary'}
                      className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        isPrimary
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-amber-500'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${isPrimary ? 'fill-slate-950' : ''}`} />
                      {isPrimary ? 'Primary' : 'Make Primary'}
                    </button>
                  )}

                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#0070AD] border-[#0070AD] text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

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
