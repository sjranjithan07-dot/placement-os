import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  // Landing page is light-themed — remove dark class while on this page
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
    return () => {
      // Restore dark theme when leaving landing
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    };
  }, []);

  // FAQ accordion
  useEffect(() => {
    document.querySelectorAll('.faq-toggle').forEach((button: any) => {
      button.addEventListener('click', () => {
        const content = button.nextElementSibling as HTMLElement;
        const icon = button.querySelector('.material-symbols-outlined') as HTMLElement;
        const isOpen = content?.style?.maxHeight && content.style.maxHeight !== '0px';

        document.querySelectorAll('.faq-content').forEach((c: any) => (c.style.maxHeight = null));
        document.querySelectorAll('.faq-toggle .material-symbols-outlined').forEach((i: any) => (i.style.transform = 'rotate(0deg)'));

        if (!isOpen && content && icon) {
          content.style.maxHeight = content.scrollHeight + 'px';
          icon.style.transform = 'rotate(180deg)';
        }
      });
    });
  }, []);

  return (
    <div className="bg-white font-sans text-gray-900 antialiased min-h-screen"
         style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>

      {/* ── HEADER ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            {/* PlacementOS Logo — blue rounded square with arrow icon */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4L5 14h4v6h6v-6h4L12 4z" fill="white" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-bold text-[17px] tracking-tight" style={{ color: '#1a1a2e' }}>Placement<span style={{ color: '#4F46E5' }}>OS</span></span>
                <span className="text-[9px] font-semibold tracking-[0.12em] uppercase" style={{ color: '#4F46E5' }}>AI Placement Intelligence</span>
              </div>
            </div>
          </div>
          <nav className="hidden lg:flex items-center gap-6">
            <a href="#product" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Product</a>
            <a href="#how-it-works" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">How It Works</a>
            <a href="#ai-interview" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">AI Interview</a>
            <a href="#companies" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Companies</a>
            <a href="#pricing" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Pricing</a>
            <a href="#faq" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-on-surface px-3 py-2 transition-colors border border-outline-variant rounded-lg" to="/login">Sign In</Link>
            <Link className="font-label-md text-label-md bg-[#4F46E5] hover:bg-[#4338CA] text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-sm" to="/login">Start Preparing</Link>
          </div>
        </div>
      </header>

      <main className="w-full pt-16 bg-white">
        <div className="flex flex-col w-full overflow-hidden">

          {/* ── HERO ── */}
          <section className="relative w-full max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-24 lg:pt-20 lg:pb-32">
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-[700px] h-[450px] rounded-full blur-[140px] pointer-events-none -z-10" style={{ background: 'rgba(79,70,229,0.06)' }} />
            <div className="absolute top-48 right-12 w-[380px] h-[380px] rounded-full blur-[120px] pointer-events-none -z-10" style={{ background: 'rgba(210,187,255,0.25)' }} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left */}
              <div className="lg:col-span-7 flex flex-col items-start space-y-6">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#4F46E5]/20 bg-[#EEF2FF]">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4F46E5] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4F46E5]" />
                  </span>
                  <span className="text-xs text-[#4F46E5] tracking-wider uppercase font-semibold">AI-Powered Placement Preparation</span>
                </div>

                <h1 style={{ fontSize: '3rem', lineHeight: '1.08', fontWeight: '700', letterSpacing: '-0.03em' }} className="text-gray-900">
                  Your placement journey,<br />
                  <span style={{ background: 'linear-gradient(90deg, #4F46E5, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    powered by intelligence.
                  </span>
                </h1>

                <div className="space-y-2 max-w-xl">
                  <p className="text-base font-semibold text-[#4F46E5] tracking-tight">Assess. Practice. Get Hired.</p>
                  <p className="text-base text-gray-500 leading-relaxed">
                    PlacementOS <span className="text-gray-700 font-medium">analyzes your skills</span>, simulates real interviews, identifies your gaps, and <span className="text-gray-700 font-medium">continuously adapts</span> your preparation.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold text-sm shadow-lg transition-all hover:opacity-90"
                    style={{ background: '#4F46E5' }}>
                    <span>Start Preparing</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </Link>
                  <a href="#how-it-works" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-all shadow-sm">
                    <span className="material-symbols-outlined text-lg text-gray-400">terminal</span>
                    <span>Explore Platform</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                  {['AI-powered preparation', 'Company-specific practice', 'Adaptive learning'].map((t) => (
                    <div key={t} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#4F46E5] text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right – Dashboard Showcase */}
              <div className="lg:col-span-5 relative mt-8 lg:mt-0">
                {/* Floating badge top — Mock Score */}
                <div className="absolute -top-5 -left-4 z-20 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white shadow-xl border border-gray-100">
                  <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-[#4F46E5]">
                    <span className="material-symbols-outlined text-sm">video_camera_front</span>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Mock Score</div>
                    <div className="text-xs text-gray-900 font-bold">88.4% Exceptional</div>
                  </div>
                </div>

                {/* Floating badge bottom — Streak */}
                <div className="absolute -bottom-4 -left-4 z-20 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white shadow-xl border border-gray-100">
                  <span className="text-lg">🔥</span>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Prep Consistency</div>
                    <div className="text-xs text-[#4F46E5] font-bold">Streak: 14 Days</div>
                  </div>
                </div>

                {/* Floating badge top-right — Google benchmark */}
                <div className="absolute -top-7 right-2 z-20 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-semibold shadow-xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span>Practice readiness: 84%</span>
                </div>

                {/* Glass Card */}
                <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase text-gray-400 tracking-wider font-semibold">Telemetry Radar</span>
                      <h2 className="text-base font-bold text-gray-900 mt-0.5">Placement Readiness</h2>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-bold">
                      <span>82%</span>
                      <span>Excellent</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 p-4 rounded-xl bg-gray-50">
                    <div className="relative flex-shrink-0 w-20 h-20">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3.5" />
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#4F46E5" strokeDasharray="82, 100" strokeLinecap="round" strokeWidth="3.5" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm font-bold text-gray-900">82</span>
                        <span className="text-[9px] text-gray-400 uppercase">Index</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-900 block">Preparation focus</span>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">A sample readiness view from simulated practice. It does not predict interview outcomes or hiring decisions.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: 'Coding & Problem Solving',        pct: 78, warn: null },
                      { label: 'Technical Interview Delivery',    pct: 84, warn: null },
                      { label: 'Quantitative & Logic Aptitude',   pct: 91, warn: null },
                      { label: 'Spoken Communication & Clarity',  pct: 72, warn: '72% Focus' },
                    ].map((s) => (
                      <div key={s.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-700 font-medium">{s.label}</span>
                          <span className={`font-semibold font-mono ${s.warn ? 'text-red-500' : 'text-[#4F46E5]'}`}>{s.warn ?? `${s.pct}%`}</span>
                        </div>
                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${s.pct}%`, background: s.warn ? '#EF4444' : '#4F46E5' }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl p-4 bg-gray-50 border border-gray-100 flex items-start gap-3">
                    <span className="material-symbols-outlined text-[#4F46E5] text-lg flex-shrink-0 mt-0.5">auto_awesome</span>
                    <div>
                      <p className="text-xs text-gray-700">
                        <strong className="font-semibold">AI Recommendation:</strong> Your technical skills are strong. Focus on communication this week.
                      </p>
                      <Link to="/login" className="inline-flex items-center gap-1 text-xs text-[#4F46E5] font-semibold mt-2 hover:underline">
                        View My Roadmap <span className="material-symbols-outlined text-sm">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── STATS STRIP ── */}
          <section className="w-full bg-gray-50 border-y border-gray-100 py-10">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                  { num: '10K+', label: 'Aspiring Engineers', color: 'text-gray-900' },
                  { num: '50K+', label: 'Diagnostic Assessments', color: 'text-[#4F46E5]' },
                  { num: '25K+', label: 'AI Mock Interviews Run', color: 'text-gray-900' },
                  { num: '100+', label: 'Company Hiring Patterns', color: 'text-[#7C3AED]' },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center md:items-start space-y-1">
                    <span className={`text-4xl font-bold tracking-tight font-mono ${s.color}`}>{s.num}</span>
                    <span className="text-sm text-gray-500 font-medium">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── 6 CORE PILLARS ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-24 space-y-14" id="product">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Engineered for Excellence</span>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight leading-snug">Everything you need to turn rejection into an offer letter.</h2>
              <p className="text-base text-gray-500 leading-relaxed">High-fidelity simulation engines that replace generic tutorials with tailored, outcome-focused interview calibration.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { icon: 'record_voice_over', title: 'AI Mock Interviews',  desc: 'Practice realistic interviews with AI-powered feedback on communication, confidence, eye contact and answer quality.',                                         cta: 'Voice & Vision Calibration' },
                { icon: 'code_blocks',       title: 'Coding Assessments',  desc: 'Solve company-style coding problems inside an integrated coding workspace with memory and runtime complexity profiling.',                                           cta: 'O(1) Engine Benchmarks' },
                { icon: 'calculate',         title: 'Aptitude Practice',   desc: 'Improve quantitative, logical and verbal reasoning through adaptive assessments calibrated for speed under pressure.',                                               cta: 'Speed & Accuracy Index' },
                { icon: 'article',           title: 'Resume Intelligence', desc: 'Analyze your resume and identify missing skills, ATS parsability flaws, and recommended impactful project additions.',                                              cta: 'ATS Score & Gap Check' },
                { icon: 'apartment',         title: 'Company Preparation', desc: "Prepare specifically for the companies and roles you're targeting with vetted questions from previous campus drive cycles.",                                         cta: '100+ Hiring Workflows' },
                { icon: 'route',             title: 'Adaptive Roadmaps',   desc: 'Your preparation plan changes automatically based on your performance, prioritizing the high-yield topics that matter most.',                                        cta: 'Dynamic Prioritization' },
              ].map((f) => (
                <div key={f.title} className="p-7 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] flex items-center justify-center text-[#4F46E5]">
                      <span className="material-symbols-outlined text-xl">{f.icon}</span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900">{f.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                  </div>
                  <Link to="/login" className="flex items-center text-[#4F46E5] text-sm font-semibold gap-0.5 hover:gap-1.5 transition-all cursor-pointer">
                    <span>{f.cta}</span>
                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* ── HOW IT WORKS ── */}
          <section className="w-full bg-[#F5F5FF] py-24" id="how-it-works">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-14">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">The Diagnostic Architecture</span>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Six steps from uncertainty to your top offer</h2>
                <p className="text-sm text-gray-500">A closed <span className="text-[#4F46E5] font-medium">feedback loop</span> engineered to accelerate skill acquisition.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { n: '01', title: 'Build Your Profile',    desc: 'Input branch, aspirational companies, target packages, and graduation date.' },
                  { n: '02', title: 'Take Assessment',       desc: 'Complete a 45-minute baseline across coding, system logic, and communication.' },
                  { n: '03', title: 'Identify Skill Gaps',   desc: 'Algorithms isolate root blindspots holding your overall readiness score back.' },
                  { n: '04', title: 'Follow Roadmap',        desc: 'Execute a prioritized, day-by-day practice sprint tailored to company bars.' },
                  { n: '05', title: 'Practice & Improve',    desc: 'Engage in multimodal AI video interviews and time-pressured coding tests.' },
                  { n: '06', title: 'Reassess',              desc: 'Measure delta gains, recalculate probability curves, and repeat the cycle.' },
                ].map((s) => (
                  <div key={s.n} className="flex flex-col p-5 rounded-xl bg-white border border-gray-100 shadow-sm space-y-2.5">
                    <span className="text-sm font-bold text-[#4F46E5] font-mono">{s.n}</span>
                    <h4 className="text-sm font-bold text-gray-900 leading-snug">{s.title}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── ADAPTIVE LOOP (DARK) ── */}
          <section className="w-full py-24 relative overflow-hidden" style={{ background: '#0F0F1A' }}>
            <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 rounded-full blur-[130px] pointer-events-none" style={{ background: 'rgba(79,70,229,0.15)' }} />
            <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-14">
              <div className="max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10">
                  <span className="text-[10px] text-[#A5B4FC] uppercase tracking-widest font-semibold">Continuous Dynamic Optimization</span>
                </div>
                <h2 className="text-3xl font-bold text-white tracking-tight">Your preparation evolves with you.</h2>
                <p className="text-base text-gray-400 leading-relaxed">
                  PlacementOS <span className="text-[#A5B4FC] font-medium">continuously analyzes</span> your performance and adjusts your preparation around the areas where you need the <span className="text-[#A5B4FC] font-medium">most improvement</span>.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

                {/* Loop Visualizer */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center p-8 rounded-2xl border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div className="relative w-72 h-72 flex items-center justify-center">
                    {/* Center core */}
                    <div className="w-36 h-36 rounded-full flex flex-col items-center justify-center text-center p-3 z-10" style={{ background: 'rgba(79,70,229,0.25)', border: '1px solid rgba(79,70,229,0.4)' }}>
                      <span className="text-[9px] text-[#A5B4FC] uppercase tracking-widest font-semibold">Telemetry</span>
                      <span className="text-sm font-bold text-white mt-1">ADAPTIVE<br/>CORE</span>
                    </div>
                    {/* Orbit ring */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" fill="none" r="44" stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" strokeWidth="1" />
                    </svg>
                    {/* Node labels */}
                    {[
                      { pos: 'top-0 left-1/2 -translate-x-1/2',   label: '1. ASSESS',    highlight: false },
                      { pos: 'top-[20%] right-0',                   label: '2. ANALYZE',   highlight: false },
                      { pos: 'bottom-[20%] right-0',                label: '3. PRACTICE',  highlight: false },
                      { pos: 'bottom-0 left-1/2 -translate-x-1/2', label: '4. REVIEW',    highlight: false },
                      { pos: 'bottom-[20%] left-0',                 label: '5. ADAPT',     highlight: false },
                      { pos: 'top-[20%] left-0',                    label: '6. RE-ASSESS', highlight: true  },
                    ].map((node) => (
                      <div key={node.label} className={`absolute ${node.pos} px-2 py-1 rounded-lg text-[10px] font-bold shadow-md`}
                        style={{ background: node.highlight ? '#4F46E5' : 'rgba(255,255,255,0.1)', color: node.highlight ? '#fff' : '#D1D5DB' }}>
                        {node.label}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-gray-500 font-mono mt-4">Active cycle: 14 iterations completed</span>
                </div>

                {/* Right panels */}
                <div className="lg:col-span-6 space-y-4">
                  {/* Baseline card */}
                  <div className="p-5 rounded-2xl border border-white/10 space-y-4" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#A5B4FC] uppercase tracking-widest font-semibold">Diagnostic Baseline (Day 1)</span>
                      <span className="text-xs text-gray-500 font-mono">Completed May 12</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Coding',    val: '72%',     warn: false },
                        { label: 'Aptitude',  val: '84%',     warn: false },
                        { label: 'Interview', val: '61% Low', warn: true  },
                      ].map(c => (
                        <div key={c.label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.07)' }}>
                          <span className="text-[10px] uppercase tracking-wider font-semibold block" style={{ color: c.warn ? '#FCA5A5' : '#9CA3AF' }}>{c.label}</span>
                          <span className="text-base font-bold font-mono" style={{ color: c.warn ? '#FCA5A5' : '#F9FAFB' }}>{c.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Chokepoint */}
                  <div className="p-5 rounded-2xl flex items-start gap-3 border border-[#4F46E5]/20" style={{ background: 'rgba(79,70,229,0.1)' }}>
                    <span className="material-symbols-outlined text-[#A5B4FC] text-xl flex-shrink-0">troubleshoot</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">AI Detected Chokepoint</h4>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed">Strong DSA problem solving, but non-structured behavioral responses (STAR format missing in 4 out of 5 prompts). Spoken fluency drops during technical elaboration.</p>
                    </div>
                  </div>

                  {/* 7-day allocation */}
                  <div className="p-5 rounded-2xl border border-white/10 space-y-4" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <span className="text-[10px] text-[#A5B4FC] uppercase tracking-widest font-semibold">New 7-Day Target Allocation</span>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { pct: '20%', label: 'Coding',    active: false },
                        { pct: '15%', label: 'Aptitude',  active: false },
                        { pct: '40%', label: 'Interview', active: true  },
                        { pct: '25%', label: 'Core CS',   active: false },
                      ].map(a => (
                        <div key={a.label} className="p-3 rounded-xl text-center" style={{ background: a.active ? '#4F46E5' : 'rgba(255,255,255,0.07)' }}>
                          <span className="text-sm font-bold font-mono block" style={{ color: '#F9FAFB' }}>{a.pct}</span>
                          <span className="text-[10px] uppercase tracking-wider block mt-1" style={{ color: a.active ? '#C7D2FE' : '#6B7280' }}>{a.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── AI MOCK INTERVIEW ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-24 space-y-14" id="ai-interview">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Real-Time Acoustic & Visual Telemetry</span>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Practice the interview before the interview happens.</h2>
              <p className="text-base text-gray-500 leading-relaxed">No pre-recorded static tapes. Experience real-time adaptive questioning that probes <span className="text-[#4F46E5] font-medium">deeper</span> into your technical assertions.</p>
            </div>
            <div className="rounded-3xl bg-white border border-gray-100 shadow-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* Left: Interview video */}
              <div className="lg:col-span-7 flex flex-col space-y-4">
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-gray-900 shadow-inner">
                  <img className="w-full h-full object-cover" alt="Professional female tech interviewer in office setting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMc1NEIt8v5i8oSq3_IC0841EqUlbf1_l1zcXEx6bje6xcsR0OFs6qQfpZt68iGAJ82Qm5PPlDS7KDZHeZTAdPo7BOwcNuDriO9_fignHHqxgoQ_N-EU18Qi5rlBIGYmAFyDLEHoZA0uU2yZvozy77BGvffYYUC8u-MXliAhkfKEu5-f4uvIMAvA_8uRrlP60QerD8oAARIPQi7jP7me7KC38zhQTzR8qJYLlmGJyVou50tbYBQnm4" />
                  {/* Live badge + timer */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      LIVE MOCK // GOOGLE L4 ROUND
                    </div>
                    <div className="px-3 py-1 rounded-full text-white text-xs font-mono" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>00:18:42</div>
                  </div>
                  {/* Question overlay */}
                  <div className="absolute bottom-3 left-3 right-3 p-4 rounded-xl space-y-2" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}>
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] text-[#A5B4FC] uppercase font-semibold whitespace-nowrap">Interviewer AI</span>
                      <span className="text-xs text-gray-200">"How would you ensure thread-safety in this shared cache implementation?"</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {[2,3,1,2.5,1.5,3,2].map((h, i) => (
                        <span key={i} className="w-1 rounded-full bg-[#A5B4FC] animate-pulse" style={{ height: `${h * 4}px`, animationDelay: `${i * 80}ms` }} />
                      ))}
                      <span className="text-[10px] text-[#A5B4FC] uppercase ml-1">AI is listening...</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-ping" />
                    Neural audio synthesis: 48kHz / Low Latency
                  </div>
                  <Link to="/login" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow hover:opacity-90 transition-all" style={{ background: '#4F46E5' }}>
                    Start AI Interview
                    <span className="material-symbols-outlined text-base">mic</span>
                  </Link>
                </div>
              </div>

              {/* Right: Behavioral Telemetry */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Behavioral Telemetry</span>
                  <h3 className="text-base font-bold text-gray-900 mt-1">Live Candidate Metrics</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: 'visibility', label: 'Eye Contact & Attention',  val: '92% Optimal', pct: 92, color: '#10B981' },
                    { icon: 'psychology', label: 'Vocal Confidence Index',   val: '84% Solid',   pct: 84, color: '#4F46E5' },
                    { icon: 'forum',      label: 'Structure (STAR Protocol)',val: '88% Aligned',  pct: 88, color: '#4F46E5' },
                  ].map((m) => (
                    <div key={m.label} className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700 font-medium flex items-center gap-2">
                          <span className="material-symbols-outlined text-base" style={{ color: m.color }}>{m.icon}</span>
                          {m.label}
                        </span>
                        <span className="text-xs font-bold font-mono" style={{ color: m.color }}>{m.val}</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${m.pct}%`, background: m.color }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">Speaking Pace</span>
                    <div className="text-xl font-bold text-gray-900 font-mono mt-1">138 <span className="text-sm font-semibold text-gray-400">WPM</span></div>
                    <span className="text-[10px] text-green-600 font-medium">75% Optimal Range</span>
                  </div>
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">Filler Words Detected</span>
                    <div className="text-xl font-bold text-gray-900 font-mono mt-1">6 <span className="text-sm font-semibold text-gray-400">Instances</span></div>
                    <span className="text-[10px] text-gray-400 font-mono">"basically" "like"</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* ── SKILL GAP ── */}
          <section className="w-full bg-[#F5F5FF] py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-14">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Data-Driven Diagnostic</span>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Know what is holding you back.</h2>
                <p className="text-base text-gray-500 leading-relaxed">
                  Candidates fail interviews not from a lack of intelligence, but from <span className="text-gray-700 font-medium">undetected micro-weaknesses</span>. We map your complete topology.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: competency bars */}
                <div className="lg:col-span-7 p-7 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-1">
                    <h3 className="text-sm font-bold text-gray-900">Core Competency Matrix</h3>
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Percentile vs Top 5%</span>
                  </div>
                  {[
                    { label: 'Data Structures & Algorithms',    pct: 78, gap: false },
                    { label: 'Java & Object Oriented Design',   pct: 86, gap: false },
                    { label: 'SQL & Relational Schema Modeling',pct: 61, gap: false },
                    { label: 'DBMS & Operating Systems',        pct: 70, gap: false },
                  ].map(b => (
                    <div key={b.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-700 font-medium">{b.label}</span>
                        <span className="font-mono font-semibold text-[#4F46E5]">{b.pct}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: '#4F46E5' }} />
                      </div>
                    </div>
                  ))}
                  {/* Gap row */}
                  <div className="p-3 rounded-xl border border-red-100 bg-red-50 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-red-600 font-bold flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm">priority_high</span>
                        Communication & Articulation
                      </span>
                      <span className="font-mono font-bold text-red-600">54% Gap Detected</span>
                    </div>
                    <div className="h-2 w-full bg-red-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-red-500" style={{ width: '54%' }} />
                    </div>
                  </div>
                </div>

                {/* Right: prescription */}
                <div className="lg:col-span-5 p-7 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col space-y-5">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">troubleshoot</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 leading-snug">Your biggest improvement opportunity is <span className="text-[#4F46E5]">communication.</span></h3>
                  <p className="text-sm text-gray-500 leading-relaxed">While your technical coding solutions pass all test cases, technical panel reviewers penalize rambling introductions and disorganized project walkthroughs.</p>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold block">Immediate Prescription</span>
                    {['3 Structured Mock Interviews (System Design)', '2 HR & Behavioral STAR Sessions', '1 Comprehensive Communication Baseline Re-test'].map(p => (
                      <div key={p} className="flex items-center gap-2.5 text-sm text-gray-700 py-1">
                        <span className="material-symbols-outlined text-[#4F46E5] text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        {p}
                      </div>
                    ))}
                  </div>
                  <Link to="/login" className="w-full py-3.5 rounded-xl text-white text-sm font-bold text-center block hover:opacity-90 transition-all mt-2" style={{ background: '#4F46E5' }}>
                    Improve This Skill →
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ── COMPANY CATALOG ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-24 space-y-16" id="companies">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="font-label-caps text-label-caps text-primary uppercase tracking-wider font-semibold">Vetted Hiring Blueprints</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">Prepare for the role. Not just the company.</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant">Access role-focused practice templates. Current job requirements and interview steps should always be verified on each employer’s official careers site.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-label-md text-label-md text-on-surface-variant">Filtering:</span>
                <span className="px-3 py-1 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold">All Top Tech</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'Google', tier: 'Technology', focus: 'Algorithms, systems, communication' },
                { name: 'Amazon', tier: 'Technology', focus: 'Coding, behavioral examples, delivery' },
                { name: 'Microsoft', tier: 'Technology', focus: 'Problem solving, core CS, projects' },
                { name: 'Goldman Sachs', tier: 'Financial services', focus: 'Programming, aptitude, communication' },
                { name: 'TCS', tier: 'IT services', focus: 'Aptitude, programming foundations, projects' },
                { name: 'Infosys', tier: 'IT services', focus: 'Programming, CS fundamentals, projects' },
                { name: 'Accenture', tier: 'Consulting', focus: 'Reasoning, coding, communication' },
                { name: 'Cognizant', tier: 'IT services', focus: 'Aptitude, core CS, interview practice' },
                { name: 'Wipro', tier: 'IT services', focus: 'Aptitude, programming, communication' },
              ].map((c) => (
                <div key={c.name} className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-5 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-gray-900">{c.name}</span>
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-[10px] font-bold text-[#4F46E5] uppercase tracking-wider">{c.tier}</span>
                    </div>
                    <div className="space-y-1 text-xs text-gray-500">
                      <div><strong className="text-gray-700">Practice focus:</strong> {c.focus}</div>
                      <div><strong className="text-gray-700">Process:</strong> verify current details on the official careers site</div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Practice readiness</span>
                        <span className="font-mono font-bold text-[#4F46E5]">0%</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: '0%' }} />
                      </div>
                    </div>
                  </div>
                  <Link to="/login" className="w-full py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold text-center block transition-all">
                    View Preparation →
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* ── 7-DAY ROADMAP ── */}
          <section className="w-full bg-[#F5F5FF] py-24" id="roadmap">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-12">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Structured Micro-Sprints</span>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">A preparation plan built around you.</h2>
                <p className="text-base text-gray-500 leading-relaxed">
                  No infinite, overwhelming backlogs. A focused 7-day tactical loop that updates every evening based on <span className="text-[#4F46E5] font-medium">where you stumble</span>.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  { day: '01', title: 'Assessment & Analysis',  desc: 'Diagnostic baseline across 3 core subjects.',          status: 'COMPLETED', done: true,  today: false, icon: null },
                  { day: '02', title: 'Arrays + Strings',       desc: 'Sliding window, two pointers & hash maps.',             status: 'COMPLETED', done: true,  today: false, icon: null },
                  { day: '03', title: 'DSA + Aptitude',         desc: 'Binary trees, logic deduction & speed tests.',          status: 'TODAY',     done: false, today: true,  icon: null },
                  { day: '04', title: 'Technical Interview',    desc: 'Live code narration & edge case defending.',            status: 'UPCOMING',  done: false, today: false, icon: 'schedule' },
                  { day: '05', title: 'Core CS Concepts',       desc: 'OS threads, indexing, network handshakes.',             status: 'UPCOMING',  done: false, today: false, icon: 'schedule' },
                  { day: '06', title: 'AI Mock Interview',      desc: 'Full dress rehearsal with live telemetry.',             status: 'UPCOMING',  done: false, today: false, icon: 'schedule' },
                  { day: '07', title: 'Final Assessment',       desc: 'Recalibrate index and finalize job readiness.',         status: 'MILESTONE', done: false, today: false, icon: 'flag' },
                ].map((d) => (
                  d.today ? (
                    <div key={d.day} className="p-4 rounded-2xl flex flex-col justify-between space-y-4 relative overflow-hidden" style={{ background: '#4F46E5' }}>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono text-indigo-200">DAY {d.day}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white text-[#4F46E5] text-[9px] font-bold uppercase tracking-wider">Today</span>
                        </div>
                        <h4 className="text-sm font-bold text-white leading-snug">{d.title}</h4>
                        <p className="text-xs text-indigo-200 leading-relaxed">{d.desc}</p>
                      </div>
                      <button className="w-full py-2 rounded-lg bg-white text-[#4F46E5] text-xs font-bold hover:bg-indigo-50 transition-all">
                        Resume Sprint
                      </button>
                    </div>
                  ) : (
                    <div key={d.day} className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono text-gray-400">DAY {d.day}</span>
                          {d.done
                            ? <span className="material-symbols-outlined text-[#4F46E5] text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            : <span className="material-symbols-outlined text-gray-300 text-base">{d.icon ?? 'schedule'}</span>
                          }
                        </div>
                        <h4 className="text-sm font-bold text-gray-900 leading-snug">{d.title}</h4>
                        <p className="text-xs text-gray-400 leading-relaxed">{d.desc}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-[10px] text-center font-bold uppercase tracking-wider ${
                        d.done     ? 'bg-indigo-50 text-[#4F46E5]' :
                        d.status === 'MILESTONE' ? 'bg-amber-50 text-amber-600' :
                        'bg-gray-50 text-gray-400'
                      }`}>
                        {d.status}
                      </span>
                    </div>
                  )
                ))}
              </div>
            </div>
          </section>

          {/* ── ANALYTICS ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-24 space-y-12">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Continuous Trajectory</span>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Quantifiable progress, session over session.</h2>
              <p className="text-base text-gray-500 leading-relaxed">
                Watch your <span className="text-[#4F46E5] font-medium">Readiness Index</span> compound. PlacementOS converts subjective <span className="text-[#4F46E5] font-medium">interview feelings</span> into hard mathematical telemetry.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-white border border-gray-100 shadow-xl space-y-8">
              {/* Metrics row */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 pb-2 border-b border-gray-100">
                {[
                  { label: 'Overall Readiness',   val: '82%', delta: '+14%' },
                  { label: 'Technical DSA',        val: '78%', delta: '+8%'  },
                  { label: 'Communication',        val: '84%', delta: '+21%' },
                  { label: 'Aptitude Logic',       val: '91%', delta: '+5%'  },
                  { label: 'Interview Composure',  val: '76%', delta: '+12%' },
                ].map((m) => (
                  <div key={m.label} className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{m.label}</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold text-gray-900 font-mono">{m.val}</span>
                      <span className="text-xs font-bold text-[#4F46E5]">{m.delta}</span>
                    </div>
                  </div>
                ))}
              </div>
              {/* Chart */}
              <div className="w-full relative" style={{ height: '200px' }}>
                <svg className="w-full h-full overflow-visible" fill="none" viewBox="0 0 1000 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.15"/>
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.02"/>
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  {[40,80,120,160].map(y => <line key={y} x1="0" x2="1000" y1={y} y2={y} stroke="#F3F4F6" strokeWidth="1"/>)}
                  {/* Area fill */}
                  <path d="M 0 175 L 0 155 C 200 140, 350 110, 500 85 C 650 60, 800 50, 1000 20 L 1000 175 Z" fill="url(#areaGrad)"/>
                  {/* Line */}
                  <path d="M 0 155 C 200 140, 350 110, 500 85 C 650 60, 800 50, 1000 20" stroke="#4F46E5" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                  {/* Dots */}
                  <circle cx="0"    cy="155" r="5" fill="white" stroke="#4F46E5" strokeWidth="2.5"/>
                  <circle cx="500"  cy="85"  r="5" fill="white" stroke="#4F46E5" strokeWidth="2.5"/>
                  <circle cx="750"  cy="52"  r="5" fill="white" stroke="#4F46E5" strokeWidth="2.5"/>
                  <circle cx="1000" cy="20"  r="6" fill="#4F46E5" stroke="white" strokeWidth="2.5"/>
                </svg>
              </div>
              {/* X labels */}
              <div className="flex justify-between text-xs text-gray-400 font-mono -mt-2">
                <span>Sprint Day 1 (68%)</span>
                <span>Sprint Day 3 (73%)</span>
                <span>Sprint Day 5 (78%)</span>
                <span className="text-[#4F46E5] font-semibold">Sprint Day 7 (82% Target Met)</span>
              </div>
            </div>
          </section>


          {/* ── PRICING ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-24 space-y-14" id="pricing">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs text-[#4F46E5] uppercase tracking-widest font-semibold">Transparent Investment</span>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Invest in your career launchpad</h2>
              <p className="text-sm text-gray-500">Simple, outcome-focused pricing with <span className="text-gray-700 font-medium">zero hidden</span> subscriptions.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Free */}
              <div className="p-7 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-between space-y-7">
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Starter Diagnostic</h3>
                    <p className="text-sm text-gray-500 mt-1">Baseline testing and foundational practice for students starting out.</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-gray-900 font-mono">₹0</span>
                    <span className="text-sm text-gray-400">/ forever</span>
                  </div>
                  <div className="space-y-2.5">
                    {['1 Comprehensive Diagnostic Assessment', 'Core Competency Skill Gap Breakdown', '1 Full AI Mock Interview Session'].map(f => (
                      <div key={f} className="flex items-center gap-2.5 text-sm text-gray-700">
                        <span className="material-symbols-outlined text-[#4F46E5] text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        {f}
                      </div>
                    ))}
                    {['Adaptive Continuous Roadmaps', 'Company-Specific Hiring Blueprints'].map(f => (
                      <div key={f} className="flex items-center gap-2.5 text-sm text-gray-400 line-through">
                        <span className="material-symbols-outlined text-gray-300 text-base">cancel</span>
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
                <button className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all">
                  Get Started Free
                </button>
              </div>

              {/* Pro */}
              <div className="p-7 rounded-2xl bg-white border-2 border-[#4F46E5] shadow-xl flex flex-col justify-between space-y-7 relative">
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-wider" style={{ background: '#4F46E5' }}>
                  Most Popular
                </div>
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Placement Pro</h3>
                    <p className="text-sm text-gray-500 mt-1">The full intelligence engine for students in campus placement cycles.</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold font-mono" style={{ color: '#4F46E5' }}>₹499</span>
                    <span className="text-sm text-gray-400">/ month</span>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { t: 'Unlimited Adaptive 7-Day Roadmaps',                       bold: true  },
                      { t: 'Unlimited AI Mock Interviews with Live Video Telemetry',   bold: true  },
                      { t: 'All 100+ Company Tracks (TCS, Google, Amazon, etc.)',      bold: false },
                      { t: 'Instant Resume Gap Scanner & ATS Optimizer',               bold: false },
                      { t: 'Quant, Logical & Verbal Aptitude Adaptive Drills',         bold: false },
                    ].map(f => (
                      <div key={f.t} className="flex items-start gap-2.5 text-sm text-gray-700">
                        <span className="material-symbols-outlined text-[#4F46E5] text-base mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        <span className={f.bold ? 'font-semibold' : ''}>{f.t}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Link to="/login" className="w-full py-3.5 rounded-xl text-white text-sm font-bold text-center block hover:opacity-90 transition-all" style={{ background: '#4F46E5' }}>
                  Unlock Pro Intelligence →
                </Link>
              </div>
            </div>
          </section>

          {/* ── FAQ ── */}
          <section className="w-full bg-surface-container-low py-24" id="faq">
            <div className="max-w-4xl mx-auto px-6 lg:px-12 space-y-12">
              <div className="text-center space-y-3">
                <span className="font-label-caps text-label-caps text-primary uppercase tracking-wider font-semibold">Common Queries</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">Frequently Asked Questions</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">Everything you need to know about our algorithms and prep system.</p>
              </div>
              <div className="space-y-4" id="faq-container">
                {[
                  { q: 'How does PlacementOS detect my skill gaps?', a: 'When you take our initial diagnostic or complete mock tests, our models evaluate not only your final answer correctness, but also your execution latency, runtime efficiency, code structure, and verbal clarity. These parameters map directly into an underlying competency graph to isolate exact algorithmic or behavioral gaps.' },
                  { q: 'How realistic are the AI mock interviews?', a: 'PlacementOS provides structured practice questions and feedback on your written or spoken response. Its feedback is coaching, not a measure of personality, employability, or an employer’s evaluation.' },
                  { q: 'Are the company hiring patterns updated for 2025/2026?', a: 'Company pages are practice templates. We only publish employer-specific details when an administrator has added a reviewed source; processes, roles, and timing can change at any time.' },
                  { q: 'Can I practice if I have zero coding experience?', a: 'Yes. The initial assessment calibrates to your current baseline. If you are a novice, the system establishes a foundational syllabus prioritizing language fundamentals, loop logic, basic data structures, and aptitude problem solving before escalating to complex algorithmic trees.' },
                  { q: 'How does the 7-day adaptive roadmap change over time?', a: 'Every practice problem, quiz, and mock interview you conclude triggers a recalculation. If you score high on dynamic programming but fail an unexpected SQL transaction query, your upcoming roadmap instantly shifts practice allocation to database concepts without cluttering your schedule with mastered topics.' },
                  { q: 'What programming languages are supported in the IDE?', a: 'Our sandbox supports C++, Java, Python 3, JavaScript, Go, and C#. All test cases compile against standard GNU and JVM toolchains matching corporate testing platforms.' },
                  { q: 'Can I cancel or pause my Pro subscription anytime?', a: 'Yes. You can cancel with a single click from your account settings at any moment. Your Pro access will remain fully functional until the conclusion of your current billing period.' },
                  { q: 'Do colleges and universities provide institutional access?', a: 'Yes, PlacementOS Campus Enterprise provides batch-level cohort telemetries, placement cell admin dashboards, and centralized benchmarking for engineering colleges across India.' },
                ].map((item) => (
                  <div key={item.q} className="rounded-2xl bg-surface-container-lowest shadow-sm overflow-hidden transition-all">
                    <button className="faq-toggle w-full p-6 text-left flex items-center justify-between font-headline-sm text-headline-sm font-bold text-on-surface">
                      <span>{item.q}</span>
                      <span className="material-symbols-outlined transition-transform duration-300">expand_more</span>
                    </button>
                    <div className="faq-content max-h-0 overflow-hidden transition-all duration-300 px-6">
                      <p className="font-body-md text-body-md text-on-surface-variant pb-6 leading-relaxed">{item.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── FINAL CTA ── */}
          <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20">
            <div className="rounded-3xl p-10 md:p-14 relative overflow-hidden shadow-2xl flex flex-col items-center text-center space-y-7" style={{ background: '#1a1a2e' }}>
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-[100px] pointer-events-none" style={{ background: 'rgba(79,70,229,0.25)' }} />
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10">
                <span className="text-[10px] text-[#A5B4FC] uppercase tracking-widest font-semibold">Zero Guesswork Placement</span>
              </div>
              <div className="max-w-2xl space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                  Stop guessing if you're ready. Start knowing.
                </h2>
                <p className="text-base text-gray-400 leading-relaxed">
                  Get your baseline readiness score in 45 minutes and step into your upcoming campus drive with complete calibration.
                </p>
              </div>
              <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold text-sm shadow-xl hover:opacity-90 transition-all" style={{ background: '#4F46E5' }}>
                Build My Preparation Plan
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-400">
                <span>✓ 45-Min Baseline Diagnostic</span>
                <span>✓ No Credit Card Required</span>
                <span>✓ Instant Skill Gap Report</span>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-gray-50 border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-10">
            {/* Brand */}
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 4L5 14h4v6h6v-6h4L12 4z" fill="white"/>
                  </svg>
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-bold text-sm tracking-tight text-gray-900">Placement<span style={{ color: '#4F46E5' }}>OS</span></span>
                  <span className="text-[8px] font-semibold tracking-widest uppercase" style={{ color: '#4F46E5' }}>AI Placement Intelligence</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
                High-performance interview telemetry, real-time code benchmarking, and AI vocal evaluations designed for ambitious engineers.
              </p>
            </div>
            {/* Link columns */}
            {[
              { title: 'Platform',     links: ['AI Mock Room', 'Coding Engine', 'Company Insights', 'Readiness Score'] },
              { title: 'Curriculum',   links: ['Data Structures', 'System Architecture', 'Behavioral STAR', 'Resume Grader'] },
              { title: 'Legal & Status', links: ['Privacy Policy', 'Terms of Service', 'Security Posture', 'System Telemetry'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map(l => (
                    <li key={l} className="text-sm text-gray-500 hover:text-gray-900 transition-colors cursor-pointer">{l}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-400">© 2025 PlacementOS Inc. Engineered for elite placement outcomes.</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400 font-mono">Operational 99.98%</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
