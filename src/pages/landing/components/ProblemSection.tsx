import React, { useEffect, useRef } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import {
  Icon,
  Search,
  Users,
  Map,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PROBLEMS = [
  {
    num: '01',
    title: 'Resume Blind Spots',
    description: 'Students often don’t know which skills their resume is actually missing.',
    icon: Search,
    color: 'text-purple-400',
    bg: 'bg-purple-950/30 border-purple-800/30'
  },
  {
    num: '02',
    title: 'Generic Preparation',
    description: 'Most preparation platforms treat every student and every company the same.',
    icon: Users,
    color: 'text-primary-400',
    bg: 'bg-primary-950/30 border-primary-800/30'
  },
  {
    num: '03',
    title: 'No Clear Roadmap',
    description: 'Students practice randomly without knowing what to prioritize next.',
    icon: Map,
    color: 'text-emerald-400',
    bg: 'bg-emerald-950/30 border-emerald-800/30'
  }
];

export const ProblemSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.problem-card',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-[#222228]/50">
      <div className="flex flex-col items-center text-center space-y-4 mb-16">
        <Badge variant="ai" size="sm">THE PROBLEM</Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Placement preparation is fragmented.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PROBLEMS.map((problem, idx) => {
          const Icon = problem.icon;
          return (
            <Card key={idx} variant="default" className="problem-card p-8 space-y-6 bg-[#08080C] hover:bg-[#0A0A0E] transition-colors duration-300">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black font-mono text-[#1F1F28]">{problem.num}</span>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${problem.bg} ${problem.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-white tracking-tight">{problem.title}</h3>
                <p className="text-sm text-[#8E8EA0] leading-relaxed">
                  {problem.description}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
