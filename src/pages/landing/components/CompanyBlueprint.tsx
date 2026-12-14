import React, { useState, useRef, useEffect } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import {
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BLUEPRINTS = [
  {
    name: 'Google',
    tier: 'Tier 1',
    rounds: ['Coding Assessment', 'Technical - DSA', 'System Design', 'Behavioral / Googleyness']
  },
  {
    name: 'Amazon',
    tier: 'Tier 1',
    rounds: ['Coding & CS Fundamentals', 'Technical - DSA', 'Leadership Principles', 'Bar Raiser']
  },
  {
    name: 'TCS',
    tier: 'Tier 3',
    rounds: ['Quantitative Aptitude', 'Coding Fundamentals', 'Technical Interview', 'HR Interview']
  },
  {
    name: 'Zoho',
    tier: 'Tier 2',
    rounds: ['C/C++ Programming', 'Advanced Coding', 'Application Development', 'Technical + HR']
  }
];

export const CompanyBlueprint: React.FC = () => {
  const [activeCompany, setActiveCompany] = useState(BLUEPRINTS[0]);
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fade in section
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
          }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  // Animate panel when active company changes
  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [activeCompany]);

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50">
      <div className="flex flex-col items-center text-center space-y-4 mb-16">
        <Badge variant="primary" size="sm">COMPANY TARGETING</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Every company has a different blueprint.
        </h2>
        <p className="text-sm text-[#8E8EA0] max-w-lg">
          These patterns are indicative models inspired by commonly reported recruitment formats. They are not guaranteed or official hiring processes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Side: Selectors */}
        <div className="lg:col-span-5 space-y-4">
          {BLUEPRINTS.map((bp) => {
            const isActive = activeCompany.name === bp.name;
            return (
              <button
                key={bp.name}
                onClick={() => setActiveCompany(bp)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-900/30 to-purple-900/20 border-indigo-500/50 shadow-glow-primary' 
                    : 'bg-[#0B0B0E] border-[#222228] hover:bg-[#121218] hover:border-indigo-500/30'
                }`}
              >
                <div>
                  <h3 className={`text-lg font-bold ${isActive ? 'text-white' : 'text-[#8E8EA0]'}`}>
                    {bp.name}
                  </h3>
                  <span className="text-xs font-mono text-[#636375] mt-1 block">
                    {bp.tier} Blueprint
                  </span>
                </div>
                <ChevronRight className={`w-5 h-5 transition-transform ${isActive ? 'text-indigo-400 translate-x-1' : 'text-[#475569] group-hover:translate-x-1'}`} />
              </button>
            );
          })}
        </div>

        {/* Right Side: Details Panel */}
        <div className="lg:col-span-7">
          <Card 
            ref={panelRef}
            variant="default" 
            className="p-8 bg-[#0B0B0E] border-[#222228] shadow-2xl relative overflow-hidden h-full min-h-[400px]"
          >
            {/* Ambient glow in panel */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#1C1C24]">
                <div>
                  <h3 className="text-2xl font-black text-white">{activeCompany.name}</h3>
                  <span className="text-sm text-indigo-400 font-mono mt-1 block">Recruitment Blueprint</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#16161B] border border-[#222228] flex items-center justify-center font-bold text-lg text-white">
                  {activeCompany.name[0]}
                </div>
              </div>

              <div className="space-y-6 flex-1">
                {activeCompany.rounds.map((round, idx) => (
                  <div key={idx} className="flex items-start gap-4 group">
                    <div className="mt-1 flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-[#16161B] border border-[#222228] flex items-center justify-center text-[10px] font-mono text-[#8E8EA0] group-hover:border-indigo-400 group-hover:text-indigo-400 transition-colors">
                        0{idx + 1}
                      </div>
                      {idx !== activeCompany.rounds.length - 1 && (
                        <div className="w-px h-8 bg-[#1C1C24] my-1 group-hover:bg-indigo-900/50 transition-colors" />
                      )}
                    </div>
                    <div className="flex-1 bg-[#121218] border border-[#1C1C24] p-4 rounded-xl group-hover:border-indigo-500/20 group-hover:bg-indigo-950/10 transition-colors">
                      <h4 className="text-sm font-bold text-white">{round}</h4>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[#1C1C24]">
                <button className="flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                  <ExternalLink className="w-4 h-4" /> Load Mock Assessment Pattern
                </button>
              </div>
            </div>
          </Card>
        </div>

      </div>
    </section>
  );
};
