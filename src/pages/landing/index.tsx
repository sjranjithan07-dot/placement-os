import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  X,
  Code2,
  BrainCircuit,
  FileCheck,
  Building2,
  CheckCircle2,
  Sparkles,
  Zap,
  Mic,
  Activity,
  Check,
  Compass,
  Play,
  Eye,
  Terminal,
  Menu,
} from 'lucide-react';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../../components/common/CapgeminiBrand';
import { CorporateFooter } from '../../components/common/CorporateFooter';
import { PlacementOSVideoPlayer } from '../../components/landing/PlacementOSVideoPlayer';
import CosmicParticleField from '../../components/animation/CosmicParticleField';
import CompanyCutoffCalculator from '../../components/landing/CompanyCutoffCalculator';
import TrustBar from './components/TrustBar';
import api from '../../services/api';

const MODAL_COMPANY_TRACKS = [
  {
    id: 'tcs',
    name: 'TCS Digital',
    badge: 'Digital & Ninja Assessment',
    tier: 'Enterprise IT',
    rounds: [
      { round: 'Round 1 • Advanced Quant & Logic', score: '92.4%', desc: 'Numerical ability, data interpretation & verbal reasoning accuracy' },
      { round: 'Round 2 • Hands-on Coding (DSA)', score: 'Passed 10/10', desc: 'Compiler logic, edge cases & memory optimization' },
      { round: 'Round 3 • Technical & MR Interview', score: '88% Rubric', desc: 'Core CS fundamentals, OOP concepts & project deep-dive' },
    ],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    badge: 'Specialist Programmer & DSE',
    tier: 'Specialist IT',
    rounds: [
      { round: 'Round 1 • Reasoning & Pseudocode', score: '91.2%', desc: 'Mathematical reasoning, algorithmic puzzles & deduction' },
      { round: 'Round 2 • Hands-on Programming', score: 'Passed 15/15', desc: 'Boundary condition validation & Big-O runtime benchmarks' },
      { round: 'Round 3 • Technical HR Discussion', score: '85% Rubric', desc: 'Object-oriented programming, DBMS & communication delivery' },
    ],
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    badge: 'Senior Analyst & Software Engineer',
    tier: 'Global Tech',
    rounds: [
      { round: 'Round 1 • Pseudocode', score: '94.5%', desc: 'Capgemini CRT syntax logic, control flow & data flow accuracy' },
      { round: 'Round 2 • Monaco DSA', score: 'O(N log N)', desc: 'Time complexity verified across all 18 test cases' },
      { round: 'Round 3 • AI HR STAR', score: '142 WPM', desc: 'Natural speech pace with 92% STAR rubric score' },
    ],
  },
  {
    id: 'google',
    name: 'Google',
    badge: 'L3/L4 Software Engineer',
    tier: 'Tier-1 Product',
    rounds: [
      { round: 'Round 1 • DSA & Problem Solving', score: 'O(N log N)', desc: 'Graph, dynamic programming & tree complexity optimization' },
      { round: 'Round 2 • System Design & Concurrency', score: 'Optimal', desc: 'Scalable architecture, thread safety & distributed caching' },
      { round: 'Round 3 • Googliness & Leadership', score: '94% Rubric', desc: 'Navigating ambiguity, collaboration & engineering ownership' },
    ],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    badge: 'SDE-1 & Cloud Distributed',
    tier: 'Tier-1 Product',
    rounds: [
      { round: 'Round 1 • Online Assessment (OA2)', score: '2/2 Passed', desc: 'Array sliding windows, hash maps & dynamic programming' },
      { round: 'Round 2 • Data Structures & Algorithms', score: 'O(N) Time', desc: 'Trie, graph traversal (BFS/DFS) & memory constraints' },
      { round: 'Round 3 • Leadership Principles (LP)', score: '95% STAR', desc: 'Customer obsession, bias for action & deliver results evaluation' },
    ],
  },
  {
    id: 'zoho',
    name: 'Zoho Corp',
    badge: 'MTS Developer & Core Systems',
    tier: 'Product SaaS',
    rounds: [
      { round: 'Round 1 • Core C/Java Programming', score: 'Passed 8/8', desc: 'Pointers, recursion, bitwise operations & memory management' },
      { round: 'Round 2 • Complex Application Design', score: 'Clean Code', desc: 'Console-based applications, modular flow & zero external libraries' },
      { round: 'Round 3 • Technical Face-to-Face', score: '89% Rubric', desc: 'Live code review, architectural reasoning & problem breakdown' },
    ],
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activeSuiteTab, setActiveSuiteTab] = useState<'interview' | 'codelab' | 'radar'>('interview');
  const [selectedModalCompanyId, setSelectedModalCompanyId] = useState<string>('tcs');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const sectionIds = ['features', 'product-tour', 'roadmap', 'codelab', 'companies', 'audit', 'faq'];
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollY / docHeight) * 100)));
      }

      // Dynamic active section detection while scrolling down
      const scrollPosition = scrollY + 160;
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            current = id;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Interactive Drive-Day Placement Readiness Self-Audit State
  const AUDIT_PILLARS = [
    {
      id: 'dsa',
      title: 'Monaco CodeLab & DSA',
      tag: 'Coding Round',
      items: [
        { id: 'dsa_1', label: 'Two-Pointer & Sliding Window patterns solved in < 25 mins', level: 'Core' },
        { id: 'dsa_2', label: 'Binary Search & Monotonic Stack boundary conditions validated', level: 'Core' },
        { id: 'dsa_3', label: 'Trees, BFS/DFS & Graph cycle detection implemented clean', level: 'Advanced' },
        { id: 'dsa_4', label: 'Dynamic Programming state transitions (1D & 2D) memoized', level: 'Advanced' },
      ],
    },
    {
      id: 'core',
      title: 'Core CS Fundamentals',
      tag: 'Technical Round',
      items: [
        { id: 'core_1', label: 'SQL complex JOINs, B-Tree indexing, transactions & ACID compliance', level: 'Core' },
        { id: 'core_2', label: 'OS Virtual Memory, Paging, Deadlocks & Thread Concurrency', level: 'Core' },
        { id: 'core_3', label: 'Computer Networks: TCP 3-way handshake, DNS, HTTPS & REST APIs', level: 'Core' },
        { id: 'core_4', label: 'OOPs Principles: Polymorphism, Inheritance & SOLID Architecture', level: 'Fundamental' },
      ],
    },
    {
      id: 'aptitude',
      title: 'Quantitative & Speed Aptitude',
      tag: 'Aptitude Filter',
      items: [
        { id: 'apt_1', label: 'Time & Work, Speed & Distance mental math shortcuts (< 45s / Q)', level: 'Speed' },
        { id: 'apt_2', label: 'Data Interpretation & Graph analysis with zero calculation lag', level: 'Accuracy' },
        { id: 'apt_3', label: 'Syllogisms, Blood Relations & Logical Seating Arrangements', level: 'Logic' },
      ],
    },
    {
      id: 'interview',
      title: 'Behavioral STAR & AI Telemetry',
      tag: 'HR / Bar-Raiser',
      items: [
        { id: 'int_1', label: '5 structured STAR stories (Challenge, Conflict, Leadership, Tech Win)', level: 'Rubric' },
        { id: 'int_2', label: 'Spoken pacing maintained at 130–160 WPM with < 4% filler words', level: 'Vocal' },
        { id: 'int_3', label: 'ATS resume audit scored > 85 with quantifiable engineering impact', level: 'ATS Score' },
      ],
    },
  ];

  const [activeAuditPillarId, setActiveAuditPillarId] = useState<'all' | 'dsa' | 'core' | 'aptitude' | 'interview'>('all');
  const [checkedAuditItems, setCheckedAuditItems] = useState<Record<string, boolean>>({
    dsa_1: true,
    dsa_2: true,
    apt_1: true,
    core_1: true,
    int_1: true,
  });

  const toggleAuditItem = (id: string) => {
    setCheckedAuditItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const allAuditItems = AUDIT_PILLARS.flatMap((p) => p.items);
  const completedAuditCount = allAuditItems.filter((item) => checkedAuditItems[item.id]).length;
  const auditScorePct = Math.round((completedAuditCount / allAuditItems.length) * 100);

  const checkAllAuditItems = () => {
    const allChecked: Record<string, boolean> = {};
    allAuditItems.forEach((i) => {
      allChecked[i.id] = true;
    });
    setCheckedAuditItems(allChecked);
  };

  const resetAuditItems = () => {
    setCheckedAuditItems({});
  };

  const [auditSyncMsg, setAuditSyncMsg] = useState<string>('Live Calibrated Against 2026 Engine');

  useEffect(() => {
    const timer = setTimeout(() => {
      const tier = auditScorePct >= 75 ? 'Tier-1' : auditScorePct >= 45 ? 'Enterprise IT' : 'Foundational';
      api.post<{ message: string }>('/api/readiness-audit', {
        score: auditScorePct,
        completed_count: completedAuditCount,
        total_count: allAuditItems.length,
        tier,
        checked_items: Object.keys(checkedAuditItems).filter((k) => checkedAuditItems[k]),
      })
      .then((res) => {
        if (res?.data?.message) {
          setAuditSyncMsg(res.data.message);
        }
      })
      .catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [auditScorePct, completedAuditCount]);



  const currentModalCompany =
    MODAL_COMPANY_TRACKS.find((c) => c.id === selectedModalCompanyId) || MODAL_COMPANY_TRACKS[0];

  const pillarContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.22, // One by one sequential cascade
        delayChildren: 0.1,
      },
    },
  };

  const pillarCardVariants = {
    hidden: {
      opacity: 0,
      y: 60,
      scale: 0.93,
      filter: 'blur(8px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: {
        duration: 1.05, // Cinematic slow motion glide
        ease: [0.16, 1, 0.3, 1] as const, // Smooth cubic-bezier
      },
    },
  };

  const pillars = [
    {
      icon: <Mic className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Neural Speech & Vision',
      title: 'AI Mock Interviews',
      desc: 'Practice realistic interviews with AI-powered feedback on communication, confidence, eye contact, speech pace (WPM), and STAR answer quality.',
      cta: 'Voice & Vision Calibration',
      route: '/app/assessment',
    },
    {
      icon: <Code2 className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Monaco Sandbox',
      title: 'Coding Assessments',
      desc: 'Solve company-style coding problems inside an integrated coding workspace with memory and runtime complexity profiling across Python, C++, and Java.',
      cta: 'O(1) Engine Benchmarks',
      route: '/app/coding',
    },
    {
      icon: <Zap className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Adaptive Engine',
      title: 'Aptitude Practice',
      desc: 'Improve quantitative, logical, and verbal reasoning through adaptive assessments calibrated for speed under real campus drive pressure.',
      cta: 'Speed & Accuracy Index',
      route: '/app/aptitude',
    },
    {
      icon: <FileCheck className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Resume Intelligence',
      title: 'ATS Resume Scorer',
      desc: 'Analyze your resume and identify missing skills, ATS parsability flaws, quantifiable metrics, and recommended impactful engineering project additions.',
      cta: 'ATS Score & Gap Check',
      route: '/app/resume',
    },
    {
      icon: <Building2 className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Targeted Tracks',
      title: 'Target Company Preparation',
      desc: 'Prepare specifically for Capgemini, TCS, Infosys, Amazon, and Microsoft with vetted round workflows, pseudocode tests, and past drive patterns.',
      cta: '15+ Target Company Tracks',
      route: '/app/companies',
    },
    {
      icon: <Compass className="w-6 h-6 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Dynamic Adaptation',
      title: 'Adaptive 7-Day Roadmap',
      desc: 'Every practice quiz and mock interview triggers a recalculation, instantly shifting practice allocation to your chokepoints without cluttering mastered topics.',
      cta: 'Personalized Daily Plan',
      route: '/app/roadmap',
    },
  ];

  const faqs = [
    {
      q: 'How realistic are the AI mock interviews?',
      a: 'PlacementOS provides structured practice questions and feedback on your written or spoken response. Its acoustic & visual telemetry evaluates speaking pace (130-160 WPM), filler words, eye contact, and whether your responses adhere to the structured STAR (Situation, Task, Action, Result) framework.',
    },
    {
      q: 'Are the company hiring patterns updated for 2025/2026?',
      a: 'Yes. Company tracks are continuously calibrated with reviewed past drive patterns, including Capgemini (Pseudocode, Game-based aptitude, Tech/HR), TCS NQT, Infosys, Amazon, and FAANG recruitment syllabuses.',
    },
    {
      q: 'Can I practice if I have zero coding experience?',
      a: 'Yes. The initial assessment calibrates to your current baseline. If you are a novice, the system establishes a foundational syllabus prioritizing language fundamentals, loop logic, basic data structures, and aptitude problem solving before escalating to complex algorithmic trees.',
    },
    {
      q: 'How does the 7-day adaptive roadmap change over time?',
      a: 'Every practice problem, quiz, and mock interview you conclude triggers a recalculation. If you score high on dynamic programming but fail an unexpected SQL query, your upcoming roadmap instantly shifts practice allocation to database concepts without cluttering your schedule with mastered topics.',
    },
    {
      q: 'What programming languages are supported in the Monaco IDE?',
      a: 'Our sandbox supports Python 3, Java, C++, JavaScript, Go, and C#. All test cases compile against standard GNU and JVM toolchains matching corporate testing platforms with memory and Big-O runtime profiling.',
    },
    {
      q: 'Is PlacementOS really 100% free with no paid subscriptions?',
      a: 'Yes! All paywalls, payment forms, and subscription locks have been completely wiped out. All company tracks, AI mock interviews, Monaco coding sandbox, and ATS resume scoring are 100% unlocked and free.',
    },
    {
      q: 'Do colleges and universities provide institutional access?',
      a: 'Yes. PlacementOS Campus Enterprise provides batch-level cohort telemetries, placement cell admin dashboards, and centralized benchmarking for engineering colleges across India.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#050811] text-[#1A1A1A] dark:text-[#F3F4F6] font-sans transition-colors duration-200 overflow-x-hidden relative">
      {/* ── BACKGROUND COSMIC PARTICLE CONSTELLATION ANIMATION (Bright & Dark Mode) ── */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-65 dark:opacity-85 transition-opacity">
        <CosmicParticleField particleCount={65} />
      </div>

      {/* ── FLOATING GLASS HEADER NAVBAR (Dynamic elevation, capsule geometry, and embedded scroll telemetry) ── */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none transition-all duration-300">
        <div
          className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl transition-all duration-300 ease-out relative ${
            isScrolled
              ? 'bg-white/90 dark:bg-[#060D1E]/90 backdrop-blur-2xl border border-slate-200/90 dark:border-white/[0.12] shadow-[0_12px_40px_rgba(0,112,173,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.6),0_0_30px_rgba(0,194,255,0.08)] py-2 sm:py-2.5 px-3 sm:px-5 xl:px-6'
              : 'bg-white/80 dark:bg-[#071326]/80 backdrop-blur-xl border border-slate-200/70 dark:border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.4)] py-2.5 sm:py-3.5 px-3 sm:px-5 xl:px-6'
          }`}
        >
          {/* Subtle top specular highlight on floating capsule */}
          <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 dark:via-cyan-400/40 to-transparent pointer-events-none" />

          <div className="w-full flex items-center justify-between">
            {/* Left: Brand Logo */}
            <div className="flex items-center justify-start flex-1 min-w-0">
              <Link to="/" className="flex items-center group shrink-0 transition-transform duration-300 hover:opacity-95">
                <PlacementOSBrandLogo
                  showSubtitle={false}
                  className={`transition-transform duration-300 ${isScrolled ? 'scale-95 origin-left' : 'scale-100'}`}
                />
              </Link>
            </div>

            {/* Center Nav Items — Mathematically Centered Glass Dock */}
            <div className="flex items-center justify-center shrink-0 mx-2">
              <nav className="hidden lg:flex items-center gap-0.5 2xl:gap-1 p-1 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/[0.06] backdrop-blur-md">
                {[
                  { label: 'Features', fullLabel: 'Features', id: 'features' },
                  { label: 'Tour', fullLabel: 'Platform Tour', id: 'product-tour' },
                  { label: 'Roadmap', fullLabel: 'Roadmap', id: 'roadmap' },
                  { label: 'CodeLab', fullLabel: 'CodeLab', id: 'codelab' },
                  { label: 'Companies', fullLabel: 'Companies', id: 'companies' },
                  { label: 'Audit', fullLabel: 'Readiness Audit', id: 'audit' },
                  { label: 'FAQ', fullLabel: 'FAQ', id: 'faq' },
                ].map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(item.id);
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`relative px-2.5 2xl:px-3.5 py-1.5 rounded-lg whitespace-nowrap text-xs 2xl:text-[13px] font-medium transition-all duration-200 ${
                        isActive
                          ? 'text-[#0070AD] dark:text-[#00C2FF] font-semibold bg-white dark:bg-white/[0.12] shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="hidden 2xl:inline">{item.fullLabel}</span>
                      <span className="inline 2xl:hidden">{item.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>

            {/* Right Action CTAs */}
            <div className="flex items-center justify-end flex-1 min-w-0 gap-1.5 sm:gap-2">
              <CapgeminiThemeToggle />

              <Link
                to="/login"
                className="whitespace-nowrap shrink-0 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0070AD] dark:hover:text-[#00C2FF] px-2.5 xl:px-3 py-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/[0.08] transition-all hidden sm:inline-flex items-center"
              >
                Sign In
              </Link>

              <Link
                to="/login"
                className="relative group overflow-hidden px-3.5 sm:px-4 2xl:px-5 py-2 rounded-xl text-xs sm:text-[13px] font-bold text-white whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-[0_4px_16px_rgba(0,112,173,0.35)] dark:shadow-[0_4px_20px_rgba(0,194,255,0.28)] bg-gradient-to-r from-[#0070AD] via-[#0086CE] to-[#00C2FF] hover:shadow-[0_6px_26px_rgba(0,194,255,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                {/* Shimmer light sweep */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                <span>Build My Plan</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
              </Link>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Embedded Ambient Scroll Progress Bar at the base of the floating capsule */}
          <div className="absolute bottom-0 inset-x-3 h-[2px] rounded-full overflow-hidden bg-slate-200/40 dark:bg-white/5 pointer-events-none">
            <div
              className="h-full bg-gradient-to-r from-[#0070AD] via-[#00C2FF] to-sky-400 shadow-[0_0_10px_rgba(0,194,255,0.8)] transition-all duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        </div>

        {/* Mobile Floating Dropdown Card */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto max-w-7xl mx-auto mt-2 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#060D1E]/95 backdrop-blur-2xl p-4 shadow-2xl lg:hidden">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              {[
                { label: 'Platform Features', id: 'features' },
                { label: 'Platform Tour', id: 'product-tour' },
                { label: '7-Day Roadmap', id: 'roadmap' },
                { label: 'Monaco CodeLab', id: 'codelab' },
                { label: 'Company Cutoffs', id: 'companies' },
                { label: 'Readiness Audit', id: 'audit' },
                { label: 'FAQ', id: 'faq' },
              ].map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    const el = document.getElementById(item.id);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={`px-3 py-2 rounded-xl transition-all ${
                    activeSection === item.id
                      ? 'text-[#0070AD] dark:text-[#00C2FF] bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 font-semibold'
                      : 'hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 mt-2 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-[#0070AD] via-[#0086CE] to-[#00C2FF] text-sm font-bold text-white shadow-md hover:opacity-95 transition-all"
              >
                Build My Plan →
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Spacer to prevent content jump under fixed navbar */}
      <div className="h-20 sm:h-24 shrink-0" aria-hidden="true" />

      {/* ── 1. HERO SECTION (Capgemini Editorial Pattern + PlacementOS Radar Telemetry) ── */}
      <section className="relative w-full overflow-hidden bg-[#F9FAFB] dark:bg-[#071326]/75 backdrop-blur-[2px] border-b border-[#E5E7EB] dark:border-white/10 min-h-[calc(100vh-4.5rem)] flex items-center py-8 lg:py-12">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Bold Typography & Capgemini Royal Blue Card */}
          <div className="lg:col-span-7 space-y-7">
            <span className="cg-section-tag tracking-wider text-xs sm:text-sm font-bold">— ZERO GUESSWORK PLACEMENT PREPARATION</span>
            
            <h1 className="text-3xl sm:text-5xl lg:text-[3.1rem] xl:text-[3.45rem] font-extrabold tracking-tight text-[#111827] dark:text-white leading-[1.12]">
              Know your placement readiness before Day 1 of campus drives.
            </h1>
            
            <p className="text-base sm:text-lg lg:text-xl text-[#4B5563] dark:text-[#CBD5E1] leading-relaxed max-w-2xl font-normal">
              Diagnostic assessments, real-time AI mock interviews, Monaco coding sandbox with testcases, and company-specific preparation patterns tailored to your target offers.
            </p>

            {/* Solid Royal Blue Action Box */}
            <div className="bg-[#0070AD] text-white p-6 sm:p-7 xl:p-8 rounded-2xl shadow-xl space-y-4 border border-white/10">
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white text-[#0070AD] hover:bg-gray-100 font-bold text-sm sm:text-base transition-all shadow-md"
                >
                  <span>Build My Preparation Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setShowDemoModal(true)}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-white/40 hover:bg-white/10 text-white font-medium text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Interactive Cockpit Preview</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-blue-100 font-medium">
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#00C2FF]" /> 45-Min Baseline Diagnostic</span>
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#00C2FF]" /> No Credit Card Required</span>
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#00C2FF]" /> 100% Free & Unlocked</span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Telemetry Radar Cockpit (From original PlacementOS) */}
          <div className="lg:col-span-5 relative">
            <div className="relative bg-white dark:bg-[#0B1528] rounded-2xl shadow-2xl border border-[#E5E7EB] dark:border-white/10 p-6 sm:p-7 xl:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase text-[#6B7280] dark:text-[#9CA3AF] tracking-wider font-semibold">Telemetry Radar</span>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111827] dark:text-white mt-0.5">Placement Readiness Index</h3>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold border border-emerald-500/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>82% Excellent</span>
                </div>
              </div>

              {/* Score Circular Gauge */}
              <div className="flex items-center gap-5 p-4 sm:p-5 rounded-xl bg-[#F9FAFB] dark:bg-[#070D18] border border-[#E5E7EB] dark:border-white/5">
                <div className="relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3.5" />
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#0070AD" strokeDasharray="82, 100" strokeLinecap="round" strokeWidth="3.5" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-[#111827] dark:text-white">82</span>
                    <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase font-semibold">Index</span>
                  </div>
                </div>
                <div>
                  <span className="text-base font-bold text-[#111827] dark:text-white block">Preparation focus</span>
                  <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                    Live candidate telemetry calibrated across 4 evaluation pillars. Pinpoint gaps before on-campus drives.
                  </p>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-3.5">
                {[
                  { label: 'Coding & Problem Solving', pct: 78, warn: null },
                  { label: 'Technical Interview Delivery', pct: 84, warn: null },
                  { label: 'Quantitative & Logic Aptitude', pct: 91, warn: null },
                  { label: 'Spoken Communication & Clarity', pct: 72, warn: '72% Focus Needed' },
                ].map((s) => (
                  <div key={s.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-[#374151] dark:text-[#CBD5E1] font-medium">{s.label}</span>
                      <span className={`font-semibold font-mono ${s.warn ? 'text-red-500' : 'text-[#0070AD] dark:text-[#00C2FF]'}`}>{s.warn ?? `${s.pct}%`}</span>
                    </div>
                    <div className="h-2 w-full bg-[#E5E7EB] dark:bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${s.pct}%`, background: s.warn ? '#EF4444' : '#0070AD' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Recommendation Alert */}
              <div className="rounded-xl p-4 sm:p-4.5 bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/30 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm text-[#111827] dark:text-[#CBD5E1] leading-relaxed">
                    <strong className="font-semibold">AI Recommendation:</strong> Your technical DSA skills are strong (78%). Focus on verbal STAR articulation this week.
                  </p>
                  <Link to="/login" className="inline-flex items-center gap-1 text-xs sm:text-sm text-[#0070AD] dark:text-[#00C2FF] font-semibold mt-2 hover:underline">
                    View My Roadmap <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── 2. REALISTIC PLATFORM BENCHMARKS & SPECIFICATIONS ── */}
      <section className="w-full bg-[#FFFFFF] dark:bg-[#050811] border-b border-[#E5E7EB] dark:border-white/10 py-8 sm:py-10">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                num: '4 Pillars',
                title: 'Diagnostic Readiness Radar',
                sub: 'Coding • Technical • Aptitude • Communication',
              },
              {
                num: '13 Tracks',
                title: 'Company Hiring Rubrics',
                sub: 'Capgemini, TCS, Infosys, Google, Zoho & more',
              },
              {
                num: '7-Day Sprint',
                title: 'Adaptive Daily Roadmap',
                sub: 'Bayesian recalibration against isolated gaps',
              },
              {
                num: '100% Free',
                title: 'Open Student Platform',
                sub: 'Zero subscription paywalls or hidden fees',
              },
            ].map((s) => (
              <div key={s.num} className="flex flex-col items-center md:items-start space-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-[#0070AD] dark:text-[#00C2FF]">
                  {s.num}
                </span>
                <span className="text-xs sm:text-sm text-[#111827] dark:text-white font-bold">
                  {s.title}
                </span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] text-center md:text-left">
                  {s.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. RECRUITER TICKER & VERIFIED ALUMNI (TrustBar) ── */}
      <section className="border-b border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-[#070D18]">
        <TrustBar />
      </section>

      {/* ── 4. 6 CORE PILLARS (One-by-one Slow Motion Staggered Entrance) ── */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-24 space-y-12 relative" id="product">
        {/* Ambient section backdrop glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-[#0070AD]/5 dark:bg-[#00C2FF]/5 rounded-full blur-[140px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl space-y-3 relative z-10"
        >
          <span className="cg-section-tag">— ENGINEERED FOR EXCELLENCE</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white leading-snug">
            Everything you need to turn rejection into an offer letter.
          </h2>
          <p className="text-base text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
            High-fidelity simulation engines that replace generic tutorials with tailored, outcome-focused interview calibration.
          </p>
        </motion.div>

        {/* Staggered One-By-One Slow Motion Cards Grid */}
        <motion.div
          variants={pillarContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10"
        >
          {pillars.map((p) => (
            <motion.div
              key={p.title}
              variants={pillarCardVariants}
              whileHover={{
                y: -8,
                scale: 1.015,
                transition: { duration: 0.35, ease: 'easeOut' },
              }}
              className="group relative overflow-hidden p-8 rounded-2xl bg-white/95 dark:bg-[#0B1528]/95 border border-[#E5E7EB] dark:border-white/10 hover:border-[#0070AD]/50 dark:hover:border-[#00C2FF]/50 shadow-sm hover:shadow-2xl hover:shadow-[#0070AD]/10 dark:hover:shadow-[#00C2FF]/15 flex flex-col justify-between space-y-6 transition-all duration-300 backdrop-blur-md"
            >
              {/* Top Specular Neon Shimmer Line */}
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070AD] dark:via-[#00C2FF] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              {/* Radial Corner Glow on Hover */}
              <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 group-hover:bg-[#0070AD]/15 dark:group-hover:bg-[#00C2FF]/15 flex items-center justify-center border border-[#0070AD]/20 dark:border-white/10 transition-all duration-300 group-hover:scale-105">
                    {p.icon}
                  </div>
                  <span className="text-[11px] font-bold text-[#0070AD] dark:text-[#00C2FF] uppercase tracking-wider">
                    — {p.tag}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#111827] dark:text-white tracking-tight group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors duration-200">
                  {p.title}
                </h3>
                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                  {p.desc}
                </p>
              </div>

              <Link
                to={p.route}
                className="pt-4 border-t border-[#F3F4F6] dark:border-white/10 flex items-center justify-between text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] transition-colors relative z-10"
              >
                <span>{p.cta}</span>
                <div className="grid h-6 w-6 place-items-center rounded-lg bg-[#0070AD]/10 dark:bg-white/10 group-hover:bg-[#0070AD] group-hover:text-white dark:group-hover:bg-[#00C2FF] dark:group-hover:text-black transition-all duration-300">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── 5. CAPGEMINI "MAKE IT REAL" INTERACTIVE PLATFORM SUITE SHOWCASE ── */}
      <section id="features" className="w-full bg-[#071326] text-white py-16 sm:py-24 border-y border-[#1E293B]/70 relative overflow-hidden scroll-mt-20">
        <div id="product" className="sr-only" />
        {/* Ambient background glow */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[350px] bg-[#0070AD]/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-[#00C2FF]/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 relative z-10 space-y-10">
          {/* Section Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00C2FF] animate-pulse" />
                <span className="text-[12px] font-semibold text-[#00C2FF] tracking-widest uppercase">
                  — ALL-IN-ONE PLATFORM SUITE
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
                Make it real. <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] to-blue-400">Live platform telemetry.</span>
              </h2>
              <p className="text-sm sm:text-base text-gray-300 font-light leading-relaxed">
                Experience the three integrated engines that power zero-guesswork placement readiness before your campus drives begin.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setShowDemoModal(true)}
                className="cg-btn-outline !border-white/30 !text-white hover:!border-[#00C2FF] hover:!text-[#00C2FF] !text-xs !py-2.5 !px-5 flex items-center gap-2 group cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-[#00C2FF] text-[#00C2FF] group-hover:scale-110 transition-transform" />
                <span>Watch Interactive Walkthrough</span>
              </button>
            </div>
          </div>

          {/* Interactive Module Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Tabs (40%) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              {[
                {
                  id: 'interview' as const,
                  num: '01',
                  tag: 'Neural Audio & Vision',
                  title: 'AI Mock Interview Room',
                  desc: 'Real-time adaptive questioning that assesses technical assertions, speech pacing (WPM), voice clarity, and STAR response depth.',
                  stat: '98.4% Telemetry Precision',
                  icon: Mic,
                },
                {
                  id: 'codelab' as const,
                  num: '02',
                  tag: 'Monaco Sandbox Engine',
                  title: 'Monaco Algorithmic CodeLab',
                  desc: 'Full-fledged IDE with test runners, memory leak alerts, and real-time Big-O space/time benchmarking for Python, C++, and Java.',
                  stat: '42ms Native Execution',
                  icon: Terminal,
                },
                {
                  id: 'radar' as const,
                  num: '03',
                  tag: 'Predictive Calibration',
                  title: 'Placement Readiness Radar',
                  desc: 'Comprehensive 4-pillar readiness index matched against verified Tier-1 company cutoffs (Capgemini, Amazon, TCS Digital, Google) to reveal exact pass probability.',
                  stat: '82% Baseline Index',
                  icon: Activity,
                },
              ].map((tab) => {
                const isActive = activeSuiteTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSuiteTab(tab.id)}
                    className={`text-left p-5 rounded-xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                      isActive
                        ? 'bg-[#0070AD]/20 border-[#00C2FF] shadow-lg shadow-[#0070AD]/10'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00C2FF]" />
                    )}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono font-bold ${isActive ? 'text-[#00C2FF]' : 'text-gray-400'}`}>
                          {tab.num}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                          {tab.tag}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-cyan-300">
                        {tab.stat}
                      </span>
                    </div>

                    <h3 className={`text-base font-bold mb-1.5 transition-colors ${isActive ? 'text-white' : 'text-gray-200'}`}>
                      {tab.title}
                    </h3>

                    <p className="text-xs text-gray-300 leading-relaxed font-light mb-3">
                      {tab.desc}
                    </p>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#00C2FF]">
                      <span>{isActive ? 'Currently Inspecting' : 'Switch Preview'}</span>
                      <ArrowRight className={`w-3 h-3 transition-transform ${isActive ? 'translate-x-1' : ''}`} />
                    </div>
                  </button>
                );
              })}

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00C2FF]" />
                  <span>100% Free Unlocked Platform</span>
                </span>
                <Link to="/login" className="text-[#00C2FF] hover:underline font-medium">
                  Try Full Suite →
                </Link>
              </div>
            </div>

            {/* Right Interactive Live Cockpit Frame (60%) */}
            <div className="lg:col-span-7 bg-[#0B1528] rounded-2xl border border-white/15 overflow-hidden shadow-2xl flex flex-col justify-between min-h-[480px]">
              {/* Cockpit Window Header */}
              <div className="px-5 py-3.5 bg-[#08101E] border-b border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-[11px] text-gray-400">
                    {activeSuiteTab === 'interview' && 'placementos://telemetry/ai-interview-room-v3'}
                    {activeSuiteTab === 'codelab' && 'placementos://sandbox/monaco-engine-c++'}
                    {activeSuiteTab === 'radar' && 'placementos://cockpit/readiness-index'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE STREAM
                  </span>
                </div>
              </div>

              {/* Dynamic Content based on activeSuiteTab */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                {activeSuiteTab === 'interview' && (
                  <div className="space-y-5">
                    {/* Simulated Camera & Waveform Feed */}
                    <div className="relative rounded-xl bg-black/60 border border-white/10 p-4 overflow-hidden">
                      <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          <span className="font-mono text-gray-300">CANDIDATE FEED • 1080P 60FPS</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-gray-400">
                          <span>Eye Contact: <strong className="text-emerald-400">94%</strong></span>
                          <span>Pace: <strong className="text-cyan-300">138 WPM</strong></span>
                        </div>
                      </div>

                      {/* Video Reticle Mock */}
                      <div className="py-6 flex flex-col items-center justify-center text-center relative">
                        <div className="w-16 h-16 rounded-full border-2 border-[#00C2FF]/40 border-dashed flex items-center justify-center mb-2 bg-[#0070AD]/10">
                          <Eye className="w-7 h-7 text-[#00C2FF]" />
                        </div>
                        <span className="text-xs font-mono text-gray-300">Facial Telemetry & Expression Calibrated</span>
                        
                        {/* Audio Waveform Simulator */}
                        <div className="flex items-center gap-1 mt-4 h-6">
                          {[40, 75, 55, 90, 100, 65, 80, 45, 95, 70, 85, 60, 40, 80, 90, 50].map((h, i) => (
                            <div
                              key={i}
                              className="w-1 bg-gradient-to-t from-[#0070AD] to-[#00C2FF] rounded-full transition-all duration-300"
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Recruiter Question Bubble */}
                    <div className="p-4 rounded-xl bg-[#0070AD]/15 border border-[#0070AD]/40 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#00C2FF] uppercase tracking-wider flex items-center gap-1.5">
                          <BrainCircuit className="w-3.5 h-3.5" /> AI Recruiter Prompt
                        </span>
                        <span className="text-gray-400 font-mono">STAR Depth: 8.8/10</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-100 font-light italic">
                        "Can you walk me through how your LRU cache handles race conditions when eviction locks conflict?"
                      </p>
                    </div>

                    {/* Telemetry Metric Badges */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-center">
                        <div className="text-[10px] text-gray-400 font-mono uppercase">STAR Quality</div>
                        <div className="text-base font-bold text-emerald-400">88%</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-center">
                        <div className="text-[10px] text-gray-400 font-mono uppercase">Tech Accuracy</div>
                        <div className="text-base font-bold text-cyan-300">92%</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-center">
                        <div className="text-[10px] text-gray-400 font-mono uppercase">Speech Hesitation</div>
                        <div className="text-base font-bold text-blue-300">0.8s (Low)</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeSuiteTab === 'codelab' && (
                  <div className="space-y-4">
                    {/* Code Editor Header */}
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-[#0070AD] text-white font-mono text-[11px] font-semibold">
                          LRUCache.cpp
                        </span>
                        <span className="text-gray-400 font-mono text-[11px]">C++20 (GCC 13.2)</span>
                      </div>
                      <span className="text-emerald-400 font-mono text-[11px]">✓ All 3 Edgecases Passing</span>
                    </div>

                    {/* Code Window */}
                    <div className="rounded-xl bg-[#040810] border border-white/10 p-4 font-mono text-xs text-gray-300 overflow-x-auto space-y-1">
                      <div><span className="text-purple-400">class</span> <span className="text-yellow-300">LRUCache</span> {'{'}</div>
                      <div className="pl-4 text-gray-400">// Doubly linked list for O(1) eviction</div>
                      <div className="pl-4"><span className="text-blue-400">list</span>&lt;<span className="text-blue-400">pair</span>&lt;<span className="text-emerald-300">int</span>, <span className="text-emerald-300">int</span>&gt;&gt; dll;</div>
                      <div className="pl-4"><span className="text-blue-400">unordered_map</span>&lt;<span className="text-emerald-300">int</span>, <span className="text-purple-300">decltype</span>(dll.begin())&gt; cache;</div>
                      <div className="pl-4"><span className="text-emerald-300">int</span> capacity;</div>
                      <div className="pt-1"><span className="text-purple-400">public</span>:</div>
                      <div className="pl-4"><span className="text-yellow-300">LRUCache</span>(<span className="text-emerald-300">int</span> cap) : capacity(cap) {'{}'}</div>
                      <div className="pl-4"><span className="text-emerald-300">int</span> <span className="text-yellow-300">get</span>(<span className="text-emerald-300">int</span> key) {'{'} ... {'}'}</div>
                      <div>{'}'};</div>
                    </div>

                    {/* Output Benchmark Drawer */}
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <div>
                          <div className="font-bold text-white">Accepted • 100% Correctness</div>
                          <div className="text-[11px] text-gray-300">Passed hidden corner cases (Null, duplicate keys, capacity overflow)</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <span className="text-cyan-300 font-bold block">42ms • O(1)</span>
                        <span className="text-gray-400">21.4 MB Footprint</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeSuiteTab === 'radar' && (
                  <div className="space-y-5">
                    {/* Top Gauge & Target Match */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full border-4 border-[#00C2FF] flex items-center justify-center bg-[#0070AD]/20 font-bold text-xl text-white">
                          82%
                        </div>
                        <div>
                          <div className="text-xs font-mono text-cyan-300 uppercase tracking-wider">Placement Readiness Score</div>
                          <div className="text-base font-bold text-white">Cohort Percentile: Top 9%</div>
                          <div className="text-xs text-gray-400">Calibrated for Tier-1 Product & Service campus drives</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        82% Excellent
                      </span>
                    </div>

                    {/* 4 Pillars Progress Bars */}
                    <div className="space-y-2.5">
                      {[
                        { name: 'Coding & Algorithmic Problem Solving', pct: 78, bar: 'bg-[#0070AD]', status: 'Capgemini Cutoff: 75% ✓' },
                        { name: 'Technical Interview Delivery & Depth', pct: 84, bar: 'bg-[#00C2FF]', status: 'Capgemini Cutoff: 70% ✓' },
                        { name: 'Quantitative & Analytical Aptitude', pct: 91, bar: 'bg-emerald-400', status: 'Capgemini Cutoff: 70% ✓' },
                        { name: 'Spoken Communication & Voice Clarity', pct: 72, bar: 'bg-rose-500', status: 'Capgemini Cutoff: 75% ⚠ Gap' },
                      ].map((item, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-300">{item.name}</span>
                            <span className="font-mono font-bold text-white">{item.pct}% <span className="text-[10px] text-gray-400 font-normal">({item.status})</span></span>
                          </div>
                          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* AI Diagnostic Recommendation */}
                    <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/50 text-xs text-cyan-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[#00C2FF] shrink-0 mt-0.5" />
                      <span>
                        <strong>Prescriptive Gap Analysis:</strong> Boost Spoken Communication by completing 2 more AI Mock interview rounds to cross the 75% target threshold.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Cockpit Action Bar */}
              <div className="px-6 py-4 bg-[#08101E] border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs text-gray-300 font-mono">
                    {activeSuiteTab === 'interview' && 'Ready for live candidate microphone & camera test'}
                    {activeSuiteTab === 'codelab' && 'Integrated compiler with 12 programming languages'}
                    {activeSuiteTab === 'radar' && 'Telemetry calibrated against verified Tier-1 company cutoffs'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowDemoModal(true)}
                    className="text-xs text-gray-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Full Simulation</span>
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </button>
                  <Link
                    to="/login"
                    className="cg-btn-primary !py-2 !px-4 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <span>Launch {activeSuiteTab === 'interview' ? 'Interview Room' : activeSuiteTab === 'codelab' ? 'CodeLab' : 'Readiness Radar'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. INTERACTIVE PLATFORM TOUR & VIDEO WALKTHROUGH ── */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-24 space-y-12 scroll-mt-20" id="product-tour">
        <div className="max-w-2xl space-y-3">
          <span className="cg-section-tag">— COMPLETE PLATFORM WALKTHROUGH</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
            See how PlacementOS powers your preparation.
          </h2>
          <p className="text-base text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
            An interactive visual and acoustic walkthrough of the full preparation operating system — from diagnostic readiness scoring to real-time coding execution and adaptive company roadmaps.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 shadow-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Platform Walkthrough Video Player */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            <PlacementOSVideoPlayer />

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                <span className="w-2 h-2 rounded-full bg-[#0070AD] animate-ping" />
                6-Scene Audio Engine & Speech Narration Active
              </div>
              <Link
                to="/register"
                className="cg-btn-primary !text-xs !py-2 !px-5"
              >
                <span>Start Free Diagnostic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Platform Tour Chapters & Architecture */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-widest font-semibold font-mono">
                WALKTHROUGH CHAPTERS
              </span>
              <h3 className="text-base font-bold text-[#111827] dark:text-white mt-1">
                Unified Ecosystem Highlights
              </h3>
            </div>

            <div className="space-y-3">
              {[
                {
                  chapter: '01 / READINESS RADAR',
                  title: '4-Pillar Baseline Index',
                  score: '82% Avg',
                  desc: 'Holistic diagnostic across Coding, Technical, Aptitude, and Communication.',
                },
                {
                  chapter: '02 / AI MOCK SIMULATOR',
                  title: 'Acoustic STAR Evaluation',
                  score: 'Sub-300ms',
                  desc: 'Real-time contextual interview dialogue with speech pace and clarity scoring.',
                },
                {
                  chapter: '03 / MONACO CODELAB',
                  title: 'Engineering Code Sandbox',
                  score: '100% Tests',
                  desc: 'Multi-language editor (Java, Python, C++) with instant test runner validation.',
                },
                {
                  chapter: '04 / COMPANY ROADMAPS',
                  title: 'Targeted Hiring Tracks',
                  score: '7-Day Plan',
                  desc: 'Tailored preparation for TCS, Infosys, Google, and Goldman Sachs.',
                },
              ].map((c) => (
                <div
                  key={c.chapter}
                  className="p-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#070D18] border border-[#E5E7EB] dark:border-white/5 space-y-1.5 transition-all hover:border-[#0070AD]/40"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] uppercase tracking-wider">
                      {c.chapter}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white dark:bg-white/10 text-[#111827] dark:text-white border border-[#E5E7EB] dark:border-white/10">
                      {c.score}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[#111827] dark:text-white">
                    {c.title}
                  </h4>
                  <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border border-[#0070AD]/20 dark:border-[#00C2FF]/20 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>100% Free For All Students</span>
              </div>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                Zero paywalls or hidden subscriptions. Take the 45-minute baseline diagnostic and receive an AI-calibrated preparation roadmap instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. ADAPTIVE 7-DAY ROADMAP & CHOKEPOINT (From Original PlacementOS) ── */}
      <section className="w-full bg-[#F9FAFB] dark:bg-[#070E1B] py-16 sm:py-24 border-y border-[#E5E7EB] dark:border-white/10 scroll-mt-20" id="roadmap">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="cg-section-tag">— DYNAMIC ADAPTATION ENGINE</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
              A preparation plan that rebuilds itself every single day.
            </h2>
            <p className="text-base text-[#4B5563] dark:text-[#9CA3AF]">
              Never waste time revising topics you already ace. Our Bayesian learner constantly reallocates your daily sprint based on real performance data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1: Baseline */}
            <div className="p-6 rounded-none bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 space-y-4 cg-card-shadow">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#0070AD] dark:text-[#00C2FF]">
                  STEP 01 • BASELINE
                </span>
                <span className="text-xs text-[#9CA3AF] font-mono">Day 1</span>
              </div>
              <h3 className="text-lg font-bold text-[#111827] dark:text-white">
                45-Minute Diagnostic
              </h3>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                Initial benchmark test establishes your baseline scores across Quantitative, Coding Sandbox, and Vocal STAR articulation.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="p-2 bg-gray-50 dark:bg-white/5 rounded">Coding 72%</div>
                <div className="p-2 bg-gray-50 dark:bg-white/5 rounded">Aptitude 84%</div>
                <div className="p-2 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded">Voice 61%</div>
              </div>
            </div>

            {/* Step 2: Chokepoint Detected */}
            <div className="p-6 rounded-none bg-[#0070AD] text-white shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-[#00C2FF]">
                    STEP 02 • AI CHOKEPOINT
                  </span>
                  <span className="text-xs text-blue-200 font-mono">Auto-Flagged</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  Chokepoint Isolated
                </h3>
                <p className="text-xs text-blue-100 leading-relaxed font-light">
                  "Strong DSA problem solving, but non-structured behavioral responses (STAR format missing in 4 out of 5 prompts). Spoken fluency drops during technical elaboration."
                </p>
              </div>
              <span className="text-[11px] font-mono font-bold text-[#00C2FF]">
                Triggering Sprint Recalculation →
              </span>
            </div>

            {/* Step 3: Reallocated Plan */}
            <div className="p-6 rounded-none bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 space-y-4 cg-card-shadow">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#0070AD] dark:text-[#00C2FF]">
                  STEP 03 • TARGET ALLOCATION
                </span>
                <span className="text-xs text-[#9CA3AF] font-mono">7-Day Sprint</span>
              </div>
              <h3 className="text-lg font-bold text-[#111827] dark:text-white">
                Focused Daily Sprint
              </h3>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                40% of schedule automatically routed to Mock Behavioral Drills until STAR compliance reaches 90% benchmark.
              </p>
              <div className="grid grid-cols-4 gap-1 pt-2 text-center text-xs font-mono">
                <div className="p-2 bg-gray-50 dark:bg-white/5 rounded">Coding 20%</div>
                <div className="p-2 bg-gray-50 dark:bg-white/5 rounded">Aptitude 15%</div>
                <div className="p-2 bg-[#0070AD] text-white rounded font-bold">Voice 40%</div>
                <div className="p-2 bg-gray-50 dark:bg-white/5 rounded">Core 25%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. MONACO CODING WORKSPACE SECTION (From Original PlacementOS) ── */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-24 space-y-12 scroll-mt-20" id="codelab">
        <div className="max-w-2xl space-y-3">
          <span className="cg-section-tag">— MONACO-POWERED COMPILER ENGINE</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
            Real corporate compiler sandbox with edge case diagnostics.
          </h2>
          <p className="text-base text-[#4B5563] dark:text-[#9CA3AF]">
            Practice in the exact Monaco editor environment used by top tech recruiters, with multi-language execution and instant Big-O complexity profiling.
          </p>
        </div>

        <div className="rounded-2xl bg-[#070D18] border border-white/10 shadow-2xl p-6 lg:p-8 space-y-6 text-white font-mono">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-xs text-gray-400 ml-2">solution.cpp • Monaco 0.45.0</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-emerald-400">18 / 18 Tests Passed</span>
              <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[#00C2FF]">Runtime: 12ms (O(N))</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-mono">
            <div className="lg:col-span-8 space-y-2 text-gray-300">
              <p className="text-purple-400">class <span className="text-yellow-300">Solution</span> &#123;</p>
              <p className="pl-4 text-purple-400">public:</p>
              <p className="pl-8 text-blue-300">vector&lt;int&gt; <span className="text-yellow-300">twoSum</span>(vector&lt;int&gt;&amp; nums, int target) &#123;</p>
              <p className="pl-12 text-gray-400">// Hash map lookup for O(N) time complexity</p>
              <p className="pl-12 text-blue-300">unordered_map&lt;int, int&gt; lookup;</p>
              <p className="pl-12 text-purple-400">for (int i = 0; i &lt; nums.size(); ++i) &#123;</p>
              <p className="pl-16 text-purple-400">int complement = target - nums[i];</p>
              <p className="pl-16 text-purple-400">if (lookup.count(complement)) return &#123;lookup[complement], i&#125;;</p>
              <p className="pl-16 text-blue-300">lookup[nums[i]] = i;</p>
              <p className="pl-12">&#125;</p>
              <p className="pl-12 text-purple-400">return &#123;&#125;;</p>
              <p className="pl-8">&#125;</p>
              <p className="text-purple-400">&#125;;</p>
            </div>

            <div className="lg:col-span-4 p-4 rounded-xl bg-black/50 border border-white/5 space-y-3 font-sans">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#00C2FF]">
                EXECUTION TELEMETRY
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>Time Complexity:</span>
                  <span className="text-emerald-400 font-mono font-bold">O(N) Optimal</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Memory Footprint:</span>
                  <span className="text-emerald-400 font-mono font-bold">10.4 MB</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Cyclomatic Score:</span>
                  <span className="text-[#00C2FF] font-mono font-bold">2 (Clean)</span>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <Link
                  to="/login"
                  className="cg-btn-primary w-full !text-xs !py-2"
                >
                  <span>Launch Full IDE</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 9. COMPANY CUTOFF CALCULATOR & BLUEPRINTS ── */}
      <section className="w-full bg-[#F9FAFB] dark:bg-[#070D18] py-16 sm:py-24 border-y border-[#E5E7EB] dark:border-white/10 scroll-mt-20" id="companies">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="cg-section-tag">— 2026 RECRUITMENT BENCHMARKS</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
              Company-Specific Cutoff & Syllabus Blueprints
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF]">
              Simulate recruitment cutoffs calibrated for Capgemini, TCS, Infosys, and FAANG employers for 2026 campus drives.
            </p>
          </div>

          <CompanyCutoffCalculator />
        </div>
      </section>

      {/* ── 10. DRIVE-DAY PLACEMENT READINESS SELF-AUDIT & SCORECARD ── */}
      <section className="w-full bg-[#FFFFFF] dark:bg-[#070E1B] py-16 sm:py-24 border-t border-[#E5E7EB] dark:border-white/10 scroll-mt-20" id="audit">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 space-y-10">
          <div className="max-w-2xl space-y-3">
            <span className="cg-section-tag">— 2026 RECRUITMENT CALIBRATION</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
              Drive-Day Placement Readiness Self-Audit
            </h2>
            <p className="text-base text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
              Audit your technical, analytical, and behavioral readiness against verified 2026 hiring criteria. Check off milestones below to calculate your live placement calibration.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: 4-Pillar Checklist (7 cols) */}
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 shadow-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-white/10 gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-white font-mono">
                  <Activity className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>Interactive 4-Pillar Milestone Checklist</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={checkAllAuditItems}
                    className="text-[11px] font-mono text-[#0070AD] dark:text-[#00C2FF] hover:underline font-semibold cursor-pointer"
                  >
                    Check All
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">•</span>
                  <button
                    type="button"
                    onClick={resetAuditItems}
                    className="text-[11px] font-mono text-gray-500 hover:text-red-500 font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Pillar Category Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all' as const, label: 'All 14 Milestones' },
                  { id: 'dsa' as const, label: '💻 Monaco DSA' },
                  { id: 'core' as const, label: '⚙️ Core CS' },
                  { id: 'aptitude' as const, label: '⚡ Aptitude' },
                  { id: 'interview' as const, label: '🎙️ STAR Voice' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveAuditPillarId(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer border ${
                      activeAuditPillarId === tab.id
                        ? 'bg-[#0070AD] text-white border-[#0070AD] shadow-md shadow-blue-500/20'
                        : 'bg-[#F9FAFB] dark:bg-white/5 text-[#4B5563] dark:text-[#CBD5E1] border-[#E5E7EB] dark:border-white/10 hover:border-[#0070AD]/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Checklist Items Grouped */}
              <div className="space-y-4">
                {AUDIT_PILLARS.filter(
                  (pillar) => activeAuditPillarId === 'all' || activeAuditPillarId === pillar.id
                ).map((pillar) => (
                  <div key={pillar.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#0070AD] dark:text-[#00C2FF] px-1">
                      <span>{pillar.title}</span>
                      <span className="text-[10px] bg-blue-500/10 text-[#0070AD] dark:text-[#00C2FF] px-2 py-0.5 rounded-full border border-blue-500/20">
                        {pillar.tag}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {pillar.items.map((item) => {
                        const isChecked = !!checkedAuditItems[item.id];
                        return (
                          <div
                            key={item.id}
                            onClick={() => toggleAuditItem(item.id)}
                            className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-blue-50/50 dark:bg-blue-950/20 border-[#0070AD]/40 dark:border-[#00C2FF]/30'
                                : 'bg-[#F9FAFB] dark:bg-white/[0.02] border-[#E5E7EB] dark:border-white/10 hover:border-gray-400 dark:hover:border-white/20'
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isChecked
                                  ? 'bg-[#0070AD] border-[#0070AD] text-white shadow-sm'
                                  : 'border-gray-300 dark:border-white/20 bg-white dark:bg-black/20'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                            <div className="flex-1 flex items-center justify-between gap-2">
                              <span
                                className={`text-xs sm:text-sm leading-relaxed ${
                                  isChecked
                                    ? 'text-[#111827] dark:text-white font-medium'
                                    : 'text-[#6B7280] dark:text-[#9CA3AF]'
                                }`}
                              >
                                {item.label}
                              </span>
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                                  isChecked
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                    : 'bg-gray-100 dark:bg-white/5 text-gray-500 border-gray-200 dark:border-white/10'
                                }`}
                              >
                                {item.level}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Live Telemetry Readiness Meter (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#6B7280] dark:text-[#9CA3AF] font-semibold">
                      LIVE CALIBRATION ENGINE
                    </span>
                    <h3 className="text-base font-bold text-[#111827] dark:text-white mt-0.5">
                      Your Drive-Day Score
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#0070AD] dark:text-[#00C2FF] bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                    {completedAuditCount} / {allAuditItems.length} Verified
                  </span>
                </div>

                {/* Score Progress Gauge */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div className="text-4xl sm:text-5xl font-black font-mono text-[#111827] dark:text-white tracking-tight">
                      {auditScorePct}
                      <span className="text-2xl text-[#0070AD] dark:text-[#00C2FF]">%</span>
                    </div>
                    <span
                      className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                        auditScorePct >= 75
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : auditScorePct >= 45
                          ? 'bg-blue-500/10 text-[#0070AD] dark:text-[#00C2FF] border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                      }`}
                    >
                      {auditScorePct >= 75
                        ? 'Tier-1 & Super Dream Ready'
                        : auditScorePct >= 45
                        ? 'Enterprise IT Calibrated'
                        : 'Sprint Phase Required'}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-3 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0070AD] via-[#00C2FF] to-emerald-400 transition-all duration-500 rounded-full"
                      style={{ width: `${Math.max(5, auditScorePct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-gray-500 dark:text-gray-400 pt-0.5">
                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{auditSyncMsg}</span>
                    </span>
                    <span className="text-gray-400 dark:text-gray-500">100% Free Baseline</span>
                  </div>
                </div>

                {/* Projected Outcomes */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#070D18] border border-[#E5E7EB] dark:border-white/10 space-y-1">
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Target CTC Range</span>
                    <div className="text-sm font-bold font-mono text-[#111827] dark:text-white">
                      {auditScorePct >= 75
                        ? '₹14 – ₹42 LPA'
                        : auditScorePct >= 45
                        ? '₹6.5 – ₹12 LPA'
                        : '₹3.6 – ₹5.0 LPA'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#070D18] border border-[#E5E7EB] dark:border-white/10 space-y-1">
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Hiring Match</span>
                    <div className="text-sm font-bold font-mono text-emerald-500 dark:text-emerald-400 truncate">
                      {auditScorePct >= 75
                        ? 'Product & Tier-1'
                        : auditScorePct >= 45
                        ? 'Capgemini / TCS / Infy'
                        : 'Foundational Drives'}
                    </div>
                  </div>
                </div>

                {/* Priority Next Action */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border border-[#0070AD]/20 dark:border-[#00C2FF]/20 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0070AD] dark:text-[#00C2FF]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Recommended Next Step:</span>
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#CBD5E1] leading-relaxed">
                    {auditScorePct >= 75
                      ? 'Simulate full-length 45-minute multi-round interviews with voice telemetry to lock in your offer.'
                      : auditScorePct >= 45
                      ? 'Focus on hard DSA tree/graph boundaries and STAR framework behavioral responses to bridge into Tier-1.'
                      : 'Take the 45-minute baseline diagnostic to isolate and repair your primary aptitude or syntax bottlenecks.'}
                  </p>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-2 pt-2">
                  <Link
                    to="/login"
                    className="cg-btn-primary w-full !text-xs !py-3 flex items-center justify-center gap-2"
                  >
                    <span>Launch 45-Min Baseline Diagnostic</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <a
                    href="#companies"
                    className="w-full py-2.5 rounded-xl text-center text-xs font-mono font-semibold text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#0070AD] dark:hover:text-[#00C2FF] bg-[#F9FAFB] dark:bg-white/5 border border-[#E5E7EB] dark:border-white/10 block transition-colors"
                  >
                    View 13+ Company Hiring Tracks ↓
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 11. CANDIDATE KNOWLEDGE BASE & FREQUENTLY ASKED QUESTIONS ── */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-24 border-t border-[#E5E7EB] dark:border-white/10 scroll-mt-20" id="faq">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column (5 cols): Sticky Heading, Help Desk & Verification Badges */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-3">
              <span className="cg-section-tag">— CANDIDATE KNOWLEDGE BASE</span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
                Common Questions & Guidance
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                Everything you need to know about preparing for technical placement cycles, AI evaluation metrics, compiler sandboxes, and platform access with PlacementOS.
              </p>
            </div>

            {/* Quick Assistance & Diagnostic Card */}
            <div className="p-6 rounded-2xl bg-[#F9FAFB] dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 shadow-lg space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0070AD] dark:text-[#00C2FF] font-mono">
                <BrainCircuit className="w-4 h-4" />
                <span>Placement Preparation Desk</span>
              </div>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                Have a specific campus drive query or need company syllabus clarification? Our curriculum is continuously calibrated based on real corporate drive patterns.
              </p>
              <div className="space-y-2.5 pt-1 text-xs">
                <div className="flex items-center gap-2.5 text-[#374151] dark:text-[#CBD5E1]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Calibrated for 2026 TCS, Capgemini, Infosys & FAANG drives</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#374151] dark:text-[#CBD5E1]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>100% Free Forever — Zero subscriptions or hidden paywalls</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#374151] dark:text-[#CBD5E1]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Monaco editor with real memory and time complexity profiling</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="cg-btn-primary w-full !text-xs !py-2.5 flex items-center justify-center gap-2"
                >
                  <span>Start 45-Min Baseline Test</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Full Accordion list taking the full right side */}
          <div className="lg:col-span-7 space-y-3.5">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className={`p-5 sm:p-6 rounded-xl border transition-all cursor-pointer ${
                    isOpen
                      ? 'bg-white dark:bg-[#0B1528] border-[#0070AD] dark:border-[#00C2FF] shadow-lg ring-1 ring-[#0070AD]/20 dark:ring-[#00C2FF]/20'
                      : 'bg-[#F9FAFB] dark:bg-[#08101E] border-[#E5E7EB] dark:border-white/10 hover:border-[#0070AD]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="text-sm sm:text-base font-bold text-[#111827] dark:text-white tracking-tight">
                      {faq.q}
                    </h4>
                    <div
                      className={`w-7 h-7 rounded-full border border-[#D1D5DB] dark:border-white/20 flex items-center justify-center shrink-0 text-[#6B7280] dark:text-white transition-transform ${
                        isOpen ? 'rotate-180 text-[#0070AD] border-[#0070AD] dark:text-[#00C2FF] dark:border-[#00C2FF]' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#CBD5E1] leading-relaxed pt-3.5 border-t border-[#F3F4F6] dark:border-white/10 mt-3.5">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 12. FINAL CALL TO ACTION (From Original PlacementOS) ── */}
      <section className="w-full bg-[#0070AD] text-white py-16 sm:py-20">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#00C2FF]">
              — ZERO GUESSWORK PLACEMENT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Stop guessing if you're ready. Start knowing.
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Get your baseline readiness score in 45 minutes and step into your upcoming campus drive with complete calibration.
            </p>
          </div>
          <Link
            to="/login"
            className="px-8 py-4 rounded-full bg-white text-[#0070AD] hover:bg-gray-100 font-bold text-sm transition-all shadow-xl flex items-center gap-2 shrink-0"
          >
            <span>Build My Preparation Plan</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── 13. CORPORATE FOOTER (PlacementOS Suite) ── */}
      <CorporateFooter />

      {/* ── INTERACTIVE DEMO PREVIEW MODAL ── */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0070AD] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PlacementOSBrandLogo className="text-white" showSubtitle={false} />
                <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-mono uppercase">
                  Multi-Company Telemetry Cockpit
                </span>
              </div>
              <button
                onClick={() => setShowDemoModal(false)}
                className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Modal Body: Multi-Company Diagnostic Cockpit */}
            <div className="p-6 space-y-6">
              {/* Company Switcher Tabs */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-mono uppercase text-[#6B7280] dark:text-[#9CA3AF] tracking-wider font-semibold">
                    Select Target Company Track:
                  </span>
                  <span className="text-[11px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold">
                    {currentModalCompany.badge} • {currentModalCompany.tier}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MODAL_COMPANY_TRACKS.map((comp) => (
                    <button
                      key={comp.id}
                      onClick={() => setSelectedModalCompanyId(comp.id)}
                      type="button"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer border ${
                        selectedModalCompanyId === comp.id
                          ? 'bg-[#0070AD] text-white border-[#0070AD] shadow-md shadow-blue-500/20'
                          : 'bg-[#F9FAFB] dark:bg-white/5 text-[#4B5563] dark:text-[#CBD5E1] border-[#E5E7EB] dark:border-white/10 hover:border-[#0070AD]/50'
                      }`}
                    >
                      {comp.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic 3 Round Telemetry Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {currentModalCompany.rounds.map((r, i) => (
                  <div key={i} className="p-4 rounded-xl bg-[#F9FAFB] dark:bg-[#070E1B] border border-[#E5E7EB] dark:border-white/10 space-y-2">
                    <span className="text-[10px] font-bold text-[#0070AD] dark:text-[#00C2FF] uppercase font-mono">
                      {r.round}
                    </span>
                    <div className="text-2xl font-bold text-[#111827] dark:text-white font-mono">
                      {r.score}
                    </div>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                      {r.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Dynamic Bottom CTA Card */}
              <div className="p-5 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#111827] dark:text-white">
                    {currentModalCompany.name} Benchmarking Engine Ready
                  </h4>
                  <p className="text-xs text-[#4B5563] dark:text-[#CBD5E1]">
                    Begin your real baseline evaluation and calibrate against {currentModalCompany.name} & Tier-1 hiring rubrics.
                  </p>
                </div>
                <Link
                  to="/register"
                  className="cg-btn-primary !text-xs !py-2.5 !px-6 shrink-0"
                >
                  <span>Build My {currentModalCompany.name} Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
