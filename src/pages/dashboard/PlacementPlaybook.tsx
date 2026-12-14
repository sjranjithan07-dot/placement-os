import React, { useState } from 'react';
import {
  BookOpen,
  AlertCircle,
  Users,
  Code,
  Building,
  Star,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

export const PlacementPlaybook: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  const rounds = [
    {
      title: 'Aggregate / CGPA Cutoff',
      icon: <AlertCircle className="w-5 h-5 text-rose-400" />,
      color: 'bg-rose-500/10 border-rose-500/20',
      description: 'The paper actually decides the future for many. Companies set strict cutoffs (often 6.0 or 7.0+). Even if you are a master coder, missing the cutoff means you cannot sit for placements. Your academic score is the very first filter.'
    },
    {
      title: 'Online Rounds (OA)',
      icon: <Code className="w-5 h-5 text-blue-400" />,
      color: 'bg-blue-500/10 border-blue-500/20',
      description: 'The ultimate filter. Contains Aptitude/Logical Reasoning, Academic MCQs (OS, DBMS, CN), and 2-4 competitive coding problems. You must write optimal code (low time complexity) to clear this.'
    },
    {
      title: 'Group Discussion (GD)',
      icon: <Users className="w-5 h-5 text-purple-400" />,
      color: 'bg-purple-500/10 border-purple-500/20',
      description: 'Two types of topics: "For & Against" (e.g., AI: Boon or Bane) and "Abstract" (e.g., "Wheel"). There is no wrong answer; they assess how you structure thoughts and communicate within a team.'
    },
    {
      title: 'Technical Interviews (TR1 & TR2)',
      icon: <Code className="w-5 h-5 text-emerald-400" />,
      color: 'bg-emerald-500/10 border-emerald-500/20',
      description: 'Driven heavily by your resume. Focuses on OS, DBMS, CN, and live coding. If there is a TR2, it will dive deep into your projects, your exact role, and how you overcame challenges.'
    },
    {
      title: 'Managerial Round',
      icon: <Building className="w-5 h-5 text-amber-400" />,
      color: 'bg-amber-500/10 border-amber-500/20',
      description: 'Assesses work-life balance and maturity. Expect scenarios like: "Out of 4 members in your project team, one person is not working but will get equal credit. How do you tackle this?" Answer to industry standards, not as a student friend.'
    },
    {
      title: 'HR Round (The Trap)',
      icon: <Star className="w-5 h-5 text-cyan-400" />,
      color: 'bg-cyan-500/10 border-cyan-500/20',
      description: 'Tests your strengths and weaknesses. Beware the "Higher Education" trap. If you say you want to pursue a Master\'s soon, companies will reject you because they want long-term employees. Always say you have no immediate plans for higher studies.'
    }
  ];

  if (!expanded) {
    return (
      <Card variant="subtle" className="cursor-pointer" onClick={() => setExpanded(true)}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-white font-semibold">The Placement Playbook</h3>
                <Badge variant="ai" size="sm">Coordinator Insights</Badge>
              </div>
              <p className="text-sm text-[#8E8EA0] mt-0.5">Company-specific placement intelligence based on publicly available recruitment patterns, role requirements, and preparation resources.</p>
            </div>
          </div>
          <ChevronDown className="w-5 h-5 text-[#8E8EA0]" />
        </div>
      </Card>
    );
  }

  return (
    <Card variant="subtle" className="overflow-hidden border-primary-500/20">
      <div 
        className="flex items-center justify-between p-5 border-b border-[#2A2A3E] cursor-pointer bg-primary-500/5"
        onClick={() => setExpanded(false)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="text-white font-bold text-lg">The Master Placement Playbook</h3>
        </div>
        <ChevronUp className="w-5 h-5 text-[#8E8EA0]" />
      </div>

      <div className="p-5">
        <p className="text-sm text-[#8E8EA0] mb-6 leading-relaxed">
          One of the main reasons students fail is because they don't know what they are going to face. 
          Compiled from real Placement Coordinators, here is exactly how companies conduct rounds and what they expect.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rounds.map((round, idx) => (
            <div key={idx} className={`p-4 rounded-xl border ${round.color} bg-[#0D0D14]`}>
              <div className="flex items-center gap-3 mb-2">
                {round.icon}
                <h4 className="text-white font-semibold text-sm">{round.title}</h4>
              </div>
              <p className="text-xs text-[#8E8EA0] leading-relaxed">
                {round.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 rounded-xl bg-[#161622] border border-[#2A2A3E] text-center">
          <p className="text-sm font-mono text-primary-400 italic">"Easy Sails Never Made a Good Sailor"</p>
        </div>
      </div>
    </Card>
  );
};
