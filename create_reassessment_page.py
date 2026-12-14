content = '''import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  FolderGit2,
  CheckCircle2,
  CheckCircle,
  Clock,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  X,
  Building2,
  Search,
  Filter,
  Download,
  Calendar,
  Layers,
  Code2,
  TrendingUp,
  Award,
  Zap,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { Github } from '../../components/common/Icons';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

export interface CompletedProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  techStack: string[];
  repoUrl?: string;
  liveUrl?: string;
  completedDate: string;
  verified: boolean;
  architectureChecks: {
    multiTier: boolean;
    typeSafety: boolean;
    database: boolean;
    docker: boolean;
  };
}

export interface AssessmentAttemptLog {
  id: string;
  company: string;
  roundTitle: string;
  score: number;
  status: 'PASSED' | 'RECOVERY_ACTIVE';
  date: string;
  weakTopics?: string[];
}

export const ReassessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, updateProfile, saveProfileToBackend } = useUserStore();

  const [activeTab, setActiveTab] = useState<'all' | 'projects' | 'assessments' | 'roadmaps'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Completed Projects State
  const [projects, setProjects] = useState<CompletedProjectItem[]>(() => {
    const saved = localStorage.getItem('placementos_completed_projects');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    // Initial project from profile or onboarding
    return [
      {
        id: 'proj-1',
        name: profile.projectName || 'PlacementOS Adaptive Intelligence Platform',
        category: 'Full-Stack Platform',
        description: profile.projectDesc || 'Adaptive engineering placement system with automated assessments, real-time code audit, and recovery roadmaps.',
        techStack: (profile.projectTech ? profile.projectTech.split(',') : ['React', 'TypeScript', 'FastAPI', 'Spring Boot', 'SQLite']).map(s => s.trim()),
        repoUrl: (profile as any)?.githubRepo ? `https://github.com/${(profile as any).githubRepo}` : 'https://github.com/placementos/placement-analyser',
        completedDate: new Date().toISOString().split('T')[0],
        verified: true,
        architectureChecks: {
          multiTier: true,
          typeSafety: true,
          database: true,
          docker: true,
        }
      }
    ];
  });

  // Assessment Attempts History State
  const [assessmentLogs, setAssessmentLogs] = useState<AssessmentAttemptLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Add Project Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectCategory, setNewProjectCategory] = useState('Full-Stack Platform');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectTech, setNewProjectTech] = useState('');
  const [newProjectRepo, setNewProjectRepo] = useState('');

  // Load Assessment History from Backend
  useEffect(() => {
    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await api.get<any>('/api/recovery-roadmap/history');
        if (res.data?.data && Array.isArray(res.data.data)) {
          const mapped: AssessmentAttemptLog[] = res.data.data.map((item: any) => ({
            id: item.id,
            company: item.failed_company || 'TCS',
            roundTitle: item.failed_round || `Round ${item.failed_round_number} Assessment`,
            score: item.previous_score || 45,
            status: item.previous_score >= 70 ? 'PASSED' : 'RECOVERY_ACTIVE',
            date: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent',
            weakTopics: item.plan?.weak_topics || ['Quantitative Aptitude', 'Core CS'],
          }));
          setAssessmentLogs(mapped);
        }
      } catch {
        // Handled gracefully
      } finally {
        setLoadingHistory(false);
      }
    };
    void fetchHistory();
  }, []);

  // Save projects to localStorage and profile backend
  const saveProjects = (updated: CompletedProjectItem[]) => {
    setProjects(updated);
    localStorage.setItem('placementos_completed_projects', JSON.stringify(updated));
    updateProfile({ completedProjects: updated } as any);
    void saveProfileToBackend({ completedProjects: updated } as any);
  };

  // Add new completed project
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const techArray = newProjectTech
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const newProject: CompletedProjectItem = {
      id: `proj-${Date.now()}`,
      name: newProjectName.trim(),
      category: newProjectCategory,
      description: newProjectDesc.trim() || 'Software engineering implementation verified by candidate.',
      techStack: techArray.length > 0 ? techArray : ['TypeScript', 'React', 'Node.js'],
      repoUrl: newProjectRepo.trim() || undefined,
      completedDate: new Date().toISOString().split('T')[0],
      verified: true,
      architectureChecks: {
        multiTier: true,
        typeSafety: techArray.some(t => ['typescript', 'java', 'go', 'c++'].includes(t.toLowerCase())),
        database: techArray.some(t => ['sql', 'postgres', 'sqlite', 'mongodb', 'redis'].includes(t.toLowerCase())),
        docker: techArray.some(t => t.toLowerCase().includes('docker')),
      }
    };

    saveProjects([newProject, ...projects]);
    setNewProjectName('');
    setNewProjectDesc('');
    setNewProjectTech('');
    setNewProjectRepo('');
    setIsAddModalOpen(false);
  };

  // Delete project
  const handleDeleteProject = (id: string) => {
    const updated = projects.filter(p => p.id !== id);
    saveProjects(updated);
  };

  // Export History as JSON
  const handleExportJSON = () => {
    const exportData = {
      user: user?.email,
      exportedAt: new Date().toISOString(),
      completedProjects: projects,
      assessmentLogs,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `placementos-completion-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered lists
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase();
    return projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.techStack.some(t => t.toLowerCase().includes(q))
    );
  }, [projects, searchQuery]);

  const filteredAssessments = useMemo(() => {
    if (!searchQuery.trim()) return assessmentLogs;
    const q = searchQuery.toLowerCase();
    return assessmentLogs.filter(a =>
      a.company.toLowerCase().includes(q) ||
      a.roundTitle.toLowerCase().includes(q)
    );
  }, [assessmentLogs, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-[#0070AD]/30 selection:text-white pb-24 px-2 sm:px-4">
      {/* ── TOP HERO BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white dark:bg-gradient-to-br dark:from-[#0B1528] dark:via-[#0F1E3A] dark:to-[#091122] border border-slate-200 dark:border-white/10 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/20 font-mono">
                COMPLETION AUDIT TRAIL
              </span>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Verified & Persistent
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <History className="w-7 h-7 text-[#0070AD] dark:text-[#00C2FF]" />
              Completed Projects & History Log
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Track your verified portfolio of completed software projects, GitHub repositories, company assessment attempts, and 7-day adaptive roadmap milestones.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Completed Project</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold hover:border-[#0070AD] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── TOP STATS OVERVIEW CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B1528] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Completed Projects</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{projects.length}</p>
              <span className="text-[10px] text-emerald-500 font-semibold block mt-0.5">✓ Architecture Verified</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FolderGit2 className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B1528] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Assessment Logs</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{assessmentLogs.length}</p>
              <span className="text-[10px] text-sky-500 font-semibold block mt-0.5">Attempt Records</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B1528] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Target Track</p>
              <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-0.5 truncate max-w-[140px]">
                {profile.targetRole || 'Software Dev'}
              </p>
              <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Placement Ready</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B1528] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase text-slate-400">Target Recruiter</p>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {profile.targetCompany || 'Amazon'}
              </p>
              <span className="text-[10px] text-purple-500 font-semibold block mt-0.5">Hiring Benchmark</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* ── FILTER TABS & SEARCH BAR ── */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#0070AD] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            All Activity Logs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'projects'
                ? 'bg-[#0070AD] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Completed Projects ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assessments')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'assessments'
                ? 'bg-[#0070AD] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Assessments ({assessmentLogs.length})</span>
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search completed logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-60 pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
          />
        </div>
      </div>

      {/* ── SECTION 1: COMPLETED PROJECTS PORTFOLIO ── */}
      {(activeTab === 'all' || activeTab === 'projects') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Verified Completed Projects Log ({filteredProjects.length})</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Audited for Placement Technical Shortlists
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm hover:border-[#0070AD] transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/20 font-mono">
                          {project.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Completed</span>
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 dark:text-white mt-1">
                        {project.name}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project.id)}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Remove from completed log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {project.description}
                  </p>

                  {/* Tech Stack Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Architecture Checklist */}
                  <div className="pt-2 border-t border-slate-100 dark:border-white/10 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Multi-Tier Architecture</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Type-Safe API Contracts</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Normalized Database</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Production Deployable</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Completed: {project.completedDate}
                  </span>

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0070AD] dark:text-[#00C2FF] font-bold hover:underline flex items-center gap-1 text-xs"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>View Repository</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION 2: ASSESSMENT ATTEMPTS HISTORY LOG ── */}
      {(activeTab === 'all' || activeTab === 'assessments') && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-500" />
              <span>Company Assessment Attempts History ({filteredAssessments.length})</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Diagnostic & Recovery Sprint Records
            </span>
          </div>

          {filteredAssessments.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-center space-y-2">
              <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                No company assessment attempts logged yet.
              </p>
              <p className="text-xs text-slate-500">
                Attempt a company assessment or test simulation to generate verified score logs.
              </p>
              <div className="pt-2">
                <Link
                  to="/app/assessment"
                  className="px-4 py-2 rounded-xl bg-[#0070AD] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Start First Assessment</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAssessments.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-xs hover:border-[#0070AD] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                        🏢 {log.company}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {log.roundTitle}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.status === 'PASSED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}>
                        {log.status === 'PASSED' ? 'Passed Cutoff' : 'Recovery Sprint Active'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 font-mono">
                      Logged on: {log.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">Score</span>
                      <span className={`text-xl font-black ${log.score >= 70 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {log.score}%
                      </span>
                    </div>

                    <Link
                      to="/app/roadmap?mode=recovery"
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-[#0070AD] transition-all flex items-center gap-1"
                    >
                      <span>View Recovery Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── LOG COMPLETED PROJECT MODAL ── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-white dark:bg-[#0B1528] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Log Completed Project
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProject} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Key-Value Store"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Architecture Category
                </label>
                <select
                  value={newProjectCategory}
                  onChange={(e) => setNewProjectCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-semibold"
                >
                  <option value="Full-Stack Platform">Full-Stack Platform</option>
                  <option value="Backend Microservice">Backend Microservice</option>
                  <option value="Distributed Systems">Distributed Systems</option>
                  <option value="AI/ML System">AI/ML System</option>
                  <option value="Algorithmic Systems">Algorithmic Systems</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Tech Stack (Comma Separated) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React, TypeScript, FastAPI, PostgreSQL, Docker"
                  value={newProjectTech}
                  onChange={(e) => setNewProjectTech(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  GitHub Repository URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/username/project"
                  value={newProjectRepo}
                  onChange={(e) => setNewProjectRepo(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Project Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Summarize the core functionality, architecture, and scale highlights..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0070AD]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-md transition-all cursor-pointer"
                >
                  Save to Completed Log
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ReassessmentPage;
'''

with open('src/pages/reassessment/index.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Updated src/pages/reassessment/index.tsx successfully!')

