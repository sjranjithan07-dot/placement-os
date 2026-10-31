import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Code2,
  FileUp,
  LockKeyhole,
  MessageSquare,
  Play,
  RefreshCw,
  Sparkles,
  Building2,
  ArrowRight,
  ShieldCheck,
  Check,
  Target,
  Terminal,
  Mic,
  Zap,
  Star,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { useAssessmentStore } from '../../store/assessmentStore';
import { MOCK_COMPANIES } from '../../data/companies';
import { CompanyProfile } from '../../types/company';

type Round = {
  id: string;
  name: string;
  type: string;
  order: number;
  duration_minutes: number;
  topics: string[];
  thresholds: { pass: number };
  status: string;
  latest_attempt?: { score: number; outcome: string; created_at: string } | null;
};

type Company = {
  id: string;
  name: string;
  official_careers_url?: string;
  roles: { id: string; name: string }[];
  rounds: Round[];
};

type Journey = { resume_uploaded: boolean; rounds: Round[] };

const FALLBACK_COMPANIES: Company[] = [
  {
    id: 'google',
    name: 'Google',
    official_careers_url: 'https://careers.google.com',
    roles: [{ id: 'sde', name: 'Software Engineer (L3 Campus Track)' }],
    rounds: [
      {
        id: 'r1',
        name: 'Round 01: Quantitative & Logic Diagnostics',
        type: 'aptitude',
        order: 1,
        duration_minutes: 30,
        topics: ['Quantitative Reasoning', 'Logical Deduction', 'CS Fundamentals'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: { score: 84, outcome: 'PASS', created_at: '2026-10-07' },
      },
      {
        id: 'r2',
        name: 'Round 02: Data Structures & Algorithms Sandbox',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Dynamic Programming', 'Graph Traversal', 'Two Pointers'],
        thresholds: { pass: 80 },
        status: 'UNLOCKED',
        latest_attempt: { score: 88, outcome: 'PASS', created_at: '2026-10-08' },
      },
      {
        id: 'r3',
        name: 'Round 03: Googleyness & System Architecture Interview',
        type: 'interview',
        order: 3,
        duration_minutes: 45,
        topics: ['System Design', 'STAR Behavioral', 'Googleyness'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
    ],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    official_careers_url: 'https://amazon.jobs',
    roles: [{ id: 'sde', name: 'SDE-1 Campus Drive' }],
    rounds: [
      {
        id: 'r1',
        name: 'Round 01: Online Assessment (OA-1 & OA-2)',
        type: 'coding',
        order: 1,
        duration_minutes: 70,
        topics: ['Tree BFS/DFS', 'HashMaps', 'Sliding Window'],
        thresholds: { pass: 80 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r2',
        name: 'Round 02: 16 Leadership Principles & STAR Interview',
        type: 'interview',
        order: 2,
        duration_minutes: 45,
        topics: ['Customer Obsession', 'Ownership', 'STAR Rubric'],
        thresholds: { pass: 75 },
        status: 'LOCKED',
        latest_attempt: null,
      },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    official_careers_url: 'https://careers.microsoft.com',
    roles: [{ id: 'sde', name: 'SDE-1 IDC Track' }],
    rounds: [
      {
        id: 'r1',
        name: 'Round 01: Core CS & Logic Diagnostic',
        type: 'aptitude',
        order: 1,
        duration_minutes: 45,
        topics: ['OS & Memory', 'OOP Principles', 'Logic'],
        thresholds: { pass: 70 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r2',
        name: 'Round 02: Algorithmic Problem Solving',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Binary Trees', 'Recursion', 'Linked Lists'],
        thresholds: { pass: 75 },
        status: 'LOCKED',
        latest_attempt: null,
      },
    ],
  },
  {
    id: 'meta',
    name: 'Meta',
    official_careers_url: 'https://metacareers.com',
    roles: [{ id: 'sde', name: 'Software Engineer E3' }],
    rounds: [
      {
        id: 'r1',
        name: 'Round 01: Fast-Paced Coding Screen',
        type: 'coding',
        order: 1,
        duration_minutes: 45,
        topics: ['Graph BFS', 'Dynamic Programming', 'Array Manipulation'],
        thresholds: { pass: 85 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r2',
        name: 'Round 02: Behavioral & Product Architecture',
        type: 'interview',
        order: 2,
        duration_minutes: 45,
        topics: ['Product Sense', 'Communication', 'STAR Answers'],
        thresholds: { pass: 80 },
        status: 'LOCKED',
        latest_attempt: null,
      },
    ],
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    official_careers_url: 'https://www.flipkartcareers.com',
    roles: [{ id: 'sde', name: 'SDE-1 Machine Coding' }],
    rounds: [
      {
        id: 'r1',
        name: 'Round 01: Machine Coding & Clean Architecture',
        type: 'coding',
        order: 1,
        duration_minutes: 90,
        topics: ['OOP Design Patterns', 'Concurrency', 'In-Memory DB'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r2',
        name: 'Round 02: DSA & Technical Loop',
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Trie', 'Segment Trees', 'Optimization'],
        thresholds: { pass: 75 },
        status: 'LOCKED',
        latest_attempt: null,
      },
    ],
  },
];

function mapCompanyProfileToAssessmentCompany(comp: CompanyProfile): Company {
  const roleName = comp.role || 'Software Engineer';
  const roleId = 'sde';

  const rounds: Round[] = (comp.rounds || []).map((r, idx) => {
    const rawType = (r.type || '').toLowerCase();
    const roundType =
      rawType.includes('code') || rawType.includes('coding') || rawType.includes('technical') || rawType.includes('dsa')
        ? 'coding'
        : rawType.includes('interview') || rawType.includes('behavioral') || rawType.includes('hr')
        ? 'interview'
        : 'aptitude';

    return {
      id: `r${r.roundNumber || idx + 1}`,
      name: r.name.startsWith('Round') ? r.name : `Round 0${r.roundNumber || idx + 1}: ${r.name}`,
      type: roundType,
      order: r.roundNumber || idx + 1,
      duration_minutes: r.durationMinutes || 60,
      topics: r.keyTopics || comp.commonTopics || ['Fundamentals', 'Problem Solving'],
      thresholds: { pass: 75 },
      status: 'UNLOCKED',
      latest_attempt: null,
    };
  });

  return {
    id: comp.id.toLowerCase(),
    name: comp.name,
    official_careers_url: `https://www.google.com/search?q=${encodeURIComponent(comp.name)}+careers`,
    roles: [{ id: roleId, name: roleName }],
    rounds: rounds.length > 0 ? rounds : [
      {
        id: 'r1',
        name: `Round 01: ${comp.name} Screening Assessment`,
        type: 'aptitude',
        order: 1,
        duration_minutes: 45,
        topics: ['Quantitative Reasoning', 'Logical Deduction', 'CS Fundamentals'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r2',
        name: `Round 02: ${comp.name} Technical Coding Sandbox`,
        type: 'coding',
        order: 2,
        duration_minutes: 60,
        topics: ['Data Structures & Algorithms', 'Problem Solving'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
      {
        id: 'r3',
        name: `Round 03: ${comp.name} Technical & Culture Interview`,
        type: 'interview',
        order: 3,
        duration_minutes: 45,
        topics: ['System Design', 'Role Alignment', 'STAR Behavioral'],
        thresholds: { pass: 75 },
        status: 'UNLOCKED',
        latest_attempt: null,
      },
    ],
  };
}

const iconFor = (type: string) => (type === 'coding' ? Code2 : type === 'aptitude' ? Brain : MessageSquare);
const routeFor = (companyId: string, roleId: string, round: Round) =>
  round.type === 'coding'
    ? '/app/coding'
    : round.type === 'aptitude'
    ? `/app/company-round/${companyId}/${roleId}/${round.id}`
    : `/app/company-interview/${companyId}/${roleId}/${round.id}`;

const label = (status?: string | null) => (status || '').replaceAll('_', ' ');

export const AssessmentHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, targetCompanies } = useUserStore();
  const { aptitudePassed, codingPassed } = useAssessmentStore();
  const [assessmentView, setAssessmentView] = useState<'core-rounds' | 'company-oa'>('company-oa');

  // Candidate target company names from onboarding and profile
  const candidateTargetNames = useMemo(() => {
    const names: string[] = [];
    if (profile?.targetCompany) names.push(profile.targetCompany);
    if (targetCompanies && targetCompanies.length > 0) {
      targetCompanies.forEach(c => {
        if (!names.some(n => n.toLowerCase() === c.toLowerCase())) names.push(c);
      });
    }
    if (profile?.targetCompanies && profile.targetCompanies.length > 0) {
      profile.targetCompanies.forEach(c => {
        if (!names.some(n => n.toLowerCase() === c.toLowerCase())) names.push(c);
      });
    }
    return names.length > 0 ? names : ['Amazon', 'Google', 'Capgemini', 'TCS (Tata Consultancy Services)'];
  }, [profile?.targetCompany, profile?.targetCompanies, targetCompanies]);

  // All 36+ verified companies mapped from MOCK_COMPANIES
  const allMappedCompanies = useMemo(() => {
    return MOCK_COMPANIES.map(mapCompanyProfileToAssessmentCompany);
  }, []);

  // Candidate's target company objects
  const targetCompanyList = useMemo(() => {
    return candidateTargetNames.map(name => {
      const match = allMappedCompanies.find(
        c => c.name.toLowerCase() === name.toLowerCase() || c.id.toLowerCase() === name.toLowerCase()
      );
      if (match) return match;
      return {
        id: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name,
        roles: [{ id: 'sde', name: profile?.targetRole || 'Software Engineer' }],
        rounds: [
          {
            id: 'r1',
            name: `Round 01: ${name} Screening Assessment`,
            type: 'aptitude',
            order: 1,
            duration_minutes: 45,
            topics: ['Quantitative Reasoning', 'Logical Deduction', 'CS Fundamentals'],
            thresholds: { pass: 75 },
            status: 'UNLOCKED',
            latest_attempt: null,
          },
          {
            id: 'r2',
            name: `Round 02: ${name} Technical Coding Sandbox`,
            type: 'coding',
            order: 2,
            duration_minutes: 60,
            topics: ['Data Structures & Algorithms', 'Problem Solving'],
            thresholds: { pass: 75 },
            status: 'UNLOCKED',
            latest_attempt: null,
          },
          {
            id: 'r3',
            name: `Round 03: ${name} Technical & Culture Interview`,
            type: 'interview',
            order: 3,
            duration_minutes: 45,
            topics: ['System Design', 'Role Alignment', 'STAR Behavioral'],
            thresholds: { pass: 75 },
            status: 'UNLOCKED',
            latest_attempt: null,
          },
        ],
      } as Company;
    });
  }, [candidateTargetNames, allMappedCompanies, profile?.targetRole]);

  // Combined company catalog: Candidate targets first, then all others
  const [companies, setCompanies] = useState<Company[]>(() => {
    const others = allMappedCompanies.filter(c => !targetCompanyList.some(tc => tc.id === c.id));
    return [...targetCompanyList, ...others];
  });

  const [selectedId, setSelectedId] = useState<string>(() => {
    const primary = (profile?.targetCompany || targetCompanyList[0]?.name || '').toLowerCase();
    const match = targetCompanyList.find(c => c.name.toLowerCase() === primary || c.id === primary);
    return match ? match.id : targetCompanyList[0]?.id || 'amazon';
  });

  const [journey, setJourney] = useState<Journey | null>(null);
  const [loading, setLoading] = useState(false);

  // Sync companies & selection when targetCompanyList changes
  useEffect(() => {
    if (targetCompanyList.length > 0) {
      setCompanies(() => {
        const others = allMappedCompanies.filter(c => !targetCompanyList.some(tc => tc.id === c.id));
        return [...targetCompanyList, ...others];
      });
      const primary = (profile?.targetCompany || targetCompanyList[0]?.name || '').toLowerCase();
      const match = targetCompanyList.find(c => c.name.toLowerCase() === primary || c.id === primary);
      if (match) {
        setSelectedId(match.id);
      }
    }
  }, [targetCompanyList, allMappedCompanies, profile?.targetCompany]);

  useEffect(() => {
    const comp = companies.find((item) => item.id === selectedId) || companies[0];
    const roleId = comp?.roles[0]?.id || 'sde';
    if (!comp) return;

    api
      .post<Journey>('/api/journeys/start', { company_id: comp.id, role_id: roleId })
      .then(({ data }) => setJourney(data))
      .catch(() => {
        // Fallback journey using company's verified hiring rounds
        setJourney({
          resume_uploaded: true,
          rounds: comp.rounds,
        });
      });
  }, [companies, selectedId]);

  const company = companies.find((item) => item.id === selectedId) || companies[0];
  const rounds = journey?.rounds ?? company?.rounds ?? [];
  const cleared = rounds.filter((round) => ['PASS', 'EXCELLENT'].includes(round.status)).length;
  const current = rounds.find((round) => ['UNLOCKED', 'RESUME_REQUIRED', 'FAIL', 'PARTIAL'].includes(round.status));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-6xl mx-auto space-y-7 pb-12 font-sans selection:bg-primary-500/30 selection:text-white"
    >
      {/* Header Landmark */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
        <div>
          <Badge variant="ai" size="sm" dot>
            Unified Placement Assessment Center
          </Badge>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Placement Tests & Diagnostic Rounds
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] max-w-2xl leading-relaxed">
            Take your core placement diagnostic rounds (Aptitude, Coding Sandbox, AI Mock Interview) or simulate complete company-specific hiring drives.
          </p>
        </div>

        {/* View Switcher: Core Rounds vs Company OA */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 shrink-0">
          <button
            onClick={() => setAssessmentView('core-rounds')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              assessmentView === 'core-rounds'
                ? 'bg-[#0070AD] text-white shadow-sm'
                : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Core 3 Rounds</span>
          </button>
          <button
            onClick={() => setAssessmentView('company-oa')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              assessmentView === 'company-oa'
                ? 'bg-[#0070AD] text-white shadow-sm'
                : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Company Drives</span>
          </button>
        </div>
      </section>

      {/* VIEW 1: CORE 3 PLACEMENT ROUNDS */}
      {assessmentView === 'core-rounds' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Standard Campus Placement Stages
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Every campus and off-campus recruitment drive requires clearing these 3 core rounds.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
              Live Evaluation Ready
            </span>
          </div>

          <div className="space-y-4">
            {/* Round 1 Card */}
            <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 cg-card-shadow transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                        STAGE 01
                      </span>
                      <Badge variant={profile.scores?.aptitudeScore ? 'success' : 'ai'} size="xs">
                        {profile.scores?.aptitudeScore ? `Cleared: ${profile.scores.aptitudeScore}%` : 'Round 1 Essential'}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      Quantitative Aptitude & Logical Reasoning
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
                      Speed Maths, Number Systems, Logical Deduction & Core CS Fundamentals (DBMS, OS, OOP, Computer Networks).
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500 dark:text-[#64748B] font-mono">
                      <span>⏱ 30 Mins</span>
                      <span>•</span>
                      <span>📝 20 Multiple Choice Questions</span>
                      <span>•</span>
                      <span>🎯 Cutoff: 75%</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <button
                    onClick={() => navigate('/app/aptitude/test')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-bold transition-all shadow-md active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{profile.scores?.aptitudeScore ? 'Retake Aptitude Test' : 'Start Aptitude Test'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Round 2 Card */}
            <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 hover:border-teal-500/40 dark:hover:border-teal-400/40 cg-card-shadow transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Terminal className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-teal-600 dark:text-teal-400 font-bold uppercase tracking-wider">
                        STAGE 02
                      </span>
                      <Badge variant={profile.scores?.codingScore ? 'success' : 'subtle'} size="xs">
                        {profile.scores?.codingScore ? `Score: ${profile.scores.codingScore}%` : 'Technical OA'}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      Data Structures & Algorithms (Monaco IDE Sandbox)
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
                      Live code editor with Python, TypeScript, Java, and C++. Automated sample and hidden test case runners.
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500 dark:text-[#64748B] font-mono">
                      <span>⏱ 60 Mins</span>
                      <span>•</span>
                      <span>💻 3 Coding Problems (Easy to Hard)</span>
                      <span>•</span>
                      <span>🎯 Cutoff: 80%</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <button
                    onClick={() => navigate('/app/coding')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-md active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Open Coding Sandbox</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Round 3 Card */}
            <div className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 hover:border-purple-500/40 dark:hover:border-purple-400/40 cg-card-shadow transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Mic className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider">
                        STAGE 03
                      </span>
                      <Badge variant={profile.scores?.interviewScore ? 'success' : 'subtle'} size="xs">
                        {profile.scores?.interviewScore ? `Score: ${profile.scores.interviewScore}%` : 'Final Barrier'}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      AI Technical & HR Mock Interview Session
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
                      Real-time interactive voice evaluator asking System Design, Resume project deep dives, and STAR behavioral questions.
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500 dark:text-[#64748B] font-mono">
                      <span>⏱ 45 Mins</span>
                      <span>•</span>
                      <span>🎙️ Live Speech & Web Audio</span>
                      <span>•</span>
                      <span>🎯 Cutoff: 75%</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <button
                    onClick={() => navigate('/app/interview')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start AI Mock Interview</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* VIEW 2: COMPANY OA SIMULATIONS */}
      {assessmentView === 'company-oa' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Company-Specific Placement Sequences
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Select an employer blueprint to simulate exact campus round patterns.
              </p>
            </div>
            <Link
              to="/app/companies"
              className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline font-semibold flex items-center gap-1"
            >
              <span>Explore All 11+ Blueprints ↗</span>
            </Link>
          </div>

          {/* Target Company Selector Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Your Selected Target Tracks ({targetCompanyList.length})</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                Click any target company to inspect and launch its calibrated hiring rounds
              </span>
            </div>

            <div className="flex flex-wrap gap-2" aria-label="Select a company">
              {targetCompanyList.map((item) => {
                const isSelected = item.id === selectedId;
                const isPrimary = (profile?.targetCompany && profile.targetCompany.toLowerCase() === item.name.toLowerCase()) ||
                  (!profile?.targetCompany && targetCompanyList[0]?.id === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-bold border transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0070AD] dark:bg-[#00C2FF] border-[#0070AD] dark:border-[#00C2FF] text-white dark:text-black shadow-md scale-[1.02]'
                        : 'bg-white/95 dark:bg-[#0B1528] border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{item.name}</span>
                    {isPrimary && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold flex items-center gap-0.5 ${
                        isSelected ? 'bg-black/20 text-white dark:text-black' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}>
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>Primary</span>
                      </span>
                    )}
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                      isSelected ? 'bg-black/15 text-white dark:text-black' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500'
                    }`}>
                      {item.rounds.length} Rounds
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Other Available Blueprints */}
            {companies.filter(c => !targetCompanyList.some(tc => tc.id === c.id)).length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-[#94A3B8] block mb-1.5">
                  Other Verified Employer Blueprints:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {companies
                    .filter(c => !targetCompanyList.some(tc => tc.id === c.id))
                    .map((item) => {
                      const isSelected = item.id === selectedId;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#0070AD] text-white border-transparent'
                              : 'bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:border-slate-300'
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Metrics Row */}
          {company && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow">
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase font-semibold">Target Track</p>
                <p className="mt-1 font-bold text-slate-900 dark:text-white text-sm truncate">{company.roles[0]?.name}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow">
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase font-semibold">Rounds Cleared</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                  {cleared} <span className="text-slate-400 dark:text-[#64748B] font-normal text-sm">/ {rounds.length}</span>
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow">
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] uppercase font-semibold">Current Status</p>
                <p className="mt-1 font-bold text-teal-600 dark:text-teal-400 text-sm">
                  {current ? label(current.status) : 'All Stages Complete'}
                </p>
              </div>
            </div>
          )}

      {/* Rounds Sequence List */}
      {company && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {company.name} Evaluation Sequence
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Standard calibrated sequence for campus and entry-level hiring.
              </p>
            </div>
            {company.official_careers_url && (
              <a
                href={company.official_careers_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline inline-flex items-center gap-1 font-medium"
              >
                Official Careers ↗
              </a>
            )}
          </div>

          <div className="space-y-3">
            {rounds.map((round, idx) => {
              const Icon = iconFor(round.type);
              const open = round.status === 'UNLOCKED';
              const blocked = round.status === 'LOCKED';
              const retry = ['FAIL', 'PARTIAL'].includes(round.status);
              const isPassed = ['PASS', 'EXCELLENT'].includes(round.status);

              return (
                <motion.div
                  key={round.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="p-5 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 cg-card-shadow transition-all"
                >
                  <div className="flex flex-col md:flex-row gap-5 md:items-center justify-between">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center mt-0.5">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="font-mono text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-bold uppercase tracking-wider">
                            ROUND {String(round.order).padStart(2, '0')}
                          </span>
                          <Badge
                            variant={isPassed ? 'success' : retry ? 'warning' : 'subtle'}
                            size="xs"
                          >
                            {label(round.status)}
                          </Badge>
                        </div>
                        <h3 className="mt-1 font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                          {round.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                          {round.topics.join(' · ')} • {round.duration_minutes} min • Passing Bar: {round.thresholds.pass}/100
                        </p>
                        {round.latest_attempt && (
                          <div className="mt-2 flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 px-2 py-0.5 rounded-md w-fit">
                            <Check className="w-3 h-3" />
                            <span>
                              Score: {round.latest_attempt.score}/100 — {round.latest_attempt.outcome}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {blocked ? (
                        <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-[#64748B] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
                          <LockKeyhole className="w-3.5 h-3.5" />
                          <span>Clear earlier round to unlock</span>
                        </span>
                      ) : retry ? (
                        <Link
                          to={`/app/companies/${company.id}/journey`}
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>View recovery plan</span>
                        </Link>
                      ) : open ? (
                        <button
                          onClick={() => navigate(routeFor(company.id, company.roles[0].id, round))}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] px-4 py-2 text-xs font-bold text-white shadow-md transition-all active:scale-95"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Launch Practice Round</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Qualified</span>
                          </span>
                          <button
                            onClick={() => navigate(routeFor(company.id, company.roles[0].id, round))}
                            className="text-xs text-slate-700 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 transition-colors"
                          >
                            Retake Drill
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-white/95 dark:bg-[#101018] border border-slate-200 dark:border-[#1C1C28] text-xs text-slate-600 dark:text-[#8E8EA0] flex items-center gap-2 shadow-sm">
            <Clock3 className="w-4 h-4 text-[#0070AD] dark:text-primary-400 shrink-0" />
            <span>
              All assessment results calibrate your live readiness score, personalized roadmap, and real-time skill gaps.
            </span>
          </div>
        </section>
      )}
    </section>
  )}
</motion.div>
  );
};

export default AssessmentHubPage;

