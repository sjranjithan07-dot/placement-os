import React, { useState } from 'react';

const COMPANIES = [
  {
    tier: 'TIER-1 CORE',
    tierColor: 'text-tertiary',
    name: 'Google',
    sub: 'L3 / Campus SDE Track',
    ctc: '₹44L – ₹52L',
    ctcColor: 'text-primary',
    linkColor: 'text-primary',
    rounds: '4 Rounds (1 Screen + 3 Tech)',
    focus: 'Graphs, DP, Edge Cases',
    focusColor: 'text-tertiary',
    cutoff: '88% AST Match',
    cat: 'faang',
  },
  {
    tier: 'TIER-1 FAANG',
    tierColor: 'text-tertiary',
    name: 'Amazon',
    sub: 'SDE-1 Campus Drive',
    ctc: '₹38L – ₹45L',
    ctcColor: 'text-tertiary',
    linkColor: 'text-tertiary',
    rounds: '3 Tech + Leadership (LP)',
    focus: 'Tree BFS, HashMaps, 16 LPs',
    focusColor: 'text-tertiary',
    cutoff: '84% AST Match',
    cat: 'faang',
  },
  {
    tier: 'PRODUCT UNICORN',
    tierColor: 'text-secondary',
    name: 'Flipkart',
    sub: 'SDE-1 / Machine Coding',
    ctc: '₹30L – ₹36L',
    ctcColor: 'text-secondary',
    linkColor: 'text-secondary',
    rounds: 'Machine Coding (2.5h) + 2 Tech',
    focus: 'OOP, Design Patterns, Concurrency',
    focusColor: 'text-secondary',
    cutoff: '82% AST Match',
    cat: 'unicorns',
  },
  {
    tier: 'TIER-1 FAANG',
    tierColor: 'text-tertiary',
    name: 'Microsoft',
    sub: 'SDE-1 IDC Track',
    ctc: '₹40L – ₹48L',
    ctcColor: 'text-primary',
    linkColor: 'text-primary',
    rounds: '4 Tech + HR Round',
    focus: 'System Design, OOP, Trees',
    focusColor: 'text-tertiary',
    cutoff: '86% AST Match',
    cat: 'faang',
  },
  {
    tier: 'PRODUCT UNICORN',
    tierColor: 'text-secondary',
    name: 'PhonePe',
    sub: 'Backend Engineer Campus',
    ctc: '₹25L – ₹32L',
    ctcColor: 'text-secondary',
    linkColor: 'text-secondary',
    rounds: '2 Tech + System Design',
    focus: 'Distributed Systems, APIs',
    focusColor: 'text-secondary',
    cutoff: '78% AST Match',
    cat: 'unicorns',
  },
  {
    tier: 'TIER-1 FAANG',
    tierColor: 'text-tertiary',
    name: 'Meta',
    sub: 'Software Engineer E3',
    ctc: '₹50L – ₹68L',
    ctcColor: 'text-primary',
    linkColor: 'text-primary',
    rounds: '1 Technical Screen + 4 Onsite',
    focus: 'Graphs, Dynamic Programming',
    focusColor: 'text-tertiary',
    cutoff: '92% AST Match',
    cat: 'faang',
  },
];

const FILTERS = [
  { label: 'All Targets', value: 'all' },
  { label: 'Tier-1 FAANG', value: 'faang' },
  { label: 'Product Unicorns', value: 'unicorns' },
];

export const CompanyIntel: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = COMPANIES.filter(
    (c) => activeFilter === 'all' || c.cat === activeFilter
  );

  return (
    <section id="companies" className="w-full py-space-2xl">
      {/* Header + filter tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-lg">
        <div className="space-y-space-xs">
          <span className="font-label-caps text-label-caps uppercase text-primary tracking-widest">
            DRIVE TELEMETRY RADAR
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Company blueprints & interview cheat sheets
          </h2>
        </div>

        <div className="flex flex-wrap gap-space-xs mt-space-sm md:mt-0">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-space-md py-space-xs rounded-full font-telemetry-sm text-telemetry-sm font-semibold shadow-sm transition-colors ${
                activeFilter === f.value
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Company cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
        {filtered.map((company) => (
          <div
            key={company.name}
            className="group h-auto cursor-pointer"
          >
            <div className="relative w-full h-full rounded-2xl bg-surface-container-lowest p-space-lg shadow-xl flex flex-col justify-between transition-all duration-300 group-hover:bg-surface-container-low group-hover:shadow-[0_0_30px_rgba(192,193,255,0.1)]">
              {/* Top: tier + name + CTC */}
              <div className="flex justify-between items-start">
                <div>
                  <span className={`font-label-caps text-label-caps px-space-xs py-0.5 rounded bg-surface-container-high ${company.tierColor}`}>
                    {company.tier}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface mt-1">{company.name}</h3>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">{company.sub}</span>
                </div>
                <span className={`px-space-sm py-1 rounded bg-surface-container-high font-telemetry-sm text-telemetry-sm font-bold ${company.ctcColor}`}>
                  {company.ctc}
                </span>
              </div>

              {/* Stats block */}
              <div className="space-y-space-xs p-space-sm rounded-xl bg-surface-container-low mt-space-md">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                  <span className="text-on-surface-variant">Rounds Count:</span>
                  <span className="text-on-surface font-semibold">{company.rounds}</span>
                </div>
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                  <span className="text-on-surface-variant">Key Focus:</span>
                  <span className={`font-semibold ${company.focusColor}`}>{company.focus}</span>
                </div>
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                  <span className="text-on-surface-variant">Cutoff Benchmark:</span>
                  <span className="text-on-surface font-semibold">{company.cutoff}</span>
                </div>
              </div>

              {/* Footer CTA */}
              <div className={`flex items-center justify-between font-telemetry-sm text-telemetry-sm pt-space-md ${company.linkColor}`}>
                <span>Click to inspect drive blueprint</span>
                <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CompanyIntel;
