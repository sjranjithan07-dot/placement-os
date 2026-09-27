import React from 'react';

const FEATURES = [
  {
    tag: 'SYNTAX AST ANALYZER',
    tagIcon: 'document_scanner',
    tagColor: 'text-tertiary',
    title: 'Resume Intel & ATS Decompiler',
    span: 'lg:col-span-2',
    isLarge: true,
    atsScore: '92 / 100',
  },
  {
    tag: 'GAP DEFICIT MATRIX',
    tagIcon: 'radar',
    tagColor: 'text-primary',
    title: 'Skill Gap Analysis',
    span: '',
    isLarge: false,
    description: 'Isolates hidden blindspots before campus recruiters spot them in live whiteboard rounds.',
    bars: [
      { label: 'Dynamic Programming', val: '14% Gap Deficit', w: 'w-[86%]', color: 'bg-error', textColor: 'text-error' },
      { label: 'Graph Backtracking',  val: 'Optimal (+4%)',   w: 'w-[94%]', color: 'bg-tertiary', textColor: 'text-tertiary' },
    ],
  },
  {
    tag: 'ROUND INTELLIGENCE',
    tagIcon: 'query_stats',
    tagColor: 'text-secondary',
    title: 'Drive Probability',
    span: '',
    isLarge: false,
    description: 'Deep statistical breakdown of past 5 years campus drives across 40+ engineering campuses.',
    intel: [
      { label: 'Amazon R1 Bar:',  val: 'Trie + Priority Queue' },
      { label: 'Google R2 Bar:',  val: 'Dijkstra / Segment Trees' },
      { label: 'Flipkart R1 Bar:', val: 'Machine Coding (LLD)' },
    ],
  },
  {
    tag: 'LIVE ROUND SIM',
    tagIcon: 'graphic_eq',
    tagColor: 'text-tertiary',
    title: 'Audio & Whiteboard Sim',
    span: '',
    isLarge: false,
    description: 'Voice-enabled interviewer pushes follow-ups on Big-O space complexity and memory trade-offs.',
    isAudio: true,
  },
  {
    tag: 'DYNAMIC FLIGHT PATH',
    tagIcon: 'route',
    tagColor: 'text-primary',
    title: 'Continuous Adaptive Curriculum',
    span: 'lg:col-span-2',
    isLarge: true,
    isRoadmap: true,
  },
];

