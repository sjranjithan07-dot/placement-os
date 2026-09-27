import React, { useState } from 'react';

const NODES = [
  { id: 'assess',   label: '01 Assess',   icon: 'search',    color: 'text-primary',   pos: 'top-0 left-1/2 -translate-x-1/2 -translate-y-full' },
  { id: 'analyze',  label: '02 Analyze',  icon: 'bar_chart', color: 'text-tertiary',  pos: 'top-1/2 right-0 translate-x-full -translate-y-1/2' },
  { id: 'simulate', label: '03 Simulate', icon: 'terminal',  color: 'text-secondary', pos: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full' },
  { id: 'adapt',    label: '04 Adapt',    icon: 'cached',    color: 'text-primary',   pos: 'top-1/2 left-0 -translate-x-full -translate-y-1/2' },
];

const NODE_DETAILS: Record<string, string[]> = {
  assess:   ['Resume AST scan', 'Skill benchmarking', 'Readiness indexing'],
  analyze:  ['Gap vector compute', 'Tier-matching', 'Priority ranking'],
  simulate: ['Live mock rounds', 'Audio evaluation', 'Edge case drills'],
  adapt:    ['Daily recalibration', 'Path re-routing', 'Mastery verification'],
};

export const AdaptiveFlywheel: React.FC = () => {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section className="w-full py-space-2xl bg-surface-container-lowest rounded-3xl p-space-xl my-space-lg shadow-2xl relative overflow-hidden">
      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-80 h-80 bg-secondary-container/20 rounded-full blur-[100px]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center relative z-10">
        {/* Left copy */}
        <div className="lg:col-span-5 space-y-space-md">
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest">
            CYBERNETIC LEARNING LOOP
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            The self-tuning flywheel that guarantees mastery
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Static practice gives false confidence. PlacementOS observes every compilation error,
            pause duration, and logic hesitation to adjust question difficulty dynamically.
          </p>
          <div className="space-y-space-sm pt-space-sm">
            {[
              { icon: 'check_circle', color: 'text-tertiary', text: 'Micro-recalibration every 3 code submissions' },
              { icon: 'check_circle', color: 'text-primary',  text: 'Eliminates redundant practice of mastered concepts' },
              { icon: 'check_circle', color: 'text-secondary',text: 'Stress-tests edge cases and white-box test suites' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-space-sm font-body-md text-body-md text-on-surface">
                <span className={`material-symbols-outlined text-[20px] ${item.color}`}>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Flywheel visualization */}
        <div className="lg:col-span-7 flex items-center justify-center p-space-md">
          <div className="relative w-72 h-72 flex items-center justify-center">
            {/* Spinning dashed ring */}
            <div
              className="absolute inset-0 rounded-full border-2 border-dashed border-outline-variant/40"
              style={{ animation: 'spin 40s linear infinite' }}
            />

            {/* Center core */}
            <div className="relative z-10 w-28 h-28 rounded-full bg-surface-container flex flex-col items-center justify-center shadow-[0_0_40px_rgba(192,193,255,0.25)] text-center p-2">
              <span className="material-symbols-outlined text-tertiary text-[28px] animate-pulse">memory</span>
              <span className="font-telemetry-sm text-telemetry-sm font-bold text-on-surface mt-1">AI CORE</span>
              <span className="font-label-caps text-label-caps text-primary uppercase">v4.8 Active</span>
            </div>

            {/* Cardinal nodes */}
            {NODES.map((node) => (
              <button
                key={node.id}
                className={`absolute px-space-md py-space-xs rounded-full bg-surface-container-high shadow-lg flex items-center gap-space-xs cursor-pointer hover:scale-105 transition-all duration-200 ${node.pos} ${active === node.id ? 'bg-primary text-on-primary' : ''}`}
                onMouseEnter={() => setActive(node.id)}
                onMouseLeave={() => setActive(null)}
              >
                <span className={`material-symbols-outlined text-[16px] ${active === node.id ? 'text-on-primary' : node.color}`}>
                  {node.icon}
                </span>
                <span className={`font-telemetry-sm text-telemetry-sm font-semibold ${active === node.id ? 'text-on-primary' : 'text-on-surface'}`}>
                  {node.label}
                </span>
              </button>
            ))}
          </div>

          {/* Detail panel */}
          {active && (
            <div className="ml-space-lg hidden lg:block p-space-md rounded-xl bg-surface-container-low border border-outline-variant/20 min-w-[180px]">
              <div className="font-label-caps text-label-caps uppercase text-primary mb-space-sm">
                {active.toUpperCase()} ENGINE
              </div>
              <ul className="space-y-space-xs">
                {NODE_DETAILS[active].map((item, i) => (
                  <li key={i} className="flex items-center gap-space-xs font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-tertiary text-[14px]">arrow_right</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdaptiveFlywheel;
