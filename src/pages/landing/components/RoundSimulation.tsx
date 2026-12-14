import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Icon,
  Brain,
  Code2,
  MonitorPlay,
  Bot,
  Users,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ROUNDS = [
  { id: 'aptitude', name: 'Aptitude', icon: Brain, color: '#38BDF8' },
  { id: 'coding', name: 'Coding', icon: Code2, color: '#818CF8' },
  { id: 'technical', name: 'Technical', icon: MonitorPlay, color: '#A78BFA' },
  { id: 'ai', name: 'AI Interview', icon: Bot, color: '#F472B6' },
  { id: 'hr', name: 'HR', icon: Users, color: '#34D399' }
];

export const RoundSimulation: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Progress line filling up
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            end: 'bottom 80%',
            scrub: 1,
          }
        }
      );

      // Icons popping in
      gsap.fromTo(
        '.round-node',
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          stagger: 0.1,
          duration: 0.6,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50 overflow-hidden">
      <div className="flex flex-col items-center text-center space-y-4 mb-20">
        <Badge variant="ai" size="sm">SIMULATED PIPELINE</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Practice the interview before it becomes real.
        </h2>
        <p className="text-sm text-[#8E8EA0] max-w-lg">
          Not every company follows the exact same process. Visually adapt and simulate your target company's specific recruitment pipeline.
        </p>
      </div>

      <div className="relative max-w-5xl mx-auto pt-10 pb-20 px-4">
        {/* Background track */}
        <div className="absolute top-1/2 left-4 right-4 h-1 bg-[#16161B] rounded-full -translate-y-1/2" />
        
        {/* Animated Fill Line */}
        <div 
          ref={lineRef}
          className="absolute top-1/2 left-4 right-4 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-emerald-500 rounded-full -translate-y-1/2 origin-left"
        />

        {/* Nodes */}
        <div className="relative z-10 flex justify-between items-center w-full">
          {ROUNDS.map((round, idx) => {
            const Icon = round.icon;
            return (
              <div key={round.id} className="flex flex-col items-center group">
                <div className="mb-4 text-center absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="text-[10px] font-mono font-bold text-[#8E8EA0] block mb-1">Round 0{idx + 1}</span>
                  <span className="text-sm font-bold text-white whitespace-nowrap">{round.name}</span>
                </div>
                
                <div 
                  className="round-node w-14 h-14 rounded-2xl bg-[#0B0B0E] border-2 flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-110"
                  style={{ borderColor: round.color, boxShadow: `0 0 20px ${round.color}40` }}
                >
                  <Icon className="w-6 h-6" style={{ color: round.color }} />
                </div>
                
                <div className="mt-4 text-center lg:hidden">
                  <span className="text-[10px] font-mono text-[#8E8EA0] block">R0{idx + 1}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
