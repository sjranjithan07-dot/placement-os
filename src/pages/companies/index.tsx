import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  ExternalLink,
  LoaderCircle,
  Search,
  ShieldCheck,
  Target,
  ChevronRight,
  Sparkles,
  Award,
  Layers,
  Clock,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight,
  Filter,
  Check,
  X,
  FileText,
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Zap,
  Star,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import { useUserStore } from '../../store/userStore';

interface JobRole {
  id: string;
  name: string;
  role_name?: string;
  hiring_program?: string;
  difficulty_level?: string;
  required_skills?: string[];
  requirements?: string[];
  eligibility?: string;
  location?: string;
}

interface HiringRound {
  id: string;
  order?: number;
  round_order?: number;
  name: string;
  round_name?: string;
  type?: string;
  round_type?: string;
  description?: string;
  round_description?: string;
  topics?: string[];
  duration_minutes?: number;
  source_url?: string;
  last_verified_at?: string;
  applicable_hiring_program?: string;
}

interface SampleQuestion {
  id: string;
  topic: string;
  question: string;
  question_source: 'OFFICIAL_SAMPLE' | 'HISTORICAL_CANDIDATE_REPORT' | 'AI_GENERATED' | 'ADMIN_VERIFIED' | string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | string;
  options?: string[] | null;
  correct_answer?: string | null;
  explanation?: string | null;
}

interface HiringTrackInfo {
  track_name: string;
  compensation: string;
  focus: string;
}

interface CompanyCompensationInfo {
  total_ctc?: string;
  fixed_salary?: string;
  variable_bonus?: string;
  stock_esops?: string;
  currency?: string;
  is_disclosed?: boolean;
}

interface Company {
  id: string;
  name: string;
  tier: 'TIER_1' | 'TIER_2' | 'TIER_3' | string;
  company_type?: 'Product' | 'Service' | 'GCC / Finance' | 'Startup' | 'Other' | string;
  blueprint_confidence?: 'High' | 'Medium' | 'Low' | string;
  research_status?: 'Verified' | 'Partially researched' | 'Needs verification' | string;
  research_date?: string | null;
  official_career_url: string;
  official_careers_url?: string;
  description?: string;
  last_verified_at?: string;
  source_url?: string;
  data_notice?: string;
  compensation?: CompanyCompensationInfo | null;
  unresolved_conflicts?: string | null;
  evaluation_weights?: Record<string, number>;
  hiring_tracks?: HiringTrackInfo[];
  roles: JobRole[];
  rounds?: HiringRound[];
  sample_questions?: SampleQuestion[];
}

interface TierMeta {
  tier_key: string;
  title: string;
  goal: string;
  badge: string;
  focus: string;
  platform_modules: string[];
  companies: Company[];
}

const TIER_CONFIG: Record<string, { label: string; badge: string; color: string; border: string; bg: string }> = {
  TIER_1: {
    label: '🥇 Tier 1 — Elite Global Product & Tech',
    badge: 'Tier 1 (Elite Product)',
    color: 'text-purple-400',
    border: 'border-purple-500/30',
    bg: 'bg-purple-500/10',
  },
  TIER_2: {
    label: '🥈 Tier 2 — Product & Tech Businesses',
    badge: 'Tier 2 (Product / GCC)',
    color: 'text-[#00C2FF]',
    border: 'border-[#0070AD]/30',
    bg: 'bg-[#0070AD]/10',
  },
  TIER_3: {
    label: '🥉 Tier 3 — IT Services & Mainstream Hiring',
    badge: 'Tier 3 (IT Services)',
    color: 'text-amber-400',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/10',
  },
};

const QUESTION_SOURCE_TAGS: Record<string, { label: string; badgeClass: string; iconClass: string }> = {
  OFFICIAL_SAMPLE: {
    label: 'Officially Published Sample',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    iconClass: 'text-emerald-400',
  },
  HISTORICAL_CANDIDATE_REPORT: {
    label: 'Historical Experience (Not Guaranteed)',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconClass: 'text-amber-400',
  },
  AI_GENERATED: {
    label: 'AI-Generated Practice (Verified Syllabus)',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    iconClass: 'text-purple-400',
  },
  ADMIN_VERIFIED: {
    label: 'Placement Cell Faculty Verified',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    iconClass: 'text-blue-400',
  },
};

