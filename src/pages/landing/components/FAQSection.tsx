import React, { useState } from 'react';

const FAQS = [
  {
    q: 'How accurate is the Resume ATS Decompiler?',
    a: 'Our AST parser uses the exact same underlying syntactical grammar models deployed by enterprise applicant tracking systems (Workday, Greenhouse, Lever). It flags missing keyword weights, bad layout column hierarchies, and quantifies your technical accomplishment impact bullets.',
  },
  {
    q: 'Can this help if I am from a non-CS or Tier-3 college?',
    a: 'Over 68% of PlacementOS students are from Tier-2 and Tier-3 institutions. The adaptive flight path is engineered specifically to bypass campus gatekeeping by elevating your off-campus OA scores and preparing you for direct-hire engineering challenges.',
  },
  {
    q: 'How real-time is the audio whiteboard mock interviewer?',
    a: 'Our inference edge workers operate with a 42ms median latency. You can speak naturally, explain your code approach out loud, and the AI will interrupt with real-world interviewer constraints (e.g. "What if memory is restricted to 16MB?").',
  },
  {
    q: 'Do you offer student discounts or group college passes?',
    a: 'Yes! If 10 or more students from your department sign up together, you receive an automatic 40% cohort discount code. Email cohort@placementos.dev with your valid .edu or college student IDs.',
  },
  {
    q: 'What programming languages are supported for mock rounds?',
    a: 'We fully support Java, C++, Python 3, Go, and Rust for all coding rounds. Machine Coding simulations additionally support TypeScript and Kotlin for product-company specific tracks.',
  },
];

export const FAQSection: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  const [search, setSearch] = useState('');

  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section id="faq" className="w-full py-space-2xl max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-space-xl space-y-space-xs">
        <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-widest">
          KNOWLEDGE BASE
        </span>
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          Frequently queried telemetry vectors
        </h2>
      </div>

      {/* Search */}
      <div className="relative w-full mb-space-lg">
        <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
          search
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter questions on preparation, mock interviews, AI latency..."
          className="w-full pl-12 pr-space-md py-space-md rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant focus:outline-none focus:ring-1 focus:ring-primary/40 shadow-sm transition-all"
        />
      </div>

      {/* Accordion */}
      <div className="space-y-space-sm">
        {filtered.map((faq, idx) => {
          const isOpen = open === idx;
          return (
            <div
              key={idx}
              onClick={() => setOpen(isOpen ? null : idx)}
              className={`p-space-md rounded-xl bg-surface-container-lowest shadow-sm cursor-pointer transition-all duration-200 ${isOpen ? 'bg-surface-container-low border-l-2 border-primary' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-headline-sm text-headline-sm text-on-surface pr-4">{faq.q}</span>
                <span
                  className="material-symbols-outlined text-on-surface-variant flex-shrink-0 transition-transform duration-300"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  expand_more
                </span>
              </div>
              {isOpen && (
                <div className="mt-space-sm pt-space-xs font-body-md text-body-md text-on-surface-variant animate-countUp">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-space-2xl text-on-surface-variant font-body-md text-body-md">
            No matching questions found.
          </div>
        )}
      </div>
    </section>
  );
};

export default FAQSection;
