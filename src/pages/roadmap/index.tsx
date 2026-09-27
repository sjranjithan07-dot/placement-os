import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Sparkles,
  Check,
  Play,
  Calendar,
  Layers,
  Zap,
  Target,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import RoadmapCard from '../../components/ui/RoadmapCard';
import { DailyPlanItem, roadmapService, StructuredRoadmapPlan } from '../../services/roadmapService';
import { useUserStore } from '../../store/userStore';

export const RoadmapPage: React.FC = () => {
  const navigate = useNavigate();
  const { targetRole, profile } = useUserStore();
  const [selectedDuration, setSelectedDuration] = useState<7 | 14 | 30>(7);
  const [planDays, setPlanDays] = useState<Record<number, DailyPlanItem[]>>({});

  // Initialize or fetch plan state
  const [plans, setPlans] = useState<Record<number, StructuredRoadmapPlan>>({});

  React.useEffect(() => {
    roadmapService.getPlan(selectedDuration).then((plan) => {
      setPlans((prev) => ({ ...prev, [selectedDuration]: plan }));
    });
  }, [selectedDuration]);

  const currentPlan = plans[selectedDuration] || {
    durationDays: selectedDuration,
    title: `${selectedDuration}-Day Structured Preparation Plan`,
    focusArea: 'Data Structures Edge Cases & STAR Behavioral Mastery',
    completedDays: selectedDuration === 7 ? 2 : selectedDuration === 14 ? 5 : 14,
    totalDays: selectedDuration,
    days: [],
  };

  const handleToggleDay = (dayNumber: number) => {
    setPlans((prev) => {
      const active = prev[selectedDuration];
      if (!active) return prev;

      const updatedDays = active.days.map((d) => {
        if (d.dayNumber !== dayNumber || d.status === 'locked') return d;
        return {
          ...d,
          status: (d.status === 'completed' ? 'active' : 'completed') as 'completed' | 'active',
        };
      });

      const completedCount = updatedDays.filter((d) => d.status === 'completed').length;

      return {
        ...prev,
        [selectedDuration]: {
          ...active,
          completedDays: completedCount,
          days: updatedDays,
        },
      };
    });
  };

  const progressPercent = Math.round((currentPlan.completedDays / currentPlan.totalDays) * 100);

  const hasData =
    profile.scores.readiness > 0 ||
    profile.scores.aptitudeScore > 0 ||
    profile.scores.codingScore > 0 ||
    profile.scores.interviewScore > 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-purple-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400 shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Personalized Placement Roadmap</h1>
              {hasData && (
                <Badge variant="ai" size="sm">
                  Tailored for {targetRole || 'Full Stack Developer'}
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Curated daily preparation plan dynamically generated based on your verified skill gaps and target company benchmarks.
            </p>
          </div>
        </div>

        {/* Duration Tabs: 7 DAYS, 14 DAYS, 30 DAYS */}
        {hasData && (
          <div className="flex items-center p-1 rounded-xl bg-[#14141E] border border-[#262638]">
            {([7, 14, 30] as const).map((duration) => (
              <button
                key={duration}
                onClick={() => setSelectedDuration(duration)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  selectedDuration === duration
                    ? 'bg-primary-600 text-white shadow-glow-primary'
                    : 'text-[#8E8EA0] hover:text-white'
                }`}
              >
                {duration} DAYS
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {!hasData ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto">
            <Compass className="w-8 h-8 text-primary-400" />
          </div>
          <h2 className="text-lg font-bold text-white">Your Roadmap is Waiting</h2>
          <p className="text-sm text-[#8E8EA0] max-w-md leading-relaxed">
            Take a diagnostic assessment first. We'll generate a personalized day-by-day plan based on your exact skill gaps.
          </p>
          <Link to="/app/assessment">
            <Button variant="primary" size="md" leftIcon={<Target className="w-4 h-4" />}>
              Take Assessment
            </Button>
          </Link>
        </div>
      ) : (
        <>
      {/* Plan Summary Bar */}
      <Card variant="default" className="p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <h2 className="text-sm font-bold text-white">{currentPlan.title}</h2>
            <Badge variant="primary" size="xs">Active Plan</Badge>
          </div>
          <p className="text-xs text-[#8E8EA0]">
            Primary Focus: <strong className="text-primary-300">{currentPlan.focusArea}</strong>
          </p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto shrink-0">
          <div className="w-full md:w-48 space-y-1">
            <div className="flex justify-between text-xs font-mono text-[#8E8EA0]">
              <span>Completion:</span>
              <span className="text-white font-bold">{currentPlan.completedDays} / {currentPlan.totalDays} Days ({progressPercent}%)</span>
            </div>
            <ProgressBar value={progressPercent} variant="electric" size="xs" />
          </div>
        </div>
      </Card>

      {/* Day-by-Day Structured Execution Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase text-[#8E8EA0] font-bold">
            Daily Preparation Timeline ({currentPlan.durationDays} Days)
          </h3>
          <span className="text-[11px] text-[#636375] font-mono">Click checkbox to update status</span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {currentPlan.days.map((day) => (
            <RoadmapCard
              key={day.dayNumber}
              day={day}
              onToggleStatus={handleToggleDay}
            />
          ))}
        </div>
      </div>
      </>
      )}
    </div>
  );
};

export default RoadmapPage;
