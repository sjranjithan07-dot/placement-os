import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import {
  Icon,
  Building2,
  Code2,
  Database,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TIERS = [
  {
    tier: 'TIER 1',
    title: 'Top Product & Tech Giants',
    companies: 'Google, Amazon, Microsoft, Razorpay',
    icon: Code2,
    color: 'from-blue-500 to-indigo-500',
    borderColor: 'group-hover:border-indigo-500/50',
    shadowColor: 'group-hover:shadow-[0_0_40px_-10px_rgba(99,102,241,0.3)]',
    prep: [
      'Advanced DSA',
      'System Design',
      'Strong CS fundamentals',
      'Technical interviews'
    ]
  },
  {
    tier: 'TIER 2',
    title: 'Scale-ups & SaaS Leaders',
    companies: 'Freshworks, Zoho, Series C–E Startups',
    icon: Database,
    color: 'from-purple-500 to-pink-500',
    borderColor: 'group-hover:border-purple-500/50',
    shadowColor: 'group-hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)]',
    prep: [
      'DSA',
      'Development',
      'Problem Solving',
      'Technical + HR'
    ]
  },
  {
    tier: 'TIER 3',
    title: 'IT Services & Early Startups',
    companies: 'TCS, Infosys, Wipro, Accenture',
    icon: Building2,
    color: 'from-emerald-500 to-teal-500',
    borderColor: 'group-hover:border-emerald-500/50',
    shadowColor: 'group-hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)]',
    prep: [
      'Aptitude',
      'Coding fundamentals',
      'Communication',
      'Technical basics'
    ]
  }
];

export const TierSystem: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reveal cards sequentially
      gsap.fromTo(
        '.tier-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
          }
        }
      );

      // Animate line connection (desktop)
      if (window.innerWidth > 1024) {
        gsap.to(particleRef.current, {
          left: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top 80%',
            end: 'bottom 40%',
            scrub: 1,
          }
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50 overflow-hidden">
      
      {/* Background Animated Grid & Particles */}
      <div className="absolute inset-0 pointer-events-none -z-10 opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_1px,transparent_1px)] bg-[length:24px_24px]" />
      </div>

      <div className="flex flex-col items-center text-center space-y-4 mb-20 relative z-10">
        <Badge variant="ai" size="sm">THE INDUSTRY REALITY</Badge>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
          Understand the Tier System
        </h2>
        <p className="text-sm text-[#8E8EA0] leading-relaxed max-w-3xl mx-auto">
          The Indian tech market is huge. A Software Engineer role can represent very different hiring expectations depending on the company, role and recruitment process. PlacementOS helps students understand these differences and prepare accordingly.
        </p>
      </div>

      <div className="relative">
        
        {/* Desktop connection line */}
        <div className="hidden lg:block absolute top-[120px] left-0 right-0 h-0.5 bg-[#1C1C24] -z-10" ref={trackRef}>
          <div ref={particleRef} className="absolute top-1/2 -translate-y-1/2 left-0 w-16 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.8)] rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {TIERS.map((tier, idx) => {
            const Icon = tier.icon;
            return (
              <Card
                key={idx}
                variant="interactive"
                className={`tier-card group relative p-8 flex flex-col h-full bg-[#0B0B0E] border-[#222228] transition-all duration-500 hover:-translate-y-2 ${tier.borderColor} ${tier.shadowColor}`}
              >
                {/* Glow behind icon */}
                <div className={`absolute top-8 left-8 w-12 h-12 rounded-full bg-gradient-to-br ${tier.color} blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500`} />

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <Badge variant="primary" size="sm">{tier.tier}</Badge>
                    <div className="w-10 h-10 rounded-xl bg-[#16161B] border border-[#222228] flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{tier.title}</h3>
                    <p className="text-xs text-[#8E8EA0] font-mono leading-relaxed">{tier.companies}</p>
                  </div>

                  <div className="pt-6 border-t border-[#1C1C24]">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-[#636375] mb-4 block">Typical Preparation</span>
                    <ul className="space-y-3">
                      {tier.prep.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[#8E8EA0]">
                          <div className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r ${tier.color}`} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
