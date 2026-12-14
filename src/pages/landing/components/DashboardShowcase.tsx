import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Search,
  Bell,
  Sparkles,
  Icon,
  LayoutDashboard,
  Compass,
  Building2,
  Terminal,
  Bot,
  Map,
  History,
  User,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SIDEBAR_NAV = [
  { icon: LayoutDashboard, label: 'Overview', active: true },
  { icon: Compass, label: 'Preparation', active: false },
  { icon: Building2, label: 'Companies', active: false },
  { icon: Terminal, label: 'Coding', active: false },
  { icon: Bot, label: 'AI Interview', active: false },
  { icon: Map, label: 'Roadmap', active: false },
  { icon: History, label: 'History', active: false },
  { icon: User, label: 'Profile', active: false },
];

export const DashboardShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dashboard-mockup',
        { opacity: 0, scale: 0.95, y: 50 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.2,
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
        <Badge variant="ai" size="sm">UNIFIED WORKSPACE</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Everything you need in one powerful operating system.
        </h2>
      </div>

      <div className="dashboard-mockup relative w-full rounded-2xl bg-[#050507] border border-[#222228] shadow-2xl overflow-hidden flex h-[600px]">
        {/* Glow behind dashboard */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Top Navbar highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

        {/* Sidebar */}
        <div className="hidden md:flex flex-col w-64 border-r border-[#1C1C24] bg-[#08080C] p-4">
          <div className="flex items-center gap-2.5 px-2 mb-8 mt-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white">
              OS
            </div>
            <span className="font-bold text-white text-sm tracking-wide">PlacementOS</span>
          </div>

          <div className="space-y-1 flex-1">
            {SIDEBAR_NAV.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div 
                  key={idx}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-default transition-colors ${
                    item.active 
                      ? 'bg-indigo-500/10 text-indigo-400' 
                      : 'text-[#8E8EA0] hover:text-white hover:bg-[#121218]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </div>
              );
            })}
          </div>

          <div className="mt-auto p-4 bg-[#121218] rounded-xl border border-[#1C1C24]">
            <div className="text-xs font-mono text-emerald-400 mb-2">FULL PLATFORM ACCESS</div>
            <div className="w-full h-1.5 bg-[#1C1C24] rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-full" />
            </div>
            <div className="text-[10px] text-[#8E8EA0] mt-2">All features unlocked</div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0A0A0E] relative z-10">
          
          {/* Topbar */}
          <div className="h-16 border-b border-[#1C1C24] flex items-center justify-between px-8 bg-[#0A0A0E]/80 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[#8E8EA0] bg-[#121218] px-3 py-1.5 rounded-lg border border-[#1C1C24] w-64 hidden sm:flex">
              <Search className="w-4 h-4" />
              <span className="text-xs">Search companies, problems...</span>
            </div>
            <div className="flex items-center gap-4 ml-auto">
              <div className="relative">
                <Bell className="w-5 h-5 text-[#8E8EA0]" />
                <div className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0A0A0E]" />
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 border-2 border-[#222228]" />
            </div>
          </div>

          {/* Dashboard Body */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            
            {/* Greeting */}
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Good morning, Candidate.</h1>
              <p className="text-sm text-[#8E8EA0]">Here is your placement readiness overview for today.</p>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#12121A] border border-[#222228] p-5 rounded-xl">
                <div className="text-xs font-mono text-[#8E8EA0] mb-2">READINESS SCORE</div>
                <div className="text-3xl font-black text-white">87%</div>
                <div className="text-xs text-emerald-400 mt-2 font-medium">+14% vs last week</div>
              </div>
              
              <div className="bg-[#12121A] border border-[#222228] p-5 rounded-xl">
                <div className="text-xs font-mono text-[#8E8EA0] mb-2">UPCOMING ASSESSMENT</div>
                <div className="text-base font-bold text-white leading-tight">Amazon SDE Coding Round</div>
                <div className="text-xs text-indigo-400 mt-2 font-medium">In 3 days • Tier 1</div>
              </div>
              
              <div className="bg-[#12121A] border border-[#222228] p-5 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-[#8E8EA0] mb-2">PROBLEMS SOLVED</div>
                  <div className="text-3xl font-black text-white">124</div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 border-r-indigo-500 rotate-12" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Skill Gaps */}
              <div className="bg-[#12121A] border border-[#222228] p-6 rounded-xl">
                <h3 className="text-sm font-bold text-white mb-4">Identified Skill Gaps</h3>
                <div className="space-y-3">
                  {['Dynamic Programming', 'SQL Optimization', 'Behavioral Storytelling'].map((gap, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0E] border border-[#1C1C24]">
                      <span className="text-sm text-[#8E8EA0]">{gap}</span>
                      <span className="text-xs font-mono text-rose-400">Needs Focus</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Next Action */}
              <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-500/30 p-6 rounded-xl flex flex-col">
                <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" /> AI Copilot Recommendation
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Complete 2 medium DSA problems</h3>
                <p className="text-sm text-indigo-200/70 mb-6 flex-1">
                  Based on your Amazon SDE target, strengthening your Dynamic Programming skills will yield the highest readiness increase (+4.2%).
                </p>
                <button className="w-fit px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-bold rounded-lg transition-colors">
                  Start Practice Session
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
