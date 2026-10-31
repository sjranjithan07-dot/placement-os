import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Sparkles,
  Check,
  Play,
  Calendar,
  Layers,
  Zap,
  Target,
  Flame,
  Award,
  BookOpen,
  ChevronRight,
  RotateCcw,
  Building2,
  Mail,
  AlertTriangle,
  TrendingUp,
  Send,
  CheckSquare,
  Square,
  FileText,
  X,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import api from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { MOCK_COMPANIES } from '../../data/companies';

interface TopicScore {
  topic: string;
  score: number;
  status: string;
}

interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
}

interface DayItem {
  dayNumber: number;
  title: string;
  goal: string;
  category: string;
  durationMinutes: number;
  status: 'active' | 'completed' | 'locked';
  tasks: TaskItem[];
  checkpoint?: string;
  checkpoint_completed?: boolean;
  is_assessment_day?: boolean;
  day6_result?: {
    status: string;
    guidance: string;
  };
}

interface CompanyModule {
  company_id: string;
  company_name: string;
  tier: string;
  title: string;
  focus: string;
  pattern: string;
  topics: string[];
  practice_route: string;
}

interface TopicComparison {
  topic: string;
  previous_score: number;
  new_score: number;
  delta: string;
  status: string;
}

interface Day7Comparison {
  previous_score: number;
  new_score: number;
  overall_delta: string;
  topics: TopicComparison[];
  evaluated_at: string;
}

interface AdaptiveRecommendation {
  outcome: string;
  title: string;
  summary: string;
  next_step: string;
  action_label: string;
  action_route: string;
}

interface RecoveryRoadmap {
  id: string;
  tagline: string;
  status: string;
  target_role: string;
  selected_companies: string[];
  selected_company_ids: string[];
  previous_assessment_score: number;
  previous_topic_scores: TopicScore[];
  weak_topics: string[];
  start_date: string;
  assessment_date: string;
  reminder_date: string;
  completed_tasks_count: number;
  total_tasks_count: number;
  progress_percent?: number;
  days: DayItem[];
  part_a_common: {
    title: string;
    description: string;
    modules: { id: string; title: string; concepts: string[]; practice_questions: number }[];
  };
  part_b_company: {
    title: string;
    description: string;
    companies: CompanyModule[];
  };
  part_c_weak_areas: {
    title: string;
    description: string;
    remedies: { topic: string; target: string; remedy: string; daily_allocation: string }[];
  };
  part_d_next_assessment: {
    title: string;
    description: string;
    scheduled_assessment_date: string;
    reminder_date: string;
    readiness_target_score: number;
  };
  day7_comparison?: Day7Comparison | null;
  adaptive_recommendation?: AdaptiveRecommendation | null;
}

interface ScheduledEmail {
  id: string;
  email_type: string;
  subject: string;
  scheduled_for: string;
  sent_at?: string | null;
  status: string;
}

const ALL_COMPANIES = [
  { id: 'tcs', name: 'TCS', tier: 'Tier-3' },
  { id: 'infosys', name: 'Infosys', tier: 'Tier-3' },
  { id: 'accenture', name: 'Accenture', tier: 'Tier-3' },
  { id: 'cognizant', name: 'Cognizant', tier: 'Tier-3' },
  { id: 'wipro', name: 'Wipro', tier: 'Tier-3' },
  { id: 'capgemini', name: 'Capgemini', tier: 'Tier-3' },
  { id: 'zoho', name: 'Zoho', tier: 'Tier-2' },
  { id: 'hcl', name: 'HCLTech', tier: 'Tier-3' },
  { id: 'amazon', name: 'Amazon', tier: 'Tier-1' },
];

