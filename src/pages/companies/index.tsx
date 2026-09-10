import React, { useState, useMemo, useId } from 'react';
import {
  Building2,
  Search,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Zap,
  Target,
  X,
  ExternalLink,
  Code,
  Video,
  FileCheck,
  BrainCircuit,
  Compass,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import Modal from '../../components/ui/Modal';
import { useNavigate } from 'react-router-dom';

import { MOCK_COMPANIES } from '../../data/companies';
import { CompanyProfile } from '../../types/company';

export type CompanyInfo = CompanyProfile;
export const COMPANIES_DATA = MOCK_COMPANIES;

export const CompaniesPage: React.FC = () => {
  const navigate = useNavigate();
  const searchId = useId();
  const sortId = useId();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'readiness' | 'difficulty' | 'name'>('readiness');
  const [activePrepModal, setActivePrepModal] = useState<CompanyInfo | null>(null);

  const filteredCompanies = useMemo(() => {
    return COMPANIES_DATA.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.commonTopics.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchTier = selectedTier === 'All' || c.tier === selectedTier;
      return matchSearch && matchTier;
    }).sort((a, b) => {
      if (sortBy === 'readiness') return b.readiness - a.readiness;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.difficulty.localeCompare(b.difficulty);
    });
  }, [searchQuery, selectedTier, sortBy]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-violet-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400 shrink-0" aria-hidden="true">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Company Placement Analyzer</h1>
              <Badge variant="ai" size="sm" dot>
                Target Benchmarking
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Deep dive into hiring patterns, difficulty benchmarks, and personalized preparation readiness across 9 tier-1 & top recruiter drives (measures verified skill alignment, not hiring probabilities).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-[#14141D] border border-[#242432] text-xs text-[#8E8EA0] flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Avg Readiness: <strong className="text-white font-mono">81.7%</strong></span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#0E0E14] border border-[#20202A]">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search company, role or topic
          </label>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#636375]" aria-hidden="true" />
          <input
            id={searchId}
            type="text"
            placeholder="Search company, role or topic (e.g. Google, Trees, SDE)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#14141C] border border-[#242430] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-[#636375] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500 transition-colors"
          />
        </div>

        {/* Tier filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="group" aria-label="Filter companies by tier">
          {['All', 'Tier-1 Product', 'High Growth', 'Enterprise'].map((tier) => {
            const isSelected = selectedTier === tier;
            return (
              <button
                key={tier}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedTier(tier)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none ${
                  isSelected
                    ? 'bg-primary-500/20 text-primary-300 border border-primary-500/40'
                    : 'text-[#8E8EA0] hover:text-white hover:bg-[#161620]'
                }`}
              >
                {tier}
              </button>
            );
          })}
        </div>

        {/* Sort */}
        <div>
          <label htmlFor={sortId} className="sr-only">
            Sort companies
          </label>
          <select
            id={sortId}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#14141C] border border-[#242430] text-xs text-[#A0A0B2] rounded-lg px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
          >
            <option value="readiness">Sort by: Readiness</option>
            <option value="name">Sort by: Name</option>
            <option value="difficulty">Sort by: Difficulty</option>
          </select>
        </div>
      </div>

      {/* Company Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="feed" aria-label="Companies list">
        {filteredCompanies.map((company) => {
          const readinessColor =
            company.readiness >= 85
              ? 'text-emerald-400'
              : company.readiness >= 75
              ? 'text-primary-400'
              : 'text-amber-400';

          return (
            <article
              key={company.id}
              className="p-5 rounded-2xl bg-[#0F0F14] border border-[#20202C] hover:border-[#2F2F40] transition-all duration-200 flex flex-col justify-between group relative overflow-hidden shadow-lg"
            >
              <div>
                {/* Top card header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${company.logoBg} border flex items-center justify-center font-bold text-base shadow-sm shrink-0`}
                      aria-hidden="true"
                    >
                      {company.logoLetter}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-white tracking-tight group-hover:text-primary-300 transition-colors">
                          {company.name}
                        </h2>
                        <Badge
                          variant={
                            company.tier === 'Tier-1 Product'
                              ? 'primary'
                              : company.tier === 'High Growth'
                              ? 'ai'
                              : 'default'
                          }
                          size="sm"
                        >
                          {company.tier}
                        </Badge>
                      </div>
                      <span className="text-xs text-[#8E8EA0] block">{company.role}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
                      company.difficulty === 'Hard'
                        ? 'text-rose-400 bg-rose-500/10 border-rose-500/30'
                        : company.difficulty === 'Medium'
                        ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
                        : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                    }`}
                  >
                    Difficulty: {company.difficulty}
                  </span>
                </div>

                {/* Preparation Readiness Indicator */}
                <div className="mt-4 p-3 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#8E8EA0] flex items-center gap-1.5 font-medium">
                      <Target className="w-3.5 h-3.5 text-primary-400" aria-hidden="true" />
                      Preparation Readiness
                    </span>
                    <span className={`font-mono font-bold text-sm ${readinessColor}`}>
                      {company.readiness}%
                    </span>
                  </div>
                  <ProgressBar
                    value={company.readiness}
                    variant={company.readiness >= 85 ? 'success' : company.readiness >= 75 ? 'primary' : 'warning'}
                    size="sm"
                    label={`${company.name} readiness score: ${company.readiness}%`}
                  />
                </div>

                {/* 4 Skill Metric Breakdown Bars */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  <div className="p-2 rounded-lg bg-[#111118] border border-[#1E1E28]">
                    <div className="flex justify-between text-[11px] text-[#8E8EA0] mb-1">
                      <span>Aptitude</span>
                      <span className="font-mono text-white font-semibold">{company.aptitude}%</span>
                    </div>
                    <div
                      className="w-full bg-[#1B1B26] h-1.5 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={company.aptitude}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${company.name} Aptitude readiness: ${company.aptitude}%`}
                    >
                      <div className="bg-primary-500 h-full rounded-full" style={{ width: `${company.aptitude}%` }} />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#111118] border border-[#1E1E28]">
                    <div className="flex justify-between text-[11px] text-[#8E8EA0] mb-1">
                      <span>Coding</span>
                      <span className="font-mono text-white font-semibold">{company.coding}%</span>
                    </div>
                    <div
                      className="w-full bg-[#1B1B26] h-1.5 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={company.coding}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${company.name} Coding readiness: ${company.coding}%`}
                    >
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${company.coding}%` }} />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#111118] border border-[#1E1E28]">
                    <div className="flex justify-between text-[11px] text-[#8E8EA0] mb-1">
                      <span>Interview</span>
                      <span className="font-mono text-white font-semibold">{company.interview}%</span>
                    </div>
                    <div
                      className="w-full bg-[#1B1B26] h-1.5 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={company.interview}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${company.name} Interview readiness: ${company.interview}%`}
                    >
                      <div className="bg-purple-500 h-full rounded-full" style={{ width: `${company.interview}%` }} />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#111118] border border-[#1E1E28]">
                    <div className="flex justify-between text-[11px] text-[#8E8EA0] mb-1">
                      <span>Resume</span>
                      <span className="font-mono text-white font-semibold">{company.resume}%</span>
                    </div>
                    <div
                      className="w-full bg-[#1B1B26] h-1.5 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={company.resume}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${company.name} Resume match: ${company.resume}%`}
                    >
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: `${company.resume}%` }} />
                    </div>
                  </div>
                </div>

                {/* Common Topics */}
                <div className="mt-3.5">
                  <span className="text-[10px] uppercase font-mono text-[#636375] tracking-wider block mb-1.5">
                    Common Topics
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {company.commonTopics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-0.5 rounded bg-[#161622] text-[#B0B0C8] text-[10px] font-mono border border-[#242436]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Interview Pattern */}
                <div className="mt-3">
                  <span className="text-[10px] uppercase font-mono text-[#636375] tracking-wider block mb-1.5">
                    Interview Pattern
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {company.interviewPattern.map((pattern) => (
                      <span
                        key={pattern}
                        className="inline-flex items-center gap-1 text-[11px] text-[#A0A0B8] bg-[#121218] px-2 py-0.5 rounded border border-[#20202C]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-400" aria-hidden="true" />
                        {pattern}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom CTA */}
              <div className="mt-5 pt-3.5 border-t border-[#1F1F2C] flex items-center justify-between gap-2">
                <div className="text-[11px] text-[#717188]">
                  <span>Package: </span>
                  <span className="text-white font-semibold">{company.avgPackage}</span>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  aria-label={`Start preparation sprint for ${company.name}`}
                  onClick={() => setActivePrepModal(company)}
                  leftIcon={<ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />}
                >
                  Start Company Prep
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Company Prep Detailed Modal */}
      <Modal
        isOpen={!!activePrepModal}
        onClose={() => setActivePrepModal(null)}
        title={activePrepModal ? `${activePrepModal.name} Placement Sprint` : 'Company Preparation'}
        size="lg"
      >
        {activePrepModal && (
          <div className="space-y-5">
            {/* Modal Header details */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-[#20202E]">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activePrepModal.logoBg} border flex items-center justify-center font-bold text-lg shrink-0`}
                aria-hidden="true"
              >
                {activePrepModal.logoLetter}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-bold text-white">{activePrepModal.name}</h3>
                  <Badge variant="primary" size="sm">
                    {activePrepModal.difficulty} Difficulty
                  </Badge>
                </div>
                <p className="text-xs text-[#8E8EA0] mt-0.5">
                  Role: <strong className="text-white">{activePrepModal.role}</strong> • Expected Package: {activePrepModal.avgPackage}
                </p>
              </div>
            </div>

            {/* Readiness Summary Banner */}
            <div className="p-4 rounded-xl bg-[#161622] border border-[#2A2A3E] flex items-center justify-between">
              <div>
                <span className="text-xs text-[#8E8EA0] block">Target Readiness Status</span>
                <span className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
                  <span className="text-emerald-400">{activePrepModal.readiness}%</span>
                  <span className="text-xs font-normal text-[#8E8EA0]">
                    (Estimated +12% improvement after completing sprint)
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                  Active Syllabus
                </span>
              </div>
            </div>

            {/* Step-by-step Rounds Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-mono text-[#8E8EA0] tracking-wider">
                Recruitment Round Roadmap
              </h4>

              <div className="p-3.5 rounded-xl bg-[#0D0D14] border border-[#1E1E2A] flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold shrink-0" aria-hidden="true">
                  R1
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Online Assessment (OA)</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Aptitude: {activePrepModal.aptitude}% ready</span>
                  </div>
                  <p className="text-[11px] text-[#8E8EA0] mt-0.5">
                    90 minutes • 2 DSA Problems (Medium-Hard) + Core CS MCQ Quiz.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D0D14] border border-[#1E1E2A] flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold shrink-0" aria-hidden="true">
                  R2
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Technical Coding & System Drill</span>
                    <span className="text-[10px] text-primary-400 font-mono">Coding: {activePrepModal.coding}% ready</span>
                  </div>
                  <p className="text-[11px] text-[#8E8EA0] mt-0.5">
                    Focus on {activePrepModal.commonTopics.slice(0, 3).join(', ')}. Live Google Meet / Chime coding.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D0D14] border border-[#1E1E2A] flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center text-xs font-bold shrink-0" aria-hidden="true">
                  R3
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Behavioral & Bar Raiser</span>
                    <span className="text-[10px] text-teal-400 font-mono">Interview: {activePrepModal.interview}% ready</span>
                  </div>
                  <p className="text-[11px] text-[#8E8EA0] mt-0.5">
                    STAR format inquiries on conflict resolution, architecture decisions, and ownership.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#20202E]">
              <div className="text-xs text-[#8E8EA0]">
                Season: <strong className="text-white">{activePrepModal.hiringSeason}</strong>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 sm:flex-none"
                  onClick={() => {
                    setActivePrepModal(null);
                    navigate('/app/practice/coding');
                  }}
                  leftIcon={<Code className="w-4 h-4" />}
                >
                  Solve {activePrepModal.name} Problems
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1 sm:flex-none"
                  onClick={() => {
                    setActivePrepModal(null);
                    navigate('/app/practice/interview');
                  }}
                  leftIcon={<Video className="w-4 h-4" />}
                >
                  Mock Interview
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CompaniesPage;
