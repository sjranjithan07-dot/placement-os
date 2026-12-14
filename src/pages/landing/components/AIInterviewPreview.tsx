import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Activity,
  Clock,
  BarChart2,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const AIInterviewPreview: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ai-interface-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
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
        <Badge variant="ai" size="sm">MOCK INTERVIEWER</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Conversational behavioral & technical evaluation.
        </h2>
      </div>

      <div className="ai-interface-card max-w-5xl mx-auto rounded-2xl bg-[#0B0B0E] border border-[#222228] shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left: AI Avatar / Visualization */}
        <div className="w-full md:w-5/12 bg-gradient-to-br from-[#12121A] to-[#0A0A0E] border-b md:border-b-0 md:border-r border-[#1C1C24] p-8 flex flex-col items-center justify-center relative overflow-hidden min-h-[300px]">
          {/* Abstract AI Visual */}
          <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-indigo-500/30 animate-[spin_10s_linear_infinite]" />
            <div className="absolute inset-4 rounded-full border border-purple-500/30 animate-[spin_15s_linear_infinite_reverse]" />
            <div className="absolute inset-8 rounded-full border border-pink-500/30 animate-[spin_8s_linear_infinite]" />
            
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full blur-md opacity-80 animate-pulse" />
            <div className="absolute w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <Activity className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400">Listening...</span>
            </div>
          </div>
        </div>

        {/* Right: Interview Panel */}
        <div className="w-full md:w-7/12 p-8 flex flex-col bg-[#08080C] relative">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#1C1C24]">
            <div>
              <span className="text-xs font-mono text-[#8E8EA0]">Current Question</span>
              <h3 className="text-lg font-bold text-white mt-1">"Tell me about a time you solved a complex technical problem."</h3>
            </div>
            <div className="flex items-center gap-2 text-[#8E8EA0] bg-[#121218] px-3 py-1.5 rounded-lg border border-[#1C1C24]">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-mono">01:45</span>
            </div>
          </div>

          {/* Speech to text preview */}
          <div className="flex-1 space-y-4 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-[#16161B] border border-[#222228] flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">You</span>
              </div>
              <div className="bg-[#121218] border border-[#1C1C24] p-4 rounded-2xl rounded-tl-sm text-sm text-[#8E8EA0] leading-relaxed">
                In my last internship, we faced a severe performance bottleneck in our data pipeline. The queries were taking over 45 seconds to execute. I realized we were doing full table scans instead of...
                <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-1 animate-pulse align-middle" />
              </div>
            </div>
          </div>

          {/* Simulated Analysis Results overlay */}
          <div className="mt-auto pt-6 border-t border-[#1C1C24]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-[#636375] uppercase flex items-center gap-2">
                <BarChart2 className="w-4 h-4" /> Real-time Speech Diagnostics
              </span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Communication', score: 88, color: 'text-indigo-400' },
                { label: 'Confidence', score: 84, color: 'text-emerald-400' },
                { label: 'Structure', score: 86, color: 'text-purple-400' },
                { label: 'Filler Words', score: 2, color: 'text-amber-400', isCount: true }
              ].map((stat, i) => (
                <div key={i} className="bg-[#121218] p-3 rounded-xl border border-[#1C1C24]">
                  <div className="text-[10px] text-[#8E8EA0] mb-1 truncate">{stat.label}</div>
                  <div className={`text-xl font-black font-mono ${stat.color}`}>
                    {stat.score}{!stat.isCount && '%'}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[9px] text-[#475569] mt-3 italic text-center">
              *Sample metrics for demonstration purposes only. Not a definitive psychological or medical evaluation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
