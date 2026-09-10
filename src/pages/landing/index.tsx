import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from '../../providers/SmoothScrollProvider';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Code2,
  Video,
  Brain,
  LineChart,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  ChevronDown,
  Building2,
  FileText,
  Compass,
  Zap,
  TrendingUp,
  Star,
  Users,
  Award,
  Terminal,
  Play,
  Layers,
  ArrowUpRight,
  HelpCircle,
  Menu,
  X,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// DATA SETS
// ==========================================

const FEATURES_LIST = [
  {
    icon: FileText,
    title: 'ATS Resume Analysis',
    tag: 'Impact Scorer',
    description: 'Semantic extraction matching your profile against real job descriptions with bullet-point impact rewrites.',
  },
  {
    icon: Brain,
    title: 'Aptitude Assessment',
    tag: 'Speed & Logic',
    description: 'Speed drills covering quantitative arithmetic, logical deduction, and verbal reasoning with timed question palettes.',
  },
  {
    icon: Code2,
    title: 'Coding Assessment',
    tag: 'Monaco Sandbox',
    description: 'Multi-language runtime sandbox with automated edge test cases, memory profiling, and algorithmic time complexity feedback.',
  },
  {
    icon: Video,
    title: 'AI Mock Interview',
    tag: 'Vision & Speech',
    description: 'Real-time eye contact tracking, voice pitch modulation, filler-word counters, and structured STAR-method debriefs.',
  },
  {
    icon: Compass,
    title: 'Placement Roadmap',
    tag: 'Adaptive Track',
    description: 'Dynamic placement milestones customized around your dream company tier, skill weaknesses, and graduation deadline.',
  },
  {
    icon: Sparkles,
    title: 'AI Placement Mentor',
    tag: '24/7 Copilot',
    description: 'Interactive intelligent mentor offering custom drill explanations, concept deconstructions, and targeted mock drills.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    round: 'Round 01',
    title: 'Aptitude & Reasoning',
    subtitle: 'Measure your fundamentals',
    description: 'Solve adaptive speed drills assessing quantitative logic, data interpretation, and pattern recognition under time pressure.',
    metrics: '30 Mins • 25 Questions • Instant Rubric',
    badgeVariant: 'primary' as const,
  },
  {
    step: '02',
    round: 'Round 02',
    title: 'Algorithmic Coding',
    subtitle: 'Prove your technical ability',
    description: 'Write, debug, and execute code in Python, C++, Java, or TypeScript against hidden edge test cases with complexity analysis.',
    metrics: '60 Mins • 2 Medium/Hard DSA • Unit Tests',
    badgeVariant: 'warning' as const,
  },
  {
    step: '03',
    round: 'Round 03',
    title: 'AI Mock Interview',
    subtitle: 'Demonstrate communication & interview readiness',
    description: 'Engage with an adaptive AI interviewer evaluating your behavioral leadership, trade-off clarity, and executive presence.',
    metrics: '45 Mins • Live AI Vision & Audio • STAR Scoring',
    badgeVariant: 'ai' as const,
  },
];

