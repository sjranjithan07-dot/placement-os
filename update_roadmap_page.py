import json

roadmap_content = '''import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  ChevronDown,
  ChevronUp,
  History,
  ArrowLeftRight,
  GraduationCap,
  Code2,
  CheckCircle,
  HelpCircle as QuestionMark
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import api from '../../services/api';
import { useUserStore } from '../../store/userStore';

// Company Specs for Tier 1 & Tier 2
export const TIER_1_COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Oracle'];
export const TIER_2_COMPANIES = ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'Capgemini'];

export interface CompanyRoadmapData {
  name: string;
  tier: string;
  role: string;
  eligibility: {
    cgpa: string;
    backlogs: string;
    gaps: string;
    branches: string;
  };
  required_skills: string[];
  aptitude: string;
  logical_reasoning: string;
  programming_fundamentals: string;
  coding_practice: string;
  technical_interview: string;
  hr_interview: string;
}

export const COMPANY_SPECS: Record<string, CompanyRoadmapData> = {
  google: {
    name: 'Google',
    tier: 'Tier 1',
    role: 'Software Engineer / Associate Cloud Engineer',
    eligibility: {
      cgpa: '65% or 6.5+ CGPA in B.Tech/BE/MCA',
      backlogs: 'No active backlogs at time of joining',
      gaps: 'Maximum 1 year education gap between 12th and graduation',
      branches: 'CS, IT, ECE, EEE, Math & Computing or related'
    },
    required_skills: ['Advanced DSA (Graphs, DP, Trees)', 'Time & Space Complexity Optimization', 'C++ / Java / Python / Go', 'System Design Basics', 'Clean Code Architecture'],
    aptitude: 'Analytical problem solving, probability, combinatorics, discrete math concepts',
    logical_reasoning: 'Algorithmic puzzles, graph-based deductions, edge-case analytical reasoning',
    programming_fundamentals: 'Memory management, concurrency, recursion, pointer mechanics, thread safety',
    coding_practice: 'LeetCode Medium to Hard (Trees, DP, Graphs), Google Online Challenge (GOC), Codeforces Div 2',
    technical_interview: '2-3 rounds of live coding & algorithmic whiteboarding, trade-off analysis, scale bottlenecks',
    hr_interview: 'Googliness round, culture fit, collaboration, navigating ambiguity, ethical problem solving'
  },
  microsoft: {
    name: 'Microsoft',
    tier: 'Tier 1',
    role: 'Software Engineer (SDE-1)',
    eligibility: {
      cgpa: '7.0+ CGPA (60%+ in 10th and 12th)',
      backlogs: 'Zero active backlogs',
      gaps: 'Up to 1 year gap permitted',
      branches: 'All Engineering Branches (B.Tech / M.Tech / MCA)'
    },
    required_skills: ['Data Structures (Trees, Heaps, HashMaps)', 'OOP & SOLID Principles', 'C# / Java / C++', 'OS & Memory Internals', 'System Design'],
    aptitude: 'Quantitative aptitude, pattern detection, mathematical logic',
    logical_reasoning: 'Data sufficiency, conditional logic, sequence tracing',
    programming_fundamentals: 'Object-oriented programming, class design, memory allocation, exception architecture',
    coding_practice: 'LeetCode Medium (Trees, Arrays, DP, Strings), Microsoft Codility tests',
    technical_interview: 'Live problem solving, code optimization, design discussions on resume projects',
    hr_interview: 'Growth mindset, passion for technology, customer obsession, behavioral STAR scenarios'
  },
  amazon: {
    name: 'Amazon',
    tier: 'Tier 1',
    role: 'Software Development Engineer (SDE-1)',
    eligibility: {
      cgpa: '6.5+ CGPA or 65% aggregate',
      backlogs: 'No standing arrears/backlogs',
      gaps: 'Allowed with valid academic reasoning',
      branches: 'Computer Science, IT, Circuit Branches'
    },
    required_skills: ['DSA (Sliding Window, Heaps, Two-Pointers)', 'System Architecture', 'Java / Python / C++', '16 Amazon Leadership Principles', 'REST APIs'],
    aptitude: 'Amazon Online Assessment (OA) debugging, work simulation, quantitative ability',
    logical_reasoning: 'Workstyles survey, critical decision-making under constraints, diagrammatic logic',
    programming_fundamentals: 'Data types, collections framework, inheritance, abstract classes, thread pools',
    coding_practice: 'Amazon OA past challenges (Automata, HackerRank, LeetCode Amazon Tagged)',
    technical_interview: '2 technical rounds: live code writing, boundary test cases, complexity analysis',
    hr_interview: 'Deep dive into 16 Leadership Principles (Customer Obsession, Ownership, Bias for Action)'
  },
  adobe: {
    name: 'Adobe',
    tier: 'Tier 1',
    role: 'Product Development Engineer / Member of Technical Staff',
    eligibility: {
      cgpa: '7.0+ CGPA with no history of backlogs preferred',
      backlogs: '0 backlogs',
      gaps: 'Maximum 1 year education gap',
      branches: 'CS, IT, ECE, Data Science'
    },
    required_skills: ['Advanced Algorithms', 'C++ / Java / Python', 'Computer Graphics Basics / Image Processing', 'Data Structures', 'OS Internals'],
    aptitude: 'Quantitative mathematics, probability, matrix operations, calculus basics',
    logical_reasoning: 'Complex analytical reasoning, spatial reasoning, algorithmic flowcharts',
    programming_fundamentals: 'Pointers, dynamic memory allocation, multithreading, bit manipulation',
    coding_practice: 'LeetCode Medium-Hard, Adobe Hackerrank assessments, dynamic programming focus',
    technical_interview: 'In-depth DSA, data structure design (LRU cache, trie), OS concepts (virtual memory, page replacement)',
    hr_interview: 'Product passion, innovation, collaborative project stories, career trajectory'
  },
  oracle: {
    name: 'Oracle',
    tier: 'Tier 1',
    role: 'Associate Software Engineer / Server Technologies',
    eligibility: {
      cgpa: '7.0+ CGPA (65%+ in 10th & 12th)',
      backlogs: 'No active backlogs allowed',
      gaps: 'Up to 1 year gap allowed',
      branches: 'CS, IT, ECE, EE, MCA'
    },
    required_skills: ['Database Internals & SQL', 'Core Java / C++', 'Operating Systems & Concurrency', 'Data Structures', 'Networking Protocols'],
    aptitude: 'Advanced quantitative math, algebra, geometry, permutations & combinations',
    logical_reasoning: 'Data interpretation, flowcharts, critical reasoning, syllogisms',
    programming_fundamentals: 'Java memory model, garbage collection, SQL normalization & indexing, process synchronization',
    coding_practice: 'Medium level DSA (Trees, Graphs, Arrays, HashMaps), Oracle online assessment simulation',
    technical_interview: 'Intensive database queries, indexing trade-offs, ACID internals, project deep-dive',
    hr_interview: 'Behavioral assessment, communication skills, career ambition, adaptability'
  },
  tcs: {
    name: 'TCS',
    tier: 'Tier 2',
    role: 'Assistant System Engineer (Ninja & Digital Cadres)',
    eligibility: {
      cgpa: '60% or 6.0 CGPA throughout 10th, 12th, and Degree',
      backlogs: 'Max 1 active backlog at assessment time (must clear before joining)',
      gaps: 'Overall gap in academics not exceeding 24 months',
      branches: 'All Engineering Streams, MCA, M.Sc'
    },
    required_skills: ['TCS NQT Cognitive Aptitude', 'Foundation & Advanced Programming (C/Java/Python)', 'OOP Concepts', 'Basic SQL & Databases', 'Verbal Communication'],
    aptitude: 'TCS NQT Numerical Ability (Arithmetic, Profit-Loss, Time-Speed-Distance, Percentages, Mensuration)',
    logical_reasoning: 'Reasoning Ability (Data arrangements, Blood Relations, Coding-Decoding, Visual reasoning)',
    programming_fundamentals: 'Variables, loops, functions, array operations, basic recursion, string manipulation',
    coding_practice: 'TCS NQT Hands-on Coding (1 easy + 1 medium problem on arrays, strings, basic math)',
    technical_interview: 'Basic DSA, final year project walkthrough, SQL queries, OOP principles explanation',
    hr_interview: 'TCS core values, willingness to relocate, shift flexibility, communication confidence'
  },
  infosys: {
    name: 'Infosys',
    tier: 'Tier 2',
    role: 'Systems Engineer / Specialist Programmer (SES/SP)',
    eligibility: {
      cgpa: '60%+ in 10th, 12th, and 65%+ in B.Tech/B.E.',
      backlogs: 'Zero active backlogs',
      gaps: 'Maximum 1 year gap',
      branches: 'BE, B.Tech, ME, M.Tech, MCA, M.Sc (Comp Sci/IT)'
    },
    required_skills: ['Infosys Pseudo-code Test', 'Mathematical Ability', 'Data Structures (Arrays, Stacks, Queues)', 'Python / Java / C++', 'Verbal Fluency'],
    aptitude: 'Mathematical Thinking, Cryptarithmetic puzzles, Number Series, Permutations',
    logical_reasoning: 'Critical reasoning, data sufficiency, syllogisms, analytical puzzles',
    programming_fundamentals: 'Pseudocode dry-running, time complexity tracing, loop invariant analysis',
    coding_practice: 'HackWithInfy / SP coding round (Dynamic Programming, Greedy Algorithms, Graph BFS/DFS)',
    technical_interview: 'Pseudocode explanation, core CS subjects (OS, DBMS, CN), resume project defense',
    hr_interview: 'Infosys culture, behavioral situational judgment, teamwork, long-term commitment'
  },
  wipro: {
    name: 'Wipro',
    tier: 'Tier 2',
    role: 'Project Engineer (Elite & Turbo National Talent Hunt)',
    eligibility: {
      cgpa: '60% or 6.0 CGPA in 10th, 12th, and Graduation',
      backlogs: 'Max 1 backlog allowed at test time (must clear by joining)',
      gaps: 'Max 3 years academic gap permitted between 10th and graduation',
      branches: 'All Engineering Branches (except Fashion, Food, Textile, Agriculture)'
    },
    required_skills: ['Wipro NLTH Aptitude', 'Written English Comprehension', 'Coding in Java / C / C++ / Python', 'OOP Principles', 'Database Basics'],
    aptitude: 'Quantitative aptitude, speed arithmetic, ratios, time and work',
    logical_reasoning: 'Logical deduction, coding-decoding, statement assumptions, series completion',
    programming_fundamentals: 'Data types, conditional statements, nested loops, basic functions, pointer basics',
    coding_practice: 'Wipro NLTH Coding section (Automata test: 2 coding questions on string reversal, array elements)',
    technical_interview: 'Questions on favorite programming language, basic sorting algorithms, project explanation',
    hr_interview: 'Introduction, relocation readiness, strengths/weaknesses, handling deadline stress'
  },
  accenture: {
    name: 'Accenture',
    tier: 'Tier 2',
    role: 'Associate Software Engineer (ASE) / Advanced ASE',
    eligibility: {
      cgpa: '65% or 6.5 CGPA with no standing backlogs',
      backlogs: 'Zero active backlogs at assessment',
      gaps: 'Maximum 1 year gap permitted',
      branches: 'All B.E. / B.Tech / M.E. / M.Tech / MCA branches'
    },
    required_skills: ['Cognitive Aptitude', 'Cloud & Security Basics', 'Pseudo-code', 'Automata Fix Coding', 'Effective Communication'],
    aptitude: 'Critical thinking, problem-solving, abstract reasoning, numerical ability',
    logical_reasoning: 'Diagrammatic series, arrangement puzzles, syllogistic reasoning',
    programming_fundamentals: 'Pseudocode execution, algorithmic trace, logic debugging, syntax corrections',
    coding_practice: 'Accenture Coding Assessment (2 coding problems on arrays, strings, bit manipulation)',
    technical_interview: 'Merged Tech+HR interview, discussion of resume projects, cloud fundamentals, problem-solving mindset',
    hr_interview: 'Collaboration scenarios, client handling attitude, adaptability, communication clarity'
  },
  cognizant: {
    name: 'Cognizant',
    tier: 'Tier 2',
    role: 'Programmer Analyst Trainee (GenC & GenC Next)',
    eligibility: {
      cgpa: '60%+ throughout 10th, 12th, and Diploma/UG/PG',
      backlogs: 'No active backlogs allowed',
      gaps: 'Maximum 1 year educational gap',
      branches: 'All B.E. / B.Tech / MCA streams'
    },
    required_skills: ['Cognitive Skill Assessment', 'SQL Queries & Joins', 'Java / Python / C++', 'Basic DSA', 'Business English'],
    aptitude: 'Quantitative aptitude, data interpretation, arithmetic word problems',
    logical_reasoning: 'Analytical reasoning, code snippet interpretation, attention to detail',
    programming_fundamentals: 'Syntax tracing, basic algorithmic logic, conditional execution, arrays',
    coding_practice: 'GenC Next coding round (2-3 questions on arrays, recursion, sliding window)',
    technical_interview: 'Project deep dive, basic database concepts, simple sorting algorithms, core Java/Python',
    hr_interview: 'Willingness to learn new tech stacks, shift flexibility, teamwork examples'
  },
  capgemini: {
    name: 'Capgemini',
    tier: 'Tier 2',
    role: 'Analyst / Senior Analyst',
    eligibility: {
      cgpa: '60%+ in 10th, 12th, and Diploma/Graduation',
      backlogs: 'No active backlogs allowed',
      gaps: 'Maximum 1-2 years gap',
      branches: 'B.Tech / B.E. in CS, IT, Circuit branches'
    },
    required_skills: ['Game-Based Cognitive Aptitude', 'Pseudocode Tracing', 'English Communication', 'Technical Fundamentals', 'Behavioral Competencies'],
    aptitude: 'Capgemini Game-Based Aptitude (Deductive-inductive games, grid challenges, spatial games)',
    logical_reasoning: 'Grid challenge, motion challenge, switch challenge, digit challenge',
    programming_fundamentals: 'Pseudocode syntax tracing, recursion, loop conditions, data types',
    coding_practice: 'Coding round (1-2 basic to medium problems on arrays and strings)',
    technical_interview: 'Core technical questions on Java/Python, database queries, project role',
    hr_interview: 'Cultural alignment, relocation flexibility, team collaboration, career goals'
  }
};

interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
}

interface PracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correct_option: number;
  explanation: string;
}

interface MiniAssessment {
  id: string;
  title: string;
  questions: PracticeQuestion[];
}

interface DayItem {
  dayNumber: number;
  title: string;
  goal: string;
  category: string;
  durationMinutes: number;
  status: 'active' | 'completed' | 'locked';
  tasks: TaskItem[];
  learning_materials?: {
    topic_explanation: string;
    key_formulas_or_rules: string[];
    common_mistakes_to_avoid: string[];
  };
  practice_questions?: PracticeQuestion[];
  mini_assessment?: MiniAssessment;
  checkpoint?: string;
  checkpoint_completed?: boolean;
  is_assessment_day?: boolean;
}

interface RecoveryRoadmap {
  id: string;
  tagline: string;
  status: string;
  failed_company?: string;
  failed_round_number?: number;
  failed_round?: string;
  focus_summary?: string;
  failure_reason?: string;
  target_role: string;
  selected_companies: string[];
  previous_assessment_score: number;
  previous_topic_scores: { topic: string; score: number; status: string }[];
  weak_topics: string[];
  start_date: string;
  assessment_date: string;
  reminder_date: string;
  completed_tasks_count: number;
  total_tasks_count: number;
  progress_percent?: number;
  days: DayItem[];
  created_at?: string;
}

interface RoadmapHistoryItem {
  id: string;
  status: string;
  failed_company: string;
  failed_round_number: number;
  failed_round: string;
  previous_score: number;
  new_score?: number | null;
  created_at: string;
  progress_percent: number;
  plan: RecoveryRoadmap;
}

interface DeltaSwitchResult {
  source_company: string;
  target_company: string;
  target_tier: string;
  retained_skills: string[];
  missing_skills: string[];
  delta_roadmap: {
    step: number;
    title: string;
    desc: string;
    skills?: string[];
    focus?: string;
  }[];
  summary: string;
}

export const RoadmapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile } = useUserStore();

  const requestedMode = (searchParams.get('mode') || 'company').toUpperCase();
  const [activeTabMode, setActiveTabMode] = useState<'COMPANY' | 'RECOVERY' | 'HISTORY'>(
    requestedMode === 'RECOVERY' ? 'RECOVERY' : requestedMode === 'HISTORY' ? 'HISTORY' : 'COMPANY'
  );

  // Company Roadmap State
  const [selectedCompanyKey, setSelectedCompanyKey] = useState<string>('google');
  const [activeTier, setActiveTier] = useState<'tier1' | 'tier2'>('tier1');

  // Recovery Roadmap State
  const [roadmap, setRoadmap] = useState<RecoveryRoadmap | null>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(true);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // History State
  const [historyList, setHistoryList] = useState<RoadmapHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [viewingHistoricalPlan, setViewingHistoricalPlan] = useState<RecoveryRoadmap | null>(null);

  // Company Switcher (Delta Calculator) Modal
  const [showDeltaModal, setShowDeltaModal] = useState(false);
  const [deltaSourceComp, setDeltaSourceComp] = useState('TCS');
  const [deltaTargetComp, setDeltaTargetComp] = useState('Accenture');
  const [calculatingDelta, setCalculatingDelta] = useState(false);
  const [deltaResult, setDeltaResult] = useState<DeltaSwitchResult | null>(null);

  // Simulation Center Modal
  const [showSimModal, setShowSimModal] = useState(false);
  const [simCompany, setSimCompany] = useState('TCS');
  const [simRound, setSimRound] = useState(1);
  const [simScore, setSimScore] = useState(45);
  const [simulating, setSimulating] = useState(false);
  const [simSuccessMsg, setSimSuccessMsg] = useState('');

  // Daily Workspace State
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [miniQuizAnswers, setMiniQuizAnswers] = useState<Record<string, number>>({});
  const [miniQuizSubmitted, setMiniQuizSubmitted] = useState<Record<string, boolean>>({});
  const [miniQuizScore, setMiniQuizScore] = useState<Record<string, number>>({});

  // Load active recovery roadmap from backend
  const loadActiveRoadmap = useCallback(async () => {
    setLoadingRoadmap(true);
    try {
      const res = await api.get<any>('/api/recovery-roadmap/current');
      if (res.data?.data) {
        setRoadmap(res.data.data);
      } else {
        setRoadmap(null);
      }
    } catch {
      setRoadmap(null);
    } finally {
      setLoadingRoadmap(false);
    }
  }, []);

  // Load history from backend
  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await api.get<any>('/api/recovery-roadmap/history');
      if (res.data?.data) {
        setHistoryList(res.data.data);
      }
    } catch {
      setHistoryList([]);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadActiveRoadmap();
    void loadHistory();
  }, [loadActiveRoadmap, loadHistory]);

  // Handle switching tabs
  const handleTabChange = (mode: 'COMPANY' | 'RECOVERY' | 'HISTORY') => {
    setActiveTabMode(mode);
    setViewingHistoricalPlan(null);
    setSearchParams({ mode: mode.toLowerCase() });
  };

  // Toggle daily task
  const handleToggleTask = async (dayNumber: number, taskId: string) => {
    const targetPlan = viewingHistoricalPlan || roadmap;
    if (!targetPlan) return;

    try {
      const res = await api.post<any>('/api/recovery-roadmap/tasks/toggle', {
        day_number: dayNumber,
        task_id: taskId,
      });
      if (res.data?.data) {
        if (viewingHistoricalPlan) {
          setViewingHistoricalPlan(res.data.data);
        } else {
          setRoadmap(res.data.data);
        }
      }
    } catch {
      // Local fallback
      const updatedDays = targetPlan.days.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
        };
      });
      const completedCount = updatedDays.reduce((acc, d) => acc + d.tasks.filter((t) => t.completed).length, 0);
      const totalCount = updatedDays.reduce((acc, d) => acc + d.tasks.length, 0);
      const updatedPlan = {
        ...targetPlan,
        days: updatedDays,
        completed_tasks_count: completedCount,
        progress_percent: Math.round((completedCount / (totalCount || 1)) * 100),
      };
      if (viewingHistoricalPlan) {
        setViewingHistoricalPlan(updatedPlan);
      } else {
        setRoadmap(updatedPlan);
      }
    }
  };

  // Compute Delta Switch
  const handleCalculateDelta = async () => {
    setCalculatingDelta(true);
    try {
      const res = await api.post<any>('/api/recovery-roadmap/delta-switch', {
        source_company: deltaSourceComp,
        target_company: deltaTargetComp,
      });
      if (res.data?.data) {
        setDeltaResult(res.data.data);
      }
    } catch (err: any) {
      console.error('Delta calculation failed:', err);
    } finally {
      setCalculatingDelta(false);
    }
  };

  // Trigger simulated assessment failure
  const handleSimulateAssessment = async (isPass: boolean) => {
    setSimulating(true);
    setSimSuccessMsg('');

    if (isPass) {
      setTimeout(() => {
        setSimSuccessMsg(`🎉 Congratulations! You cleared ${simCompany} Round ${simRound}! Moving you to Round ${simRound + 1} preparation.`);
        setSimulating(false);
      }, 700);
      return;
    }

    try {
      const res = await api.post<any>('/api/recovery-roadmap/trigger-failure', {
        company: simCompany,
        failed_round_number: simRound,
        score: simScore,
        failure_reason: `Attempt score of ${simScore}% did not satisfy ${simCompany} Round ${simRound} cut-off.`,
      });
      if (res.data?.data) {
        setRoadmap(res.data.data);
        setSimSuccessMsg(`Generated personalized 7-Day Recovery Roadmap for ${simCompany} Round ${simRound}!`);
        void loadHistory();
        setTimeout(() => {
          setShowSimModal(false);
          setActiveTabMode('RECOVERY');
          setSearchParams({ mode: 'recovery' });
        }, 1200);
      }
    } catch (err: any) {
      setSimSuccessMsg('Assessment simulation completed. Check roadmap!');
    } finally {
      setSimulating(false);
    }
  };

  // Submit Mini Quiz
  const handleGradeMiniQuiz = (dayKey: string, questions: PracticeQuestion[]) => {
    let correct = 0;
    questions.forEach((q, idx) => {
      const chosen = miniQuizAnswers[`${dayKey}_${idx}`];
      if (chosen === q.correct_option) {
        correct++;
      }
    });
    setMiniQuizScore((prev) => ({ ...prev, [dayKey]: correct }));
    setMiniQuizSubmitted((prev) => ({ ...prev, [dayKey]: true }));
  };

  // Active plan to display (either historical or current active)
  const displayPlan = viewingHistoricalPlan || roadmap;
  const activeDay = displayPlan?.days?.[selectedDayIndex] || displayPlan?.days?.[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-[#0070AD]/30 selection:text-white pb-24 px-2 sm:px-4">
      {/* ── TOP HEADER WITH HIGH-CONTRAST MODE SWITCHER & NO OVERLAPPING ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => handleTabChange('COMPANY')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTabMode === 'COMPANY'
                ? 'bg-[#0070AD] text-white shadow-md font-extrabold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Company Placement Roadmaps</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('RECOVERY')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTabMode === 'RECOVERY'
                ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md font-extrabold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-500 dark:text-amber-300" />
            <span>7-Day Recovery Roadmap</span>
            {roadmap && (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-700 dark:text-rose-200 border border-rose-400/30">
                Active
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('HISTORY')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTabMode === 'HISTORY'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md font-extrabold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Roadmap History</span>
            {historyList.length > 0 && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                {historyList.length}
              </span>
            )}
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setShowDeltaModal(true);
              void handleCalculateDelta();
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-[#0070AD] hover:bg-slate-50 dark:hover:bg-white/10 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            <span>Company Switching Delta</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSimModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white hover:shadow-md hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Simulate Assessment Test</span>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MODE 1: COMPANY-WISE PLACEMENT ROADMAP (TIER 1 & TIER 2)
      ══════════════════════════════════════════════════════════════ */}
      {activeTabMode === 'COMPANY' && (
        <div className="space-y-6">
          {/* Tier Selection Pills */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-slate-500 dark:text-slate-400">
                  Select Recruiter Tier:
                </span>
                <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTier('tier1');
                      setSelectedCompanyKey('google');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTier === 'tier1'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                    }`}
                  >
                    Tier 1 (Product Tech)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTier('tier2');
                      setSelectedCompanyKey('tcs');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTier === 'tier2'
                        ? 'bg-[#0070AD] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                    }`}
                  >
                    Tier 2 (Enterprise & IT)
                  </button>
                </div>
              </div>

              <span className="text-xs text-slate-500 font-mono">
                {activeTier === 'tier1' ? 'Elite Global Brands & High CTC' : 'Mass & Differential Recruiters'}
              </span>
            </div>

            {/* Recruiter Selector Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(activeTier === 'tier1' ? TIER_1_COMPANIES : TIER_2_COMPANIES).map((compName) => {
                const key = compName.toLowerCase();
                const isSelected = selectedCompanyKey === key;
                return (
                  <button
                    key={compName}
                    type="button"
                    onClick={() => setSelectedCompanyKey(key)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 shadow-xs ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-md font-extrabold ring-2 ring-[#0070AD]/30'
                        : 'bg-white dark:bg-[#0B1528] text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-white/10 hover:border-[#0070AD] hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>🏢 {compName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recruiter 8-Section Comprehensive Blueprint */}
          {(() => {
            const spec = COMPANY_SPECS[selectedCompanyKey] || COMPANY_SPECS['google'];

            return (
              <div className="space-y-6">
                {/* Hero Card */}
                <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white dark:bg-gradient-to-br dark:from-[#0B1528] dark:via-[#0F1E3A] dark:to-[#091122] border border-slate-200 dark:border-white/10 shadow-lg">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="space-y-2.5 max-w-3xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                          {spec.tier}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                          Role: {spec.role}
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {spec.name} Complete Preparation Roadmap
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Follow this company-calibrated 8-stage roadmap covering every phase from eligibility and aptitude through live coding and technical defense.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSimCompany(spec.name);
                          setShowSimModal(true);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Attempt {spec.name} Assessment</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeltaSourceComp(spec.name);
                          setShowDeltaModal(true);
                          void handleCalculateDelta();
                        }}
                        className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#0070AD] text-slate-800 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                        <span>Switch from {spec.name}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ── 8 SECTIONS AS REQUESTED ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 1. Eligibility Criteria */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0070AD] dark:text-[#00C2FF]">
                        <GraduationCap className="w-4 h-4" />
                        <span>1. Eligibility Criteria</span>
                      </div>
                      <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                        <div>
                          <strong className="text-slate-900 dark:text-white block font-mono text-[11px]">CGPA / Score:</strong>
                          <span>{spec.eligibility.cgpa}</span>
                        </div>
                        <div>
                          <strong className="text-slate-900 dark:text-white block font-mono text-[11px]">Backlogs:</strong>
                          <span>{spec.eligibility.backlogs}</span>
                        </div>
                        <div>
                          <strong className="text-slate-900 dark:text-white block font-mono text-[11px]">Academic Gaps:</strong>
                          <span>{spec.eligibility.gaps}</span>
                        </div>
                        <div>
                          <strong className="text-slate-900 dark:text-white block font-mono text-[11px]">Eligible Branches:</strong>
                          <span>{spec.eligibility.branches}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Required Skills */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="w-4 h-4" />
                        <span>2. Required Skills</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {spec.required_skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 3. Aptitude Preparation */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <Target className="w-4 h-4" />
                        <span>3. Aptitude Preparation</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.aptitude}
                      </p>
                    </div>
                  </div>

                  {/* 4. Logical Reasoning */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400">
                        <Sparkles className="w-4 h-4" />
                        <span>4. Logical Reasoning</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.logical_reasoning}
                      </p>
                    </div>
                  </div>

                  {/* 5. Programming Fundamentals */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
                        <Code2 className="w-4 h-4" />
                        <span>5. Programming Fundamentals</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.programming_fundamentals}
                      </p>
                    </div>
                  </div>

                  {/* 6. Coding Practice */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
                        <Zap className="w-4 h-4" />
                        <span>6. Coding Practice</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.coding_practice}
                      </p>
                    </div>
                  </div>

                  {/* 7. Technical Interview Preparation */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        <ShieldCheck className="w-4 h-4" />
                        <span>7. Technical Interview</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.technical_interview}
                      </p>
                    </div>
                  </div>

                  {/* 8. HR Interview Preparation */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                        <Award className="w-4 h-4" />
                        <span>8. HR Interview</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {spec.hr_interview}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 2: AI-POWERED 7-DAY RECOVERY ROADMAP
      ══════════════════════════════════════════════════════════════ */}
      {activeTabMode === 'RECOVERY' && (
        <div className="space-y-6">
          {/* EMPTY STATE IF NO FAILURE OCCURRED YET */}
          {(!roadmap && !viewingHistoricalPlan) ? (
            <div className="p-10 sm:p-14 rounded-3xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-center max-w-3xl mx-auto shadow-md space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
                <Flame className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Recovery Roadmap Empty State
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  Your 7-Day Recovery Roadmap
                </h2>
                <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                  No recovery roadmap available yet.
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
                Complete a company assessment to unlock your personalized AI recovery roadmap. If you don't clear an assessment, AI will analyze your performance and create a personalized 7-day improvement plan.
              </p>

              <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
                <Link
                  to="/app/assessment"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Attempt Company Assessment</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowSimModal(true)}
                  className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold hover:border-[#0070AD] hover:bg-slate-50 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>Simulate Failure Trigger</span>
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE OR HISTORICAL 7-DAY RECOVERY PLAN */
            <div className="space-y-6">
              {/* Back to Active Banner if viewing historical plan */}
              {viewingHistoricalPlan && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/40 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
                    <History className="w-4 h-4" />
                    <span>Viewing Archived Roadmap for <strong>{viewingHistoricalPlan.failed_company} Round {viewingHistoricalPlan.failed_round_number}</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingHistoricalPlan(null)}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 transition-colors"
                  >
                    Return to Active Roadmap
                  </button>
                </div>
              )}

              {/* Failure Diagnostics Banner */}
              {displayPlan && (
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-[#0F1E3A] to-[#0B1528] text-white border border-white/10 shadow-xl space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {displayPlan.failed_round || 'Assessment Failure'}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          Target: {displayPlan.failed_company || 'TCS'}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black">
                        AI Adaptive 7-Day Precision Recovery Sprint
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                        {displayPlan.focus_summary || 'Targeted remediation curriculum tailored directly to your score diagnostics.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-right shrink-0">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">Assessment Score</span>
                      <span className="text-3xl font-black text-rose-400">{displayPlan.previous_assessment_score}%</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Below 70% Benchmark</span>
                    </div>
                  </div>

                  {/* Weak topics chips */}
                  {displayPlan.weak_topics && (
                    <div className="pt-2 border-t border-white/10 flex items-center gap-2 flex-wrap text-xs">
                      <span className="text-slate-400 font-mono">Identified Weak Areas:</span>
                      {displayPlan.weak_topics.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 font-semibold"
                        >
                          ⚠️ {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Day Selector Pills (Day 1 to Day 7) */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {displayPlan?.days?.map((d, idx) => {
                  const isSelected = selectedDayIndex === idx;
                  const isDone = d.status === 'completed';
                  return (
                    <button
                      key={d.dayNumber}
                      type="button"
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                        isSelected
                          ? 'bg-[#0070AD] text-white shadow-md font-extrabold ring-2 ring-[#0070AD]/30'
                          : isDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                          : 'bg-white dark:bg-[#0B1528] text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 hover:border-[#0070AD]'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>Day {d.dayNumber}: {d.category}</span>
                    </button>
                  );
                })}
              </div>

              {/* ── ACTIVE DAY WORKSPACE (LEARNING MATERIALS, PRACTICE QUESTIONS, MINI-ASSESSMENT) ── */}
              {activeDay && (
                <div className="space-y-6">
                  {/* Day Overview Header */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold uppercase text-[#0070AD] dark:text-[#00C2FF]">
                          Day {activeDay.dayNumber} Curriculum
                        </span>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                          {activeDay.title}
                        </h3>
                      </div>
                      <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300">
                        ⏱️ Estimated Time: {activeDay.durationMinutes} mins
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      <strong>Goal:</strong> {activeDay.goal}
                    </p>
                  </div>

                  {/* 1. Learning Materials & Explanations */}
                  {activeDay.learning_materials && (
                    <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#0070AD] dark:text-[#00C2FF]">
                        <BookOpen className="w-4 h-4" />
                        <span>Core Learning Materials & Topic Explanation</span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {activeDay.learning_materials.topic_explanation}
                      </div>

                      {/* Formulas & Rules */}
                      {activeDay.learning_materials.key_formulas_or_rules?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                            📌 Key Formulas & Rules to Master:
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {activeDay.learning_materials.key_formulas_or_rules.map((rule, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2"
                              >
                                <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                <span>{rule}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Common Mistakes */}
                      {activeDay.learning_materials.common_mistakes_to_avoid?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase font-mono tracking-wider">
                            ⚠️ Common Mistakes to Avoid:
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {activeDay.learning_materials.common_mistakes_to_avoid.map((mistake, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2"
                              >
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                                <span>{mistake}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Practice Questions with Answers */}
                  {activeDay.practice_questions && activeDay.practice_questions.length > 0 && (
                    <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckSquare className="w-4 h-4" />
                          <span>Practice Questions ({activeDay.practice_questions.length} Problems)</span>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">Solve and verify explanation</span>
                      </div>

                      <div className="space-y-3">
                        {activeDay.practice_questions.map((pq, qIdx) => {
                          const isRevealed = Boolean(revealedSolutions[pq.id]);
                          return (
                            <div
                              key={pq.id}
                              className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                                  Q{qIdx + 1}. {pq.question}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedSolutions((prev) => ({
                                      ...prev,
                                      [pq.id]: !prev[pq.id],
                                    }))
                                  }
                                  className="text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] hover:underline shrink-0 cursor-pointer"
                                >
                                  {isRevealed ? 'Hide Solution' : 'Reveal Solution'}
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                {pq.options.map((opt, oIdx) => (
                                  <div
                                    key={oIdx}
                                    className={`p-2.5 rounded-lg border ${
                                      isRevealed && oIdx === pq.correct_option
                                        ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold'
                                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                                    }`}
                                  >
                                    <span className="font-mono font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                                    <span>{opt}</span>
                                  </div>
                                ))}
                              </div>

                              {isRevealed && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-900 dark:text-emerald-200"
                                >
                                  <strong>💡 Correct Answer: {String.fromCharCode(65 + pq.correct_option)}</strong>
                                  <p className="mt-1">{pq.explanation}</p>
                                </motion.div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3. Daily Mini-Assessment */}
                  {activeDay.mini_assessment && (
                    <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-400">
                          <Zap className="w-4 h-4 fill-current" />
                          <span>{activeDay.mini_assessment.title}</span>
                        </div>
                        {miniQuizSubmitted[`day_${activeDay.dayNumber}`] && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                            Score: {miniQuizScore[`day_${activeDay.dayNumber}`]} / {activeDay.mini_assessment.questions.length}
                          </span>
                        )}
                      </div>

                      <div className="space-y-4">
                        {activeDay.mini_assessment.questions.map((mq, mqIdx) => {
                          const answerKey = `day_${activeDay.dayNumber}_${mqIdx}`;
                          const selectedOption = miniQuizAnswers[answerKey];
                          const isSubmitted = Boolean(miniQuizSubmitted[`day_${activeDay.dayNumber}`]);

                          return (
                            <div
                              key={mq.id}
                              className="p-4 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-3"
                            >
                              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                {mqIdx + 1}. {mq.question}
                              </p>

                              <div className="space-y-1.5">
                                {mq.options.map((opt, optIdx) => {
                                  const isSelected = selectedOption === optIdx;
                                  const isCorrect = optIdx === mq.correct_option;
                                  return (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      disabled={isSubmitted}
                                      onClick={() =>
                                        setMiniQuizAnswers((prev) => ({
                                          ...prev,
                                          [answerKey]: optIdx,
                                        }))
                                      }
                                      className={`w-full text-left p-3 rounded-lg text-xs font-medium border transition-all flex items-center justify-between ${
                                        isSubmitted
                                          ? isCorrect
                                            ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold'
                                            : isSelected
                                            ? 'bg-rose-100 text-rose-900 border-rose-400'
                                            : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200'
                                          : isSelected
                                          ? 'bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF] border-[#0070AD] font-bold'
                                          : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                                      }`}
                                    >
                                      <span>
                                        <strong className="mr-2 font-mono">{String.fromCharCode(65 + optIdx)}.</strong>
                                        {opt}
                                      </span>
                                      {isSelected && !isSubmitted && <Check className="w-3.5 h-3.5 text-[#0070AD]" />}
                                    </button>
                                  );
                                })}
                              </div>

                              {isSubmitted && (
                                <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                                  <strong>Explanation:</strong> {mq.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}

                        {!miniQuizSubmitted[`day_${activeDay.dayNumber}`] && (
                          <button
                            type="button"
                            onClick={() =>
                              handleGradeMiniQuiz(
                                `day_${activeDay.dayNumber}`,
                                activeDay.mini_assessment!.questions
                              )
                            }
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 fill-current" />
                            <span>Grade Day {activeDay.dayNumber} Mini-Assessment</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 4. Daily Action Tasks Checklist */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <ListTodo className="w-4 h-4 text-[#0070AD]" />
                      <span>Daily Action Checklist</span>
                    </h4>

                    <div className="space-y-2">
                      {activeDay.tasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => handleToggleTask(activeDay.dayNumber, task.id)}
                          className={`p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                            task.completed
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 text-emerald-900 dark:text-emerald-200 line-through'
                              : 'bg-white dark:bg-[#070D18] border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-[#0070AD]'
                          }`}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className="text-xs font-medium">{task.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 3: IMMUTABLE ROADMAP HISTORY
      ══════════════════════════════════════════════════════════════ */}
      {activeTabMode === 'HISTORY' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Roadmap Attempt History
              </h2>
              <p className="text-xs text-slate-500">
                Every recovery plan generated from past assessment attempts is archived here without being overwritten.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
              Total Attempts: {historyList.length}
            </span>
          </div>

          {historyList.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 text-center space-y-3">
              <History className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No archived roadmaps in history.
              </p>
              <p className="text-xs text-slate-500">
                Whenever you fail a company assessment round, a new 7-day roadmap is saved here permanently.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {historyList.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-xs hover:border-[#0070AD] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                        Attempt #{historyList.length - idx}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#0070AD]/10 text-[#0070AD] dark:text-[#00C2FF]">
                        🏢 {item.failed_company}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200">
                        Failed Round {item.failed_round_number}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Score: <strong className="text-rose-600 dark:text-rose-400">{item.previous_score}%</strong> • Generated: {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setViewingHistoricalPlan(item.plan);
                        setActiveTabMode('RECOVERY');
                        setSelectedDayIndex(0);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0070AD] hover:bg-[#005a8c] text-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Inspect Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 1: COMPANY SWITCHING DELTA CALCULATOR
      ══════════════════════════════════════════════════════════════ */}
      {showDeltaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-white dark:bg-[#0B1528] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Company Switching Delta Engine
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDeltaModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Switching from one recruiter to another? AI identifies skills you already learned and outputs a delta roadmap covering only the additional requirements.
            </p>

            {/* Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  1. Current / Prepared Company:
                </label>
                <select
                  value={deltaSourceComp}
                  onChange={(e) => setDeltaSourceComp(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <optgroup label="Tier 1">
                    {TIER_1_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                  <optgroup label="Tier 2">
                    {TIER_2_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  2. Target Switch Company:
                </label>
                <select
                  value={deltaTargetComp}
                  onChange={(e) => setDeltaTargetComp(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <optgroup label="Tier 1">
                    {TIER_1_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                  <optgroup label="Tier 2">
                    {TIER_2_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={calculatingDelta}
              onClick={handleCalculateDelta}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{calculatingDelta ? 'Computing Skill Delta...' : `Compute Delta: ${deltaSourceComp} ➔ ${deltaTargetComp}`}</span>
            </button>

            {/* Delta Results */}
            {deltaResult && (
              <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200">
                  {deltaResult.summary}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Retained Skills */}
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 space-y-2">
                    <span className="text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300 uppercase block">
                      ✅ Already Mastered (Retained):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {deltaResult.retained_skills.length > 0 ? (
                        deltaResult.retained_skills.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 font-semibold">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">General coding foundations</span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 space-y-2">
                    <span className="text-[11px] font-mono font-bold text-amber-800 dark:text-amber-300 uppercase block">
                      ⚡ Missing Skills to Bridge:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {deltaResult.missing_skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 font-semibold">
                          +{s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3-Step Transition Roadmap */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono">
                    Transition Action Plan:
                  </h4>
                  {deltaResult.delta_roadmap.map((st) => (
                    <div
                      key={st.step}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs space-y-1"
                    >
                      <strong className="text-slate-900 dark:text-white block font-semibold">
                        Step {st.step}: {st.title}
                      </strong>
                      <p className="text-slate-600 dark:text-slate-400">{st.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 2: ASSESSMENT TEST SIMULATOR (PASS / FAIL TRIGGER)
      ══════════════════════════════════════════════════════════════ */}
      {showSimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-white dark:bg-[#0B1528] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500 fill-current" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Company Assessment Simulator
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSimModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Simulate taking a placement assessment round for any company. Choose to pass (moves to next round) or fail (triggers round-specific 7-day adaptive roadmap).
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Company</label>
                <select
                  value={simCompany}
                  onChange={(e) => setSimCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <optgroup label="Tier 1 Companies">
                    {TIER_1_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                  <optgroup label="Tier 2 Companies">
                    {TIER_2_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Assessment Round</label>
                <select
                  value={simRound}
                  onChange={(e) => setSimRound(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white font-bold"
                >
                  <option value={1}>Round 1: Online Aptitude & Cognitive Test</option>
                  <option value={2}>Round 2: Technical Coding & DSA Test</option>
                  <option value={3}>Round 3: Tech & HR Interview</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  <span>Simulated Test Score:</span>
                  <span className="font-mono font-bold text-rose-600">{simScore}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="95"
                  value={simScore}
                  onChange={(e) => setSimScore(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>
            </div>

            {simSuccessMsg && (
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 font-semibold">
                {simSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAssessment(false)}
                className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Simulate Failure (Generate Roadmap)</span>
              </button>

              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAssessment(true)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simulate Pass (Next Round)</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RoadmapPage;
'''

with open('src/pages/roadmap/index.tsx', 'w', encoding='utf-8') as f:
    f.write(roadmap_content)

print('Updated src/pages/roadmap/index.tsx successfully!')