export const RoadmapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { targetRole, profile } = useUserStore();

  const requestedMode = searchParams.get('mode') === 'recovery' ? 'RECOVERY' : 'COMPANY';
  const [roadmapMode, setRoadmapMode] = useState<'COMPANY' | 'RECOVERY'>(requestedMode);

  // Sync mode with query params
  useEffect(() => {
    if (searchParams.get('mode') === 'recovery') {
      setRoadmapMode('RECOVERY');
    }
  }, [searchParams]);

  // Company selection for Standard Company Placement Roadmap
  const candidateCompanies = (profile?.targetCompanies && profile.targetCompanies.length > 0)
    ? profile.targetCompanies
    : ['Google', 'Microsoft', 'Amazon', 'Zoho', 'TCS', 'Accenture'];
  const [activeCompanyForRoadmap, setActiveCompanyForRoadmap] = useState<string>(candidateCompanies[0] || 'Google');

  const [roadmap, setRoadmap] = useState<RecoveryRoadmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDayNumber, setActiveDayNumber] = useState<number>(1);
  const [partTab, setPartTab] = useState<'OVERVIEW' | 'PART_A' | 'PART_B' | 'PART_C' | 'TIMELINE'>('OVERVIEW');

  // Modals
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>(['tcs', 'infosys', 'accenture', 'cognizant']);
  const [savingCompanies, setSavingCompanies] = useState(false);

  // Day 7 Mock Test Modal
  const [showDay7Modal, setShowDay7Modal] = useState(false);
  const [mockStep, setMockStep] = useState(0);
  const [mockAnswers, setMockAnswers] = useState<Record<number, number>>({});
  const [submittingMock, setSubmittingMock] = useState(false);

  // Load Roadmap from backend
  const loadRoadmap = useCallback(async () => {
    try {
      const res = await api.get<RecoveryRoadmap>('/api/recovery-roadmap/current');
      if (res.data) {
        setRoadmap(res.data);
        if (res.data.selected_company_ids?.length) {
          setSelectedCompanyIds(res.data.selected_company_ids);
        }
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoadmap();
  }, [loadRoadmap]);

  // Toggle Task Completion
  const handleToggleTask = async (dayNumber: number, taskId: string) => {
    if (!roadmap) return;
    try {
      const res = await api.post<RecoveryRoadmap>('/api/recovery-roadmap/tasks/toggle', {
        day_number: dayNumber,
        task_id: taskId,
      });
      if (res.data) {
        setRoadmap(res.data);
      }
    } catch {
      // Local fallback toggle
      setRoadmap((prev) => {
        if (!prev) return prev;
        const updatedDays = prev.days.map((d) => {
          if (d.dayNumber !== dayNumber) return d;
          return {
            ...d,
            tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
          };
        });
        const completedTasks = updatedDays.reduce((acc, d) => acc + d.tasks.filter((t) => t.completed).length, 0);
        const totalTasks = updatedDays.reduce((acc, d) => acc + d.tasks.length, 0);
        return {
          ...prev,
          days: updatedDays,
          completed_tasks_count: completedTasks,
          progress_percent: Math.round((completedTasks / totalTasks) * 100),
        };
      });
    }
  };

  // Save Multi-Company Selection
  const handleSaveCompanies = async () => {
    setSavingCompanies(true);
    try {
      await api.post('/api/recovery-roadmap/select-companies', {
        companies: selectedCompanyIds,
        target_role: targetRole || profile.targetRole || 'Software Developer',
      });
      // Regenerate plan with updated multi-company choices
      const res = await api.post<RecoveryRoadmap>('/api/recovery-roadmap/generate', {
        companies: selectedCompanyIds,
        target_role: targetRole || profile.targetRole || 'Software Developer',
        assessment_score: roadmap?.previous_assessment_score || 48.0,
      });
      if (res.data) {
        setRoadmap(res.data);
      }
      setShowCompanyModal(false);
    } catch {
      setShowCompanyModal(false);
    } finally {
      setSavingCompanies(false);
    }
  };

  // Submit Day 7 Recovery Mock Assessment
  const handleSubmitMockTest = async () => {
    setSubmittingMock(true);
    try {
      const res = await api.post<RecoveryRoadmap>('/api/recovery-roadmap/day7-mock/submit', {
        new_score: 78.0,
        topic_scores: {
          'Quantitative Aptitude': 72.0,
          'Logical Reasoning': 75.0,
          'Java Programming': 78.0,
          DBMS: 85.0,
          'Verbal Ability': 84.0,
        },
      });
      if (res.data) {
        setRoadmap(res.data);
      }
      setShowDay7Modal(false);
      setMockStep(0);
      setMockAnswers({});
    } catch {
      setShowDay7Modal(false);
    } finally {
      setSubmittingMock(false);
    }
  };

  const activeDay = roadmap?.days.find((d) => d.dayNumber === activeDayNumber) || roadmap?.days[0];
  const progressPercent = roadmap?.progress_percent ?? (
    roadmap && roadmap.total_tasks_count > 0
      ? Math.round((roadmap.completed_tasks_count / roadmap.total_tasks_count) * 100)
      : 0
  );

  const mockQuestions = [
    {
      q: 'Which of the following mechanisms ensures that an object cannot be inherited in Java?',
      options: ['static class', 'final class', 'abstract class', 'private class'],
      correct: 1,
    },
    {
      q: 'A train travels at 72 km/hr and crosses a 200m platform in 20 seconds. What is the length of the train?',
      options: ['160 m', '200 m', '220 m', '240 m'],
      correct: 1,
    },
    {
      q: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
      options: ['120', '125', '127', '131'],
      correct: 2,
    },
    {
      q: 'In SQL, which clause is evaluated after GROUP BY to filter grouped results?',
      options: ['WHERE', 'ORDER BY', 'HAVING', 'FILTER'],
      correct: 2,
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-[#0070AD]/30 selection:text-white pb-20">
      {/* ── TOP-LEVEL 2 ROADMAP MODES SWITCHER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-2 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 shadow-sm">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setRoadmapMode('COMPANY');
              setSearchParams({});
            }}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              roadmapMode === 'COMPANY'
                ? 'bg-[#0070AD] text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Target Company Placement Roadmap</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoadmapMode('RECOVERY');
              setSearchParams({ mode: 'recovery' });
            }}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              roadmapMode === 'RECOVERY'
                ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>7-Day Precision Retest Recovery Roadmap</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-rose-500/20 text-rose-200 border border-rose-500/30">
              Retest Sprint
            </span>
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 px-3 hidden md:block">
          {roadmapMode === 'COMPANY'
            ? 'Curated recruitment tracks for your selected target companies'
            : 'Structured 7-day remediation sprint with scheduled retest date'}
        </div>
      </div>

      {/* ── MODE 1: TARGET COMPANY PLACEMENT ROADMAP ── */}
      {roadmapMode === 'COMPANY' && (
        <div className="space-y-6">
          {/* Company Switcher Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-mono font-bold uppercase text-slate-500 dark:text-slate-400 px-2 flex items-center gap-1.5 shrink-0">
              <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              Select Target Recruiter:
            </span>
            {candidateCompanies.map((cName) => {
              const isSelected = activeCompanyForRoadmap.toLowerCase() === cName.toLowerCase();
              return (
                <button
                  key={cName}
                  type="button"
                  onClick={() => setActiveCompanyForRoadmap(cName)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-md'
                      : 'bg-white/80 dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/50'
                  }`}
                >
                  <span>🏢 {cName}</span>
                </button>
              );
            })}
          </div>

          {/* Company Placement Blueprint Hero Card */}
          {(() => {
            const comp = MOCK_COMPANIES.find(
              (c) => c.name.toLowerCase() === activeCompanyForRoadmap.toLowerCase() || c.id === activeCompanyForRoadmap.toLowerCase()
            ) || MOCK_COMPANIES[0];

            return (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white/95 dark:bg-gradient-to-br dark:from-[#0B1528] dark:via-[#0F1E3A] dark:to-[#091122] border border-slate-200/90 dark:border-white/10 shadow-xl"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="space-y-3 max-w-3xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="primary" size="sm">
                          {comp.tier || 'Tier-1 Recruiter'}
                        </Badge>
                        <Badge variant="outline" size="sm">
                          {comp.difficulty || 'Medium - Hard'} Difficulty
                        </Badge>
                        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                          Avg Package: {comp.avgPackage || '₹12 - 24 LPA'}
                        </span>
                      </div>

                      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {comp.name} Comprehensive Placement Roadmap
                      </h1>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {comp.about}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="font-bold text-slate-500 dark:text-slate-400">Target Role:</span>
                        <strong className="text-slate-900 dark:text-white font-mono">{comp.role || targetRole}</strong>
                        <span className="text-slate-400">•</span>
                        <span className="font-bold text-slate-500 dark:text-slate-400">Hiring Season:</span>
                        <span className="text-slate-700 dark:text-slate-300 font-mono">{comp.hiringSeason || 'Active Season'}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 shrink-0">
                      <Link
                        to="/app/assessment"
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Take {comp.name} Round 1 Test</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setRoadmapMode('RECOVERY');
                          setSearchParams({ mode: 'recovery' });
                        }}
                        className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5 text-rose-500" />
                        <span>Switch to 7-Day Retest Recovery</span>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* 4-Round Recruitment Curriculum */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                      <span>{comp.name} 4-Round Placement Hiring Sequence &amp; Syllabus</span>
                    </h2>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">Sequential clearance required</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Round 1 */}
                    <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                            Round 01
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 font-bold">Cutoff: 75%</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Online Technical Assessment (OA)</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Quantitative Aptitude, Logical Sequencing, and Automata foundation drills.
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {['Probability', 'Time & Work', 'Logic Sequences', 'Core CS'].map((t) => (
                            <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/app/assessment"
                        className="w-full py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-[#0070AD] hover:text-white text-xs font-bold text-slate-800 dark:text-slate-200 text-center transition-all flex items-center justify-center gap-1.5"
                      >
                        <span>Start OA Mock</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Round 2 */}
                    <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                            Round 02
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 font-bold">2 Problems</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Data Structures &amp; Coding Sandbox</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Monaco code execution with unit test suites, time complexity, and edge cases.
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {(comp.commonTopics?.slice(0, 3) || ['Arrays', 'Graphs', 'Dynamic Programming']).map((t) => (
                            <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/app/coding"
                        className="w-full py-2 rounded-xl bg-purple-500/10 hover:bg-purple-600 hover:text-white text-xs font-bold text-purple-600 dark:text-purple-300 text-center transition-all flex items-center justify-center gap-1.5"
                      >
                        <span>Open Coding Sandbox</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Round 3 */}
                    <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                            Round 03
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 font-bold">Deep Dive</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Technical Architecture &amp; CS Core</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          OS threads, ACID transactions, database indexing, caching &amp; high-level system trade-offs.
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {['Indexing', 'Concurrency', 'Normalization', 'REST API'].map((t) => (
                            <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/app/practice"
                        className="w-full py-2 rounded-xl bg-teal-500/10 hover:bg-teal-600 hover:text-white text-xs font-bold text-teal-600 dark:text-teal-300 text-center transition-all flex items-center justify-center gap-1.5"
                      >
                        <span>Core CS Practice</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Round 4 */}
                    <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            Round 04
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 font-bold">STAR Loop</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Technical &amp; HR Mock Interview</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Real-time webcam face mesh telemetry, voice responses, WPM pacing &amp; recruiter rubric.
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {['STAR Stories', 'WPM Pacing', 'Leadership', 'Culture Fit'].map((t) => (
                            <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/app/interview"
                        className="w-full py-2 rounded-xl bg-amber-500/10 hover:bg-amber-600 hover:text-white text-xs font-bold text-amber-600 dark:text-amber-300 text-center transition-all flex items-center justify-center gap-1.5"
                      >
                        <span>Launch Mock Interview</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* 4-Week Comprehensive Strategy */}
                <div className="p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-emerald-500" />
                      <span>{comp.name} 4-Week Milestone Preparation Schedule</span>
                    </h3>
                    <Badge variant="outline" size="xs">Recommended Pace</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-bold uppercase">Week 01</span>
                      <h4 className="font-bold text-slate-900 dark:text-white">Foundations &amp; Speed Math</h4>
                      <p className="text-[11px] text-slate-500">Quantitative problem-solving, number systems, and basic complexity analysis.</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-bold uppercase">Week 02</span>
                      <h4 className="font-bold text-slate-900 dark:text-white">DSA &amp; LeetCode Patterns</h4>
                      <p className="text-[11px] text-slate-500">Sliding window, binary search, tree traversals, and dynamic programming drills.</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 font-bold uppercase">Week 03</span>
                      <h4 className="font-bold text-slate-900 dark:text-white">Core CS &amp; System Concepts</h4>
                      <p className="text-[11px] text-slate-500">OS processes, SQL query optimization, OOP design patterns and API design.</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold uppercase">Week 04</span>
                      <h4 className="font-bold text-slate-900 dark:text-white">Full Mock Loop &amp; Retest</h4>
                      <p className="text-[11px] text-slate-500">Timed full-length mock OA tests and behavioral speech analysis.</p>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ── MODE 2: 7-DAY PRECISION RETEST RECOVERY ROADMAP ── */}
      {roadmapMode === 'RECOVERY' && (
        <>
          {/* ================= HERO HEADER ================= */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white/95 dark:bg-gradient-to-br dark:from-[#0B1528] dark:via-[#0F1E3A] dark:to-[#091122] border border-slate-200/90 dark:border-white/10 shadow-xl"
          >
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#0070AD]/15 to-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-3xl">
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/15 via-[#0070AD]/15 to-emerald-500/15 border border-amber-500/30 text-xs font-mono font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span>Tagline: Fail. Learn. Improve. Prepare. Attempt Again.</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              AI-Powered 7-Day Placement Recovery & Multi-Company Preparation Roadmap
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              When a first-round test is not passed, our adaptive engine diagnoses topic-level weaknesses, generates a unified seven-day preparation sprint for multiple selected companies, delivers automated test reminders, and benchmarks your re-assessment performance.
            </p>

            {/* Target Role & Selected Companies Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Target Role:</span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30 font-mono">
                🎯 {roadmap?.target_role || targetRole || 'Software Developer'}
              </span>

              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-2">Selected Companies:</span>
              {roadmap?.selected_companies.map((comp) => (
                <span
                  key={comp}
                  className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10 font-mono"
                >
                  🏢 {comp}
                </span>
              ))}

              <button
                type="button"
                onClick={() => setShowCompanyModal(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#0070AD] dark:text-[#00C2FF] hover:underline cursor-pointer flex items-center gap-1"
              >
                + Edit Companies
              </button>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const day7 = document.getElementById('day-7-anchor');
                day7?.scrollIntoView({ behavior: 'smooth' });
                setActiveDayNumber(7);
              }}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="cursor-pointer font-bold shadow-lg shadow-[#0070AD]/25"
            >
              Day 7 Assessment Day
            </Button>

            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF] shrink-0" />
              <span>Placement Cell Monitored</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ================= FIRST-ROUND ASSESSMENT RESULT DIAGNOSTIC ================= */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="p-5 sm:p-6 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.06] border border-amber-500/25 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>First-Round Assessment Analysis: Not Passed (48%)</span>
                <span className="px-2 py-0.2 rounded text-[10px] font-mono font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                  Recovery Active
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                AI Result Analysis identified key gaps. You are not blocked — your personalized 7-day multi-company recovery plan has been generated below.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-500">Benchmark: 75%</span>
            <span className="text-slate-400">|</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">Your Score: 48%</span>
          </div>
        </div>

        {/* Topic Score Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          {roadmap?.previous_topic_scores.map((ts) => {
            const isWeak = ts.status.includes('Weak');
            const isNeeds = ts.status.includes('Needs');
            const isStrong = ts.status.includes('Strong');

            return (
              <div
                key={ts.topic}
                className="p-3.5 rounded-xl bg-white dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10 space-y-1.5 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white truncate" title={ts.topic}>
                    {ts.topic}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{ts.score}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isWeak ? 'bg-rose-500' : isNeeds ? 'bg-amber-500' : isStrong ? 'bg-emerald-500' : 'bg-[#0070AD]'
                    }`}
                    style={{ width: `${ts.score}%` }}
                  />
                </div>
                <span
                  className={`inline-block text-[10px] font-bold uppercase tracking-wider ${
                    isWeak
                      ? 'text-rose-600 dark:text-rose-400'
                      : isNeeds
                      ? 'text-amber-600 dark:text-amber-400'
                      : isStrong
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-blue-500'
                  }`}
                >
                  {ts.status}
                </span>
              </div>
            );
          })}
        </div>

        {/* AI Actionable Summary */}
        <div className="p-3 rounded-xl bg-white/70 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>AI Recovery Prescription:</strong> Java fundamentals are identified as a critical gap (35%). Quantitative Aptitude requires speed drills (40%). Logical reasoning speed must be improved (55%). DBMS and Verbal ability are solid and should be maintained with lightweight revisions.
          </span>
        </div>
      </motion.div>

      {/* ================= THE 4 MULTI-COMPANY ARCHITECTURAL PARTS ================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Multi-Company Architecture & 4-Part Preparation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Consolidated preparation for {roadmap?.selected_companies.join(', ')} — prepare common fundamentals once, then drill company-specific patterns.
            </p>
          </div>

          {/* Part Navigation Pills */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold">
            {(
              [
                { id: 'OVERVIEW', label: 'All 4 Parts' },
                { id: 'PART_A', label: 'Part A: Common' },
                { id: 'PART_B', label: 'Part B: Companies' },
                { id: 'PART_C', label: 'Part C: Weak Areas' },
                { id: 'TIMELINE', label: '7-Day Timeline' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPartTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  partTab === tab.id
                    ? 'bg-[#0070AD] text-white font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Parts Display Grid */}
        {(partTab === 'OVERVIEW' || partTab === 'PART_A' || partTab === 'PART_B' || partTab === 'PART_C') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Part A: Common Placement Prep */}
            {(partTab === 'OVERVIEW' || partTab === 'PART_A') && (
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 space-y-3 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF] bg-[#0070AD]/10 px-2 py-0.5 rounded">
                      Part A
                    </span>
                    <Badge variant="primary" size="xs">Common Core</Badge>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-2">
                    {roadmap?.part_a_common.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {roadmap?.part_a_common.description}
                  </p>

                  <div className="mt-3 space-y-2">
                    {roadmap?.part_a_common.modules.map((m) => (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-200">
                          <span>{m.title}</span>
                          <span className="font-mono text-[10px] text-slate-400">{m.practice_questions} Qs</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{m.concepts.join(' · ')}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Shared across all selected companies</span>
                </div>
              </div>
            )}

            {/* Part B: Company-Specific Preparation */}
            {(partTab === 'OVERVIEW' || partTab === 'PART_B') && (
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 space-y-3 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                      Part B
                    </span>
                    <Badge variant="default" size="xs">Multi-Company</Badge>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-2">
                    {roadmap?.part_b_company.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {roadmap?.part_b_company.description}
                  </p>

                  <div className="mt-3 space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                    {roadmap?.part_b_company.companies.map((c) => (
                      <div
                        key={c.company_id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-slate-200">🏢 {c.company_name}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold border border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10">
                            {c.tier}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{c.pattern}</p>
                        <p className="text-[10px] text-slate-500 truncate">{c.focus}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] text-[#0070AD] dark:text-[#00C2FF] font-semibold flex items-center justify-between">
                  <span>Deduplicated Practice Sets</span>
                  <Link to="/app/companies" className="hover:underline flex items-center gap-0.5">
                    <span>Explore Companies</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* Part C: Weak-Area Recovery */}
            {(partTab === 'OVERVIEW' || partTab === 'PART_C') && (
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 space-y-3 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                      Part C
                    </span>
                    <Badge variant="warning" size="xs">Remedial Focus</Badge>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-2">
                    {roadmap?.part_c_weak_areas.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {roadmap?.part_c_weak_areas.description}
                  </p>

                  <div className="mt-3 space-y-2">
                    {roadmap?.part_c_weak_areas.remedies.map((r) => (
                      <div
                        key={r.topic}
                        className="p-2.5 rounded-xl bg-amber-500/[0.04] dark:bg-white/[0.02] border border-amber-500/20 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold text-amber-700 dark:text-amber-400">
                          <span>⚠️ {r.topic}</span>
                          <span className="font-mono text-[10px] text-slate-400">{r.daily_allocation}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">{r.remedy}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Targeted for +30% score recovery</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= 7-DAY INTERACTIVE TIMELINE ================= */}
      <div className="space-y-4 pt-4">
        {/* Progress Bar Header */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>7-Day Preparation Sprint Progress</span>
            </h3>
            <p className="text-xs text-slate-500">
              Completed {roadmap?.completed_tasks_count} of {roadmap?.total_tasks_count} preparation tasks across 7 days.
            </p>
          </div>

          <div className="flex items-center gap-4 min-w-[220px]">
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-xs font-mono font-bold">
                <span className="text-slate-500">Progress</span>
                <span className="text-[#0070AD] dark:text-[#00C2FF]">{progressPercent}%</span>
              </div>
              <ProgressBar value={progressPercent} variant="primary" size="sm" />
            </div>
          </div>
        </div>

        {/* 7-Day Stepper Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {roadmap?.days.map((day) => {
            const isSelected = day.dayNumber === activeDayNumber;
            const isCompleted = day.status === 'completed';
            const isLocked = day.status === 'locked';

            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setActiveDayNumber(day.dayNumber)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border-[#0070AD] shadow-md ring-2 ring-[#0070AD]/30'
                    : isCompleted
                    ? 'bg-emerald-500/10 border-emerald-500/25 hover:border-emerald-500/40'
                    : 'bg-white dark:bg-[#0B1528] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Day {day.dayNumber}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : day.dayNumber === 7 ? (
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                  ) : isLocked ? (
                    <Lock className="w-3 h-3 text-slate-400" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                  )}
                </div>

                <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                  {day.dayNumber === 7 ? 'Assessment Day' : day.title.split('—')[1]?.trim() || day.title}
                </p>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{day.durationMinutes} mins</span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Detailed Card */}
        {activeDay && (
          <motion.div
            key={activeDay.dayNumber}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            id={`day-${activeDay.dayNumber}-anchor`}
            className="p-6 rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200/90 dark:border-white/10 shadow-lg space-y-5"
          >
            {/* Day Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30">
                    {activeDay.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {activeDay.durationMinutes} Minutes Planned
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {activeDay.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  <strong>Goal:</strong> {activeDay.goal}
                </p>
              </div>

              {activeDay.dayNumber === 7 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setShowDay7Modal(true)}
                  rightIcon={<Play className="w-4 h-4" />}
                  className="font-bold cursor-pointer shadow-lg shadow-[#0070AD]/30"
                >
                  Start Recovery Assessment
                </Button>
              ) : (
                <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500">
                  <span>{activeDay.tasks.filter((t) => t.completed).length} / {activeDay.tasks.length} Completed</span>
                </div>
              )}
            </div>

            {/* Day 6 Result & Guidance Alert */}
            {activeDay.dayNumber === 6 && activeDay.day6_result && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-[#0070AD]/10 to-transparent border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Day 6 Result Guidance: {activeDay.day6_result.status}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeDay.day6_result.guidance}
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>Official test schedules and roadmap dispatches are sent directly by your Placement Officer.</span>
                </div>
              </div>
            )}

            {/* Day 7 Hero Callout */}
            {activeDay.dayNumber === 7 && (
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0070AD]/15 via-blue-600/10 to-purple-600/15 border border-[#0070AD]/35 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF]">
                      Day 7 Milestone
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500">Scheduled Date: {roadmap?.assessment_date}</span>
                </div>

                <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  YOUR NEXT ASSESSMENT IS TODAY!
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white/70 dark:bg-[#070D18]/80 p-3.5 rounded-xl border border-slate-200/80 dark:border-white/10">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Role</span>
                    <span className="font-bold text-slate-900 dark:text-white">{roadmap?.target_role}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Companies</span>
                    <span className="font-bold text-slate-900 dark:text-white">{roadmap?.selected_companies.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Preparation Duration</span>
                    <span className="font-bold text-slate-900 dark:text-white">7 Days</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Previous Assessment</span>
                    <span className="font-bold text-rose-500">Not Passed ({roadmap?.previous_assessment_score}%)</span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setShowDay7Modal(true)}
                    rightIcon={<Play className="w-4 h-4" />}
                    className="font-bold cursor-pointer text-sm shadow-xl shadow-[#0070AD]/30"
                  >
                    START ASSESSMENT NOW
                  </Button>
                </div>
              </div>
            )}

            {/* Interactive Task Checkboxes List */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Daily Learning & Action Tasks
              </h4>

              <div className="divide-y divide-slate-100 dark:divide-white/5 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-white/[0.01]">
                {activeDay.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => void handleToggleTask(activeDay.dayNumber, task.id)}
                    className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 text-[#0070AD] dark:text-[#00C2FF]">
                        {task.completed ? (
                          <CheckSquare className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!task.completed && (
                        <Link
                          to={
                            task.title.toLowerCase().includes('assessment') || task.title.toLowerCase().includes('diagnostic')
                              ? '/app/assessment'
                              : task.title.toLowerCase().includes('quiz') || task.title.toLowerCase().includes('checkpoint')
                              ? '/app/reassessment'
                              : '/app/practice'
                          }
                          onClick={(e) => e.stopPropagation()}
                          className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/20 text-[10px] font-mono font-medium hover:bg-[#0070AD]/20 transition-colors"
                        >
                          <span>Open Activity</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </Link>
                      )}
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          task.completed
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-200/70 dark:bg-white/10 text-slate-500'
                        }`}
                      >
                        {task.completed ? 'Done' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Day Checkpoint */}
            {activeDay.checkpoint && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>
                    <strong>Checkpoint:</strong> {activeDay.checkpoint}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  {activeDay.checkpoint_completed ? '✓ Cleared' : 'In Progress'}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* ================= DAY 7 COMPARISON & ADAPTIVE RECOMMENDATIONS ================= */}
      {roadmap?.day7_comparison && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0B1528] border border-emerald-500/30 shadow-xl space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  Day 7 Evaluation Complete
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(roadmap.day7_comparison.evaluated_at).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                Recovery Mock Test Comparison & Score Delta
              </h3>
              <p className="text-xs text-slate-500">
                Direct before-and-after comparison of your first assessment vs Day 7 recovery performance.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono text-slate-400 block">Overall Score Jump</span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                {roadmap.day7_comparison.overall_delta}
              </span>
              <span className="text-[11px] text-slate-500 block font-mono">
                {roadmap.day7_comparison.previous_score}% → {roadmap.day7_comparison.new_score}%
              </span>
            </div>
          </div>

          {/* Topic-Wise Comparison Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-[#070D18] text-slate-500 font-semibold border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="p-3">Topic / Subject</th>
                  <th className="p-3">Previous Score (Day 1)</th>
                  <th className="p-3">New Score (Day 7)</th>
                  <th className="p-3">Improvement Delta</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {roadmap.day7_comparison.topics.map((t) => (
                  <tr key={t.topic} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{t.topic}</td>
                    <td className="p-3 font-mono text-rose-500 font-bold">{t.previous_score}%</td>
                    <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      {t.new_score}%
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {t.delta}
                    </td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Adaptive Recommendation Card */}
          {roadmap.adaptive_recommendation && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-[#0070AD]/10 to-transparent border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <span>{roadmap.adaptive_recommendation.title}</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {roadmap.adaptive_recommendation.summary}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {roadmap.adaptive_recommendation.next_step}
                </p>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(roadmap.adaptive_recommendation?.action_route || '/app/practice/coding')}
                className="font-bold cursor-pointer shrink-0"
              >
                {roadmap.adaptive_recommendation.action_label}
              </Button>
            </div>
          )}
        </motion.div>
      )}
        </>
      )}

      {/* ================= MODAL: MULTI-COMPANY SELECTION ================= */}
      {showCompanyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-7 space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  Select Multiple Target Companies
                </h3>
                <p className="text-xs text-slate-500">
                  Select one or more companies. The system combines common topics and provides company-specific drills without duplicate effort.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompanyModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ALL_COMPANIES.map((comp) => {
                const isSelected = selectedCompanyIds.includes(comp.id);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        if (selectedCompanyIds.length > 1) {
                          setSelectedCompanyIds(selectedCompanyIds.filter((c) => c !== comp.id));
                        }
                      } else {
                        setSelectedCompanyIds([...selectedCompanyIds, comp.id]);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#0070AD]/15 border-[#0070AD] text-[#0070AD] dark:text-[#00C2FF] font-bold'
                        : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>🏢 {comp.name}</span>
                    {isSelected ? <Check className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 text-[11px] text-slate-500">
              💡 <strong>Smart Multi-Company Engine:</strong> Common Aptitude, DSA, and Core CS will be scheduled once. Separate company rounds will be tailored in Part B.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
              <Button variant="outline" size="sm" onClick={() => setShowCompanyModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveCompanies}
                isLoading={savingCompanies}
                className="font-bold cursor-pointer"
              >
                Save Companies & Regenerate
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DAY 7 RECOVERY MOCK ASSESSMENT ================= */}
      {showDay7Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#0B1528] border border-[#0070AD]/40 shadow-2xl p-6 sm:p-7 space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF]">
                  Day 7 Recovery Mock Test
                </span>
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  Question {mockStep + 1} of {mockQuestions.length}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDay7Modal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {mockQuestions[mockStep].q}
              </p>
            </div>

            <div className="space-y-2">
              {mockQuestions[mockStep].options.map((opt, idx) => {
                const isChosen = mockAnswers[mockStep] === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setMockAnswers({ ...mockAnswers, [mockStep]: idx })}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between text-xs ${
                      isChosen
                        ? 'bg-[#0070AD]/15 border-[#0070AD] text-[#0070AD] dark:text-[#00C2FF] font-bold'
                        : 'bg-white dark:bg-[#070D18] border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-[#0070AD]/50'
                    }`}
                  >
                    <span>{opt}</span>
                    {isChosen && <Check className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMockStep(Math.max(0, mockStep - 1))}
                disabled={mockStep === 0}
              >
                Previous
              </Button>

              {mockStep < mockQuestions.length - 1 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setMockStep(mockStep + 1)}
                  disabled={mockAnswers[mockStep] === undefined}
                >
                  Next Question
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitMockTest}
                  isLoading={submittingMock}
                  className="font-bold cursor-pointer"
                >
                  Submit & Evaluate Score Delta
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RoadmapPage;