const TARGET_COMPANIES = [
  { name: 'Google', tier: 'Tier-1 Product', role: 'Software Engineer', ctc: '₹36 - 48 LPA', match: 91, focus: 'Graphs & DP' },
  { name: 'Microsoft', tier: 'Tier-1 Product', role: 'Software Engineer', ctc: '₹32 - 44 LPA', match: 89, focus: 'System Design & Trees' },
  { name: 'Amazon', tier: 'Tier-1 Product', role: 'SDE-1', ctc: '₹30 - 45 LPA', match: 93, focus: 'Leadership Principles & Heaps' },
  { name: 'Zoho', tier: 'Product Engineering', role: 'Member Tech Staff', ctc: '₹10 - 18 LPA', match: 94, focus: 'Low-Level Design & Core C/Java' },
  { name: 'TCS', tier: 'Digital / Prime', role: 'Systems Engineer', ctc: '₹7 - 12 LPA', match: 96, focus: 'Aptitude & Core CS' },
  { name: 'Infosys', tier: 'Specialist Programmer', role: 'Software Developer', ctc: '₹8 - 14 LPA', match: 92, focus: 'HackWithInfy Code Drills' },
  { name: 'Accenture', tier: 'Advanced Technology', role: 'Associate Tech Lead', ctc: '₹8.5 - 13 LPA', match: 95, focus: 'Critical Reasoning & Pseudocode' },
  { name: 'Freshworks', tier: 'SaaS Unicorn', role: 'Product Engineer', ctc: '₹16 - 26 LPA', match: 88, focus: 'Fullstack & Concurrency' },
  { name: 'Adobe', tier: 'Tier-1 Product', role: 'Software Engineer', ctc: '₹34 - 46 LPA', match: 87, focus: 'Algorithms & Computational Geometry' },
];

const TESTIMONIALS = [
  {
    name: 'Priya Nair',
    role: 'Placed as Software Engineer L3 at Google',
    college: 'IIT Madras',
    quote: 'The real-time voice pacing and STAR analysis transformed how I approached the behavioral rounds. The readiness score predicted my exact offer tier.',
    score: '94% Placement Score',
  },
  {
    name: 'Arjun Mehta',
    role: 'Placed as SDE-1 at Amazon',
    college: 'BITS Pilani',
    quote: 'Practicing company-specific questions in the Monaco sandbox with automated edge tests gave me the confidence to pass every technical round.',
    score: '92% Placement Score',
  },
  {
    name: 'Sneha Kulkarni',
    role: 'Placed as Software Engineer at Microsoft',
    college: 'NIT Trichy',
    quote: 'The ATS resume analyzer restructured my project points into quantifiable business impacts. Got shortlisted in the very first on-campus drive.',
    score: '96% Placement Score',
  },
  {
    name: 'Karthik Sundaram',
    role: 'Placed at Zoho (Product Engineering)',
    college: 'PSG Tech',
    quote: 'The low-level design drills and timed logic assessments mirrored the exact Zoho recruitment workflow. There is nothing else like Placement OS.',
    score: '95% Placement Score',
  },
];

const PRICING_PLANS = [
  {
    name: 'Free Diagnostic',
    price: '₹0',
    period: 'forever',
    description: 'Perfect for understanding your current placement readiness benchmark.',
    features: [
      'Comprehensive readiness audit report',
      '1 ATS resume diagnostic scan',
      '3 Quantitative & logic speed drills',
      'Sample Monaco coding sandbox test',
      'Community study tracks',
    ],
    cta: 'Start Free Diagnostic',
    highlighted: false,
  },
  {
    name: 'Placement Pro',
    badge: 'Most Popular',
    price: '₹1,499',
    period: 'per season',
    description: 'Complete end-to-end intelligence platform for active campus placements.',
    features: [
      'Unlimited AI mock interview sessions with speech diagnostics',
      'Full Monaco coding sandbox with 500+ company questions',
      'All 9 target company recruitment tracks',
      'Unlimited ATS resume tailoring & export',
      'Dynamic adaptive milestone roadmap',
      '24/7 AI placement copilot mentorship',
    ],
    cta: 'Get Placement Pro',
    highlighted: true,
  },
  {
    name: 'Campus Enterprise',
    price: 'Custom',
    period: 'for institutions',
    description: 'Designed for universities and training cells to track entire student batches.',
    features: [
      'Institutional placement cell analytics portal',
      'Batch-wide skill gap reports & leaderboard',
      'Custom college mock drive creation',
      'Verified candidate digital passport credentials',
      'Dedicated placement officer support',
    ],
    cta: 'Contact Campus Team',
    highlighted: false,
  },
];

