import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, ExternalLink, LoaderCircle, Search, ShieldCheck, Target, Star, Users, TrendingUp, ChevronRight } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import { Link } from 'react-router-dom';

type Role = { id: string; name: string; requirements: string[] };
type Company = {
  id: string;
  name: string;
  tier: string;
  official_careers_url: string;
  data_notice: string;
  roles: Role[];
};

// Mock companies for demo / offline mode
const MOCK_COMPANIES: Company[] = [
  {
    id: 'google',
    name: 'Google',
    tier: 'Tier-1 FAANG',
    official_careers_url: 'https://careers.google.com',
    data_notice: 'Practice templates only. Verify current roles, packages, and hiring timelines on Google\'s official careers portal.',
    roles: [{ id: 'sde', name: 'SDE-1 / L3 Campus Track', requirements: ['Graphs & Trees', 'Dynamic Programming', 'System Design', 'Communication', 'Edge Cases'] }],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    tier: 'Tier-1 FAANG',
    official_careers_url: 'https://amazon.jobs',
    data_notice: 'Practice templates only. Verify current roles, packages, and hiring timelines on Amazon\'s official jobs portal.',
    roles: [{ id: 'sde', name: 'SDE-1 Campus Drive', requirements: ['Tree BFS/DFS', 'HashMaps', 'Leadership Principles', 'Coding', 'System Design'] }],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    tier: 'Tier-1 FAANG',
    official_careers_url: 'https://careers.microsoft.com',
    data_notice: 'Practice templates only. Verify current roles, packages, and hiring timelines on Microsoft\'s official careers portal.',
    roles: [{ id: 'sde', name: 'SDE-1 IDC Track', requirements: ['System Design', 'OOP', 'Binary Trees', 'OS Concepts', 'HR Round'] }],
  },
  {
    id: 'meta',
    name: 'Meta',
    tier: 'Tier-1 FAANG',
    official_careers_url: 'https://metacareers.com',
    data_notice: 'Practice templates only. Verify current roles, packages, and hiring timelines on Meta\'s official careers portal.',
    roles: [{ id: 'sde', name: 'Software Engineer E3', requirements: ['Graphs', 'Dynamic Programming', 'Coding Speed', 'Communication', 'Product Sense'] }],
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    tier: 'Product Unicorn',
    official_careers_url: 'https://www.flipkartcareers.com',
    data_notice: 'Practice templates only. Verify current roles and timelines on Flipkart\'s official careers portal.',
    roles: [{ id: 'sde', name: 'SDE-1 / Machine Coding', requirements: ['OOP Design', 'Design Patterns', 'Concurrency', 'System Design', 'Coding'] }],
  },
  {
    id: 'tcs',
    name: 'TCS',
    tier: 'IT Services',
    official_careers_url: 'https://nextstep.tcs.com',
    data_notice: 'Practice templates only. Verify current NQT details and timelines on TCS\'s official NextStep portal.',
    roles: [{ id: 'nqt', name: 'National Qualifier Test (NQT)', requirements: ['Aptitude', 'Verbal Reasoning', 'Programming Logic', 'Core CS', 'Coding'] }],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    tier: 'IT Services',
    official_careers_url: 'https://career.infosys.com',
    data_notice: 'Practice templates only. Verify InfyTQ eligibility and test windows on Infosys\'s official career portal.',
    roles: [{ id: 'se', name: 'System Engineer / InfyTQ', requirements: ['Programming', 'CS Fundamentals', 'Aptitude', 'Communication', 'Projects'] }],
  },
  {
    id: 'wipro',
    name: 'Wipro',
    tier: 'IT Services',
    official_careers_url: 'https://careers.wipro.com',
    data_notice: 'Practice templates only. Verify NLTH details and timelines on Wipro\'s official careers portal.',
    roles: [{ id: 'pse', name: 'Project Engineer / NLTH', requirements: ['Aptitude', 'Programming', 'Communication', 'English', 'Logical Reasoning'] }],
  },
  {
    id: 'goldman-sachs',
    name: 'Goldman Sachs',
    tier: 'FinTech / Finance',
    official_careers_url: 'https://goldmansachs.com/careers',
    data_notice: 'Practice templates only. Verify current campus program details on Goldman Sachs\'s official careers portal.',
    roles: [{ id: 'analyst', name: 'Engineering Analyst', requirements: ['Algorithms', 'Data Structures', 'Quantitative Aptitude', 'Communication', 'Finance'] }],
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    tier: 'Product Unicorn',
    official_careers_url: 'https://phonepe.com/careers',
    data_notice: 'Practice templates only. Verify current openings on PhonePe\'s official careers page.',
    roles: [{ id: 'be', name: 'Backend Engineer Campus', requirements: ['Distributed Systems', 'APIs', 'Databases', 'System Design', 'Java/Go'] }],
  },
  {
    id: 'accenture',
    name: 'Accenture',
    tier: 'Consulting / IT Services',
    official_careers_url: 'https://accenture.com/careers',
    data_notice: 'Practice templates only. Verify current campus drive eligibility on Accenture\'s official careers portal.',
    roles: [{ id: 'ase', name: 'Associate Software Engineer', requirements: ['Reasoning', 'Coding Basics', 'Communication', 'Problem Solving', 'English'] }],
  },
  {
    id: 'cognizant',
    name: 'Cognizant',
    tier: 'IT Services',
    official_careers_url: 'https://careers.cognizant.com',
    data_notice: 'Practice templates only. Verify GenC / GenC Pro eligibility on Cognizant\'s official careers portal.',
    roles: [{ id: 'pa', name: 'Programmer Analyst / GenC', requirements: ['Aptitude', 'Core CS', 'Coding', 'Communication', 'English'] }],
  },
];

