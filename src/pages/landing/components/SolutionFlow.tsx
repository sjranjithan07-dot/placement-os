import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Icon,
  FileText,
  Code2,
  Briefcase,
  Activity,
  CheckCircle,
  Target,
  Sparkles,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { id: 'resume', label: 'Resume Analysis', icon: FileText, color: '#818CF8' },
  { id: 'skills', label: 'Skill Analysis', icon: Code2, color: '#38BDF8' },
  { id: 'blueprint', label: 'Company Blueprint', icon: Briefcase, color: '#A78BFA' },
  { id: 'simulation', label: 'Round Simulation', icon: Activity, color: '#F472B6' },
  { id: 'gaps', label: 'Gap Detection', icon: Target, color: '#FB923C' },
  { id: 'roadmap', label: 'Personalized Roadmap', icon: CheckCircle, color: '#34D399' },
  { id: 'readiness', label: 'Placement Readiness', icon: Sparkles, color: '#10B981' }
];

export const SolutionFlow: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate line and steps drawing as we scroll
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 60%',
          end: 'bottom 80%',
          scrub: 1, // Smooth scrubbing
        }
      });

      // Scale the main line
      tl.to(lineRef.current, { scaleY: 1, ease: 'none' }, 0);
      
      // Move particle along line
      tl.to(particleRef.current, { top: '100%', ease: 'none' }, 0);

      // Stagger highlight on items
      tl.to('.flow-item', { 
        opacity: 1, 
        scale: 1,
        stagger: 1 / STEPS.length,
        ease: 'power1.out',
      }, 0);

      // Add a persistent glow loop to the particle
      gsap.to(particleRef.current, {
        boxShadow: '0 0 20px 8px rgba(139,92,246,0.6)',
        duration: 1,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50">
      <div className="flex flex-col items-center text-center space-y-4 mb-20">
        <Badge variant="primary" size="sm">THE PLACEMENTOS APPROACH</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          From preparation chaos to a clear career roadmap.
        </h2>
      </div>

      <div className="relative max-w-4xl mx-auto">
        {/* Background track line */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-[#16161B] rounded-full" />
        
        {/* Animated fill line */}
        <div 
          ref={lineRef}
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-indigo-500 via-purple-500 to-emerald-500 rounded-full origin-top scale-y-0"
        />

        {/* Glowing particle */}
        <div 
          ref={particleRef}
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-4 h-4 bg-white rounded-full z-20"
          style={{ boxShadow: '0 0 10px 4px rgba(139,92,246,0.4)' }}
        />

        <div className="relative z-10 flex flex-col space-y-12">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isLeft = idx % 2 === 0;
            return (
              <div key={step.id} className={`flow-item flex items-center justify-between w-full opacity-40 scale-95 transition-all duration-300 ${isLeft ? 'flex-row-reverse' : ''}`}>
                <div className="w-5/12" />
                <div className="w-2/12 flex justify-center">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center border bg-[#0B0B0E] relative z-10"
                    style={{ borderColor: `${step.color}40`, boxShadow: `0 0 20px ${step.color}20` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: step.color }} />
                  </div>
                </div>
                <div className={`w-5/12 ${isLeft ? 'text-right pr-8' : 'text-left pl-8'}`}>
                  <h3 className="text-xl font-bold text-white tracking-tight">{step.label}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