export const CompaniesPage: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tierMeta, setTierMeta] = useState<Record<string, TierMeta>>({});
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [confidenceFilter, setConfidenceFilter] = useState<string>('ALL');
  const [researchStatusFilter, setResearchStatusFilter] = useState<string>('ALL');

  // Modals
  const [activeBlueprintCompany, setActiveBlueprintCompany] = useState<Company | null>(null);
  const [activePrepCompany, setActivePrepCompany] = useState<Company | null>(null);

  // Question filter in Blueprint modal
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('ALL');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  // Preparation wizard state
  const [prepStep, setPrepStep] = useState<1 | 2 | 3>(1);
  const [prepRole, setPrepRole] = useState<string>('');
  const [prepSkillLevel, setPrepSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/api/companies/tiers');
      const payloadData = res.data;
      const tiersObj = payloadData?.tiers || payloadData?.data?.tiers;

      if (tiersObj) {
        setTierMeta(tiersObj);
        const allList: Company[] = [];
        Object.values(tiersObj).forEach((t: any) => {
          if (t.companies && Array.isArray(t.companies)) {
            allList.push(...t.companies);
          }
        });
        setCompanies(allList);
      } else {
        const fallback: any = await api.get('/api/companies');
        const list = Array.isArray(fallback.data) ? fallback.data : fallback.data?.data || [];
        setCompanies(list);
      }
    } catch {
      try {
        const fallback: any = await api.get('/api/companies');
        const list = Array.isArray(fallback.data) ? fallback.data : fallback.data?.data || [];
        setCompanies(list);
      } catch {
        setCompanies([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const { profile, targetCompanies, setTargetCompanies, saveProfileToBackend } = useUserStore();

  const userTargetCompanies = useMemo(() => {
    return (profile?.targetCompanies && profile.targetCompanies.length > 0)
      ? profile.targetCompanies
      : targetCompanies || [];
  }, [profile?.targetCompanies, targetCompanies]);

  const handleToggleTargetCompany = async (companyName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const current = userTargetCompanies;
    const isTargeted = current.some((c) => c.toLowerCase() === companyName.toLowerCase());
    const updated = isTargeted
      ? current.filter((c) => c.toLowerCase() !== companyName.toLowerCase())
      : [...current, companyName];
    setTargetCompanies(updated);
    await saveProfileToBackend({ targetCompanies: updated, targetCompany: updated[0] || '' });
  };

  const visibleCompanies = useMemo(() => {
    return companies.filter((c) => {
      // My Targets filter
      if (selectedTier === 'MY_TARGETS') {
        const targets = userTargetCompanies.map((t) => t.toLowerCase());
        if (!targets.includes(c.name.toLowerCase())) return false;
      } else if (selectedTier !== 'ALL' && c.tier !== selectedTier) {
        return false;
      }
      // Company type match
      if (typeFilter !== 'ALL' && c.company_type !== typeFilter) {
        return false;
      }
      // Confidence match
      if (confidenceFilter !== 'ALL' && c.blueprint_confidence !== confidenceFilter) {
        return false;
      }
      // Research status match
      if (researchStatusFilter !== 'ALL' && c.research_status !== researchStatusFilter) {
        return false;
      }
      // Difficulty match
      if (difficultyFilter !== 'ALL') {
        const hasDiff = c.roles.some((r) => r.difficulty_level?.toUpperCase().includes(difficultyFilter.toUpperCase()));
        if (!hasDiff) return false;
      }
      // Text query match
      if (query.trim()) {
        const q = query.toLowerCase();
        const roleNames = c.roles.map((r) => r.name || r.role_name || '').join(' ').toLowerCase();
        const skills = c.roles.flatMap((r) => r.required_skills || r.requirements || []).join(' ').toLowerCase();
        const compName = c.name.toLowerCase();
        const desc = (c.description || '').toLowerCase();
        const typeStr = (c.company_type || '').toLowerCase();
        return compName.includes(q) || roleNames.includes(q) || skills.includes(q) || desc.includes(q) || typeStr.includes(q);
      }
      return true;
    });
  }, [companies, selectedTier, difficultyFilter, typeFilter, confidenceFilter, researchStatusFilter, query, userTargetCompanies]);

  const activeTierConfig = selectedTier !== 'ALL' && selectedTier !== 'MY_TARGETS' ? TIER_CONFIG[selectedTier] : null;
  const activeTierDetails = selectedTier !== 'ALL' && selectedTier !== 'MY_TARGETS' ? tierMeta[selectedTier] : null;

  const toggleAnswerReveal = (qId: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleStartPrep = (comp: Company) => {
    setActivePrepCompany(comp);
    setPrepRole(comp.roles[0]?.id || '');
    setPrepStep(1);
    setPrepSkillLevel('Beginner');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      {/* 1. Header Banner with Platform Tier Architecture */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-6 shadow-sm">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#0070AD]/15 dark:bg-[#0070AD]/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#0070AD]/30 dark:border-white/20 bg-[#0070AD]/10 dark:bg-white/10 text-[#0070AD] dark:text-[#00C2FF]">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Company Preparation & Intelligence Hub
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Career Data
                </span>
              </div>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-[#9CA3AF]">
                Source-backed hiring processes, role competencies, and verified assessment patterns. Three-tier platform preparation pathways designed to take you from foundational aptitude to advanced DSA and system design.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Link
              to="/app/roadmap"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#005a8c] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110 active:scale-95 transition-all"
            >
              <Zap className="h-4 w-4" />
              <span>7-Day Recovery Roadmap</span>
            </Link>
          </div>
        </div>

        {/* Platform Disclaimer Pill */}
        <div className="mt-4 flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
            <Info className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            Preparation Grouping:
          </span>
          <span>
            PlacementOS company tiers are internal preparation categories, not official company rankings. Interview processes, eligibility and compensation vary by role, location, campus and hiring cycle.
          </span>
        </div>
      </div>

      {/* 2. Interactive Three-Tier & My Target Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          onClick={() => setSelectedTier('ALL')}
          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
            selectedTier === 'ALL'
              ? 'bg-[#0070AD] text-white border-[#0070AD] shadow-md shadow-[#0070AD]/20'
              : 'bg-white/90 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">Directory</div>
            <div className="text-sm font-bold">All ({companies.length})</div>
          </div>
          <Layers className="w-5 h-5 opacity-70" />
        </button>

        <button
          onClick={() => setSelectedTier('MY_TARGETS')}
          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
            selectedTier === 'MY_TARGETS'
              ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/20'
              : 'bg-white/90 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-rose-500/40'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-rose-400 dark:text-rose-300">My Targets</div>
            <div className="text-sm font-bold flex items-center gap-1.5">
              <span>🎯 Target Companies</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${selectedTier === 'MY_TARGETS' ? 'bg-white/20 text-white' : 'bg-rose-500/15 text-rose-500'}`}>
                {userTargetCompanies.length}
              </span>
            </div>
          </div>
          <Star className={`w-5 h-5 ${selectedTier === 'MY_TARGETS' ? 'fill-white text-white' : 'text-rose-400'}`} />
        </button>

        <button
          onClick={() => setSelectedTier('TIER_1')}
          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
            selectedTier === 'TIER_1'
              ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20'
              : 'bg-white/90 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-purple-500/40'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-purple-300">Tier 1 Track</div>
            <div className="text-sm font-bold">🥇 Tier 1</div>
          </div>
          <Sparkles className="w-5 h-5 text-purple-400" />
        </button>

        <button
          onClick={() => setSelectedTier('TIER_2')}
          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
            selectedTier === 'TIER_2'
              ? 'bg-[#0070AD] text-white border-[#00C2FF] shadow-md shadow-[#0070AD]/20'
              : 'bg-white/90 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#00C2FF]">Tier 2 Track</div>
            <div className="text-sm font-bold">🥈 Tier 2</div>
          </div>
          <Award className="w-5 h-5 text-[#00C2FF]" />
        </button>

        <button
          onClick={() => setSelectedTier('TIER_3')}
          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
            selectedTier === 'TIER_3'
              ? 'bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-600/20'
              : 'bg-white/90 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-amber-500/40'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Tier 3 Track</div>
            <div className="text-sm font-bold">🥉 Tier 3</div>
          </div>
          <Target className="w-5 h-5 text-amber-400" />
        </button>
      </div>

      {/* 3. Tier Intelligence Spotlight Card */}
      {activeTierDetails && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-5 shadow-sm"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  {activeTierDetails.title}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                  {activeTierDetails.companies.length} Verified Employers
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#CBD5E1]">
                <strong>Goal:</strong> {activeTierDetails.goal}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 max-w-xl">
              {activeTierDetails.platform_modules?.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#CBD5E1]"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  {m}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* 4. Search and Filter Strip */}
      <div className="flex flex-col md:flex-row gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-3 shadow-sm">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by company (e.g. TCS, Google, Zoho), role, skills, or type..."
            className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] py-2 pl-9 pr-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0070AD] transition-colors placeholder-slate-400 dark:placeholder-slate-500"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          {/* Company Type Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0070AD] transition-colors"
            >
              <option value="ALL">All Types</option>
              <option value="Product">Product</option>
              <option value="Service">Service</option>
              <option value="GCC / Finance">GCC / Finance</option>
              <option value="Startup">Startup</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Difficulty:
            </span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0070AD] transition-colors"
            >
              <option value="ALL">All</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">Status:</span>
            <select
              value={researchStatusFilter}
              onChange={(e) => setResearchStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0070AD] transition-colors"
            >
              <option value="ALL">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Partially researched">Partially</option>
              <option value="Needs verification">Needs verification</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Company Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500 dark:text-[#9CA3AF]">
          <LoaderCircle className="h-8 w-8 animate-spin text-[#0070AD] dark:text-[#00C2FF]" />
          <span className="text-xs font-semibold">Loading verified company intelligence...</span>
        </div>
      ) : visibleCompanies.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-slate-300 dark:border-white/10 bg-white/50 dark:bg-[#0B1528]/50 p-8">
          {selectedTier === 'MY_TARGETS' ? (
            <>
              <Target className="w-10 h-10 mx-auto text-rose-500 mb-3 opacity-80" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No Target Companies Added Yet</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                You haven't pinned any companies to your target list. Browse verified employers and click the ⭐ star icon on any company to track it as your target company!
              </p>
              <button
                onClick={() => setSelectedTier('ALL')}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>Browse All Verified Companies</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <Building2 className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3 opacity-60" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No companies found</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                No verified companies matched "{query}". Try adjusting your search term or tier filter.
              </p>
            </>
          )}
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleCompanies.map((comp, idx) => {
            const role = comp.roles[0];
            const tierStyle = TIER_CONFIG[comp.tier] || TIER_CONFIG['TIER_3'];
            const rounds = comp.rounds || [];
            const sampleQuestionsCount = comp.sample_questions?.length || 0;
            const isTargeted = userTargetCompanies.some((t) => t.toLowerCase() === comp.name.toLowerCase());

            return (
              <motion.article
                key={comp.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                whileHover={{ y: -3 }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-5 shadow-sm hover:shadow-md hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 transition-all duration-200"
              >
                <div>
                  {/* Top Row: Name, Tier Badge, Target Star & Official Link */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#0070AD]/10 dark:bg-white/10 border border-[#0070AD]/20 dark:border-white/20 font-bold text-[#0070AD] dark:text-[#00C2FF] text-xl shrink-0">
                        {comp.name.slice(0, 1)}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                          {comp.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${tierStyle.border} ${tierStyle.bg} ${tierStyle.color}`}
                          >
                            {tierStyle.badge}
                          </span>
                          {comp.company_type && (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300">
                              {comp.company_type}
                            </span>
                          )}
                          {comp.blueprint_confidence && (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-semibold border ${
                                comp.blueprint_confidence === 'High'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                              }`}
                            >
                              {comp.blueprint_confidence} Conf.
                            </span>
                          )}
                          {isTargeted && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 border border-rose-500/30 text-rose-500 dark:text-rose-400">
                              <Star className="w-3 h-3 fill-rose-500 text-rose-500" />
                              Target Company
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck className="w-3 h-3" />
                            {comp.research_status === 'Verified' ? 'Verified 2026' : comp.research_status || 'Verified 2026'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleToggleTargetCompany(comp.name, e)}
                        title={isTargeted ? 'Remove from My Target Companies' : 'Add to My Target Companies'}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isTargeted
                            ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 hover:bg-rose-500/25 shadow-xs'
                            : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 hover:text-rose-500 hover:border-rose-500/40'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isTargeted ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>

                      <a
                        href={comp.official_career_url || comp.official_careers_url}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Official Careers Page"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-[#0070AD] dark:hover:text-[#00C2FF] hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Target Role & Hiring Program / CTC */}
                  <div className="mb-3 p-2.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-100 dark:border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {role?.role_name || role?.name || 'Software Engineer'}
                      </span>
                      {comp.compensation?.total_ctc ? (
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          {comp.compensation.total_ctc}
                        </span>
                      ) : role?.difficulty_level ? (
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                          {role.difficulty_level.replace('_', ' ')}
                        </span>
                      ) : null}
                    </div>
                    {role?.hiring_program && (
                      <div className="mt-1 text-[11px] text-[#0070AD] dark:text-[#00C2FF] font-medium flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        <span>{role.hiring_program}</span>
                      </div>
                    )}
                  </div>

                  {/* Hiring Tracks (Ninja, Digital, Prime, etc.) */}
                  {comp.hiring_tracks && comp.hiring_tracks.length > 0 && (
                    <div className="mb-3 p-2 rounded-xl bg-slate-50/70 dark:bg-[#070D18]/70 border border-slate-100 dark:border-white/5 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Tracks & Compensation Packages
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {comp.hiring_tracks.map((tr) => (
                          <span
                            key={tr.track_name}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                            title={tr.focus}
                          >
                            <span className="font-semibold text-slate-900 dark:text-white">{tr.track_name}:</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{tr.compensation}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verified Hiring Process Steps */}
                  {rounds.length > 0 && (
                    <div className="mb-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                        <span>Hiring Process ({rounds.length} Rounds)</span>
                        <span className="text-[10px] text-slate-400">Official Format</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {rounds.slice(0, 4).map((r, rIdx) => (
                          <span
                            key={r.id || rIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#CBD5E1]"
                            title={r.description}
                          >
                            <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">{r.order || r.round_order || rIdx + 1}.</span>
                            {r.name || r.round_name}
                          </span>
                        ))}
                        {rounds.length > 4 && (
                          <span className="px-1.5 py-0.5 text-[10px] text-slate-400">+{rounds.length - 4} more</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Required Skills Chips */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {(role?.required_skills || role?.requirements || []).slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 dark:bg-[#070D18] px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:text-[#CBD5E1] border border-slate-200 dark:border-white/10"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Question Bank Preview Pill */}
                  {sampleQuestionsCount > 0 && (
                    <div className="mb-4 flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{sampleQuestionsCount} Verified Sample & AI Practice Questions</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/5 mt-auto">
                  <button
                    onClick={() => handleStartPrep(comp)}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-3 py-2 text-center text-xs font-bold text-white shadow-sm active:scale-95 transition-all"
                  >
                    <span>Start Preparation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setActiveBlueprintCompany(comp)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-[#CBD5E1] hover:text-[#0070AD] dark:hover:text-white transition-all"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Blueprint</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </section>
      )}

      {/* =========================================================================
          MODAL 1: Detailed Verified Company Blueprint & Intelligence Modal
      ========================================================================== */}
      <AnimatePresence>
        {activeBlueprintCompany && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between p-6 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#0070AD]/15 border border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] font-bold text-xl">
                    {activeBlueprintCompany.name.slice(0, 1)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {activeBlueprintCompany.name}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        {TIER_CONFIG[activeBlueprintCompany.tier]?.badge || activeBlueprintCompany.tier}
                      </span>
                      {activeBlueprintCompany.company_type && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                          {activeBlueprintCompany.company_type}
                        </span>
                      )}
                      {activeBlueprintCompany.blueprint_confidence && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {activeBlueprintCompany.blueprint_confidence} Confidence
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span>Source: Official Careers Portal</span>
                      <span>•</span>
                      <span>Status: {activeBlueprintCompany.research_status || 'Verified'}</span>
                      <span>•</span>
                      <span>Research Date: {activeBlueprintCompany.research_date || activeBlueprintCompany.last_verified_at || 'October 2026'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleTargetCompany(activeBlueprintCompany.name)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      userTargetCompanies.some((t) => t.toLowerCase() === activeBlueprintCompany.name.toLowerCase())
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 hover:bg-rose-500/25'
                        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-rose-500/40 hover:text-rose-500'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        userTargetCompanies.some((t) => t.toLowerCase() === activeBlueprintCompany.name.toLowerCase())
                          ? 'fill-rose-500 text-rose-500'
                          : ''
                      }`}
                    />
                    <span>
                      {userTargetCompanies.some((t) => t.toLowerCase() === activeBlueprintCompany.name.toLowerCase())
                        ? 'Targeted Company'
                        : 'Add to My Targets'}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveBlueprintCompany(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Official Fraud Alert / Transparency Banner */}
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    <strong>Official Transparency Notice:</strong> {activeBlueprintCompany.data_notice || 'All assessment structures and hiring round summaries are based on published company careers pages and official campus guidelines.'}
                  </div>
                </div>

                {/* Unresolved Conflicts / Variation Note */}
                {activeBlueprintCompany.unresolved_conflicts && (
                  <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-start gap-3">
                    <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-purple-800 dark:text-purple-200 leading-relaxed">
                      <strong>Hiring Process Variation / Notes:</strong> {activeBlueprintCompany.unresolved_conflicts}
                    </div>
                  </div>
                )}

                {/* Compensation Architecture & Package Breakdown */}
                {activeBlueprintCompany.compensation && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Compensation Architecture & Package Breakdown
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total CTC</span>
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {activeBlueprintCompany.compensation.total_ctc || 'Role Dependent'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Fixed Component</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {activeBlueprintCompany.compensation.fixed_salary || 'Undisclosed'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Variable / Bonus</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {activeBlueprintCompany.compensation.variable_bonus || 'Performance linked'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Stocks / ESOPs</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {activeBlueprintCompany.compensation.stock_esops || 'Varies by track'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Verified Hiring Tracks & Assessment Thresholds */}
                {activeBlueprintCompany.hiring_tracks && activeBlueprintCompany.hiring_tracks.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Verified Hiring Tracks & Assessment Thresholds
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                      {activeBlueprintCompany.hiring_tracks.map((tr) => (
                        <div
                          key={tr.track_name}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">{tr.track_name}</span>
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{tr.compensation}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            <strong>Focus:</strong> {tr.focus}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Company Overview & Description */}
                {activeBlueprintCompany.description && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Company Overview & Culture
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-[#CBD5E1]">
                      {activeBlueprintCompany.description}
                    </p>
                  </div>
                )}

                {/* Roles & Eligibility Section */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Verified Job Roles & Eligibility
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeBlueprintCompany.roles.map((r) => (
                      <div
                        key={r.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {r.role_name || r.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF]">
                            {r.difficulty_level || 'INTERMEDIATE'}
                          </span>
                        </div>
                        {r.hiring_program && (
                          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            Program: {r.hiring_program}
                          </div>
                        )}
                        {r.eligibility && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            <strong>Eligibility:</strong> {r.eligibility}
                          </div>
                        )}
                        {r.location && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            <strong>Locations:</strong> {r.location}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step-by-Step Verified Hiring Rounds */}
                {activeBlueprintCompany.rounds && activeBlueprintCompany.rounds.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Verified Hiring Process Timeline
                    </h3>
                    <div className="space-y-2.5">
                      {activeBlueprintCompany.rounds.map((rnd, rIndex) => (
                        <div
                          key={rnd.id || rIndex}
                          className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10"
                        >
                          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#0070AD] text-white font-bold text-xs">
                            {rnd.round_order || rIndex + 1}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {rnd.round_name || rnd.name}
                              </span>
                              {rnd.duration_minutes && (
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  {rnd.duration_minutes} mins
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-[#CBD5E1]">
                              {rnd.round_description || rnd.description}
                            </p>
                            {rnd.topics && rnd.topics.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {rnd.topics.map((t) => (
                                  <span
                                    key={t}
                                    className="px-2 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-medium"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Question Bank with Strict Source Labeling */}
                {activeBlueprintCompany.sample_questions && activeBlueprintCompany.sample_questions.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Transparent Question Bank ({activeBlueprintCompany.sample_questions.length})
                      </h3>
                      <div className="flex gap-1">
                        {['ALL', 'OFFICIAL_SAMPLE', 'HISTORICAL_CANDIDATE_REPORT', 'AI_GENERATED'].map((src) => (
                          <button
                            key={src}
                            onClick={() => setSelectedSourceFilter(src)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${
                              selectedSourceFilter === src
                                ? 'bg-[#0070AD] text-white'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {src === 'ALL' ? 'All' : src === 'OFFICIAL_SAMPLE' ? 'Official' : src === 'HISTORICAL_CANDIDATE_REPORT' ? 'Historical' : 'AI'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {activeBlueprintCompany.sample_questions
                        .filter((q) => selectedSourceFilter === 'ALL' || q.question_source === selectedSourceFilter)
                        .map((q) => {
                          const tag = QUESTION_SOURCE_TAGS[q.question_source] || QUESTION_SOURCE_TAGS['AI_GENERATED'];
                          const isRevealed = revealedAnswers[q.id];

                          return (
                            <div
                              key={q.id}
                              className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${tag.badgeClass}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${tag.iconClass} bg-current`} />
                                  {tag.label}
                                </span>
                                <span className="text-[10px] uppercase font-bold text-slate-400">
                                  {q.topic} • {q.difficulty}
                                </span>
                              </div>

                              <div className="text-xs font-medium text-slate-900 dark:text-white whitespace-pre-line">
                                {q.question}
                              </div>

                              {q.options && q.options.length > 0 && (
                                <div className="grid grid-cols-2 gap-1.5 pt-1">
                                  {q.options.map((opt, oIdx) => (
                                    <div
                                      key={oIdx}
                                      className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] text-slate-700 dark:text-[#CBD5E1]"
                                    >
                                      {opt}
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/5">
                                <button
                                  onClick={() => toggleAnswerReveal(q.id)}
                                  className="text-[11px] font-bold text-[#0070AD] dark:text-[#00C2FF] hover:underline"
                                >
                                  {isRevealed ? 'Hide Explanation' : 'View Answer & Explanation'}
                                </button>
                                <span className="text-[10px] text-slate-400">
                                  {q.question_source === 'AI_GENERATED' ? 'Not an official exam question' : 'Historical record'}
                                </span>
                              </div>

                              {isRevealed && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-800 dark:text-[#CBD5E1] space-y-1"
                                >
                                  {q.correct_answer && (
                                    <div>
                                      <strong>Correct Answer:</strong> {q.correct_answer}
                                    </div>
                                  )}
                                  {q.explanation && (
                                    <div className="text-slate-600 dark:text-slate-400 text-[11px]">
                                      <strong>Explanation:</strong> {q.explanation}
                                    </div>
                                  )}
                                </motion.div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18]">
                <a
                  href={activeBlueprintCompany.official_career_url || activeBlueprintCompany.official_careers_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0070AD]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open {activeBlueprintCompany.name} Careers Page</span>
                </a>

                <button
                  onClick={() => {
                    const comp = activeBlueprintCompany;
                    setActiveBlueprintCompany(null);
                    handleStartPrep(comp);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-sm active:scale-95 transition-all"
                >
                  <Zap className="w-4 h-4" />
                  <span>Start Preparation for {activeBlueprintCompany.name}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL 2: Start Preparation Flow Wizard
          (Select Role -> Assess Current Skills -> Generate Roadmap -> Practice)
      ========================================================================== */}
      <AnimatePresence>
        {activePrepCompany && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-6"
            >
              {/* Wizard Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] font-bold">
                    {activePrepCompany.name.slice(0, 1)}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Start Preparation: {activePrepCompany.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Step {prepStep} of 3 • Adaptive Placement Preparation
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActivePrepCompany(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Step Indicators */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
                <div
                  className={`p-2 rounded-lg border ${
                    prepStep >= 1
                      ? 'border-[#0070AD] bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]'
                      : 'border-slate-200 dark:border-white/10 text-slate-400'
                  }`}
                >
                  1. Select Role
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    prepStep >= 2
                      ? 'border-[#0070AD] bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]'
                      : 'border-slate-200 dark:border-white/10 text-slate-400'
                  }`}
                >
                  2. Assess Skill Level
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    prepStep >= 3
                      ? 'border-[#0070AD] bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]'
                      : 'border-slate-200 dark:border-white/10 text-slate-400'
                  }`}
                >
                  3. Generate Plan
                </div>
              </div>

              {/* Step 1: Select Role */}
              {prepStep === 1 && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-600 dark:text-[#CBD5E1]">
                    Choose the target role you want to prepare for at <strong>{activePrepCompany.name}</strong>:
                  </div>

                  <div className="space-y-2">
                    {activePrepCompany.roles.map((r) => (
                      <div
                        key={r.id}
                        onClick={() => setPrepRole(r.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          prepRole === r.id
                            ? 'border-[#0070AD] bg-[#0070AD]/10 dark:bg-[#0070AD]/20'
                            : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {r.role_name || r.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                            {r.difficulty_level || 'INTERMEDIATE'}
                          </span>
                        </div>
                        {r.hiring_program && (
                          <div className="text-xs text-[#0070AD] dark:text-[#00C2FF] mt-1 font-medium">
                            Program: {r.hiring_program}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(r.required_skills || r.requirements || []).slice(0, 4).map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded text-[10px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setPrepStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      <span>Next: Assess Current Skills</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Assess Current Skills */}
              {prepStep === 2 && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-600 dark:text-[#CBD5E1]">
                    What is your current preparation level for <strong>{activePrepCompany.name}</strong>?
                    Our engine will adapt topic difficulty to prevent feeling overwhelmed.
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {
                        lvl: 'Beginner' as const,
                        title: 'Beginner',
                        desc: 'Building fundamentals (loops, arrays, basic aptitude formulas)',
                      },
                      {
                        lvl: 'Intermediate' as const,
                        title: 'Intermediate',
                        desc: 'Comfortable with OOP, basic DSA, SQL, and timed aptitude',
                      },
                      {
                        lvl: 'Advanced' as const,
                        title: 'Advanced',
                        desc: 'Graphs, DP, system design, and competitive coding',
                      },
                    ].map((item) => (
                      <div
                        key={item.lvl}
                        onClick={() => setPrepSkillLevel(item.lvl)}
                        className={`p-3.5 rounded-xl border cursor-pointer text-left transition-all ${
                          prepSkillLevel === item.lvl
                            ? 'border-[#0070AD] bg-[#0070AD]/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                          {item.title}
                        </div>
                        <div className="text-[11px] leading-relaxed opacity-80">{item.desc}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setPrepStep(1)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setPrepStep(3)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      <span>Next: Review Personalized Roadmap</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Personalized Roadmap Summary */}
              {prepStep === 3 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {activePrepCompany.name} • 7-Day Targeted Plan
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                        Level: {prepSkillLevel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-[#CBD5E1]">
                      Engineered using verified {activePrepCompany.name} hiring processes combined with your {prepSkillLevel.toLowerCase()} baseline.
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                      <div className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <strong>Day 1–2:</strong> Fundamentals & {activePrepCompany.name} Syntax Logic
                      </div>
                      <div className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <strong>Day 3–4:</strong> Core DSA & Timed Aptitude Sections
                      </div>
                      <div className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <strong>Day 5:</strong> Role-Specific {activePrepCompany.name} Practice Drills
                      </div>
                      <div className="p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <strong>Day 6–7:</strong> Full Mock Assessment & Performance Delta
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setPrepStep(2)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-white"
                    >
                      Back
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const cId = activePrepCompany.id;
                          if (!userTargetCompanies.some(t => t.toLowerCase() === activePrepCompany.name.toLowerCase())) {
                            handleToggleTargetCompany(activePrepCompany.name);
                          }
                          setActivePrepCompany(null);
                          navigate(`/app/companies/${cId}/journey`);
                        }}
                        className="rounded-xl border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-white"
                      >
                        View Company Journey
                      </button>
                      <button
                        onClick={() => {
                          if (!userTargetCompanies.some(t => t.toLowerCase() === activePrepCompany.name.toLowerCase())) {
                            handleToggleTargetCompany(activePrepCompany.name);
                          }
                          setActivePrepCompany(null);
                          navigate('/app/roadmap');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Launch 7-Day Roadmap</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CompaniesPage;