const TIER_COLORS: Record<string, { badge: string; dot: string }> = {
  'Tier-1 FAANG':        { badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30', dot: 'bg-purple-400' },
  'Product Unicorn':     { badge: 'bg-primary-500/15 text-primary-300 border-primary-500/30', dot: 'bg-primary-400' },
  'IT Services':         { badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30', dot: 'bg-blue-400' },
  'FinTech / Finance':   { badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' },
  'Consulting / IT Services': { badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' },
};

export const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get<Company[]>('/api/companies')
      .then(({ data }) => { setCompanies(data); setLoading(false); })
      .catch(() => { setCompanies(MOCK_COMPANIES); setLoading(false); });
  }, []);

  const tiers = ['All', ...Array.from(new Set(companies.map((c) => c.tier)))];
  const visible = useMemo(() =>
    companies.filter((c) =>
      (tier === 'All' || c.tier === tier) &&
      `${c.name} ${c.roles.flatMap((r) => [r.name, ...r.requirements]).join(' ')}`
        .toLowerCase().includes(query.toLowerCase())
    ),
    [companies, query, tier]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-6 md:flex-row md:items-center md:justify-between relative overflow-hidden shadow-sm">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#0070AD]/10 dark:bg-[#0070AD]/15 blur-3xl" />
        </div>
        <div className="flex gap-4 relative z-10">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#0070AD]/20 dark:border-white/20 bg-[#0070AD]/10 dark:bg-white/10 text-[#0070AD] dark:text-[#00C2FF]">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Company Practice Directory</h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 text-[#0070AD] dark:text-[#00C2FF] text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-pulse" />
                {companies.length} companies
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-xs text-slate-600 dark:text-[#9CA3AF]">
              Role-focused practice templates for your target employers. Every card links to the company's official careers portal.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-[#CBD5E1] relative z-10 shrink-0 font-medium">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Official career links included
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-3 md:flex-row md:items-center shadow-sm">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, role, or preparation focus..."
            className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] py-2 pl-9 pr-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0070AD] transition-colors placeholder-slate-400 dark:placeholder-slate-500"
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto">
          {tiers.map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                tier === t
                  ? 'bg-[#0070AD] text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#9CA3AF] hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Companies Grid */}
      {loading ? (
        <div className="grid min-h-56 place-items-center text-slate-500 dark:text-[#9CA3AF]">
          <LoaderCircle className="h-6 w-6 animate-spin text-[#0070AD] dark:text-[#00C2FF]" />
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((company, index) => {
            const role = company.roles[0];
            const tierStyle = TIER_COLORS[company.tier] ?? TIER_COLORS['IT Services'];
            return (
              <motion.article
                key={company.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
                whileHover={{ y: -3 }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1528] p-5 transition-all duration-200 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 shadow-sm hover:shadow-md"
              >
                <div>
                  {/* Company header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#0070AD]/10 dark:bg-white/10 border border-[#0070AD]/20 dark:border-white/20 font-bold text-[#0070AD] dark:text-[#00C2FF] text-lg shrink-0">
                        {company.name.slice(0, 1)}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900 dark:text-white text-base leading-tight">{company.name}</h2>
                        <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${tierStyle.badge}`}>
                          <span className={`w-1 h-1 rounded-full ${tierStyle.dot}`} />
                          {company.tier}
                        </span>
                      </div>
                    </div>
                    <Target className="h-4 w-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0 mt-1" />
                  </div>

                  {/* Role name */}
                  <p className="text-sm text-slate-800 dark:text-[#CBD5E1] font-medium mb-3">{role?.name ?? 'Role-focused preparation'}</p>

                  {/* Requirements tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(role?.requirements ?? []).slice(0, 5).map((req) => (
                      <span key={req} className="rounded-md bg-slate-100 dark:bg-[#070D18] px-2 py-1 text-[11px] text-slate-700 dark:text-[#CBD5E1] border border-slate-200 dark:border-white/10">
                        {req}
                      </span>
                    ))}
                  </div>

                  {/* Data notice */}
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 mb-5">{company.data_notice}</p>
                </div>

                {/* CTA buttons */}
                <div className="flex gap-2 mt-auto">
                  <Link
                    to={`/app/companies/${company.id}/journey`}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-3 py-2.5 text-center text-xs font-semibold text-white transition-colors shadow-sm active:scale-95"
                  >
                    <span>Open Practice</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                  <a
                    href={company.official_careers_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${company.name} official careers`}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 hover:bg-slate-100 dark:hover:bg-white/10 px-3 text-slate-600 dark:text-[#00C2FF] transition-all"
                    title="Official careers portal"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </section>
      )}

      {!loading && companies.length > 0 && visible.length === 0 && (
        <p className="py-12 text-center text-sm text-[#8E8EA0]">No companies match this filter. Try a different search term.</p>
      )}
    </div>
  );
};

export default CompaniesPage;
