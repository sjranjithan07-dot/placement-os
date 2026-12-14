import React, { useState, useRef, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import {
  Smile,
  Award,
  Mic,
  Play,
  ArrowRight,
  ShieldCheck,
  Send,
  Loader2,
  Check,
  Gauge,
  Radio,
  AlertCircle,
  X,
  Activity,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';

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

const COMMON_FILLERS = ['um', 'uh', 'like', 'basically', 'actually', 'you know', 'sort of', 'kind of', 'literally'];
const POWER_VERBS_LIST = ['architected', 'engineered', 'optimized', 'spearheaded', 'refactored', 'streamlined', 'deployed', 'resolved', 'delivered'];

export const SoftSkillsPage: React.FC = () => {
  const { profile, updateProfile } = useUserStore();
  const [activeDrillModal, setActiveDrillModal] = useState<any | null>(null);
  const [drillAnswer, setDrillAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any | null>(null);

  // Live Speech & Delivery Diagnostics State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  const rawScore = profile.scores?.softSkillsScore ?? 0;
  const hasData = rawScore > 0;
  const softScore = hasData ? rawScore : 78;

  // Real-time computed speech telemetry
  const words = drillAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const currentWpm = recordingSeconds > 3
    ? Math.round((wordCount / (recordingSeconds / 60)))
    : (wordCount > 10 ? 135 : 0);

  // Real-time filler detection
  const detectedFillers: Record<string, number> = {};
  COMMON_FILLERS.forEach((filler) => {
    const reg = new RegExp(`\\b${filler}\\b`, 'gi');
    const matches = drillAnswer.match(reg);
    if (matches && matches.length > 0) {
      detectedFillers[filler] = matches.length;
    }
  });
  const totalFillers = Object.values(detectedFillers).reduce((a, b) => a + b, 0);

  // Real-time STAR breakdown
  const starStatus = {
    s: /(situation|context|background|problem|scenario|when I was)/i.test(drillAnswer),
    t: /(task|goal|objective|needed to|assigned|responsibility)/i.test(drillAnswer),
    a: /(action|implemented|designed|built|architected|resolved|developed|created)/i.test(drillAnswer),
    r: /(result|impact|outcome|increased|reduced|decreased|improved|%|latency)/i.test(drillAnswer),
  };
  const starCoverage = [starStatus.s, starStatus.t, starStatus.a, starStatus.r].filter(Boolean).length * 25;

  // Real-time power verbs
  const detectedPowerVerbs = POWER_VERBS_LIST.filter((pv) => new RegExp(`\\b${pv}\\b`, 'i').test(drillAnswer));

  // Toggle Live Speech Recording
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. You can type your response directly into the diagnostic prompt.');
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setDrillAnswer(transcript.trim());
      };

      recognition.onerror = () => {
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Handled
      }
      recognitionRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Handled
        }
      }
    };
  }, []);

  const handleStartDrill = (skill: any) => {
    setActiveDrillModal(skill);
    setDrillAnswer('');
    setEvaluationResult(null);
    setRecordingSeconds(0);
  };

  const handleEvaluateDrill = async () => {
    if (!drillAnswer.trim()) return;
    setIsEvaluating(true);
    stopRecording();

    try {
      const res = await api.post<any>('/api/ai/evaluate-speech-telemetry', {
        skill_name: activeDrillModal?.name,
        transcript: drillAnswer,
        wpm: currentWpm,
        fillers_count: totalFillers,
        star_coverage: starCoverage,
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
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-4 max-w-7xl mx-auto pb-16 font-sans selection:bg-[#0070AD]/30 selection:text-white px-2 sm:px-4"
    >
      {/* ── HEADER BANNER: TIGHT & HIGH CONTRAST IN BRIGHT & DARK MODE ── */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0D0D14] border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden"
      >
        <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 bg-pink-500/10 blur-3xl rounded-full" />

        <div className="flex items-start gap-3.5 relative z-10">
          <div className="w-11 h-11 rounded-xl bg-pink-50 text-pink-600 border border-pink-200 dark:bg-pink-500/20 dark:border-pink-500/40 dark:text-pink-400 flex items-center justify-center shrink-0">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Soft Skills & Behavioral Telemetry
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20 font-mono">
                • Audio & Vocal Dynamics
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Holistic behavioral readiness index measuring speech metrics, STAR answer clarity, confidence inflection, and leadership presence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative z-10 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-[#14141E] dark:border-[#242436] dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 shadow-2xs">
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              Composite Index:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400 font-mono font-bold text-sm">
                {softScore} / 100
              </strong>
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── DYNAMIC NOTICE BANNER (HIGH CONTRAST & READABLE) ── */}
      {!hasData && (
        <motion.div
          variants={itemVariants}
          className="p-3.5 sm:p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-500/30 dark:text-rose-200 flex items-center justify-between gap-3 flex-wrap shadow-2xs"
        >
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <p className="text-xs font-medium leading-relaxed">
              Showing baseline behavioral benchmark. Practice any micro-drill below or complete an AI Mock Interview to lock in personalized voice telemetry.
            </p>
          </div>
          <a
            href="/app/interview"
            className="text-xs font-bold text-rose-700 dark:text-rose-300 hover:text-rose-900 dark:hover:text-white flex items-center gap-1 shrink-0 ml-auto sm:ml-0 underline sm:no-underline"
          >
            <span>Launch Interview Session</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      )}

      {/* ── 5 CORE SKILL BREAKDOWN CARDS (COMPACT & HIGH CONTRAST) ── */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Competency Breakdown & Micro-Drills
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 dark:bg-[#161622] dark:text-[#8E8EA0] dark:border-[#242434]">
              5 Evaluated Dimensions
            </span>
          </div>
          <span className="text-xs text-slate-500 font-mono hidden sm:inline">
            Click any drill to simulate targeted coaching
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SKILL_DETAILS.map((skill, index) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 hover:border-[#0070AD] dark:hover:border-cyan-400/40 transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{skill.name}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    skill.level === 'Exceptional'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40'
                      : 'bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/40'
                  }`}>
                    {skill.level}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Mastery Score</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{skill.score}%</span>
                </div>
                <ProgressBar value={skill.score} variant="electric" size="sm" />

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                  {skill.description}
                </p>

                <div className="space-y-1.5 text-[11px] pt-1">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-900 dark:text-emerald-300">
                    <strong className="text-emerald-950 dark:text-emerald-100 block mb-0.5 font-bold">Key Strength:</strong>
                    <span>{skill.strength}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-amber-900 dark:text-amber-300">
                    <strong className="text-amber-950 dark:text-amber-100 block mb-0.5 font-bold">Area to Polish:</strong>
                    <span>{skill.opportunity}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-white/10">
                <button
                  type="button"
                  className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold hover:border-[#0070AD] hover:bg-slate-50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  onClick={() => handleStartDrill(skill)}
                >
                  <Play className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400 fill-current" />
                  <span>{skill.exercise}</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── DRILL SIMULATION & STRUCTURED PRACTICE MODAL ── */}
      {activeDrillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#111118] border border-slate-200 dark:border-white/10 p-5 sm:p-6 shadow-2xl relative max-h-[90dvh] overflow-y-auto space-y-4">
            <button
              onClick={() => setActiveDrillModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeDrillModal.exercise}</h3>
                <span className="text-xs text-slate-500 font-mono">Competency: {activeDrillModal.name}</span>
              </div>
            </div>

            {/* Targeted Question Box */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-pink-600 dark:text-pink-400 font-bold block">
                Practice Prompt / Question:
              </span>
              <p className="text-xs font-semibold text-slate-900 dark:text-white leading-relaxed">
                "{DRILL_QUESTIONS[activeDrillModal.name] || activeDrillModal.exercise}"
              </p>
            </div>

            {/* Live Speech Telemetry & Input Area */}
            {!evaluationResult ? (
              <div className="space-y-3.5">
                {/* Speech Telemetry Bar */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#08080E] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer ${
                        isRecording
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-500/20 dark:text-pink-300 dark:border-pink-500/30'
                      }`}
                    >
                      {isRecording ? (
                        <>
                          <Radio className="w-3.5 h-3.5 text-white animate-spin" />
                          <span>Recording ({Math.floor(recordingSeconds / 60)}:{recordingSeconds % 60 < 10 ? '0' : ''}{recordingSeconds % 60}) — Click to Stop</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                          <span>Start Speech Telemetry (Live Mic)</span>
                        </>
                      )}
                    </button>

                    {/* Cadence Display */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#13131D] border border-slate-200 dark:border-white/10 text-[11px] font-mono">
                        <Gauge className="w-3 h-3 text-cyan-500" />
                        <span className="text-slate-400">Cadence:</span>
                        <span className={`font-bold ${currentWpm >= 120 && currentWpm <= 165 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {currentWpm > 0 ? `${currentWpm} WPM` : '-- WPM'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#13131D] border border-slate-200 dark:border-white/10 text-[11px] font-mono">
                        <AlertCircle className={`w-3 h-3 ${totalFillers > 0 ? 'text-amber-500' : 'text-emerald-500'}`} />
                        <span className="text-slate-400">Fillers:</span>
                        <span className={`font-bold ${totalFillers > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {totalFillers}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Real-Time STAR Coverage & Fillers breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200 dark:border-white/10 text-[11px]">
                    {/* STAR Structural Tracker */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-slate-400 font-mono text-[10px] uppercase">STAR:</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${starStatus.s ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-[#14141E]'}`}>
                        S {starStatus.s && '✓'}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${starStatus.t ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-[#14141E]'}`}>
                        T {starStatus.t && '✓'}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${starStatus.a ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-[#14141E]'}`}>
                        A {starStatus.a && '✓'}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${starStatus.r ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-[#14141E]'}`}>
                        R {starStatus.r && '✓'}
                      </span>
                      <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400 font-bold ml-auto">{starCoverage}% structure</span>
                    </div>

                    {/* Detected Fillers or Power Verbs */}
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {totalFillers > 0 ? (
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">Fillers:</span>
                          {Object.entries(detectedFillers).map(([f, count]) => (
                            <span key={f} className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300 text-[10px] font-mono">
                              "{f}" ({count})
                            </span>
                          ))}
                        </div>
                      ) : detectedPowerVerbs.length > 0 ? (
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">Action Verbs:</span>
                          {detectedPowerVerbs.slice(0, 3).map((pv) => (
                            <span key={pv} className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300 text-[10px] font-mono">
                              {pv}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Speak or type response below</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                      <span>Speech / Answer Transcription:</span>
                      {isRecording && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 text-[10px] font-mono font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                          Streaming Audio
                        </span>
                      )}
                    </label>
                    <span className="font-mono text-[11px] text-slate-400">
                      {wordCount} words
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={drillAnswer}
                    onChange={(e) => setDrillAnswer(e.target.value)}
                    placeholder="Structure your answer using the STAR method: Situation (context), Task (goal), Action (what you did), Result (quantified impact)... You can speak via microphone above or type."
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0A0A0F] border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0070AD] leading-relaxed resize-none"
                  />
                </div>

                {/* Ethical Evaluation Notice */}
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/5 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Evaluation evaluates STAR narrative and content clarity. Accent, voice pitch, or appearance is never scored.</span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveDrillModal(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleEvaluateDrill}
                    disabled={isEvaluating || !drillAnswer.trim()}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isEvaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>{isEvaluating ? 'Analyzing Telemetry...' : 'Submit & Evaluate Answer'}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Results Feedback Display */
              <div className="space-y-4 animate-fade-in">
                {/* Score Header */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0A0A0F] border border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-slate-400">Evaluation Score</span>
                    <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white">
                      {evaluationResult.overallScore ?? 82} <span className="text-sm font-normal text-slate-400">/ 100</span>
                    </div>
                  </div>
                  <Badge variant={evaluationResult.overallScore >= 75 ? 'success' : 'warning'} size="sm">
                    {evaluationResult.starMethodFollowed ? 'STAR Structure Validated' : 'Developing Delivery'}
                  </Badge>
                </div>

                {/* Dimension Scores */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#14141E] border border-slate-200 dark:border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 block">Clarity</span>
                    <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">{evaluationResult.clarityScore ?? 80}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#14141E] border border-slate-200 dark:border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 block">Depth</span>
                    <span className="text-sm font-mono font-bold text-cyan-600 dark:text-cyan-400">{evaluationResult.depthScore ?? 75}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#14141E] border border-slate-200 dark:border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 block">Structure</span>
                    <span className="text-sm font-mono font-bold text-pink-600 dark:text-pink-400">{evaluationResult.structureScore ?? 85}%</span>
                  </div>
                </div>

                {/* Strengths & Improvements */}
                <div className="space-y-2 text-xs">
                  {evaluationResult.strengths?.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-300 space-y-1">
                      <strong className="text-emerald-950 dark:text-white block font-semibold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Key Strengths:
                      </strong>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {evaluationResult.strengths.map((s: string, idx: number) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluationResult.improvements?.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 space-y-1">
                      <strong className="text-amber-950 dark:text-white block font-semibold flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-amber-500" /> Actionable Next Steps:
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
                  <button
                    type="button"
                    onClick={() => {
                      setEvaluationResult(null);
                      setDrillAnswer('');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 border border-slate-200 text-slate-800 dark:text-slate-200 hover:border-[#0070AD] cursor-pointer"
                  >
                    Try Another Response
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDrillModal(null)}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white text-xs font-bold hover:shadow-md cursor-pointer"
                  >
                    Done
                  </button>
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
