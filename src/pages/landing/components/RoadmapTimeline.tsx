import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Check,
  Clock,
  Lock,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ROADMAP = [
  { day: '01', title: 'Resume Analysis', status: 'completed' },
  { day: '02', title: 'Arrays & Strings', status: 'completed' },
  { day: '03', title: 'DSA Practice', status: 'completed' },
  { day: '04', title: 'SQL', status: 'current' },
  { day: '05', title: 'Technical Interview', status: 'locked' },
  { day: '06', title: 'AI Interview', status: 'locked' },
  { day: '07', title: 'Mock Assessment', status: 'locked' },
];

export const RoadmapTimeline: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Progress line filling up
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            end: 'bottom 60%',
            scrub: 1,
          }
        }
      );

      // Fade in items
      gsap.fromTo(
        '.roadmap-item',
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.15,
          duration: 0.8,
          ease: 'power2.out',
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
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50">
      <div className="flex flex-col items-center text-center space-y-4 mb-16">
        <Badge variant="ai" size="sm">ADAPTIVE CURRICULUM</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Your preparation should change as you improve.
        </h2>
      </div>

      <div className="max-w-3xl mx-auto relative px-4 sm:px-0">
        
        {/* Vertical Track Line */}
        <div className="absolute top-4 bottom-4 left-8 sm:left-1/2 w-1 bg-[#16161B] rounded-full sm:-translate-x-1/2" />
        
        {/* Animated Progress Line */}
        <div 
          ref={lineRef}
          className="absolute top-4 bottom-4 left-8 sm:left-1/2 w-1 bg-gradient-to-b from-indigo-500 via-purple-500 to-transparent rounded-full sm:-translate-x-1/2 origin-top scale-y-0"
        />

        <div className="space-y-8 relative z-10">
          {ROADMAP.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            const isCompleted = item.status === 'completed';
            const isCurrent = item.status === 'current';
            
            return (
              <div key={item.day} className={`roadmap-item flex flex-col sm:flex-row items-start sm:items-center w-full ${isLeft ? 'sm:flex-row-reverse' : ''}`}>
                
                {/* Space for the other side (desktop) */}
                <div className="hidden sm:block sm:w-5/12" />

                {/* Node icon */}
                <div className="sm:w-2/12 flex sm:justify-center absolute sm:relative left-4 sm:left-0 -translate-x-3.5 sm:translate-x-0 mt-1 sm:mt-0">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center bg-[#0B0B0E] relative z-10 transition-colors duration-300 ${
                    isCompleted ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]' :
                    isCurrent ? 'border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]' :
                    'border-[#222228]'
                  }`}>
                    {isCompleted && <Check className="w-4 h-4 text-emerald-400" />}
                    {isCurrent && <Clock className="w-4 h-4 text-indigo-400" />}
                    {!isCompleted && !isCurrent && <Lock className="w-3 h-3 text-[#475569]" />}
                  </div>
                </div>

                {/* Content Card */}
                <div className={`sm:w-5/12 w-full pl-12 sm:pl-0 ${isLeft ? 'sm:text-right sm:pr-8' : 'sm:text-left sm:pl-8'}`}>
                  <div className={`p-5 rounded-2xl border transition-colors ${
                    isCurrent 
                      ? 'bg-indigo-950/20 border-indigo-500/30' 
                      : 'bg-[#0B0B0E] border-[#222228]'
                  }`}>
                    <span className={`text-[10px] font-mono font-bold uppercase mb-1 block ${
                      isCompleted ? 'text-emerald-400' :
                      isCurrent ? 'text-indigo-400' :
                      'text-[#636375]'
                    }`}>
                      Day {item.day}
                    </span>
                    <h4 className={`text-base font-bold ${!isCompleted && !isCurrent ? 'text-[#8E8EA0]' : 'text-white'}`}>
                      {item.title}
                    </h4>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
