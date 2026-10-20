import React, { useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  Smile,
  Sparkles,
  Award,
  Mic,
  Play,
  X,
  Volume2,
  CheckCircle2,
  TrendingUp,
  BrainCircuit,
  Activity,
  ArrowRight,
  ShieldCheck,
  Send,
  Loader2,
  Check,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import { MOCK_SOFT_SKILL_DETAILS } from '../../data/interview';
import { useUserStore } from '../../store/userStore';
import api from '../../services/api';

const SKILL_DETAILS = MOCK_SOFT_SKILL_DETAILS;

const DRILL_QUESTIONS: Record<string, string> = {
  'Communication Clarity': 'Explain a complex technical concept (like database indexing or microservices) to a non-technical stakeholder.',
  'Confidence & Delivery': 'Tell me about yourself, your technical journey, and why you are the best fit for an SDE role.',
  'STAR Method Precision': 'Describe a high-stakes challenge or production bug you encountered in a project, your specific action, and the quantified outcome.',
  'Emotional Intelligence': 'How do you handle disagreement with a senior teammate regarding code architecture or design patterns?',
  'Leadership Presence': 'Describe a situation where you took the initiative to guide a project team to deliver results on time.',
};

export const SoftSkillsPage: React.FC = () => {
  const { profile, updateProfile } = useUserStore();
  const [activeDrillModal, setActiveDrillModal] = useState<any | null>(null);
  const [drillAnswer, setDrillAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any | null>(null);

  const rawScore = profile.scores?.softSkillsScore ?? 0;
  const hasData = rawScore > 0;
  const softScore = hasData ? rawScore : 78;

  const handleStartDrill = (skill: any) => {
    setActiveDrillModal(skill);
    setDrillAnswer('');
    setEvaluationResult(null);
    setIsEvaluating(false);
  };

  const handleEvaluateDrill = async () => {
    if (!drillAnswer.trim()) return;
    setIsEvaluating(true);
    try {
      const res = await api.post<any>('/api/interviews/evaluate', {
        answerText: drillAnswer,
        question: DRILL_QUESTIONS[activeDrillModal?.name] || activeDrillModal?.exercise,
      });

      if (res.data) {
        setEvaluationResult(res.data);
        if (res.data.overallScore) {
          updateProfile({
            scores: {
              ...profile.scores,
              softSkillsScore: res.data.overallScore,
            },
          });
        }
      }
    } catch {
      // Fallback local evaluation
      const words = drillAnswer.split(/\s+/).length;
      const star = /situation|task|action|result/i.test(drillAnswer);
      const score = Math.min(95, 60 + Math.floor(words / 3) + (star ? 12 : 0));
      setEvaluationResult({
        overallScore: score,
        clarityScore: Math.min(90, 60 + Math.floor(words / 2)),
        depthScore: Math.min(90, 55 + Math.floor(words / 3)),
        structureScore: star ? 88 : 62,
        starMethodFollowed: star,
        strengths: ['Clear and direct answer communication', 'Relevant technical context'],
        improvements: star
          ? ['Elaborate further on quantifiable impact metrics (e.g., latency reduction, time saved).']
          : ['Incorporate explicit Situation, Task, Action, and Result markers for maximum structural clarity.'],
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-12 font-sans selection:bg-pink-500/30 selection:text-white"
    >
      {/* Header Banner */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D14] border border-[#20202E] relative overflow-hidden shadow-modal"
      >
        <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 bg-pink-500/10 blur-3xl rounded-full" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-600/20 border border-pink-500/40 flex items-center justify-center text-pink-400 shrink-0">
            <Smile className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Soft Skills & Behavioral Telemetry</h1>
              <Badge variant="ai" size="sm" dot>Audio & Vocal Dynamics</Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1 max-w-2xl leading-relaxed">
              Holistic behavioral readiness index measuring speech metrics, STAR answer clarity, confidence inflection, and leadership presence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="px-4 py-2 rounded-xl bg-[#14141E] border border-[#242436] text-xs text-[#8E8EA0] flex items-center gap-2.5">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>
              Composite Index:{' '}
              <strong className="text-emerald-400 font-mono font-bold">
                {softScore} / 100
              </strong>
            </span>
          </div>
        </div>
      </motion.div>

      {/* Dynamic Calibration Notice */}
      {!hasData && (
        <motion.div
          variants={itemVariants}
          className="p-4 rounded-xl bg-pink-950/20 border border-pink-500/30 flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-pink-400 shrink-0" />
            <p className="text-xs text-pink-200">
              Showing baseline behavioral benchmark. Practice any micro-drill below or complete an AI Mock Interview to lock in personalized voice telemetry.
            </p>
          </div>
          <a
            href="/app/interview"
            className="text-xs text-pink-300 hover:text-white font-semibold flex items-center gap-1 shrink-0"
          >
            Launch Interview Session <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      )}

      {/* 5 Core Skill Breakdown Cards */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white">Competency Breakdown & Micro-Drills</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#161622] text-[#8E8EA0] border border-[#242434]">
              5 Evaluated Dimensions
            </span>
          </div>
          <span className="text-xs text-[#8E8EA0]">Click any drill to simulate targeted coaching</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKILL_DETAILS.map((skill, index) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-5 rounded-2xl bg-[#0F0F16] border border-[#20202E] hover:border-pink-500/30 transition-all flex flex-col justify-between hover:-translate-y-0.5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-white">{skill.name}</h3>
                  <Badge variant={skill.level === 'Exceptional' ? 'success' : 'primary'} size="sm">
                    {skill.level}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#8E8EA0]">Mastery Score</span>
                  <span className="font-mono font-bold text-white">{skill.score}%</span>
                </div>
                <ProgressBar value={skill.score} variant="electric" size="sm" />

                <p className="text-xs text-[#8E8EA0] mt-3 leading-relaxed">{skill.description}</p>

                <div className="mt-3.5 space-y-1.5 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-[#0C1612] border border-[#163824] text-emerald-300">
                    <strong className="text-white block mb-0.5">Key Strength:</strong>
                    {skill.strength}
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#18140D] border border-[#3A2D15] text-amber-300">
                    <strong className="text-white block mb-0.5">Area to Polish:</strong>
                    {skill.opportunity}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#1C1C28]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => handleStartDrill(skill)}
                  leftIcon={<Play className="w-3.5 h-3.5 text-pink-400 fill-current" />}
                >
                  {skill.exercise}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Drill Simulation & Structured Practice Modal */}
      {activeDrillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl rounded-2xl bg-[#111118] border border-[#2E2E3E] p-4 sm:p-6 shadow-2xl relative max-h-[90dvh] overflow-y-auto">
            <button
              onClick={() => setActiveDrillModal(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#8E8EA0] hover:text-white hover:bg-[#1A1A24] touch-manipulation"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{activeDrillModal.exercise}</h3>
                <span className="text-xs text-[#8E8EA0]">Competency: {activeDrillModal.name}</span>
              </div>
            </div>

            {/* Targeted Question Box */}
            <div className="p-3.5 rounded-xl bg-[#0A0A0F] border border-[#1E1E28] mb-4 space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-pink-400 font-bold block">
                Practice Prompt / Question:
              </span>
              <p className="text-xs font-medium text-white leading-relaxed">
                "{DRILL_QUESTIONS[activeDrillModal.name] || activeDrillModal.exercise}"
              </p>
            </div>

            {/* Input Area */}
            {!evaluationResult ? (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-[#8E8EA0]">Your Spoken or Written Response:</label>
                    <span className="font-mono text-[11px] text-[#8E8EA0]">
                      {drillAnswer.split(/\s+/).filter(Boolean).length} words
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={drillAnswer}
                    onChange={(e) => setDrillAnswer(e.target.value)}
                    placeholder="Structure your answer using the STAR method: Situation (context), Task (goal), Action (what you did), Result (quantified impact)..."
                    className="w-full p-3 rounded-xl bg-[#0A0A0F] border border-[#1E1E28] text-xs text-white placeholder-[#5A5A6E] focus:outline-none focus:border-pink-500/60 leading-relaxed resize-none"
                  />
                </div>

                {/* Ethical Evaluation Notice */}
                <div className="p-2.5 rounded-lg bg-[#070D18] border border-white/5 flex items-center gap-2 text-[11px] text-[#8E8EA0]">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Evaluation evaluates STAR narrative and content clarity. Accent, voice pitch, or appearance is never scored.</span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setActiveDrillModal(null)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleEvaluateDrill}
                    disabled={isEvaluating || !drillAnswer.trim()}
                    leftIcon={isEvaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  >
                    {isEvaluating ? 'Analyzing Telemetry...' : 'Submit & Evaluate Answer'}
                  </Button>
                </div>
              </div>
            ) : (
              /* Results Feedback Display */
              <div className="space-y-4 animate-fade-in">
                {/* Score Header */}
                <div className="p-4 rounded-xl bg-[#0A0A0F] border border-[#1E1E28] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-[#8E8EA0]">Evaluation Score</span>
                    <div className="text-2xl font-mono font-bold text-white">
                      {evaluationResult.overallScore ?? 82} <span className="text-sm font-normal text-[#8E8EA0]">/ 100</span>
                    </div>
                  </div>
                  <Badge variant={evaluationResult.overallScore >= 75 ? 'success' : 'warning'} size="sm">
                    {evaluationResult.starMethodFollowed ? 'STAR Structure Validated' : 'Developing Delivery'}
                  </Badge>
                </div>

                {/* Dimension Scores */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-lg bg-[#14141E] border border-white/5">
                    <span className="text-[10px] font-mono text-[#8E8EA0] block">Clarity</span>
                    <span className="text-sm font-mono font-bold text-emerald-400">{evaluationResult.clarityScore ?? 80}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#14141E] border border-white/5">
                    <span className="text-[10px] font-mono text-[#8E8EA0] block">Depth</span>
                    <span className="text-sm font-mono font-bold text-cyan-400">{evaluationResult.depthScore ?? 75}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#14141E] border border-white/5">
                    <span className="text-[10px] font-mono text-[#8E8EA0] block">Structure</span>
                    <span className="text-sm font-mono font-bold text-pink-400">{evaluationResult.structureScore ?? 85}%</span>
                  </div>
                </div>

                {/* Strengths & Improvements */}
                <div className="space-y-2 text-xs">
                  {evaluationResult.strengths?.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 space-y-1">
                      <strong className="text-white block font-semibold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Key Strengths:
                      </strong>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {evaluationResult.strengths.map((s: string, idx: number) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluationResult.improvements?.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 space-y-1">
                      <strong className="text-white block font-semibold flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-amber-400" /> Actionable Next Steps:
                      </strong>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {evaluationResult.improvements.map((imp: string, idx: number) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEvaluationResult(null);
                      setDrillAnswer('');
                    }}
                  >
                    Try Another Response
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => setActiveDrillModal(null)}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SoftSkillsPage;

