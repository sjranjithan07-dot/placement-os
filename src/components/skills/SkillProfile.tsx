import React, { useEffect, useState } from 'react';
import ScoreCard from '../ui/ScoreCard';
import { EvidenceItem, QualitativeLevel } from '../../types/skills';
import api from '../../services/api';
import { Code2, Brain, Video, FileText, Cpu, Zap, CheckCircle2 } from 'lucide-react';

const SKILL_ICONS: Record<string, React.ReactNode> = {
  tech_skills: <Cpu className="w-5 h-5 text-primary-400" />,
  problem_solving: <Brain className="w-5 h-5 text-purple-400" />,
  coding: <Code2 className="w-5 h-5 text-blue-400" />,
  aptitude: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
  communication: <Video className="w-5 h-5 text-amber-400" />,
  interview: <Zap className="w-5 h-5 text-orange-400" />,
  resume: <FileText className="w-5 h-5 text-teal-400" />,
};

interface ApiSkillProfileItem {
  id: string;
  name: string;
  score: number;
  level: string;
  benchmarkScore: number;
  category: string;
  evidence: (string | EvidenceItem)[];
  recommendation: string;
}

const toLevel = (score: number): QualitativeLevel => {
  if (score >= 85) return 'Strong';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Developing';
  return 'Needs Improvement';
};

const toEvidence = (items: (string | EvidenceItem)[] = []): EvidenceItem[] =>
  items.map((e) => (typeof e === 'string' ? { label: e, status: 'moderate', detail: '' } : e));

export interface SkillProfileProps {
  className?: string;
}

export const SkillProfile: React.FC<SkillProfileProps> = ({ className = '' }) => {
  const [skills, setSkills] = useState<ApiSkillProfileItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<ApiSkillProfileItem[]>('/api/skills/profile')
      .then((res) => setSkills(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Could not load your skill profile. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category)))];
  const filteredSkills = skills.filter((s) => selectedCategory === 'All' || s.category === selectedCategory);

  if (loading) {
    return <p className={`text-xs text-[#8E8EA0] ${className}`}>Loading skill profile…</p>;
  }
  if (error) {
    return <p className={`text-xs text-rose-400 ${className}`}>{error}</p>;
  }
  if (skills.length === 0) {
    return (
      <p className={`text-xs text-[#8E8EA0] ${className}`}>
        No skill data yet. Complete an assessment round to build your skill profile.
      </p>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSkills.map((skill) => (
          <ScoreCard
            key={skill.id}
            title={skill.name}
            score={skill.score}
            level={toLevel(skill.score)}
            benchmarkScore={skill.benchmarkScore}
            category={skill.category}
            evidence={toEvidence(skill.evidence)}
            recommendation={skill.recommendation}
            icon={SKILL_ICONS[skill.id]}
          />
        ))}
      </div>
    </div>
  );
};

export default SkillProfile;