const FAQ_ITEMS = [
  {
    q: 'How is the 87% Placement Readiness Score calculated?',
    a: 'The readiness index aggregates data across quantitative accuracy, algorithmic runtime efficiency in the Monaco sandbox, speech pacing/filler-word control in the AI interview, and ATS resume keyword relevance against 120+ verified tech recruiter rubrics.',
  },
  {
    q: 'Are the coding assessment problems tailored to target companies?',
    a: 'Yes. Placement OS categorizes questions specifically around historical patterns from Google, Microsoft, Amazon, Zoho, TCS, Infosys, and high-growth SaaS firms.',
  },
  {
    q: 'Does this application require any external API keys or backend servers?',
    a: 'No. This application is a 100% self-contained frontend client architecture with simulated real-time state, mock AI analysis, and zero external backend dependencies.',
  },
  {
    q: 'Can I use this on my mobile phone or tablet?',
    a: 'Yes. The entire design system is fully responsive, featuring mobile bottom navigation for quick drills on the go and high-resolution layouts for desktop coding.',
  },
  {
    q: 'How does the AI Mock Interview evaluate me?',
    a: 'The interview simulator monitors response pacing (words per minute), filler-word density (um, uh, like), eye contact focus, and structure using the STAR method (Situation, Task, Action, Result).',
  },
];

// ==========================================
// MAIN LANDING PAGE COMPONENT
// ==========================================

