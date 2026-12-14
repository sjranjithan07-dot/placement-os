import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const AnalyticsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate progress bars on scroll
      gsap.fromTo(
        '.metric-bar-fill',
        { width: '0%' },
        {
          width: (idx, target) => target.dataset.width,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
          }
        }
      );

      // Fade up dashboard items
      gsap.fromTo(
        '.dash-item',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left Content */}
        <div className="space-y-6">
          <Badge variant="primary" size="sm">CONTINUOUS ANALYSIS</Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Know exactly where you stand.
          </h2>
          <p className="text-base text-[#8E8EA0] leading-relaxed max-w-md">
            PlacementOS continuously analyzes your preparation and turns performance data into actionable recommendations, ensuring you never practice blindly.
          </p>
        </div>

        {/* Right Dashboard Visualization */}
        <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#12121A] to-[#0B0B0E] border border-[#222228] p-6 shadow-2xl overflow-hidden">
          {/* Subtle top glow */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
          
          <div className="space-y-6">
            
            {/* Top Stat */}
            <div className="dash-item flex items-center justify-between p-5 rounded-xl bg-[#08080C] border border-[#16161B]">
              <div>
                <div className="text-xs font-mono text-[#8E8EA0] mb-1">PLACEMENT READINESS</div>
                <div className="text-4xl font-black text-white flex items-baseline gap-2">
                  87%
                  <span className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> +12%
                  </span>
                </div>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 border-r-indigo-500 rotate-45" />
            </div>

            {/* Metrics List */}
            <div className="dash-item space-y-4">
              {[
                { label: 'Technical Skills', val: 91, w: '91%', color: 'from-indigo-500 to-blue-500' },
                { label: 'Problem Solving', val: 84, w: '84%', color: 'from-purple-500 to-pink-500' },
                { label: 'Communication', val: 78, w: '78%', color: 'from-emerald-500 to-teal-500' },
                { label: 'Interview Confidence', val: 82, w: '82%', color: 'from-orange-400 to-amber-500' },
              ].map((m, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#8E8EA0]">{m.label}</span>
                    <span className="text-white">{m.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#16161B] rounded-full overflow-hidden">
                    <div 
                      className={`metric-bar-fill h-full rounded-full bg-gradient-to-r ${m.color}`}
                      data-width={m.w}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Recommendations */}
            <div className="dash-item p-4 rounded-xl border border-rose-500/20 bg-rose-500/5">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-3">
                <AlertTriangle className="w-4 h-4" /> 3 Priority Improvements
              </div>
              <ul className="space-y-2 text-sm text-[#8E8EA0]">
                <li className="flex gap-2"><span className="text-rose-500">•</span> Dynamic Programming</li>
                <li className="flex gap-2"><span className="text-rose-500">•</span> Behavioral storytelling</li>
                <li className="flex gap-2"><span className="text-rose-500">•</span> SQL optimization</li>
              </ul>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
