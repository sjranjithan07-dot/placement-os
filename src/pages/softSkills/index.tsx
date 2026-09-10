import React, { useState } from 'react';
import {
  Smile,
  Sparkles,
  TrendingUp,
  Award,
  Mic,
  Eye,
  Users,
  Briefcase,
  Play,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import { MOCK_SOFT_SKILLS_RADAR, MOCK_SOFT_SKILL_DETAILS } from '../../data/interview';

const RADAR_SKILLS_DATA = MOCK_SOFT_SKILLS_RADAR;
const SKILL_DETAILS = MOCK_SOFT_SKILL_DETAILS;

const WEEKLY_PROGRESS_DATA = [
  { week: 'Wk 1', overall: 63, communication: 58, confidence: 64, leadership: 50 },
  { week: 'Wk 2', overall: 67, communication: 62, confidence: 68, leadership: 54 },
  { week: 'Wk 3', overall: 71, communication: 66, confidence: 72, leadership: 59 },
  { week: 'Wk 4', overall: 75, communication: 70, confidence: 76, leadership: 63 },
  { week: 'Wk 5', overall: 79, communication: 74, confidence: 80, leadership: 67 },
  { week: 'Wk 6', overall: 82.8, communication: 78, confidence: 84, leadership: 72 },
];

export const SoftSkillsPage: React.FC = () => {
  const [activeDrillModal, setActiveDrillModal] = useState<any | null>(null);
  const [isDrillActive, setIsDrillActive] = useState(false);
  const [drillProgress, setDrillProgress] = useState(0);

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
              <h1 className="text-2xl font-bold text-white tracking-tight">Soft Skills & Behavioral Mastery</h1>
              <Badge variant="ai" size="sm" dot>
                Audio & Gesture Telemetry
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Holistic behavioral readiness index measuring speech metrics, leadership presence, and interview communication.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-[#14141D] border border-[#242432] text-xs text-[#8E8EA0] flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Composite Index: <strong className="text-emerald-400 font-mono">82.8 / 100</strong></span>
          </div>
        </div>
      </div>

      {/* Primary Analytics Row: Radar Chart + Progress Over Time Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart Card */}
        <div className="lg:col-span-6 p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex flex-col justify-between min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
            <div>
              <h3 className="text-base font-bold text-white">5-Point Soft Skill Radar</h3>
              <p className="text-xs text-[#8E8EA0] mt-0.5">Current performance compared with Week 1 baseline</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-primary-400">
                <span className="w-2 h-2 rounded-full bg-primary-500" />
                Current (82.8)
              </span>
              <span className="flex items-center gap-1.5 text-[#636375]">
                <span className="w-2 h-2 rounded-full bg-[#404052]" />
                Baseline (61.8)
              </span>
            </div>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={RADAR_SKILLS_DATA}>
                <PolarGrid stroke="#22222E" />
                <PolarAngleAxis dataKey="subject" stroke="#8E8EA0" tick={{ fill: '#A0A0B4', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#1E1E28" tick={{ fill: '#636375', fontSize: 9 }} />
                <Radar name="Baseline" dataKey="baseline" stroke="#404052" fill="#404052" fillOpacity={0.15} />
                <Radar name="Current" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.4} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111118',
                    borderColor: '#262638',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-3 border-t border-[#1E1E28] text-center">
            {RADAR_SKILLS_DATA.map((s) => (
              <div key={s.subject} className="p-1.5 rounded bg-[#13131A]">
                <span className="text-[10px] text-[#8E8EA0] block truncate">{s.subject}</span>
                <span className="text-xs font-bold text-white font-mono">{s.score}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Over Time Chart */}
        <div className="lg:col-span-6 p-4 sm:p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-white">Soft Skills Trajectory Over Time</h3>
              <p className="text-xs text-[#8E8EA0] mt-0.5">Weekly progression through behavioral coaching</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-semibold">+19.8% Growth</span>
          </div>

          <div className="w-full min-w-0 h-64 sm:h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_PROGRESS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="softAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E1E28" />
                <XAxis dataKey="week" stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
                <YAxis domain={[40, 100]} stroke="#636375" tick={{ fill: '#8E8EA0', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111118',
                    borderColor: '#262638',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="overall"
                  name="Composite Score"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#softAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#1E1E28] text-center font-mono">
            <div className="p-2 rounded bg-[#12121A] border border-[#1E1E28]">
              <span className="text-[10px] text-[#8E8EA0] block uppercase">Speech Rate</span>
              <span className="text-xs font-bold text-emerald-400">138 WPM (Optimal)</span>
            </div>
            <div className="p-2 rounded bg-[#12121A] border border-[#1E1E28]">
              <span className="text-[10px] text-[#8E8EA0] block uppercase">Filler Words</span>
              <span className="text-xs font-bold text-emerald-400">1.8% (Target &lt; 3%)</span>
            </div>
            <div className="p-2 rounded bg-[#12121A] border border-[#1E1E28]">
              <span className="text-[10px] text-[#8E8EA0] block uppercase">Posture / Eye-Contact</span>
              <span className="text-xs font-bold text-primary-400">86% Engagement</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Core Skill Breakdown Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-white">Competency Breakdown & Micro-Drills</h2>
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
                {isDrillActive
                  ? 'Analyzing vocal inflection, pauses, and clarity...'
                  : 'Click Start to begin speech evaluation.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveDrillModal(null)}>
                Cancel
              </Button>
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
