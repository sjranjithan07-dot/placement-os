import React, { useState } from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import ScoreCard from '../ui/ScoreCard';
import SkillLevel from '../ui/SkillLevel';
import EvidenceBreakdown from '../ui/EvidenceBreakdown';
import ProgressBar from '../ui/ProgressBar';
import { MOCK_SKILL_PROFILE } from '../../data/skillData';
import { SkillProfileItem } from '../../types/skills';
import { Code2, Brain, Video, FileText, Cpu, Zap, CheckCircle2, ChevronRight, Info } from 'lucide-react';

const SKILL_ICONS: Record<string, React.ReactNode> = {
  tech_skills: <Cpu className="w-5 h-5 text-primary-400" />,
  problem_solving: <Brain className="w-5 h-5 text-purple-400" />,
  coding: <Code2 className="w-5 h-5 text-blue-400" />,
  aptitude: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
  communication: <Video className="w-5 h-5 text-amber-400" />,
  interview: <Zap className="w-5 h-5 text-orange-400" />,
  resume: <FileText className="w-5 h-5 text-teal-400" />,
};

export interface SkillProfileProps {
  className?: string;
}

export const SkillProfile: React.FC<SkillProfileProps> = ({ className = '' }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeEvidenceModal, setActiveEvidenceModal] = useState<SkillProfileItem | null>(null);

  const categories = ['All', 'Technical', 'Analytical', 'Communication', 'Asset'];

  const filteredSkills = MOCK_SKILL_PROFILE.filter(
    (s) => selectedCategory === 'All' || s.category === selectedCategory
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Category filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Skill Categories">
        {categories.map((cat) => (
          <button
            key={cat}
            role="tab"
            aria-selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-primary-600 text-white font-semibold'
                : 'bg-[#14141D] text-[#8E8EA0] hover:text-white hover:bg-[#1C1C26]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Skill ScoreCards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSkills.map((skill) => (
          <ScoreCard
            key={skill.id}
            title={skill.name}
            score={skill.score}
            level={skill.level}
            benchmarkScore={skill.benchmarkScore}
            category={skill.category}
            evidence={skill.evidence}
            recommendation={skill.recommendation}
            icon={SKILL_ICONS[skill.id]}
          />
        ))}
      </div>
    </div>
  );
};

export default SkillProfile;
