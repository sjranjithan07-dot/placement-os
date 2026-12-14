import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import {
  Terminal,
  Play,
  CheckCircle2,
  CircleDashed,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const CodingWorkspace: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.workspace-mockup',
        { opacity: 0, scale: 0.95, y: 30 },
        {
          opacity: 1,
          scale: 1,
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
        <Badge variant="ai" size="sm">MONACO ENVIRONMENT</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl">
          Practice realistic coding assessments with timed evaluation.
        </h2>
      </div>

      <div className="workspace-mockup relative w-full rounded-2xl bg-[#08080C] border border-[#222228] shadow-2xl overflow-hidden flex flex-col lg:flex-row h-[500px]">
        
        {/* Subtle ambient glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10" />

        {/* Left: Problem Statement */}
        <div className="w-full lg:w-1/4 border-b lg:border-b-0 lg:border-r border-[#1C1C24] p-5 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono text-[#8E8EA0] uppercase">Problem 01</span>
            <Badge variant="success" size="sm">Easy</Badge>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Two Sum</h3>
          <p className="text-sm text-[#8E8EA0] leading-relaxed mb-4">
            Given an array of integers <code className="text-indigo-300 bg-indigo-500/10 px-1 rounded">nums</code> and an integer <code className="text-indigo-300 bg-indigo-500/10 px-1 rounded">target</code>, return indices of the two numbers such that they add up to target.
          </p>
          <div className="mt-auto pt-4 border-t border-[#1C1C24]">
            <span className="text-xs text-[#636375] font-mono">Time limit: 20 mins</span>
          </div>
        </div>

        {/* Middle: Code Editor */}
        <div className="w-full lg:w-1/2 flex flex-col h-full bg-[#0A0A0E]">
          <div className="h-12 border-b border-[#1C1C24] flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#8E8EA0]" />
              <span className="text-xs font-mono text-[#8E8EA0]">solution.cpp</span>
            </div>
            <select className="bg-[#16161B] border border-[#222228] text-xs text-white px-2 py-1 rounded">
              <option>C++ (GCC 9.2.0)</option>
            </select>
          </div>
          <div className="flex-1 p-4 font-mono text-sm leading-relaxed overflow-y-auto">
            <div className="text-indigo-400">class <span className="text-yellow-200">Solution</span> {'{'}</div>
            <div className="text-indigo-400 pl-4">public:</div>
            <div className="pl-8">
              <span className="text-emerald-400">vector</span>{'<int> '} 
              <span className="text-blue-400">twoSum</span>
              (vector{'<int>'}& nums, <span className="text-emerald-400">int</span> target) {'{'}
            </div>
            <div className="pl-12 text-[#636375] italic">// Write your code here</div>
            <div className="pl-12 mt-2">
              unordered_map{'<int, int>'} m;
            </div>
            <div className="pl-12">
              <span className="text-purple-400">for</span> (<span className="text-emerald-400">int</span> i = <span className="text-orange-400">0</span>; i {'<'} nums.size(); i++) {'{'}
            </div>
            <div className="pl-16">
              <span className="text-emerald-400">int</span> comp = target - nums[i];
            </div>
            <div className="pl-16">
              <span className="text-purple-400">if</span> (m.count(comp)) {'{'}
            </div>
            <div className="pl-20">
              <span className="text-purple-400">return</span> {'{'}m[comp], i{'}'};
            </div>
            <div className="pl-16">{'}'}</div>
            <div className="pl-16">m[nums[i]] = i;</div>
            <div className="pl-12">{'}'}</div>
            <div className="pl-12 text-purple-400">return <span className="text-white">{'{'}</span><span className="text-white">{'}'}</span>;</div>
            <div className="pl-8">{'}'}</div>
            <div className="text-indigo-400">{'}'};</div>
          </div>
        </div>

        {/* Right: Test Cases */}
        <div className="w-full lg:w-1/4 border-t lg:border-t-0 lg:border-l border-[#1C1C24] flex flex-col h-full bg-[#08080C]">
          <div className="h-12 border-b border-[#1C1C24] flex items-center px-4">
            <span className="text-xs font-mono text-white">Test Results</span>
          </div>
          
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Passed
            </div>
            <div className="text-xs font-mono text-[#8E8EA0]">8 / 8 Test Cases Passed</div>
            
            <div className="space-y-2 mt-4">
              {[1, 2, 3].map((tc) => (
                <div key={tc} className="flex items-center justify-between p-2 rounded bg-[#121218] border border-[#1C1C24]">
                  <span className="text-xs text-[#8E8EA0]">Test Case {tc}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
              ))}
              <div className="flex items-center justify-between p-2 rounded bg-[#121218] border border-[#1C1C24] opacity-50">
                <span className="text-xs text-[#8E8EA0]">Hidden Cases (5)</span>
                <CircleDashed className="w-4 h-4 text-[#636375]" />
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-[#1C1C24] flex gap-3">
            <button className="flex-1 py-2 rounded bg-[#16161B] border border-[#222228] text-white text-xs font-bold hover:bg-[#1C1C24] transition-colors flex items-center justify-center gap-2">
              <Play className="w-3 h-3" /> Run
            </button>
            <button className="flex-1 py-2 rounded bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors shadow-glow-primary">
              Submit
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
