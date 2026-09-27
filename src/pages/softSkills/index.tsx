import React, { useState } from 'react';
import {
  Smile,
  Sparkles,
  Award,
  Mic,
  Play,
  X,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import { MOCK_SOFT_SKILL_DETAILS } from '../../data/interview';
import { useUserStore } from '../../store/userStore';

const SKILL_DETAILS = MOCK_SOFT_SKILL_DETAILS;

export const SoftSkillsPage: React.FC = () => {
  const { profile } = useUserStore();
  const [activeDrillModal, setActiveDrillModal] = useState<any | null>(null);
  const [isDrillActive, setIsDrillActive] = useState(false);
  const [drillProgress, setDrillProgress] = useState(0);

  const softScore = profile.scores.softSkillsScore;
  const hasData = softScore > 0;

  const handleStartDrill = (skill: any) => {
    setActiveDrillModal(skill);
    setIsDrillActive(false);
    setDrillProgress(0);
  };

  const handleSimulateDrill = () => {
    setIsDrillActive(true);
    let curr = 0;
    const interval = setInterval(() => {
      curr += 20;
      setDrillProgress(curr);
      if (curr >= 100) {
        clearInterval(interval);
        setIsDrillActive(false);
      }
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/40 flex items-center justify-center text-pink-400 shrink-0">
            <Smile className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">Soft Skills &amp; Behavioral Mastery</h1>
              <Badge variant="ai" size="sm" dot>Audio &amp; Gesture Telemetry</Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Holistic behavioral readiness index measuring speech metrics, leadership presence, and interview communication.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-[#14141D] border border-[#242432] text-xs text-[#8E8EA0] flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>
              Composite Index:{' '}
              <strong className="text-emerald-400 font-mono">
                {hasData ? `${softScore} / 100` : 'Not yet assessed'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!hasData ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mx-auto">
            <Smile className="w-8 h-8 text-pink-400" />
          </div>
          <h2 className="text-lg font-bold text-white">No Soft Skills Data Yet</h2>
          <p className="text-sm text-[#8E8EA0] max-w-md leading-relaxed">
            Complete a mock interview session to get your communication, confidence, and leadership scores analysed by the AI.
          </p>
          <a href="/app/interview">
            <Button variant="primary" size="md" leftIcon={<Play className="w-4 h-4" />}>
              Start Mock Interview
            </Button>
          </a>
        </div>
      ) : (
        <>
          {/* 5 Core Skill Breakdown Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-white">Competency Breakdown &amp; Micro-Drills</h2>
              <span className="text-xs text-[#8E8EA0]">Click any drill to simulate targeted coaching</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SKILL_DETAILS.map((skill) => (
                <div
                  key={skill.name}
                  className="p-5 rounded-xl bg-[#0F0F14] border border-[#20202C] hover:border-[#2E2E3E] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-bold text-white">{skill.name}</h3>
                      <Badge variant={skill.level === 'Exceptional' ? 'success' : 'primary'} size="sm">
                        {skill.level}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#8E8EA0]">Mastery Score</span>
                      <span className="font-mono font-bold text-white">{skill.score}%</span>
                    </div>
                    <ProgressBar value={skill.score} variant="electric" size="sm" />

                    <p className="text-xs text-[#8E8EA0] mt-3 leading-relaxed">{skill.description}</p>

                    <div className="mt-3.5 space-y-1.5 text-[11px]">
                      <div className="p-2 rounded bg-[#0D1612] border border-[#183925] text-emerald-300">
                        <strong className="text-white block mb-0.5">Key Strength:</strong>
                        {skill.strength}
                      </div>
                      <div className="p-2 rounded bg-[#18140D] border border-[#3A2D15] text-amber-300">
                        <strong className="text-white block mb-0.5">Area to Polish:</strong>
                        {skill.opportunity}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1F1F2C]">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => handleStartDrill(skill)}
                      leftIcon={<Play className="w-3 h-3 text-primary-400" />}
                    >
                      {skill.exercise}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Drill Simulation Modal */}
      {activeDrillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-[#111118] border border-[#2E2E3E] p-4 sm:p-6 shadow-2xl relative max-h-[85dvh] overflow-y-auto">
            <button
              onClick={() => setActiveDrillModal(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#8E8EA0] hover:text-white hover:bg-[#1A1A24] touch-manipulation"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 text-primary-400 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{activeDrillModal.exercise}</h3>
                <span className="text-xs text-[#8E8EA0]">Competency: {activeDrillModal.name}</span>
              </div>
            </div>

            <p className="text-xs text-[#A0A0B8] mb-4 leading-relaxed">
              In this timed drill, the AI prompt engine will challenge you to articulate a solution within 90 seconds while monitoring filler words and vocal confidence.
            </p>

            <div className="p-4 rounded-xl bg-[#0A0A0F] border border-[#1E1E28] mb-4 space-y-3 text-center">
              <div className="text-2xl font-mono font-bold text-white">
                {isDrillActive ? `${drillProgress}% Complete` : '01:30 Ready'}
              </div>
              <ProgressBar value={drillProgress} variant="gradient" size="sm" />
              <p className="text-[11px] text-[#8E8EA0]">
                {isDrillActive ? 'Analyzing vocal inflection, pauses, and clarity...' : 'Click Start to begin speech evaluation.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveDrillModal(null)}>Cancel</Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSimulateDrill}
                disabled={isDrillActive}
                leftIcon={<Play className="w-3.5 h-3.5" />}
              >
                {isDrillActive ? 'Drill in Progress...' : 'Start 90s Drill'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoftSkillsPage;
