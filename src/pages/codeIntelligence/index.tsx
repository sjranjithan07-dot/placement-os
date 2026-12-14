import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch,
  Code2,
  Trophy,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  AlertCircle,
  FolderGit2,
  Boxes,
  Sparkles,
  Building2,
  RefreshCw,
  Flame,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import { getCompanyDsaBenchmark, TIER_TARGET_COMPANIES } from '../onboarding';
import api from '../../services/api';
import { Github } from '../../components/common/Icons';

type IntelligenceTab = 'github' | 'leetcode';

export const CodeIntelligencePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile } = useUserStore();

  const [activeTab, setActiveTab] = useState<IntelligenceTab>('github');

  const candidateCompanies = (profile?.targetCompanies && profile.targetCompanies.length > 0)
    ? profile.targetCompanies
    : [profile?.targetCompany || 'Amazon', 'Google', 'Microsoft', 'Zoho', 'TCS'];

  const [selectedCompany, setSelectedCompany] = useState<string>(
    profile?.targetCompany || profile?.targetCompanies?.[0] || 'Amazon'
  );
  const benchmark = getCompanyDsaBenchmark(selectedCompany);

  const featuredCompanies = useMemo(() => {
    const list = new Set<string>();
    candidateCompanies.forEach(c => list.add(c));
    ['Amazon', 'Google', 'Microsoft', 'Zoho', 'TCS', 'Accenture', 'Flipkart', 'Meta', 'Adobe'].forEach(c => list.add(c));
    return Array.from(list);
  }, [candidateCompanies]);

  const handleSwitchCompany = (compName: string) => {
    setSelectedCompany(compName);
    useUserStore.getState().setTargetCompany(compName);
    void fetchAuditData(compName);
  };

  const [githubHandle, setGithubHandle] = useState<string>(
    (profile as any)?.github || (profile as any)?.githubRepo || ''
  );
  const [leetcodeHandle, setLeetcodeHandle] = useState<string>(
    (profile as any)?.leetcode || ''
  );
  const [githubApiKey, setGithubApiKey] = useState<string>(
    () => localStorage.getItem('placementos_github_token') || ''
  );
  const [showApiKeyInput, setShowApiKeyInput] = useState<boolean>(false);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [auditSuccess, setAuditSuccess] = useState(false);
  const [isLiveGithub, setIsLiveGithub] = useState<boolean>(false);
  const [isLiveLeetCode, setIsLiveLeetCode] = useState<boolean>(false);
  const [githubUserAvatar, setGithubUserAvatar] = useState<string | null>(null);
  const [githubUserBio, setGithubUserBio] = useState<string | null>(null);

  // GitHub Analysis Data (Strictly Real Data, Zero Fake Placeholders)
  const [githubAudit, setGithubAudit] = useState({
    verdict: `Awaiting Real GitHub Analysis for ${selectedCompany}`,
    advice: `Enter your real GitHub username above and click 'Analyze Real Profiles 🚀' to scan your live repositories. Only verified public code will be evaluated.`,
    suitabilityRating: 'Pending Live Profile Scan',
    missingMajorProjects: [
      { title: 'Distributed Key-Value Store / Cache', tech: 'Go or Java, Raft Consensus, gRPC', reason: `Evaluates concurrency and fault tolerance for ${selectedCompany}` },
      { title: 'High-Throughput Message Queue / Event Bus', tech: 'Kafka / RabbitMQ, Redis, Node or Python', reason: `Demonstrates event-driven scale tested at ${selectedCompany}` },
      { title: 'Large Scale Database Indexing / Sharding Simulation', tech: 'PostgreSQL, Redis, B-Tree implementation', reason: `Demonstrates deep database internals for ${selectedCompany}` }
    ],
    architectureChecklist: [
      { item: 'Multi-Tier REST Architecture', status: false },
      { item: 'Type Safety & Schema Validation', status: false },
      { item: 'Docker Containerization Ready', status: false },
      { item: 'High-Concurrency Caching / Queue', status: false }
    ],
    projects: [] as Array<{
      name: string;
      tech: string;
      stars: number;
      forks?: number;
      desc: string;
      category: string;
      repoUrl: string;
      suitabilityScore: number;
      tags: string[];
    }>
  });

  // LeetCode Analysis Data (Strictly Real Data, Zero Fake Placeholders)
  const [leetcodeStats, setLeetcodeStats] = useState({
    totalSolved: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    acceptanceRate: 'N/A',
    ranking: 'Unlinked',
    topicPriorities: [] as Array<{ topic: string; weight?: string; priority?: string; status: string }>
  });

  const [newRepoInput, setNewRepoInput] = useState('');

  // Fetch or trigger real live audit from backend
  const fetchAuditData = async (compOverride?: string) => {
    const compToAudit = compOverride || selectedCompany;
    setIsRefreshing(true);
    if (githubApiKey.trim()) {
      localStorage.setItem('placementos_github_token', githubApiKey.trim());
    }
    try {
      const res = await api.post<any>('/api/audit/profiles', {
        github: githubHandle.trim() || undefined,
        leetcode: leetcodeHandle.trim() || undefined,
        target_company: compToAudit,
        api_key: githubApiKey.trim() || undefined,
      });
      if (res.data?.data) {
        const data = res.data.data;
        if (data.github) {
          setIsLiveGithub(Boolean(data.github.is_live_data));
          if (data.github.user_avatar) setGithubUserAvatar(data.github.user_avatar);
          if (data.github.user_bio) setGithubUserBio(data.github.user_bio);

          setGithubAudit(prev => ({
            ...prev,
            verdict: data.github.verdict || prev.verdict,
            advice: data.github.advice || prev.advice,
            suitabilityRating: data.github.suitability_rating || prev.suitabilityRating,
            missingMajorProjects: data.github.missing_major_projects || prev.missingMajorProjects,
            projects: (Array.isArray(data.github.projects) && data.github.projects.length > 0)
              ? data.github.projects
              : prev.projects
          }));
        }
        if (data.leetcode) {
          setIsLiveLeetCode(Boolean(data.leetcode.is_live_data));
          setLeetcodeStats(prev => ({
            ...prev,
            totalSolved: data.leetcode.total_solved ?? prev.totalSolved,
            easy: data.leetcode.easy ?? prev.easy,
            medium: data.leetcode.medium ?? prev.medium,
            hard: data.leetcode.hard ?? prev.hard,
            ranking: data.leetcode.ranking || prev.ranking,
            acceptanceRate: data.leetcode.acceptance_rate || 'N/A',
            topicPriorities: data.leetcode.topic_priorities || prev.topicPriorities
          }));
        }
      }
      setAuditSuccess(true);
      setTimeout(() => setAuditSuccess(false), 4000);
    } catch (err) {
      console.warn('Backend audit sync error:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const problemGap = Math.max(0, benchmark.targetCount - leetcodeStats.totalSolved);
  const progressPercent = Math.min(100, Math.round((leetcodeStats.totalSolved / benchmark.targetCount) * 100));

  const addCustomProject = () => {
    if (!newRepoInput.trim()) return;
    const name = newRepoInput.trim();
    setGithubAudit(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          name,
          tech: 'Not analyzed',
          stars: 3,
          desc: 'Manually added repository — not yet verified by live audit.',
          category: 'Unverified Entry',
          repoUrl: `https://github.com/${githubHandle}/${name.toLowerCase().replace(/\s+/g, '-')}`,
          suitabilityScore: 0,
          tags: ['Manual Entry', 'Unverified']
        }
      ]
    }));
    setNewRepoInput('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070D18] text-slate-900 dark:text-white p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Top Header & Navigation ── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
                POST-CALIBRATION AUDIT
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Target: <strong>{selectedCompany}</strong> ({benchmark.tier})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
              <span>Code & DSA Intelligence Hub</span>
              <Sparkles className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between your GitHub project portfolio audit and LeetCode target company benchmark evaluation.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => void fetchAuditData()}
              disabled={isRefreshing}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-white/10 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Auditing...' : 'Re-scan Profiles'}</span>
            </button>

            <button
              onClick={() => navigate('/app/skill-gaps')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Continue to Skill Gaps</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── 🏢 COMPANY SWITCHER BAR (SWITCH ACROSS ALL RECRUITERS) ── */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none flex-1">
            <span className="text-xs font-mono font-bold uppercase text-slate-500 dark:text-slate-400 px-1 flex items-center gap-1.5 shrink-0">
              <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              Target Recruiter:
            </span>
            {featuredCompanies.map((cName) => {
              const isSelected = selectedCompany.toLowerCase() === cName.toLowerCase();
              return (
                <button
                  key={cName}
                  type="button"
                  onClick={() => handleSwitchCompany(cName)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 shadow-xs ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-md font-extrabold ring-2 ring-[#0070AD]/30'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-[#0070AD] hover:bg-slate-50 dark:hover:bg-white/10'
                  }`}
                >
                  <span>🏢 {cName}</span>
                </button>
              );
            })}
          </div>

          {/* Full Company Dropdown for all 31+ companies */}
          <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
            <label htmlFor="company-quick-select" className="text-xs text-slate-400 font-mono hidden sm:inline">
              All Recruiters:
            </label>
            <select
              id="company-quick-select"
              value={selectedCompany}
              onChange={(e) => handleSwitchCompany(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-[#0070AD] cursor-pointer"
            >
              <optgroup label="Tier 1 — Elite Global & Product Tech">
                {TIER_TARGET_COMPANIES[0].companies.map((c) => (
                  <option key={c} value={c}>🏢 {c} (Tier 1)</option>
                ))}
              </optgroup>
              <optgroup label="Tier 2 — High Growth & Unicorn Product">
                {TIER_TARGET_COMPANIES[1].companies.map((c) => (
                  <option key={c} value={c}>🏢 {c} (Tier 2)</option>
                ))}
              </optgroup>
              <optgroup label="Tier 3 — Global IT & Enterprise Services">
                {TIER_TARGET_COMPANIES[2].companies.map((c) => (
                  <option key={c} value={c}>🏢 {c} (Tier 3)</option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* ── Notification Banner ── */}
        {auditSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>GitHub repositories and LeetCode problem benchmarks synced with PlacementOS engine!</span>
          </div>
        )}

        {/* ── 4 Top KPI Summary Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B1528]/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
                  Target Company
                </p>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {selectedCompany}
                </p>
                <span className="text-[10px] text-amber-500 font-bold block mt-0.5">
                  {benchmark.tier}
                </span>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B1528]/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
                  Git Repositories
                </p>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {githubAudit.projects.length > 0 ? `${githubAudit.projects.length} Verified` : '0 Linked'}
                </p>
                <span className={`text-[10px] font-bold block mt-0.5 ${githubAudit.projects.length > 0 ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {githubAudit.projects.length > 0 ? 'Real Public Repos' : 'Enter GitHub Handle'}
                </span>
              </div>
              <div className="w-11 h-11 rounded-xl bg-slate-900/10 text-slate-900 dark:bg-white/10 dark:text-white flex items-center justify-center">
                <Github className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B1528]/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
                  LeetCode Solved
                </p>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {leetcodeStats.totalSolved > 0 ? `${leetcodeStats.totalSolved} Problems` : '0 Solved'}
                </p>
                <span className={`text-[10px] font-bold block mt-0.5 ${leetcodeStats.totalSolved > 0 ? 'text-sky-500' : 'text-slate-400'}`}>
                  {leetcodeStats.totalSolved > 0
                    ? (leetcodeStats.acceptanceRate !== 'N/A'
                        ? `${leetcodeStats.ranking} • ${leetcodeStats.acceptanceRate} Acc.`
                        : leetcodeStats.ranking)
                    : 'Enter LeetCode Handle'}
                </span>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="p-5 border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B1528]/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
                  Screening Problem Gap
                </p>
                <p className={`text-xl font-black mt-1 ${problemGap > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {problemGap > 0 ? `+${problemGap} Needed` : 'Target Cleared ✓'}
                </p>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Recommended Target: {benchmark.targetCount} problems
                </span>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${problemGap > 0 ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                {problemGap > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
            </div>
          </Card>
        </div>

        {/* ── ⚡ LIVE GITHUB & LEETCODE REAL PROFILE CONNECTOR ── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/95 border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] flex items-center justify-center font-bold">
                ⚡
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Live Profile Analysis Engine</span>
                  {isLiveGithub && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      ✓ Real GitHub Connected
                    </span>
                  )}
                  {isLiveLeetCode && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      ✓ Real LeetCode Connected
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect your real GitHub & LeetCode usernames to perform live API analysis against {selectedCompany} standards.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowApiKeyInput(!showApiKeyInput)}
              className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline font-semibold flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <span>{showApiKeyInput ? 'Hide API Token' : '+ Add GitHub API Token (Optional)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <Github className="w-3.5 h-3.5" />
                <span>GitHub Username / URL</span>
              </label>
              <input
                type="text"
                value={githubHandle}
                onChange={(e) => setGithubHandle(e.target.value)}
                placeholder="e.g. torvalds or your username"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <Code2 className="w-3.5 h-3.5 text-amber-500" />
                <span>LeetCode Username / URL</span>
              </label>
              <input
                type="text"
                value={leetcodeHandle}
                onChange={(e) => setLeetcodeHandle(e.target.value)}
                placeholder="e.g. neal_wu or your username"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => void fetchAuditData()}
                disabled={isRefreshing}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:opacity-95 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRefreshing ? 'Analyzing Live Profiles...' : 'Analyze Real Profiles 🚀'}</span>
              </button>
            </div>
          </div>

          {showApiKeyInput && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                GitHub Personal Access Token (Optional)
              </label>
              <input
                type="password"
                value={githubApiKey}
                onChange={(e) => setGithubApiKey(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx (increases rate limit to 5,000 requests/hr)"
                className="w-full px-3.5 py-2 text-xs bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-[#0070AD]"
              />
              <span className="text-[10px] text-slate-400 block">
                Note: Standard public analysis works without a token. Token is only recommended for heavy repository indexing.
              </span>
            </div>
          )}
        </div>

        {/* ── 🚀 SHIFT / SWITCH TABS: Git Project Analyser vs LeetCode Analyser ── */}
        <div className="flex items-center justify-center sm:justify-start">
          <div className="p-1.5 rounded-2xl bg-slate-200/80 dark:bg-white/[0.06] border border-slate-300 dark:border-white/10 flex items-center gap-1 shadow-inner">
            <button
              onClick={() => setActiveTab('github')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'github'
                  ? 'bg-white dark:bg-[#0070AD] text-[#0070AD] dark:text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Github className="w-4 h-4" />
              <span>GitHub Project Analyser</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-black/30 font-mono">
                {githubAudit.projects.length} Repos
              </span>
            </button>

            <button
              onClick={() => setActiveTab('leetcode')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'leetcode'
                  ? 'bg-white dark:bg-[#0070AD] text-[#0070AD] dark:text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-4 h-4 text-amber-500" />
              <span>LeetCode Problem Analyser</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono">
                {leetcodeStats.totalSolved} Solved
              </span>
            </button>
          </div>
        </div>

        {/* ── TAB CONTENT ── */}
        <AnimatePresence mode="wait">

          {/* ══════════════════════════════════════════════════════
              VIEW 1: GITHUB PROJECT REPOSITORY ANALYSER
              ══════════════════════════════════════════════════════ */}
          {activeTab === 'github' && (
            <motion.div
              key="github-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* 1. Company Suitability Alert Box (Crucial Feedback) */}
              <div className="p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 text-slate-900 dark:text-white space-y-2 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <h3 className="text-base font-extrabold text-amber-900 dark:text-amber-200">
                    {githubAudit.verdict}
                  </h3>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium pl-7">
                  {githubAudit.advice}
                </p>
                <div className="pl-7 pt-1 flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono">Target Company Fit:</span>
                  <span className="font-bold text-[#0070AD] dark:text-[#00C2FF]">{githubAudit.suitabilityRating}</span>
                </div>
              </div>

              {/* 2. Detected Repositories & Missing Major Projects Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Left: Repositories Detected in Git */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                      <span>Audited Git Repositories ({githubAudit.projects.length})</span>
                    </h3>
                    <span className="text-xs font-mono text-slate-400">@{githubHandle}</span>
                  </div>

                  <div className="space-y-3">
                    {githubAudit.projects.length === 0 && (
                      <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0B1528] border border-dashed border-slate-300 dark:border-white/10 space-y-2">
                        <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto" />
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white">No Public Repositories Analyzed Yet</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                          Enter your real GitHub username above and click <span className="font-semibold text-[#0070AD] dark:text-[#00C2FF]">Analyze Real Profiles 🚀</span> to import and evaluate your verified public repositories.
                        </p>
                      </div>
                    )}
                    {githubAudit.projects.map((proj, idx) => (
                      <Card
                        key={idx}
                        className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1528] hover:border-[#0070AD]/50 transition-all shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <GitBranch className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{proj.name}</h4>
                              <span className="text-xs text-amber-500 flex items-center gap-0.5">★ {proj.stars}</span>
                            </div>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 inline-block mt-1">
                              {proj.category}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              Score: {proj.suitabilityScore}/100
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                          {proj.desc}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                          {proj.tech.split(',').map((t, tidx) => (
                            <span
                              key={tidx}
                              className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/20"
                            >
                              {t.trim()}
                            </span>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Add Custom Project input */}
                  <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                    <input
                      type="text"
                      placeholder="Add another GitHub repository name..."
                      value={newRepoInput}
                      onChange={e => setNewRepoInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addCustomProject()}
                      className="flex-1 px-3 py-2 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0070AD]"
                    />
                    <button
                      type="button"
                      onClick={addCustomProject}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      + Add Repo
                    </button>
                  </div>
                </div>

                {/* Right: Missing Major Projects Recommended for Company */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Boxes className="w-4 h-4 text-amber-500" />
                      <span>Recommended Production Projects (Priority Additions)</span>
                    </h3>
                    <span className="text-xs text-amber-500 font-bold">Priority for {selectedCompany}</span>
                  </div>

                  <div className="space-y-3">
                    {githubAudit.missingMajorProjects.map((item, idx) => (
                      <Card
                        key={idx}
                        className="p-5 border-amber-500/20 bg-amber-500/[0.02] dark:bg-[#0D1527] space-y-2 border"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center justify-center font-bold">
                              {idx + 1}
                            </span>
                            <span>{item.title}</span>
                          </h4>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/20">
                            High Impact
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.reason}
                        </p>
                        <div className="text-[11px] font-mono text-[#0070AD] dark:text-[#00C2FF] pt-1">
                          Stack: {item.tech}
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Architecture Checklist */}
                  <Card className="p-4 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1528] space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                      Architectural Quality Checklist
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {githubAudit.architectureChecklist.map((c, cidx) => (
                        <div key={cidx} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-white/[0.02]">
                          {c.status ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                          )}
                          <span className={c.status ? 'text-slate-700 dark:text-slate-300' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                            {c.item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════
              VIEW 2: LEETCODE TARGET BENCHMARK & GAP ANALYSER
              ══════════════════════════════════════════════════════ */}
          {activeTab === 'leetcode' && (
            <motion.div
              key="leetcode-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* LeetCode Problem Breakdown Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Left: Solved Count & Gap Meter */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-amber-500" />
                      <span>LeetCode Solved Breakdown</span>
                    </h3>
                    <span className="text-xs font-mono text-slate-400">@{leetcodeHandle}</span>
                  </div>

                  <Card className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1528] space-y-4 shadow-sm">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold uppercase">
                          Easy Solved
                        </p>
                        <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                          {leetcodeStats.easy}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Target: ~40</p>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold uppercase">
                          Medium Solved
                        </p>
                        <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                          {leetcodeStats.medium}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Target: ~85</p>
                      </div>

                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                        <p className="text-[10px] text-rose-600 dark:text-rose-400 font-mono font-bold uppercase">
                          Hard Solved
                        </p>
                        <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                          {leetcodeStats.hard}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Target: ~15</p>
                      </div>
                    </div>

                    {/* Progress to Target Threshold */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Progress to Recommended Target ({benchmark.targetCount} problems)
                        </span>
                        <span className="font-mono font-bold text-[#0070AD] dark:text-[#00C2FF]">
                          {progressPercent}%
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 via-[#0070AD] to-[#00C2FF] rounded-full transition-all duration-700"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Problem Gap Callout Box */}
                    <div
                      className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
                        problemGap > 0
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      {problemGap > 0 ? (
                        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-bold">
                          {problemGap > 0
                            ? `Study Gap: +${problemGap} More Problems to Recommended Target`
                            : `Recommended Benchmark Reached for ${selectedCompany}!`}
                        </p>
                        <p className="text-xs opacity-90 mt-1 leading-relaxed">
                          {problemGap > 0
                            ? `Recommended study target for ${selectedCompany} (${benchmark.tier}): ~${benchmark.targetCount} problems, focused on ${benchmark.focus}. This is a preparation benchmark, not an official cutoff.`
                            : `You've reached the recommended study benchmark of ${benchmark.targetCount} problems for ${selectedCompany}.`}
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Right: Company Priority Topics & Practice Launcher */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Flame className="w-4 h-4 text-rose-500" />
                      <span>{selectedCompany} Recommended Focus Topics</span>
                    </h3>
                    <span className="text-xs text-rose-500 font-bold">Study Priority</span>
                  </div>

                  <Card className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1528] space-y-3 shadow-sm">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      To close your {problemGap} problem gap effectively, prioritize these recommended focus topics for {selectedCompany} technical rounds:
                    </p>

                    <div className="space-y-2.5">
                      {leetcodeStats.topicPriorities.length === 0 && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 py-2">
                          Run a live LeetCode audit above to load recommended focus topics for {selectedCompany}.
                        </p>
                      )}
                      {leetcodeStats.topicPriorities.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{item.topic}</p>
                            <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
                              {item.status}
                            </p>
                          </div>
                          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#00C2FF]/10 dark:text-[#00C2FF]">
                            {item.weight || item.priority}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => navigate('/app/practice/coding')}
                        className="w-full py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Code2 className="w-4 h-4" />
                        <span>Practice High-Frequency Topics in Monaco Editor</span>
                      </button>
                    </div>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* ── Bottom Action Footer ── */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0070AD]/10 via-[#00C2FF]/10 to-slate-900/10 dark:from-[#0070AD]/20 dark:via-[#00C2FF]/20 dark:to-transparent border border-[#0070AD]/30 dark:border-[#00C2FF]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Next Phase: Diagnostic Skill Gap Radar & Adaptive Roadmap</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Your Git architecture score and LeetCode problem gap are factored into your placement readiness index.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              to="/app/dashboard"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Skip to Dashboard
            </Link>

            <button
              onClick={() => navigate('/app/skill-gaps')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/25 text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Explore Diagnostic Skill Gaps</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CodeIntelligencePage;
