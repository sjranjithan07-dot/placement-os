import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const PLANS = [
  {
    id: 'cadet',
    label: 'CADET PASS',
    labelColor: 'text-on-surface-variant',
    price: { monthly: '₹0', annual: '₹0' },
    period: { monthly: '/ forever', annual: '/ forever' },
    description: 'Essential diagnostic telemetry for early college students exploring campus prep.',
    features: [
      '1 Resume AST Scan per month',
      '50 Curated DSA Benchmark questions',
      'Standard Community Forum access',
    ],
    featureIcon: 'check',
    featureIconColor: 'text-primary',
    cta: 'Get Started Free',
    ctaStyle: 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
    highlighted: false,
  },
  {
    id: 'pro',
    label: 'COMMANDER PRO',
    labelColor: 'text-primary',
    price: { monthly: '₹1,299', annual: '₹899' },
    period: { monthly: '/ month', annual: '/ month (billed annually)' },
    description: 'Full-throttle autonomous preparation cockpit with unlimited AI interviews & real-time radar.',
    features: [
      'Unlimited Resume AST scans & rewrites',
      'Unlimited Live AI Audio & Whiteboard Mock rounds',
      'Company-specific drive blueprints (340+ Tier-1s)',
      'Live Machine Coding & Concurrency evaluation',
    ],
    featureIcon: 'check_circle',
    featureIconColor: 'text-tertiary',
    cta: 'Initialize Pro Pass',
    ctaStyle: 'bg-primary text-on-primary hover:shadow-[0_0_24px_rgba(192,193,255,0.4)]',
    highlighted: true,
  },
  {
    id: 'campus',
    label: 'CAMPUS / TPO NODE',
    labelColor: 'text-secondary',
    price: { monthly: 'Custom', annual: 'Custom' },
    period: { monthly: '/ cohort', annual: '/ cohort' },
    description: 'Full batch administration cockpit for engineering colleges, HODs, and Placement Officers.',
    features: [
      'TPO Central Dashboard with cohort analytics',
      'Automated eligibility screening & shortlisting',
      'Dedicated university onboarding manager',
    ],
    featureIcon: 'check',
    featureIconColor: 'text-secondary',
    cta: 'Contact TPO Relations',
    ctaStyle: 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
    highlighted: false,
  },
];

export const PricingSection: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <section id="pricing" className="w-full py-space-2xl">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-space-xl space-y-space-xs">
        <span className="font-label-caps text-label-caps uppercase text-primary tracking-widest">
          TRANSPARENT PASSES
        </span>
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          Accelerate your placement trajectory
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Invest in your future compensation. One offer conversion pays back 500x.
        </p>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-space-sm pt-space-sm">
          <span className={`font-telemetry-sm text-telemetry-sm transition-colors ${!isAnnual ? 'text-on-surface' : 'text-on-surface-variant'}`}>
            Monthly
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className="relative w-14 h-8 rounded-full bg-surface-container-high p-1 transition-colors"
          >
            <div
              className="w-6 h-6 rounded-full bg-primary transition-transform duration-300"
              style={{ transform: isAnnual ? 'translateX(24px)' : 'translateX(0px)' }}
            />
          </button>
          <span className={`font-telemetry-sm text-telemetry-sm transition-colors ${isAnnual ? 'text-on-surface font-semibold' : 'text-on-surface-variant'}`}>
            Annual
          </span>
          <span className="px-space-xs py-0.5 rounded font-label-caps text-label-caps bg-tertiary-container text-on-tertiary uppercase">
            SAVE 35%
          </span>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg items-center">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`p-space-xl rounded-2xl flex flex-col justify-between space-y-space-lg relative ${
              plan.highlighted
                ? 'bg-surface-container-low shadow-2xl shadow-[0_0_60px_rgba(192,193,255,0.08)] lg:-translate-y-2'
                : 'bg-surface-container-lowest shadow-xl'
            }`}
          >
            {/* Most popular badge */}
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-space-md py-0.5 rounded-full bg-primary text-on-primary font-label-caps text-label-caps uppercase tracking-wider shadow-md whitespace-nowrap">
                MOST POPULAR FOR CAMPUS DRIVES
              </div>
            )}

            <div className="space-y-space-md">
              <span className={`font-label-caps text-label-caps uppercase ${plan.labelColor}`}>{plan.label}</span>

              <div className="flex items-baseline gap-1">
                <span className="font-display-lg text-display-lg-mobile font-bold text-on-surface transition-all">
                  {isAnnual ? plan.price.annual : plan.price.monthly}
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                  {isAnnual ? plan.period.annual : plan.period.monthly}
                </span>
              </div>

              <p className="font-body-md text-body-md text-on-surface-variant">{plan.description}</p>

              <ul className="space-y-space-xs pt-space-sm font-body-sm text-body-sm text-on-surface">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-space-xs">
                    <span className={`material-symbols-outlined text-[18px] ${plan.featureIconColor}`}>{plan.featureIcon}</span>
                    <span className={plan.highlighted ? 'font-medium' : ''}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button className={`w-full py-space-md rounded-full font-headline-sm text-headline-sm transition-all ${plan.ctaStyle}`}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PricingSection;
