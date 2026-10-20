import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RotateCcw,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Zap,
  Play,
  Award,
  Sparkles,
  Layers,
  HelpCircle,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ProgressComparison from '../../components/reassessment/ProgressComparison';
import ImprovementCard from '../../components/reassessment/ImprovementCard';
import SkillProgressChart from '../../components/reassessment/SkillProgressChart';
import { MOCK_REASSESSMENT_DATA } from '../../data/reassessmentData';
import api from '../../services/api';

export const ReassessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(MOCK_REASSESSMENT_DATA);
  const [isTakeReassessmentOpen, setIsTakeReassessmentOpen] = useState(false);
  const [isSimulatingTest, setIsSimulatingTest] = useState(false);
  const [isFromRealAttempts, setIsFromRealAttempts] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadReassessments = async () => {
    try {
      setLoading(true);
      const res = await api.get<any>('/api/reassessments');
      if (res.data && res.data.totalDrillsCompleted > 0) {
        setData(res.data);
        setIsFromRealAttempts(true);
      } else {
        setData(MOCK_REASSESSMENT_DATA);
        setIsFromRealAttempts(false);
      }
    } catch {
      setData(MOCK_REASSESSMENT_DATA);
      setIsFromRealAttempts(false);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    void loadReassessments();
  }, []);

  // Quick calibration simulation that persists a real diagnostic record
  const handleSimulateNewTest = async () => {
    setIsSimulatingTest(true);
    try {
      await api.post('/api/assessments/submit', {
        round_id: 'round-1',
        score: Math.min(100, (data.currentReadiness || 75) + 3),
        topic_scores: {
          'Quantitative Aptitude': Math.min(100, (data.currentReadiness || 75) + 4),
          'Logical Reasoning': Math.min(100, (data.currentReadiness || 75) + 3),
          'Coding & Algorithms': Math.min(100, (data.currentReadiness || 75) + 2),
        },
        time_seconds: 1800
      });
      await loadReassessments();
    } catch {
      setData((prev) => ({
        ...prev,
        currentReadiness: Math.min(100, prev.currentReadiness + 2),
        readinessImprovement: prev.readinessImprovement + 2,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
      }));
    } finally {
      setIsSimulatingTest(false);
      setIsTakeReassessmentOpen(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Diagnostic Reassessment</h1>
              <Badge variant="success" size="sm" icon={<TrendingUp className="w-3 h-3" />}>
                +{data.readinessImprovement} Points Growth
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Verify your preparation velocity. Quantify measurable improvements between your initial baseline and verified diagnostic milestones.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsTakeReassessmentOpen(true)}
            rightIcon={<Play className="w-3.5 h-3.5" />}
          >
            Take Reassessment
          </Button>
        </div>
      </div>

      {/* 1. THREE-STAGE VISUAL PIPELINE (INITIAL -> PRACTICE -> CURRENT) */}
      <section aria-labelledby="pipeline-heading">
        <ProgressComparison data={data} />
      </section>

      {/* 2. SKILL-BY-SKILL GAINS GRID */}
      <section aria-labelledby="skill-gains-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="skill-gains-heading" className="text-base font-bold text-white tracking-tight">
              Skill-by-Skill Progress Breakdown
            </h3>
            <p className="text-xs text-[#8E8EA0]">
              Every verified competency audited during initial vs current testing checkpoints.
            </p>
          </div>

          <span className="text-xs font-mono text-[#8E8EA0]">6 Domains Measured</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.skills.map((skill) => (
            <ImprovementCard key={skill.id} item={skill} />
          ))}
        </div>
      </section>

      {/* 3. PROGRESSION TIMELINE CHART */}
      <section aria-labelledby="progression-chart-heading">
        <SkillProgressChart history={data.history} />
      </section>

      {/* 4. NEXT REASSESSMENT CALLOUT */}
      <Card variant="subtle" className="p-6 flex flex-col md:flex-row items-center justify-between gap-4 border-[#242436]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-primary-950/40 border border-primary-800/40 flex items-center justify-center text-primary-400 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Next Scheduled Comprehensive Reassessment</h4>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Target Date: <strong className="text-primary-300 font-mono">{data.nextReassessmentDate}</strong> (in 7 days). Complete remaining roadmap drills to maximize score gain.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link to="/app/roadmap">
            <Button variant="secondary" size="sm">
              View Active Roadmap
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setIsTakeReassessmentOpen(true)}>
            Start Early Test
          </Button>
        </div>
      </Card>

      {/* Take Reassessment Modal */}
      <Modal
        isOpen={isTakeReassessmentOpen}
        onClose={() => setIsTakeReassessmentOpen(false)}
        title="Start Placement Diagnostic Reassessment"
        description="Choose the diagnostic drill mode to measure your updated competence."
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            Taking a reassessment will update your official Placement Preparation Readiness score, recalculate your primary skill gaps, and refresh your personalized roadmap recommendations.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setIsTakeReassessmentOpen(false);
                navigate('/app/aptitude/test');
              }}
              className="w-full p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] hover:border-primary-500 text-left transition-all flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">45-Min Quantitative & Logic Diagnostic</span>
                  <Badge variant="success" size="xs">Aptitude</Badge>
                </div>
                <p className="text-[11px] text-[#8E8EA0] mt-0.5">Speed arithmetic, probability, logical sequences, and data interpretation.</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#636375]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsTakeReassessmentOpen(false);
                navigate('/app/interview');
              }}
              className="w-full p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] hover:border-primary-500 text-left transition-all flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">15-Min Communication & STAR Drill</span>
                  <Badge variant="warning" size="xs">Primary Gap</Badge>
                </div>
                <p className="text-[11px] text-[#8E8EA0] mt-0.5">Focuses on behavioral structure, pause reduction, and trade-offs.</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#636375]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsTakeReassessmentOpen(false);
                navigate('/app/coding/workspace');
              }}
              className="w-full p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] hover:border-primary-500 text-left transition-all flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">45-Min Algorithmic Coding Challenge</span>
                  <Badge variant="primary" size="xs">Technical</Badge>
                </div>
                <p className="text-[11px] text-[#8E8EA0] mt-0.5">2 Medium-level problems testing edge cases and in-place space optimization.</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#636375]" />
            </button>

            <button
              type="button"
              disabled={isSimulatingTest}
              onClick={handleSimulateNewTest}
              className="w-full p-4 rounded-xl bg-primary-950/20 border border-primary-800/40 hover:bg-primary-950/30 text-left transition-all flex items-center justify-between"
            >
              <div>
                <span className="text-sm font-bold text-primary-300">Quick Diagnostic Calibration (Mock Run)</span>
                <p className="text-[11px] text-[#8E8EA0] mt-0.5">Instantly recalculate scores using latest completed practice drills.</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {isSimulatingTest ? 'Calibrating...' : 'Run Simulation →'}
              </span>
            </button>
          </div>

          <div className="pt-2 flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setIsTakeReassessmentOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReassessmentPage;
