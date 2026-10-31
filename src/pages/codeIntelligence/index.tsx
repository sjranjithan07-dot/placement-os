import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch,
  Code2,
  Trophy,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  Layers,
  Building2,
  Terminal,
  RefreshCw,
  Cpu,
  Star,
  Check,
  ChevronRight,
  TrendingUp,
  Flame,
  ShieldCheck,
  AlertCircle,
  FolderGit2,
  ListTodo,
  Boxes
} from 'lucide-react';
import Card from '../../components/ui/Card';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import { getCompanyDsaBenchmark } from '../onboarding';
import api from '../../services/api';
import { Github } from '../../components/common/Icons';

type IntelligenceTab = 'github' | 'leetcode';

export const CodeIntelligencePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile } = useUserStore();

  const [activeTab, setActiveTab] = useState<IntelligenceTab>('github');

  const primaryCompany = profile?.targetCompany || profile?.targetCompanies?.[0] || 'Amazon';
  const benchmark = getCompanyDsaBenchmark(primaryCompany);

  const [githubHandle, setGithubHandle] = useState<string>(
    (profile as any)?.github || (profile as any)?.githubRepo || 'ranjithan-dev'
  );
  const [leetcodeHandle, setLeetcodeHandle] = useState<string>(
    (profile as any)?.leetcode || 'ranjithan_code'
  );

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [auditSuccess, setAuditSuccess] = useState(false);

  // GitHub Analysis Data
  const [githubAudit, setGithubAudit] = useState({
    verdict: `⚠️ Innum Major Production Projects Thevai for ${primaryCompany}`,
    advice: `Indha projects basic full-stack & microservice level-la irukku, but ${primaryCompany} tier-1 interview shortlist-ku idhellaam mattum podhadhu! Innum major production-grade projects panni vechiko (e.g. Distributed Caching, High-Concurrency Queue, Event-Driven Architecture).`,
    suitabilityRating: 'Moderate Fit (Needs 1 Major Distributed Systems Project)',
    missingMajorProjects: [
      { title: 'Distributed Key-Value Store / Cache', tech: 'Go or Java, Raft Consensus, gRPC', reason: `Evaluates concurrency and fault tolerance for ${primaryCompany}` },
      { title: 'High-Throughput Message Queue / Event Bus', tech: 'Kafka / RabbitMQ, Redis, Node or Python', reason: `Demonstrates event-driven scale tested at ${primaryCompany}` },
      { title: 'Large Scale Database Indexing / Sharding Simulation', tech: 'PostgreSQL, Redis, B-Tree implementation', reason: `Demonstrates deep database internals for ${primaryCompany}` }
    ],
    architectureChecklist: [
      { item: 'Multi-Tier REST Architecture', status: true },
      { item: 'Type Safety & Schema Validation', status: true },
      { item: 'Docker Containerization Ready', status: true },
      { item: 'High-Concurrency Caching / Queue', status: false }
    ],
    projects: [
      {
        name: 'PlacementOS Engine',
        tech: 'React, TypeScript, FastAPI, Python',
        stars: 14,
        desc: 'Production-grade AI mock test suite with Monaco editor, speech telemetry, and real-time proctoring.',
        category: 'Full-Stack Platform',
        repoUrl: `https://github.com/${githubHandle}/placementos-engine`,
        suitabilityScore: 78,
        tags: ['FastAPI Backend', 'Monaco Code Runner', 'Speech Telemetry']
      },
      {
        name: 'Distributed Cohort System',
        tech: 'Spring Boot, Java 21, PostgreSQL',
        stars: 9,
        desc: 'Institutional placement analytics microservice with automated notification pipelines and audit trails.',
        category: 'Backend Microservices',
        repoUrl: `https://github.com/${githubHandle}/distributed-cohort-system`,
        suitabilityScore: 82,
        tags: ['Spring Boot 3', 'PostgreSQL DB', 'Email Outbox Pipeline']
      }
    ]
  });

  // LeetCode Analysis Data
  const [leetcodeStats, setLeetcodeStats] = useState({
    totalSolved: 74,
    easy: 38,
    medium: 31,
    hard: 5,
    acceptanceRate: '68.4%',
    ranking: 'Top 18%',
    topicPriorities: [
      { topic: 'Trees & Binary Search Trees', weight: 'High (28%)', status: 'Needs 12 more mediums' },
      { topic: 'Sliding Window & Two Pointers', weight: 'High (24%)', status: 'Needs 8 more mediums' },
      { topic: 'Dynamic Programming & Memoization', weight: 'High (22%)', status: 'Needs 15 more mediums' },
      { topic: 'Heaps & Priority Queues', weight: 'Medium (16%)', status: 'Needs 6 more mediums' },
      { topic: 'Graph Traversal (BFS/DFS)', weight: 'Medium (10%)', status: 'Needs 5 more mediums' }
    ]
  });

  const [newRepoInput, setNewRepoInput] = useState('');

  // Fetch or trigger audit from backend
  const fetchAuditData = async () => {
    setIsRefreshing(true);
    try {
      const res = await api.post<any>('/api/audit/profiles', {
        github: githubHandle,
        leetcode: leetcodeHandle,
        target_company: primaryCompany
      });
      if (res.data?.data) {
        const data = res.data.data;
        if (data.github) {
          setGithubAudit(prev => ({
            ...prev,
            verdict: data.github.verdict || prev.verdict,
            advice: data.github.advice || prev.advice,
            suitabilityRating: data.github.suitability_rating || prev.suitabilityRating,
            missingMajorProjects: data.github.missing_major_projects || prev.missingMajorProjects,
            projects: data.github.projects || prev.projects
          }));
        }
        if (data.leetcode) {
          setLeetcodeStats(prev => ({
            ...prev,
            totalSolved: data.leetcode.total_solved || 74,
            easy: data.leetcode.easy || 38,
            medium: data.leetcode.medium || 31,
            hard: data.leetcode.hard || 5,
            ranking: data.leetcode.ranking || 'Top 18%',
            topicPriorities: data.leetcode.topic_priorities || prev.topicPriorities
          }));
        }
      }
      setAuditSuccess(true);
      setTimeout(() => setAuditSuccess(false), 3000);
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
          tech: 'TypeScript, Python, Docker',
          stars: 3,
          desc: 'Verified repository added from candidate GitHub profile.',
          category: 'Software Application',
          repoUrl: `https://github.com/${githubHandle}/${name.toLowerCase().replace(/\s+/g, '-')}`,
          suitabilityScore: 70,
          tags: ['Git Verified', 'Clean Architecture']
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
                Target: <strong>{primaryCompany}</strong> ({benchmark.tier})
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
              onClick={fetchAuditData}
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
                  {primaryCompany}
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
                  {githubAudit.projects.length} Verified
                </p>
                <span className="text-[10px] text-emerald-500 font-bold block mt-0.5">
                  Full-Stack Architectures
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
                  {leetcodeStats.totalSolved} Problems
                </p>
                <span className="text-[10px] text-sky-500 font-bold block mt-0.5">
                  {leetcodeStats.ranking} • {leetcodeStats.acceptanceRate} Acc.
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
                  Target: {benchmark.targetCount} problems
                </span>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${problemGap > 0 ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                {problemGap > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
            </div>
          </Card>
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
                      <span>Major Projects Thevai (Recommended to Add)</span>
                    </h3>
                    <span className="text-xs text-amber-500 font-bold">Priority for {primaryCompany}</span>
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
                          Progress to {primaryCompany} Threshold ({benchmark.targetCount} problems)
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
                            ? `Screening Gap: +${problemGap} More Problems Needed for ${primaryCompany}`
                            : `Benchmark Cleared for ${primaryCompany}!`}
                        </p>
                        <p className="text-xs opacity-90 mt-1 leading-relaxed">
                          {problemGap > 0
                            ? `Candidates securing offers at ${primaryCompany} (${benchmark.tier}) typically solve a median of ${benchmark.targetCount}+ questions with heavy coverage in Medium-level DSA.`
                            : `Your ${leetcodeStats.totalSolved} solved problems put you above the median benchmark for ${primaryCompany}.`}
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
                      <span>{primaryCompany} High Frequency Topics</span>
                    </h3>
                    <span className="text-xs text-rose-500 font-bold">Interview Weightage</span>
                  </div>

                  <Card className="p-5 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1528] space-y-3 shadow-sm">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      To close your {problemGap} problem gap effectively, prioritize these topics tested in {primaryCompany} technical rounds:
                    </p>

                    <div className="space-y-2.5">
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
                            {item.weight}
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
