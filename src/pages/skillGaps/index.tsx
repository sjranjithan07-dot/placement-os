import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Target,
  CheckCircle2,
  Zap,
  Info,
  Layers,
  ChevronRight,
  Filter,
  Sparkles,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import SkillGapCard from '../../components/ui/SkillGapCard';
import SkillProfile from '../../components/skills/SkillProfile';
import { MOCK_TOP_SKILL_GAPS } from '../../data/skillData';
import { useUserStore } from '../../store/userStore';

export const SkillGapAnalysisPage: React.FC = () => {
  const { targetRole, profile } = useUserStore();
  const [activeTab, setActiveTab] = useState<'gaps' | 'profile'>('gaps');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');

  const hasData =
    profile.scores.readiness > 0 ||
    profile.scores.aptitudeScore > 0 ||
    profile.scores.codingScore > 0 ||
    profile.scores.interviewScore > 0;

  const filteredGaps = hasData
    ? MOCK_TOP_SKILL_GAPS.filter((g) => selectedPriority === 'All' || g.priority === selectedPriority)
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-red-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Skill Gap Analysis</h1>
              {hasData && (
                <Badge variant="warning" size="sm" dot>
                  {MOCK_TOP_SKILL_GAPS.length} Priority Gaps
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Objective comparison between your verified assessment performance and Tier-1 {targetRole || 'Full Stack Developer'} hiring benchmarks.
            </p>
          </div>
        </div>

        {hasData && (
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-[#14141D] border border-[#242432] text-xs text-[#8E8EA0] flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Target Benchmark: <strong className="text-white font-mono">80% Avg</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {!hasData ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="text-lg font-bold text-white">No Skill Gaps Identified Yet</h2>
          <p className="text-sm text-[#8E8EA0] max-w-md leading-relaxed">
            Take a diagnostic assessment to reveal your technical and behavioral blind spots.
          </p>
          <Link to="/app/assessment">
            <Button variant="primary" size="md" leftIcon={<Zap className="w-4 h-4" />}>
              Start Assessment
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {/* View Switcher Tabs: Top Skill Gaps vs Complete Skill Profile */}
          <div className="flex items-center justify-between border-b border-[#1E1E28] pb-3 flex-wrap gap-4">
            <div className="flex items-center gap-2" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'gaps'}
            onClick={() => setActiveTab('gaps')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'gaps'
                ? 'bg-primary-600 text-white shadow-glow-primary'
                : 'bg-[#121218] text-[#8E8EA0] hover:text-white'
            }`}
          >
            Top Identified Skill Gaps ({MOCK_TOP_SKILL_GAPS.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-primary-600 text-white shadow-glow-primary'
                : 'bg-[#121218] text-[#8E8EA0] hover:text-white'
            }`}
          >
            Complete 7-Axis Skill Profile
          </button>
        </div>

        {activeTab === 'gaps' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#636375] font-mono">Filter Priority:</span>
            {['All', 'High', 'Medium'].map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPriority(p)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                  selectedPriority === p
                    ? 'bg-[#1C1C28] text-white font-bold border border-[#2F2F40]'
                    : 'text-[#8E8EA0] hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB CONTENT 1: TOP SKILL GAPS */}
      {activeTab === 'gaps' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {filteredGaps.map((gap, index) => (
              <SkillGapCard key={gap.id} gap={gap} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: COMPLETE SKILL PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0F0F16] border border-[#222232] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Central Candidate Skill Profile</h3>
              <p className="text-xs text-[#8E8EA0]">
                All 7 core domains audited during assessment diagnostics. Click "View evidence" on any card for detailed scoring criteria.
              </p>
            </div>
          </div>

          <SkillProfile />
        </div>
      )}
      </>
      )}
    </div>
  );
};

export default SkillGapAnalysisPage;
