import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Zap,
  Clock,
  Mic,
  Eye,
  MessageSquare,
  Shield,
  Activity,
  Award,
  Video,
  ChevronRight,
  BarChart2,
  Play,
  Volume2,
  ThumbsUp,
  TrendingUp,
  FileText,
  Building,
  Briefcase,
  Download,
  FileDown,
  Printer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { exportInterviewReportToPDF } from '../../utils/pdfExport';

export const InterviewResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeChartTab, setActiveChartTab] = useState<'radar' | 'bar'>('radar');
  const [selectedTimestamp, setSelectedTimestamp] = useState<string>('01:42');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportInterviewReportToPDF({
        elementId: 'interview-result-container',
        filename: 'AI_Interview_Evaluation_Report_Easwari_College.pdf',
        candidateName: 'Alex Rivera',
        targetRole: 'Software Engineer',
        targetCompany: 'Google',
        collegeName: 'Easwari Engineering College, Chennai',
        score: 78,
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Exact metrics specified in user request:
  // Overall: 78%
  // Communication: 84%, Technical: 82%, Confidence: 71%, Leadership: 68%, Professionalism: 88%
  const overallMetrics = {
    overallScore: 78,
    targetRole: 'Software Engineer',
    targetCompany: 'Google',
    status: 'QUALIFIED FOR ONSITE',
    percentile: 86.4,
    competencies: [
      { name: 'Communication', score: 84, color: '#10B981' }, // Emerald
      { name: 'Technical', score: 82, color: '#6366F1' },     // Indigo
      { name: 'Professionalism', score: 88, color: '#8B5CF6' },// Purple
      { name: 'Confidence', score: 71, color: '#F59E0B' },     // Amber
      { name: 'Leadership', score: 68, color: '#EC4899' },     // Pink
    ],
  };

  // Speech Analysis:
  // Speaking Speed: 142 WPM, Filler Words: 18, Pauses: Good
  // Grammar: 84%, Vocabulary: 78%, Pronunciation: 81%, Fluency: 86%
  const speechAnalysis = {
    speakingSpeed: '142 WPM',
    speedStatus: 'Optimal (130-160 WPM)',
    fillerWords: 18,
    fillerStatus: 'Moderate (1.8 / min)',
    pauses: 'Good',
    pauseNote: 'Well-paced pauses before complex architectural explanations',
    metrics: [
      { label: 'Fluency', value: 86, benchmark: '80%' },
      { label: 'Grammar', value: 84, benchmark: '80%' },
      { label: 'Pronunciation', value: 81, benchmark: '80%' },
      { label: 'Vocabulary', value: 78, benchmark: '80%' },
    ],
  };

  // Camera Presence & Optical Tracking (Live Session Telemetry vs Calibration Baseline)
  const [sessionAudit] = useState<{
    totalChecks: number;
    centeredRate: number;
    detectedRate: number;
    lightingRate: number;
    averageFps: number;
    lastStatusLevel: string;
    lastUpdated: string;
  } | null>(() => {
    try {
      const stored = sessionStorage.getItem('placement_session_camera_audit');
      if (stored) return JSON.parse(stored);
    } catch {
      // Graceful fallback
    }
    return null;
  });

  const isLiveTelemetry = Boolean(sessionAudit && sessionAudit.totalChecks > 0);
  const centeringScore = isLiveTelemetry ? sessionAudit!.centeredRate : 94;
  const trackingScore = isLiveTelemetry ? sessionAudit!.detectedRate : 98;
  const lightingScore = isLiveTelemetry ? sessionAudit!.lightingRate : 86;
  const measuredFps = isLiveTelemetry ? sessionAudit!.averageFps : 58;

  const cameraPresenceMetrics = [
    {
      label: 'Camera Alignment & Centering',
      value: centeringScore,
      note: isLiveTelemetry ? `Calculated from ${sessionAudit!.totalChecks} frames` : 'Centered in primary lens axis (Reference)',
    },
    {
      label: 'Eye-Level Framing',
      value: Math.min(100, Math.round(centeringScore * 0.96)),
      note: 'Webcam vertical framing angle',
    },
    {
      label: 'Face Landmark Tracking',
      value: trackingScore,
      note: `Procedural mesh tracking @ ~${measuredFps} FPS`,
    },
    {
      label: 'Ambient Room Lighting',
      value: lightingScore,
      note: isLiveTelemetry ? 'Computed from camera frame luminance' : 'Balanced exposure, zero glare (Reference)',
    },
    {
      label: 'Head Orientation Composure',
      value: isLiveTelemetry ? Math.min(100, Math.round(centeringScore * 0.9)) : 84,
      note: 'Forward posture relative to camera',
    },
    {
      label: 'Observable Speech Motion',
      value: 88,
      note: 'Acoustic mic + facial movement cadence',
    },
  ];

  // Communication:
  // Confidence: 71%, Clarity: 84%, Leadership: 68%, Problem Solving: 82%, Listening: 86%, Storytelling: 64%, Professionalism: 88%
  const communicationMetrics = [
    { label: 'Professionalism', value: 88 },
    { label: 'Listening', value: 86 },
    { label: 'Clarity', value: 84 },
    { label: 'Problem Solving', value: 82 },
    { label: 'Confidence', value: 71 },
    { label: 'Leadership', value: 68 },
    { label: 'Storytelling', value: 64 },
  ];

  // AI Mistake Detection Timestamp Cards:
  // 01:42 Filler word detected
  // 04:18 Weak STAR structure
  // plus realistic additional milestones
  const mistakeCards = [
    {
      timestamp: '01:42',
      severity: 'Minor',
      tag: 'Acoustic / Speech',
      title: 'Filler word cluster detected',
      snippet: '"...um, basically like, the distributed database was kind of slow..."',
      aiFeedback:
        'Replaced three descriptive technical adjectives with filler hesitations ("um, basically like"). Pausing silently for 1 second projects 3x higher executive confidence than verbal crutches.',
      remediation: 'Practice the "Silent 1-Second Breath" technique before introducing technical rationale.',
    },
    {
      timestamp: '04:18',
      severity: 'High Impact',
      tag: 'STAR Structure',
      title: 'Weak STAR structure in conflict resolution',
      snippet: '"...so we talked to the tech lead and eventually we both agreed to move forward..."',
      aiFeedback:
        'Missing quantifiable "Result" metrics. Google hiring committees look for concrete impact data (e.g. latency reduction, deploy frequency, zero downtime).',
      remediation: 'Conclude behavioral answers with: "As a result, we achieved [X%] improvement in [Y metric]."',
    },
    {
      timestamp: '08:45',
      severity: 'Moderate',
      tag: 'Technical Depth',
      title: 'Oversimplified Cache Invalidation',
      snippet: '"...we just put Redis in front of PostgreSQL for fast reads..."',
      aiFeedback:
        'Did not address Cache-Aside vs Write-Through semantics or TTL eviction policies when primary data updates.',
      remediation: 'Always specify cache invalidation strategies (e.g., event-driven invalidation via Debezium CDC).',
    },
    {
      timestamp: '14:20',
      severity: 'Commendation',
      tag: 'System Design',
      title: 'Exemplary Tradeoff Articulation',
      snippet: '"...we chose Base62 snowflake tokens over UUIDv4 to preserve B-Tree index sequential locality..."',
      aiFeedback:
        'Outstanding technical rigor. Connecting token layout to B-Tree disk fragmentation mirrors senior staff Google engineering standards.',
      remediation: 'Continue leveraging disk-level and kernel-level justifications during on-site rounds.',
    },
  ];

  // Recharts Radar Data Transformation
  const radarChartData = [
    { subject: 'Communication', score: 84, benchmark: 80, fullMark: 100 },
    { subject: 'Technical', score: 82, benchmark: 80, fullMark: 100 },
    { subject: 'Professionalism', score: 88, benchmark: 80, fullMark: 100 },
    { subject: 'Confidence', score: 71, benchmark: 80, fullMark: 100 },
    { subject: 'Leadership', score: 68, benchmark: 80, fullMark: 100 },
    { subject: 'Body Language', score: 79, benchmark: 80, fullMark: 100 },
  ];

  const barChartData = [
    { name: 'Comm.', candidate: 84, benchmark: 80, googleAvg: 85 },
    { name: 'Tech', candidate: 82, benchmark: 80, googleAvg: 86 },
    { name: 'Prof.', candidate: 88, benchmark: 80, googleAvg: 87 },
    { name: 'Conf.', candidate: 71, benchmark: 80, googleAvg: 79 },
    { name: 'Lead.', candidate: 68, benchmark: 80, googleAvg: 75 },
  ];

  return (
    <div id="interview-result-container" className="space-y-8 max-w-6xl mx-auto font-sans selection:bg-[#0070AD]/20 selection:text-[#0070AD] dark:selection:bg-primary-500/30 dark:selection:text-white pb-16">
      {/* Institutional Identification Banner */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-[#0B1528]/85 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Building className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
          <span className="font-semibold tracking-wide text-slate-900 dark:text-white">Easwari Engineering College, Chennai</span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="text-slate-600 dark:text-slate-300">AI Interview Preparation System</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" size="xs" className="border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] font-mono">
            Candidate Diagnostic Report
          </Badge>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Session ID: #EEC-2026-R03</span>
        </div>
      </div>

      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Link
            to="/app/assessment"
            className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            ← Assessment Hub
          </Link>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="text-xs text-[#0070AD] dark:text-[#00C2FF] font-mono font-medium">
            Round 03 Diagnostic Scorecard • Google SWE Track
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
            Candidate Qualified (78%)
          </Badge>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            isLoading={isExporting}
            className="border-slate-300 dark:border-white/20 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white shadow-sm"
            leftIcon={<Download className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />}
          >
            Download PDF Report
          </Button>
        </div>
      </div>

      {/* ============================================================
          1. MAIN HERO SCORECARD BANNER
      ============================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          variant="default"
          className="relative p-6 sm:p-8 border-slate-200/90 dark:border-sky-500/30 bg-gradient-to-br from-sky-50/80 via-white to-blue-50/30 dark:from-[#0E1A30] dark:via-[#091224] dark:to-[#050A14] shadow-sm dark:shadow-2xl overflow-hidden space-y-6 rounded-2xl"
        >
          {/* Glowing Ambient Background Orbs */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-[#0070AD]/15 dark:bg-primary-600/20 blur-3xl rounded-full" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Overall 78% Gauge */}
            <div className="flex items-center gap-6">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-2 border-[#0070AD] dark:border-[#00C2FF] bg-gradient-to-br from-sky-100/60 to-white dark:from-[#0B1528] dark:to-[#070D18] flex flex-col items-center justify-center shrink-0 shadow-lg dark:shadow-[0_0_30px_rgba(0,194,255,0.2)] relative">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white">
                  {overallMetrics.overallScore}%
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
                  Overall Score
                </span>
                <span className="absolute -top-2.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-emerald-500 text-white shadow-sm">
                  QUALIFIED
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="success" size="sm">
                    {overallMetrics.status}
                  </Badge>

                  <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    Percentile: <strong className="text-slate-900 dark:text-white font-bold">{overallMetrics.percentile}th</strong>
                  </span>

                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>

                  <span className="text-xs font-mono text-[#0070AD] dark:text-[#00C2FF] font-medium">
                    Target: Google Software Engineer
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Google Mock Interview Cleared
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                  Your overall score of 78% meets the benchmark for Google engineering loops. High scores in Professionalism (88%) and Communication (84%) demonstrate strong candidate executive presence.
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="shrink-0 flex flex-col gap-2.5 min-w-[200px]">
              <Link to="/app/dashboard">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-md font-semibold text-sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Return to Dashboard
                </Button>
              </Link>

              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={() => navigate('/app/interview/session')}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Retake Interview
              </Button>
            </div>
          </div>

          {/* Quick Metrics Bar: 5 Top Competencies */}
          <div className="relative z-10 pt-5 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            {overallMetrics.competencies.map((comp, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1 shadow-sm">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-[11px]">
                  <span className="font-medium">{comp.name}</span>
                  <span className="text-slate-900 dark:text-white font-bold">{comp.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${comp.score}%`, backgroundColor: comp.color }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  {comp.score >= 80 ? 'Target Surpassed' : 'Review Advised'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* ============================================================
          2. SPEECH ANALYSIS & BODY LANGUAGE (2-COLUMN GRID)
      ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ============================================================
            LEFT: SPEECH ANALYSIS
        ============================================================ */}
        <Card variant="default" className="p-6 space-y-6 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/40 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shadow-sm">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Speech Analysis</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">Acoustic cadence, filler audit & fluency</span>
              </div>
            </div>
            <Badge variant="primary" size="sm">Audio NLP</Badge>
          </div>

          {/* Key Summary Stats Cards */}
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            {/* Speaking Speed: 142 WPM */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Speed</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{speechAnalysis.speakingSpeed}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{speechAnalysis.speedStatus}</span>
            </div>

            {/* Filler Words: 18 */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Fillers</span>
              <span className="text-xl font-bold text-amber-600 dark:text-amber-400">{speechAnalysis.fillerWords}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{speechAnalysis.fillerStatus}</span>
            </div>

            {/* Pauses: Good */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Pauses</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{speechAnalysis.pauses}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Natural Cadence</span>
            </div>
          </div>

          {/* Grammar, Vocabulary, Pronunciation, Fluency Progress Meters */}
          <div className="space-y-3.5 pt-1">
            {speechAnalysis.metrics.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-800 dark:text-white font-medium">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 dark:text-slate-500 text-[11px]">Cutoff: {item.benchmark}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{item.value}%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0070AD] to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white font-semibold">Diagnostic Cadence:</strong> {speechAnalysis.pauseNote}. Eliminating the 18 filler words will increase overall speech authority by ~6%.
          </div>
        </Card>

        {/* ============================================================
            RIGHT: CAMERA PRESENCE & OPTICAL TRACKING AUDIT (Green Screen Concept)
        ============================================================ */}
        <Card variant="default" className="p-6 space-y-6 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Camera Presence Audit</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">Green Screen Concept • Optical tracking & framing</span>
              </div>
            </div>
            {isLiveTelemetry ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Telemetry ({sessionAudit?.totalChecks} frames)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30 font-mono" title="Showing reference calibration baseline. Run an interview with camera to log live telemetry.">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                Calibration Baseline
              </span>
            )}
          </div>

          {/* Top 3 Diagnostic Cards */}
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Centering</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{centeringScore}%</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                {centeringScore >= 80 ? 'Optimal Frame' : 'Off-Center'}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Face Mesh</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{trackingScore}%</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                ~{measuredFps} FPS {isLiveTelemetry ? 'Measured' : 'Baseline'}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-0.5 shadow-sm">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block font-semibold">Lighting</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{lightingScore}%</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                {lightingScore >= 75 ? 'Balanced Lum' : 'Dim / Low Light'}
              </span>
            </div>
          </div>

          {/* 6 Camera Presence Metrics Progress Bars */}
          <div className="space-y-3.5">
            {cameraPresenceMetrics.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-800 dark:text-white font-medium">{item.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 dark:text-slate-500 text-[10px] hidden sm:inline">{item.note}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{item.value}%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-[#0070AD] rounded-full transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
            <p>
              <strong className="text-slate-900 dark:text-white font-semibold">Optical Setup Verdict:</strong>{' '}
              {isLiveTelemetry
                ? `Camera Centering (${centeringScore}%) and Landmark Tracking (${trackingScore}%) were computed from ${sessionAudit?.totalChecks} frames analyzed during your live attempt.`
                : `Calibration Reference Profile displayed (Alignment: ${centeringScore}%, Mesh Tracking: ${trackingScore}%). Run an interview with camera active to log personal telemetry.`}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
              Note: Camera metrics reflect optical framing and visibility only. Glancing away or adjusting camera alignment did not reduce your technical answer score.
            </p>
          </div>
        </Card>
      </div>

      {/* ============================================================
          3. COMMUNICATION COMPETENCY MATRIX
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-4 flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Communication Competency Profile</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Granular breakdown across the 7 critical Google behavioral dimensions.
            </p>
          </div>
          <Badge variant="outline" size="sm">7 Dimensions</Badge>
        </div>

        {/* 7 Horizontal Competency Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {communicationMetrics.map((comm, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-2 flex flex-col justify-between shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-white">{comm.label}</span>
                <span className={`text-base font-mono font-bold ${comm.value >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {comm.value}%
                </span>
              </div>

              <div className="h-1.5 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${comm.value}%`,
                    backgroundColor: comm.value >= 80 ? '#10B981' : '#F59E0B',
                  }}
                />
              </div>

              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                {comm.value >= 80 ? 'Exceeds Expectations' : 'Developing Area'}
              </span>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* ============================================================
          4. RECHARTS RADAR & BAR VISUAL ANALYTICS
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Multi-Modal Performance Analytics</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Radial comparison against Google L4/L5 Software Engineer interview cohorts.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
            <button
              onClick={() => setActiveChartTab('radar')}
              className={`
                px-3 py-1.5 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'radar'
                  ? 'bg-[#0070AD] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              Competency Radar
            </button>
            <button
              onClick={() => setActiveChartTab('bar')}
              className={`
                px-3 py-1.5 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'bar'
                  ? 'bg-[#0070AD] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              Benchmark Comparison
            </button>
          </div>
        </div>

        <div className="h-72 sm:h-80 w-full">
          {activeChartTab === 'radar' ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                <PolarGrid stroke="#CBD5E1" strokeOpacity={0.5} />
                <PolarAngleAxis
                  dataKey="subject"
                  stroke="#64748B"
                  tick={{ fill: 'currentColor', fontSize: 11 }}
                  className="text-slate-700 dark:text-slate-300"
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  stroke="#94A3B8"
                  tick={{ fill: '#94A3B8', fontSize: 9 }}
                />
                <Radar
                  name="Your Score (%)"
                  dataKey="score"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Google Benchmark (80%)"
                  dataKey="benchmark"
                  stroke="#0070AD"
                  fill="#0070AD"
                  fillOpacity={0.15}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" strokeOpacity={0.4} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="candidate"
                  name="Your Score (%)"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="benchmark"
                  name="Cutoff Benchmark (80%)"
                  fill="#94A3B8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="googleAvg"
                  name="Google SWE Cohort (85%)"
                  fill="#0070AD"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* ============================================================
          5. AI MISTAKE DETECTION & TIMESTAMPS
      ============================================================ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              AI Mistake Detection & Moments
            </h2>
          </div>
          <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold">
            Timestamped Diagnostic Highlights
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mistakeCards.map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
            >
              <Card
                variant="default"
                className={`
                  p-5 space-y-4 bg-white/95 dark:bg-[#0B1528]/85 border transition-all flex flex-col justify-between h-full rounded-2xl shadow-sm
                  ${item.severity === 'Commendation'
                    ? 'border-emerald-300 dark:border-emerald-500/40 hover:border-emerald-500'
                    : 'border-slate-200/90 dark:border-white/10 hover:border-amber-400'
                  }
                `}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#0070AD] dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-lg border border-sky-200 dark:border-sky-800/40 flex items-center gap-1 shadow-sm">
                        <Clock className="w-3 h-3" />
                        {item.timestamp}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{item.tag}</span>
                    </div>

                    <Badge
                      variant={item.severity === 'Commendation' ? 'success' : item.severity === 'High Impact' ? 'error' : 'warning'}
                      size="sm"
                    >
                      {item.severity}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200/80 dark:border-white/10 text-xs font-mono text-slate-700 dark:text-slate-300 italic mt-2">
                      {item.snippet}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.aiFeedback}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-[#0070AD] dark:text-[#00C2FF] font-bold block">
                    Targeted Fix:
                  </span>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {item.remediation}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ============================================================
          5.5 PREVENT USER DROP-OFF CALLOUT (SCORE -> GAP -> NEXT STEP -> REASSESSMENT)
      ============================================================ */}
      <Card
        variant="default"
        className="p-6 sm:p-7 border-amber-300 dark:border-amber-500/30 bg-gradient-to-r from-amber-50/90 via-white to-sky-50/50 dark:from-amber-950/20 dark:via-[#0E1524] dark:to-[#0B1528] shadow-md rounded-2xl space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                PRIORITY GAP IDENTIFIED
              </span>
              <Badge variant="warning" size="xs">Needs Improvement</Badge>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Technical Interview Communication & STAR Framing</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Your overall score is <strong>78 / 100</strong>. Your architectural knowledge is sound, but answers lacked quantified business metrics and structured STAR conclusions.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to="/app/practice/interview">
              <Button variant="primary" size="sm" className="shadow-md" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Practice STAR Answers
              </Button>
            </Link>
            <Link to="/app/reassessment">
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                Take Reassessment
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* ============================================================
          6. BOTTOM ACTIONS
      ============================================================ */}
      <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-slate-200/80 dark:border-white/10">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/app/interview/session')}
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Retake Mock Interview
        </Button>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            isLoading={isExporting}
            className="border-slate-300 dark:border-white/20 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white"
            leftIcon={<Download className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />}
          >
            Download PDF Report
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/app/assessment')}
          >
            Assessment Center
          </Button>

          <Link to="/app/dashboard">
            <Button
              variant="primary"
              size="sm"
              className="shadow-md"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Complete Round 03 & View Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InterviewResultPage;
