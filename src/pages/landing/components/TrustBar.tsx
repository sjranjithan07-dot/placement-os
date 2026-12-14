import React from 'react';
import {
  Icon,
  BrainCircuit,
  Code2,
  Activity,
  Compass,
  Building2,
  FileCheck,
  Sparkles,
  Zap,
  Cpu,
  CheckCircle2,
} from 'lucide-react';

// Row 1: Comprehensive Platform Features of PlacementOS
const PLATFORM_FEATURES = [
  {
    icon: BrainCircuit,
    title: 'AI Mock Interview Room',
    badge: 'Acoustic STAR Evaluation',
    color: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
  },
  {
    icon: Code2,
    title: 'Monaco CodeLab Sandbox',
    badge: 'Java • Python • C++ Execution',
    color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
  },
  {
    icon: Activity,
    title: 'Readiness Radar Index',
    badge: '4-Pillar Baseline Scoring',
    color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
  },
  {
    icon: Compass,
    title: 'Adaptive 7-Day Sprint',
    badge: 'Bayesian Daily Recalibration',
    color: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
  },
  {
    icon: Building2,
    title: 'Company Cutoff Calculator',
    badge: 'Hiring Benchmark Matches',
    color: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
  },
  {
    icon: FileCheck,
    title: 'ATS Resume Diagnostic',
    badge: 'Recruiter Rubric & Keywords',
    color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
  },
  {
    icon: Sparkles,
    title: 'Personalized AI Mentor',
    badge: '24/7 Architecture & Code Help',
    color: 'border-pink-500/30 text-pink-400 bg-pink-500/10',
  },
  {
    icon: Zap,
    title: 'Timed Aptitude Speed Lab',
    badge: 'Quant • Logical • Verbal',
    color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10',
  },
  {
    icon: Cpu,
    title: 'Skill Gap Chokepoint Engine',
    badge: 'Automated Bottleneck Detection',
    color: 'border-rose-500/30 text-rose-400 bg-rose-500/10',
  },
  {
    icon: CheckCircle2,
    title: '100% Free For All Students',
    badge: 'Zero Paywalls • Open Access',
    color: 'border-teal-500/30 text-teal-400 bg-teal-500/10',
  },
];

// Row 2: Target Companies & Preparation Tracks Available in PlacementOS
const COMPANY_TRACKS = [
  {
    company: 'CAPGEMINI',
    role: 'Senior Analyst & Tech Lead Track',
    tier: 'Global Tech',
    color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
    dot: 'bg-cyan-400',
  },
  {
    company: 'GOOGLE',
    role: 'L3/L4 Software Engineer Track',
    tier: 'Tier-1 Product',
    color: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
    dot: 'bg-blue-400',
  },
  {
    company: 'TCS DIGITAL',
    role: 'Digital & Ninja Assessment Track',
    tier: 'Enterprise IT',
    color: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
    dot: 'bg-purple-400',
  },
  {
    company: 'INFOSYS',
    role: 'Specialist Programmer & DSE Track',
    tier: 'Specialist IT',
    color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
    dot: 'bg-indigo-400',
  },
  {
    company: 'AMAZON AWS',
    role: 'SDE-1 & Cloud Distributed Track',
    tier: 'Tier-1 Product',
    color: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
    dot: 'bg-amber-400',
  },
  {
    company: 'MICROSOFT',
    role: 'Software Engineer & Azure Track',
    tier: 'Tier-1 Product',
    color: 'border-sky-500/30 text-sky-400 bg-sky-500/10',
    dot: 'bg-sky-400',
  },
  {
    company: 'ZOHO CORP',
    role: 'MTS Developer & Core DSA Track',
    tier: 'Product SaaS',
    color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    dot: 'bg-emerald-400',
  },
  {
    company: 'GOLDMAN SACHS',
    role: 'Engineering & Quant Analyst Track',
    tier: 'Fintech Core',
    color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10',
    dot: 'bg-yellow-400',
  },
  {
    company: 'ACCENTURE',
    role: 'Advanced ASE & Consulting Track',
    tier: 'Consulting IT',
    color: 'border-violet-500/30 text-violet-400 bg-violet-500/10',
    dot: 'bg-violet-400',
  },
  {
    company: 'FLIPKART',
    role: 'SDE-1 High-Scale Distributed Track',
    tier: 'E-Commerce Tech',
    color: 'border-pink-500/30 text-pink-400 bg-pink-500/10',
    dot: 'bg-pink-400',
  },
  {
    company: 'ORACLE',
    role: 'Server Technology & Cloud Infra Track',
    tier: 'Cloud Systems',
    color: 'border-rose-500/30 text-rose-400 bg-rose-500/10',
    dot: 'bg-rose-400',
  },
  {
    company: 'COGNIZANT',
    role: 'GenC Next & Digital Specialist Track',
    tier: 'IT Services',
    color: 'border-teal-500/30 text-teal-400 bg-teal-500/10',
    dot: 'bg-teal-400',
  },
  {
    company: 'WIPRO',
    role: 'Turbo & Elite Assessment Track',
    tier: 'Enterprise IT',
    color: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
    dot: 'bg-blue-400',
  },
];