const ROADMAP_STEPS = [
  { num: '01', label: 'Array Traversal & Sliding Window', status: 'COMPLETED • 100% PASS',    color: 'bg-tertiary-container text-on-tertiary', textColor: 'text-tertiary' },
  { num: '02', label: 'Topological Sort & Trees',          status: 'CURRENT MILESTONE',         color: 'bg-primary text-on-primary shadow-[0_0_12px_rgba(192,193,255,0.4)]', textColor: 'text-primary', active: true },
  { num: '03', label: 'Distributed Cache Architecture',    status: 'LOCKED (ETA 3 DAYS)',       color: 'bg-surface-container-high text-on-surface', textColor: 'text-on-surface-variant', locked: true },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="w-full py-space-2xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl">
        <div className="space-y-space-xs">
          <span className="font-label-caps text-label-caps uppercase text-primary tracking-widest">
            INSTRUMENTATION MATRIX
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Engineered for absolute campus drive dominance
          </h2>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md mt-space-sm md:mt-0">
          Six integrated telemetry instruments analyze, pressure-test, and refine every vector of your campus interview profile.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">

        {/* Card 1: Resume Intel (large) */}
        <div className="lg:col-span-2 relative p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl overflow-hidden group">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-space-md relative z-10 mb-space-lg">
            <div>
              <div className="inline-flex items-center gap-space-xs px-space-xs py-0.5 rounded bg-surface-container-high text-tertiary font-telemetry-sm text-telemetry-sm mb-space-xs">
                <span className="material-symbols-outlined text-[14px]">document_scanner</span>
                <span>SYNTAX AST ANALYZER</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">Resume Intel & ATS Decompiler</h3>
            </div>
            <div className="px-space-md py-space-xs rounded-xl bg-surface-container-high flex items-center gap-space-sm shadow-sm">
              <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">ATS SCORE</span>
              <span className="font-telemetry-lg text-telemetry-lg font-bold text-tertiary">92 / 100</span>
            </div>
          </div>
          {/* Scanner surface */}
          <div className="relative w-full h-44 rounded-xl bg-surface-container-low p-space-md font-telemetry-sm text-telemetry-sm overflow-hidden flex flex-col justify-between">
            <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-tertiary to-transparent shadow-[0_0_12px_#2fd9f4] animate-laser-sweep" />
            <div className="space-y-space-xs text-on-surface-variant z-10">
              <div className="flex items-center justify-between text-on-surface font-semibold">
                <span>ROOT &gt; SKILLS &gt; DISTRIBUTED_SYSTEMS</span>
                <span className="text-tertiary">[PARSED OK]</span>
              </div>
              <p className="opacity-70">Found: Raft Consensus, gRPC Microservices, DynamoDB partitioning, Kafka Event Bus.</p>
              <div className="flex flex-wrap gap-space-xs pt-space-xs">
                <span className="px-2 py-0.5 rounded bg-surface-container-highest text-primary">CAP Theorem: High</span>
                <span className="px-2 py-0.5 rounded bg-surface-container-highest text-tertiary">Cache Invalidation: Optimal</span>
                <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary">Zero Fluff Keywords</span>
              </div>
            </div>
            <div className="flex items-center justify-between z-10 pt-space-xs text-on-surface-variant">
              <span>AST NODES CHECKED: 148 / 148</span>
              <span className="text-primary font-bold">MATCHES 98% FAANG JD CRITERIA</span>
            </div>
          </div>
        </div>

        {/* Card 2: Skill Gap */}
        <div className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl flex flex-col justify-between relative group">
          <div>
            <div className="inline-flex items-center gap-space-xs px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-telemetry-sm text-telemetry-sm mb-space-xs">
              <span className="material-symbols-outlined text-[14px]">radar</span>
              <span>GAP DEFICIT MATRIX</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">Skill Gap Analysis</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
              Isolates hidden blindspots before campus recruiters spot them in live whiteboard rounds.
            </p>
          </div>
          <div className="space-y-space-sm pt-space-md">
            <div className="space-y-1">
              <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                <span className="text-on-surface">Dynamic Programming</span>
                <span className="text-error font-bold">14% Gap Deficit</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                <div className="bg-error h-full rounded-full w-[86%] transition-all duration-700" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                <span className="text-on-surface">Graph Backtracking</span>
                <span className="text-tertiary font-bold">Optimal (+4%)</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                <div className="bg-tertiary h-full rounded-full w-[94%] transition-all duration-700" />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Company Intel */}
        <div className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl flex flex-col justify-between relative group">
          <div>
            <div className="inline-flex items-center gap-space-xs px-space-xs py-0.5 rounded bg-surface-container-high text-secondary font-telemetry-sm text-telemetry-sm mb-space-xs">
              <span className="material-symbols-outlined text-[14px]">query_stats</span>
              <span>ROUND INTELLIGENCE</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">Drive Probability</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
              Deep statistical breakdown of past 5 years campus drives across 40+ engineering campuses.
            </p>
          </div>
          <div className="p-space-md rounded-xl bg-surface-container-low space-y-space-xs mt-space-md">
            {[
              { label: 'Amazon R1 Bar:', val: 'Trie + Priority Queue'     },
              { label: 'Google R2 Bar:', val: 'Dijkstra / Segment Trees'  },
              { label: 'Flipkart R1:',  val: 'Machine Coding (LLD)'      },
            ].map((row) => (
              <div key={row.label} className="flex justify-between font-telemetry-sm text-telemetry-sm">
                <span className="text-on-surface-variant">{row.label}</span>
                <span className="text-on-surface font-semibold">{row.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Audio Sim */}
        <div className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl flex flex-col justify-between relative group">
          <div>
            <div className="inline-flex items-center gap-space-xs px-space-xs py-0.5 rounded bg-surface-container-high text-tertiary font-telemetry-sm text-telemetry-sm mb-space-xs">
              <span className="material-symbols-outlined text-[14px]">graphic_eq</span>
              <span>LIVE ROUND SIM</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">Audio & Whiteboard Sim</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
              Voice-enabled interviewer pushes follow-ups on Big-O space complexity and memory trade-offs.
            </p>
          </div>
          {/* Waveform */}
          <div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-1 h-14 mt-space-md">
            {['bg-primary','bg-tertiary','bg-primary','bg-secondary','bg-tertiary','bg-primary','bg-tertiary','bg-secondary','bg-primary','bg-tertiary'].map((color, i) => (
              <div
                key={i}
                className={`waveform-bar w-1.5 rounded-full h-full ${color} origin-center`}
              />
            ))}
          </div>
        </div>

        {/* Card 5: Adaptive Roadmap (large) */}
        <div className="lg:col-span-2 p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl flex flex-col justify-between relative group overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-space-md relative z-10 mb-space-md">
            <div>
              <div className="inline-flex items-center gap-space-xs px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-telemetry-sm text-telemetry-sm mb-space-xs">
                <span className="material-symbols-outlined text-[14px]">route</span>
                <span>DYNAMIC FLIGHT PATH</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">Continuous Adaptive Curriculum</h3>
            </div>
            <span className="font-telemetry-sm text-telemetry-sm px-space-sm py-1 rounded-full bg-surface-container-high text-tertiary">
              AUTO-RECALIBRATING DAILY
            </span>
          </div>
          <div className="relative w-full p-space-md rounded-xl bg-surface-container-low flex flex-col md:flex-row items-center justify-between gap-space-md">
            {ROADMAP_STEPS.map((step, i) => (
              <React.Fragment key={step.num}>
                <div className={`flex items-center gap-space-sm ${step.locked ? 'opacity-50' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-telemetry-sm text-[12px] ${step.color}`}>
                    {step.num}
                  </div>
                  <div>
                    <span className="font-headline-sm text-headline-sm text-on-surface block">{step.label}</span>
                    <span className={`font-telemetry-sm text-telemetry-sm ${step.textColor}`}>{step.status}</span>
                  </div>
                </div>
                {i < ROADMAP_STEPS.length - 1 && (
                  <span className="material-symbols-outlined text-on-surface-variant hidden md:block">arrow_forward</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default FeaturesSection;
