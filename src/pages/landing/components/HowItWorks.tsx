import React from 'react';

const STEPS = [
  {
    num: '01',
    numStyle: 'bg-surface-container-high text-primary',
    title: 'Ingest & Target',
    description: 'Drop your raw LaTeX or PDF resume. Select up to 5 target campus tiers and roles (SDE-1, Systems, Cloud, Fullstack).',
    footerIcon: 'upload_file',
    footerIconColor: 'text-primary',
    footerText: 'PDF / DOCX AST Parser ready',
  },
  {
    num: '02',
    numStyle: 'bg-primary text-on-primary shadow-md',
    title: 'Decompile Deficits',
    description: 'Our neural evaluation model benchmarks your profile against successful campus candidates from the previous 12 months.',
    footerIcon: 'auto_graph',
    footerIconColor: 'text-tertiary',
    footerText: 'Differential Gap Vector computed',
  },
  {
    num: '03',
    numStyle: 'bg-tertiary-container text-on-tertiary',
    title: 'Simulate & Convert',
    description: 'Execute real-time company round drills with live AI interviewers, pinpoint code analysis, and salary package radar.',
    footerIcon: 'workspace_premium',
    footerIconColor: 'text-secondary',
    footerText: 'Offer Probability: 91.8%',
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="w-full py-space-2xl">
      {/* Section header */}
      <div className="text-center max-w-2xl mx-auto mb-space-2xl space-y-space-xs">
        <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-widest">
          INGESTION TO OFFER LETTER
        </span>
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          The 3-stage placement flight sequence
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          No generic tutorials or 500-question stale problem sheets. Everything dynamically syncs to your dream company profile.
        </p>
      </div>

      {/* Steps grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg relative">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-xl flex flex-col justify-between relative group hover:bg-surface-container-low transition-colors duration-200"
          >
            <div className="space-y-space-md">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-telemetry-lg text-telemetry-lg font-bold ${step.numStyle}`}>
                {step.num}
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">{step.title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">{step.description}</p>
            </div>
            <div className="mt-space-lg p-space-md rounded-xl bg-surface-container-low/60 flex items-center gap-space-sm text-on-surface-variant font-telemetry-sm text-telemetry-sm">
              <span className={`material-symbols-outlined text-[18px] ${step.footerIconColor}`}>{step.footerIcon}</span>
              <span>{step.footerText}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