export const TrustBar: React.FC = () => {
  // Triple arrays to ensure smooth infinite loop on all screen widths
  const featuresRow = [...PLATFORM_FEATURES, ...PLATFORM_FEATURES, ...PLATFORM_FEATURES];
  const companiesRow = [...COMPANY_TRACKS, ...COMPANY_TRACKS, ...COMPANY_TRACKS];

  return (
    <section className="w-full py-10 sm:py-12 overflow-hidden relative border-y border-white/[0.08] bg-[#070A14]/90 backdrop-blur-xl">
      {/* Edge gradient fade masks */}
      <div className="absolute left-0 inset-y-0 w-24 sm:w-36 bg-gradient-to-r from-[#06060A] to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-24 sm:w-36 bg-gradient-to-l from-[#06060A] to-transparent z-20 pointer-events-none" />

      {/* Header Label */}
      <div className="text-center pb-6 space-y-1">
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#00C2FF] font-semibold flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF] animate-pulse" />
          FULL PLATFORM CAPABILITIES & TARGET COMPANY PREPARATION TRACKS
        </span>
        <p className="text-xs text-[#8E8EA0]">
          Row 1: Built-in Platform Suite &nbsp;•&nbsp; Row 2: Supported Company Hiring Tracks
        </p>
      </div>

      {/* ── ROW 1: TOP LINE — Full Features (Scrolling Gently Left) ── */}
      <div className="flex overflow-x-hidden group whitespace-nowrap py-1.5">
        <div
          className="flex gap-3 sm:gap-4 animate-marquee shrink-0"
          style={{ animationDuration: '65s' }}
        >
          {featuresRow.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#0F1424]/90 border border-white/[0.08] hover:border-[#0070AD]/60 shadow-lg shrink-0 transition-all group-hover:[animation-play-state:paused]"
              >
                <div className={`p-1 rounded-md ${f.color}`}>
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                </div>
                <span className="text-xs font-bold tracking-tight text-white font-mono">
                  {f.title}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[#8E8EA0] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.05]">
                  {f.badge}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── ROW 2: SECOND LINE — Target Companies We Have (Scrolling Gently Right) ── */}
      <div className="flex overflow-x-hidden group whitespace-nowrap mt-3 py-1">
        <div
          className="flex gap-3 sm:gap-4 animate-marquee-reverse shrink-0"
          style={{ animationDuration: '65s' }}
        >
          {companiesRow.map((c, i) => (
            <div
              key={i}
              className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#0F1424]/90 border border-white/[0.08] hover:border-[#0070AD]/60 shadow-lg shrink-0 transition-all group-hover:[animation-play-state:paused]`}
            >
              <div className={`w-2 h-2 rounded-full ${c.dot} shrink-0 animate-pulse`} />
              <span className="text-xs font-bold tracking-tight text-white font-mono">
                {c.company}
              </span>
              <span className="text-[11px] text-[#CBD5E1] font-mono">
                {c.role}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#00C2FF] font-mono px-2 py-0.5 rounded bg-[#0070AD]/10 border border-[#0070AD]/30 shrink-0">
                {c.tier}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBar;
