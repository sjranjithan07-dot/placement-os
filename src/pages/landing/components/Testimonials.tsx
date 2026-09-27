import React from 'react';

const PRINCIPLES = [
  ['Practice evidence', 'Track the work you complete, not unverified claims about offers or selection rates.'],
  ['Transparent feedback', 'Interview and resume feedback is coaching generated from your inputs—not an employer decision.'],
  ['Current sources', 'Verify roles and hiring steps on official careers pages. Reviewed sources can be published in the company evidence register.'],
];

export const Testimonials: React.FC = () => (
  <section className="w-full py-space-2xl">
    <div className="text-center max-w-2xl mx-auto mb-space-xl space-y-space-xs">
      <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-widest">TRUST PRINCIPLES</span>
      <h2 className="font-headline-lg text-headline-lg text-on-surface">Preparation without false promises</h2>
      <p className="font-body-md text-body-md text-on-surface-variant">PlacementOS helps students practice and reflect. It does not guarantee interviews, offers, compensation, or selection.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
      {PRINCIPLES.map(([title, description]) => <div key={title} className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-xl space-y-space-sm"><span className="material-symbols-outlined text-tertiary">verified_user</span><h3 className="font-headline-sm text-headline-sm text-on-surface">{title}</h3><p className="font-body-md text-body-md text-on-surface-variant">{description}</p></div>)}
    </div>
  </section>
);

export default Testimonials;