export const LandingPage: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [readinessScore, setReadinessScore] = useState(0);

  const { scrollTo } = useLenis();
  const isReducedMotion = useReducedMotion();

  // Animation Refs
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const journeyLineRef = useRef<HTMLDivElement>(null);
  const companiesRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);

  // Initialize GSAP Animations with ScrollTrigger and matchMedia
  useEffect(() => {
    const mm = gsap.matchMedia();

    // 1. STANDARD MOTION
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Score Counter Animation from 0 to 87
      const scoreObj = { val: 0 };
      gsap.to(scoreObj, {
        val: 87,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => {
          setReadinessScore(Math.round(scoreObj.val));
        },
        scrollTrigger: {
          trigger: heroCardRef.current,
          start: 'top 85%',
        },
      });

      // Hero Entrance Timeline
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current.querySelectorAll('.hero-fade'),
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
          }
        );
      }

      // Continuous subtle floating motion on hero card
      if (heroCardRef.current) {
        gsap.to(heroCardRef.current, {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // Section Headers Reveal
      document.querySelectorAll('.section-header').forEach((header) => {
        gsap.fromTo(
          header,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: header,
              start: 'top 85%',
            },
          }
        );
      });

      // Feature cards batch reveal
      if (featuresRef.current) {
        gsap.fromTo(
          featuresRef.current.querySelectorAll('.feature-item'),
          { opacity: 0, y: 25, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: featuresRef.current,
              start: 'top 82%',
            },
          }
        );
      }

      // How it works steps reveal
      if (howItWorksRef.current) {
        gsap.fromTo(
          howItWorksRef.current.querySelectorAll('.step-item'),
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: howItWorksRef.current,
              start: 'top 82%',
            },
          }
        );
      }

      // Placement Journey Connecting Line Progress Fill
      if (journeyLineRef.current && journeyRef.current) {
        gsap.fromTo(
          journeyLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: journeyRef.current,
              start: 'top 75%',
              end: 'bottom 80%',
              scrub: 0.4,
            },
          }
        );
      }

      // Placement Journey Items Reveal
      if (journeyRef.current) {
        gsap.fromTo(
          journeyRef.current.querySelectorAll('.journey-item'),
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            stagger: 0.14,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: journeyRef.current,
              start: 'top 80%',
            },
          }
        );
      }

      // Companies cards reveal
      if (companiesRef.current) {
        gsap.fromTo(
          companiesRef.current.querySelectorAll('.company-item'),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: companiesRef.current,
              start: 'top 82%',
            },
          }
        );
      }

      // Testimonials reveal
      if (testimonialsRef.current) {
        gsap.fromTo(
          testimonialsRef.current.querySelectorAll('.testimonial-item'),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: testimonialsRef.current,
              start: 'top 82%',
            },
          }
        );
      }
    });

    // 2. REDUCED MOTION OVERRIDE
    mm.add('(prefers-reduced-motion: reduce)', () => {
      setReadinessScore(87);
      gsap.set(
        '.hero-fade, .feature-item, .step-item, .journey-item, .company-item, .testimonial-item, .section-header',
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
        }
      );
      if (journeyLineRef.current) {
        gsap.set(journeyLineRef.current, { scaleY: 1 });
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const targetId = id.startsWith('#') ? id : `#${id}`;
    scrollTo(targetId);
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#050505] text-[#FFFFFF] font-sans selection:bg-primary-500/30 selection:text-white relative overflow-x-hidden">
      {/* Subtle Ambient Background Gradients */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-radial from-primary-600/10 via-transparent to-transparent blur-[120px] -z-10" />

      {/* ==========================================
          1. NAVBAR
      ========================================== */}
      <header className="sticky top-0 z-50 w-full bg-[#050505]/85 backdrop-blur-lg border-b border-[#222228]/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary group-hover:scale-105 transition-transform">
              OS
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-white text-sm tracking-tight">Placement OS</span>
              <span className="text-[10px] text-[#8E8EA0] uppercase tracking-wider font-mono">Placement Preparation OS</span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1 text-xs text-[#8E8EA0]">
            <button onClick={() => scrollToSection('features')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              Features
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollToSection('journey')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              Journey
            </button>
            <button onClick={() => scrollToSection('companies')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              Companies
            </button>
            <button onClick={() => scrollToSection('testimonials')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              Testimonials
            </button>
            <button onClick={() => scrollToSection('pricing')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              Pricing
            </button>
            <button onClick={() => scrollToSection('faq')} className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#121216] transition-colors">
              FAQ
            </button>
            <Link to="/showcase" className="px-3 py-1.5 rounded-lg text-primary-300 hover:text-white hover:bg-primary-950/40 transition-colors">
              Showcase
            </Link>
          </nav>

          {/* Action CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="xs">
                Sign In
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="primary" size="xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Start Your Journey
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white hover:bg-[#16161B]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-[#222228] bg-[#0B0B0D] px-4 py-4 space-y-2">
            <button onClick={() => scrollToSection('features')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              Features
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              How It Works
            </button>
            <button onClick={() => scrollToSection('companies')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              Companies
            </button>
            <button onClick={() => scrollToSection('testimonials')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              Testimonials
            </button>
            <button onClick={() => scrollToSection('pricing')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              Pricing
            </button>
            <button onClick={() => scrollToSection('faq')} className="block w-full text-left px-3 py-2 text-xs text-[#8E8EA0] hover:text-white">
              FAQ
            </button>
            <Link to="/showcase" className="block w-full text-left px-3 py-2 text-xs text-primary-300">
              Showcase
            </Link>
            <div className="pt-2 border-t border-[#222228] flex gap-2">
              <Link to="/login" className="flex-1">
                <Button variant="secondary" size="sm" className="w-full">Sign In</Button>
              </Link>
              <Link to="/dashboard" className="flex-1">
                <Button variant="primary" size="sm" className="w-full">Start Journey</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ==========================================
          2. HERO SECTION
      ========================================== */}
      <section ref={heroRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20 pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Eyebrow */}
            <div className="hero-fade inline-flex">
              <Badge variant="ai" size="sm" pulse icon={<Sparkles className="w-3.5 h-3.5 text-primary-300" />}>
                PLACEMENT OS • INTELLIGENT PREPARATION
              </Badge>
            </div>

            {/* Headline */}
            <h1 className="hero-fade text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              Assess your skills. Find your gaps.{' '}
              <span className="bg-gradient-to-r from-primary-300 via-primary-400 to-primary-violet bg-clip-text text-transparent">
                Get placement-ready.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="hero-fade text-base sm:text-lg text-[#8E8EA0] leading-relaxed max-w-xl">
              Placement OS is your AI-powered placement preparation workspace. Benchmark aptitude, algorithmic coding, and technical interviews with continuous readiness indexing calibrated against 120+ tech hiring rubrics.
            </p>

            {/* CTAs */}
            <div className="hero-fade flex items-center gap-3 pt-2 flex-wrap">
              <Link to="/dashboard">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Start Your Journey
                </Button>
              </Link>

              <Link to="/features">
                <Button variant="secondary" size="lg">
                  Explore Platform
                </Button>
              </Link>
            </div>

            {/* Micro-benchmarks bar */}
            <div className="hero-fade pt-4 flex items-center gap-6 text-xs text-[#636375] font-mono flex-wrap">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Zero Backend Delay
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> STAR Interview Analysis
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Target Tier Matching
              </span>
            </div>
          </div>

          {/* Hero Right Column: Floating Visual Readiness Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div ref={heroCardRef} className="relative w-full max-w-md">
              {/* Restrained Glow behind preview */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary-600/30 to-primary-violet/30 rounded-2xl blur-xl opacity-70 -z-10" />

              <Card variant="ai" className="p-6 border-primary-500/40 bg-[#0E0E14] shadow-modal space-y-5">
                {/* Preview Card Header */}
                <div className="flex items-center justify-between border-b border-[#222228] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary">
                      OS
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">Candidate Cockpit</div>
                      <div className="text-[10px] text-[#8E8EA0] font-mono">Target: Tier-1 High Frequency</div>
                    </div>
                  </div>

                  <Badge variant="success" size="sm" icon={<TrendingUp className="w-3 h-3" />}>
                    Top 6% Nationally
                  </Badge>
                </div>

                {/* Score Dial & Stats */}
                <div className="flex items-center justify-between gap-6 p-4 rounded-xl bg-[#08080B] border border-[#222228]">
                  <div className="space-y-1">
                    <span className="text-xs text-[#8E8EA0] uppercase tracking-wider font-mono">
                      Placement Readiness
                    </span>
                    <div className="text-4xl font-extrabold font-mono text-white tracking-tight flex items-baseline gap-1">
                      <span>{readinessScore}%</span>
                      <span className="text-xs text-emerald-400 font-sans font-medium">+14% this week</span>
                    </div>
                    <p className="text-[11px] text-[#636375]">Calibrated against Google & Amazon SDE benchmarks</p>
                  </div>

                  {/* Visual Radial Score Arc */}
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#1A1A22]"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-primary-500"
                        strokeDasharray={`${readinessScore}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-xs font-mono font-bold text-white">{readinessScore}%</span>
                  </div>
                </div>

                {/* Micro Breakdown Bars */}
                <div className="space-y-2.5 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[#8E8EA0]">
                      <span>Algorithms & Data Structures</span>
                      <span className="font-mono text-white">92%</span>
                    </div>
                    <div className="w-full bg-[#16161B] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary-500 h-full rounded-full" style={{ width: '92%' }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[#8E8EA0]">
                      <span>Quantitative Aptitude</span>
                      <span className="font-mono text-white">88%</span>
                    </div>
                    <div className="w-full bg-[#16161B] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full rounded-full" style={{ width: '88%' }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[#8E8EA0]">
                      <span>STAR Behavioral Clarity</span>
                      <span className="font-mono text-white">85%</span>
                    </div>
                    <div className="w-full bg-[#16161B] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: '85%' }} />
                    </div>
                  </div>
                </div>

                {/* Live AI Copilot Status */}
                <div className="p-3 rounded-lg bg-primary-950/30 border border-primary-800/40 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-primary-200">
                    <Sparkles className="w-3.5 h-3.5 text-primary-400" />
                    AI Copilot Next Recommendation
                  </span>
                  <span className="font-mono font-bold text-emerald-400">Bidirectional BFS</span>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          3. FEATURES
      ========================================== */}
      <section id="features" ref={featuresRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="section-header text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="ai" size="sm" icon={<Layers className="w-3 h-3 text-primary-300" />}>
            Comprehensive Platform Suite
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Engineered for Placement Mastery
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Every module is tightly integrated to diagnose weaknesses and elevate your candidate index.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES_LIST.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Card
                key={idx}
                variant="interactive"
                className="feature-item p-6 space-y-4 hover:border-primary-500/50 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#16161B] border border-[#222228] flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant="primary" size="sm">{feat.tag}</Badge>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-white tracking-tight">{feat.title}</h3>
                  <p className="text-xs text-[#8E8EA0] leading-relaxed">{feat.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ==========================================
          4. HOW IT WORKS
      ========================================== */}
      <section id="how-it-works" ref={howItWorksRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="section-header text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="primary" size="sm">
            Recruitment Funnel
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            How It Works: Three Core Rounds
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Simulate the exact three-stage evaluation cycle followed by major tech corporations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <Card key={idx} variant="default" className="step-item p-6 space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold font-mono text-primary-500/40">{step.step}</span>
                <Badge variant={step.badgeVariant} size="sm">{step.round}</Badge>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white tracking-tight">{step.title}</h3>
                <p className="text-xs text-primary-300 font-medium">{step.subtitle}</p>
              </div>

              <p className="text-xs text-[#8E8EA0] leading-relaxed">{step.description}</p>

              <div className="pt-3 border-t border-[#1F1F28] text-[11px] font-mono text-[#636375]">
                {step.metrics}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ==========================================
          5. PLACEMENT JOURNEY
      ========================================== */}
      <section id="journey" ref={journeyRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="section-header text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="ai" size="sm">
            Progressive Roadmaps
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Your Placement Journey
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Track candidate progression through real evaluation gateways.
          </p>
        </div>

        <div className="max-w-3xl mx-auto relative pl-4 sm:pl-8 space-y-5">
          {/* Animated Connecting Timeline Line */}
          <div className="absolute left-1.5 sm:left-3 top-8 bottom-8 w-0.5 bg-[#1F1F28] rounded-full overflow-hidden">
            <div
              ref={journeyLineRef}
              className="w-full bg-gradient-to-b from-emerald-500 via-primary-500 to-purple-500 h-full origin-top"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>

          {/* Round 01 */}
          <div className="journey-item p-5 rounded-xl bg-[#0B0B0D] border border-[#222228] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/50 border border-emerald-600/50 flex items-center justify-center text-emerald-400 font-bold text-sm shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-[#8E8EA0] uppercase">Round 01</span>
                <h4 className="text-base font-semibold text-white">Aptitude & Critical Reasoning</h4>
                <p className="text-xs text-[#8E8EA0]">Quantitative arithmetic, logical sequences & speed test</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Badge variant="success" size="sm">PASSED</Badge>
              <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-800/40">
                Score: 86%
              </span>
            </div>
          </div>

          {/* Round 02 */}
          <div className="journey-item p-5 rounded-xl bg-[#121218] border border-primary-500/50 shadow-glow-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary-600/30 border border-primary-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
                <Clock className="w-5 h-5 text-primary-300" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-primary-300 uppercase">Round 02</span>
                <h4 className="text-base font-semibold text-white">Coding & Algorithmic Problem Solving</h4>
                <p className="text-xs text-[#8E8EA0]">Monaco runtime execution with hidden test-case validation</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Badge variant="ai" size="sm" pulse>IN PROGRESS</Badge>
              <span className="font-mono text-xs font-bold text-primary-300 bg-primary-950/40 px-2.5 py-1 rounded-lg border border-primary-800/40">
                2 / 3 problems completed
              </span>
            </div>
          </div>

          {/* Round 03 */}
          <div className="journey-item p-5 rounded-xl bg-[#08080A] border border-[#1C1C24] opacity-60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#141418] border border-[#222228] flex items-center justify-center text-[#636375] font-bold text-sm shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-[#636375] uppercase">Round 03</span>
                <h4 className="text-base font-semibold text-[#8E8EA0]">AI Mock Interview Simulation</h4>
                <p className="text-xs text-[#636375]">Unlocks automatically once Coding assessment passes</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Badge variant="outline" size="sm">LOCKED</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          6. TARGET COMPANIES
      ========================================== */}
      <section id="companies" ref={companiesRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="section-header text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="primary" size="sm" icon={<Building2 className="w-3 h-3" />}>
            Company Recruitment Rubrics
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Calibrated for Top Tech Employers
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Targeted drills tuned to the exact hiring difficulty and topic weightage of dream companies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TARGET_COMPANIES.map((company, idx) => (
            <Card key={idx} variant="interactive" className="company-item p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#16161B] border border-[#222228] flex items-center justify-center font-bold text-sm text-primary-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{company.name}</h3>
                    <span className="text-[11px] text-[#8E8EA0]">{company.tier}</span>
                  </div>
                </div>

                <Badge variant={company.match >= 90 ? 'success' : 'primary'} size="sm">
                  {company.match}% Match
                </Badge>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#8E8EA0]">
                  <span>Target Role:</span>
                  <span className="text-white font-medium">{company.role}</span>
                </div>
                <div className="flex justify-between text-[#8E8EA0]">
                  <span>CTC Bracket:</span>
                  <span className="text-white font-mono font-medium">{company.ctc}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1C1C24] flex items-center justify-between text-xs">
                <span className="text-[11px] text-[#636375] truncate max-w-[170px]">{company.focus}</span>
                <Link to="/aptitude" className="text-primary-400 hover:text-white flex items-center gap-1 font-medium">
                  Test Drill <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ==========================================
          7. TESTIMONIALS
      ========================================== */}
      <section id="testimonials" ref={testimonialsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="section-header text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="success" size="sm" icon={<Star className="w-3 h-3" />}>
            Candidate Success Stories
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Trusted by Ambitious Engineers
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Here is how candidates leveraged Placement OS to secure competitive technical roles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <Card key={idx} variant="default" className="testimonial-item p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center font-bold text-xs text-white">
                    {t.name[0]}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{t.name}</h3>
                    <span className="text-[11px] text-[#8E8EA0]">{t.college}</span>
                  </div>
                </div>

                <Badge variant="success" size="sm">{t.score}</Badge>
              </div>

              <p className="text-xs sm:text-sm text-[#8E8EA0] leading-relaxed italic">
                "{t.quote}"
              </p>

              <div className="text-xs font-mono font-medium text-primary-300 pt-2 border-t border-[#1C1C24]">
                {t.role}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ==========================================
          8. PRICING
      ========================================== */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <Badge variant="ai" size="sm">
            Predictable Pricing
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Invest in Your Placement Outcome
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Transparent candidate access with zero recurring lock-in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PRICING_PLANS.map((plan, idx) => (
            <Card
              key={idx}
              variant={plan.highlighted ? 'ai' : 'default'}
              className={`p-6 space-y-5 flex flex-col justify-between relative ${
                plan.highlighted ? 'border-primary-500 shadow-glow-primary' : ''
              }`}
            >
              {plan.badge && (
                <div className="absolute top-4 right-4">
                  <Badge variant="primary" size="sm">{plan.badge}</Badge>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                  <div className="text-3xl font-extrabold font-mono text-white mt-1">
                    {plan.price}
                    <span className="text-xs text-[#8E8EA0] font-normal ml-1">/{plan.period}</span>
                  </div>
                  <p className="text-xs text-[#8E8EA0] mt-2 leading-relaxed">{plan.description}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#1F1F28] text-xs">
                  {plan.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-[#8E8EA0]">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link to="/dashboard" className="pt-4">
                <Button
                  variant={plan.highlighted ? 'primary' : 'secondary'}
                  size="sm"
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* ==========================================
          9. FAQ (EXPANDABLE ACCORDION)
      ========================================== */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#222228]">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="primary" size="sm" icon={<HelpCircle className="w-3 h-3" />}>
            Candidate Questions
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#8E8EA0]">
            Everything you need to know about preparing with Placement OS.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <Card
                key={idx}
                variant="default"
                className="overflow-hidden p-0 border-[#222228] transition-colors"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-sm font-semibold text-white">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8E8EA0] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'transform rotate-180 text-primary-400' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-[#8E8EA0] leading-relaxed border-t border-[#1C1C24]">
                    {item.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* ==========================================
          10. FINAL CTA
      ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative rounded-3xl p-8 sm:p-12 md:p-16 bg-gradient-to-b from-[#12121B] via-[#0E0E14] to-[#07070A] border border-primary-500/30 text-center space-y-6 overflow-hidden shadow-glow-primary">
          <div className="pointer-events-none absolute inset-0 bg-gradient-radial from-primary-500/15 via-transparent to-transparent blur-2xl" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <Badge variant="ai" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-primary-300" />}>
              Next Campus Drive Imminent
            </Badge>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Start Your Placement Journey Today
            </h2>

            <p className="text-xs sm:text-sm text-[#8E8EA0] leading-relaxed">
              Take your baseline diagnostic test, calibrate your target company readiness score, and experience Placement OS.
            </p>

            <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
              <Link to="/dashboard">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Launch Candidate Cockpit
                </Button>
              </Link>
              <Link to="/aptitude">
                <Button variant="secondary" size="lg">
                  Take Proctored Drill
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          11. FOOTER
      ========================================== */}
      <footer className="border-t border-[#222228] bg-[#070709] pt-14 pb-10 text-xs text-[#8E8EA0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-[#1C1C24]">
            {/* Brand column */}
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary">
                  OS
                </div>
                <span className="font-semibold text-white text-sm">Placement OS</span>
              </div>
              <p className="text-xs text-[#8E8EA0] max-w-sm leading-relaxed">
                Next-generation candidate readiness platform for engineers. AI-calibrated aptitude drills, Monaco code sandbox, and speech diagnostics.
              </p>
              <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                All Systems Operational (99.99%)
              </div>
            </div>

            {/* Product Column */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Product</h4>
              <ul className="space-y-2">
                <li><button onClick={() => scrollToSection('features')} className="hover:text-white transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('how-it-works')} className="hover:text-white transition-colors">How It Works</button></li>
                <li><button onClick={() => scrollToSection('journey')} className="hover:text-white transition-colors">Placement Journey</button></li>
                <li><Link to="/aptitude" className="hover:text-white transition-colors">Aptitude Drills</Link></li>
                <li><Link to="/coding" className="hover:text-white transition-colors">Monaco Sandbox</Link></li>
              </ul>
            </div>

            {/* Company Column */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Company</h4>
              <ul className="space-y-2">
                <li><Link to="/features" className="hover:text-white transition-colors">About Us</Link></li>
                <li><button onClick={() => scrollToSection('testimonials')} className="hover:text-white transition-colors">Placement Outcomes</button></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Institutional Partners</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>

            {/* Legal & Social Column */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Legal & Social</h4>
              <ul className="space-y-2">
                <li><Link to="/faq" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/faq" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/showcase" className="text-primary-300 hover:text-white transition-colors">Component Library</Link></li>
                <li><span className="text-[#636375]">Twitter • LinkedIn • Discord</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#636375]">
            <span>© 2026 Placement OS. Engineered for Tier-1 Placement Success. Frontend Mock Architecture.</span>
            <span>Built with React, Vite, TypeScript, Tailwind CSS, GSAP & Lenis.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
