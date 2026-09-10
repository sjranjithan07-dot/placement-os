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

export const InterviewResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeChartTab, setActiveChartTab] = useState<'radar' | 'bar'>('radar');
  const [selectedTimestamp, setSelectedTimestamp] = useState<string>('01:42');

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

  // Body Language:
  // Eye Contact: 82%, Posture: 76%, Facial Expression: 84%, Head Movement: 71%, Hand Gestures: 68%, Camera Position: 92%
  const bodyLanguageMetrics = [
    { label: 'Camera Position', value: 92, note: 'Eye-level framing maintained' },
    { label: 'Facial Expression', value: 84, note: 'Engaged & receptive' },
    { label: 'Eye Contact', value: 82, note: 'Direct lens connection' },
    { label: 'Posture', value: 76, note: 'Centered, slight lean forward' },
    { label: 'Head Movement', value: 71, note: 'Natural affirmative nodding' },
    { label: 'Hand Gestures', value: 68, note: 'Restrained, used for system diagrams' },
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
    <div className="space-y-8 max-w-6xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-16">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
        <div className="flex items-center gap-2">
          <Link
            to="/app/interview"
            className="text-xs font-mono text-[#8E8EA0] hover:text-white transition-colors"
          >
            ← Mock Interview Hub
          </Link>
          <span className="text-[#3A3A4A]">•</span>
          <span className="text-xs text-primary-300 font-mono">
            Round 03 Diagnostic Scorecard • Google SWE Track
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
            Candidate Qualified (78%)
          </Badge>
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
          variant="ai"
          className="relative p-6 sm:p-8 border-primary-500/40 bg-gradient-to-br from-[#12121E] via-[#0E0E16] to-[#0A0A0F] shadow-modal overflow-hidden space-y-6"
        >
          {/* Glowing Orbs */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-primary-600/20 blur-3xl rounded-full" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/15 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Overall 78% Gauge */}
            <div className="flex items-center gap-6">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border border-primary-500/50 bg-primary-950/40 flex flex-col items-center justify-center shrink-0 shadow-glow-primary relative">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-white">
                  {overallMetrics.overallScore}%
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E8EA0] mt-0.5">
                  Overall Score
                </span>
                <span className="absolute -top-2.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-emerald-500 text-black border border-emerald-300">
                  QUALIFIED
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="success" size="sm">
                    {overallMetrics.status}
                  </Badge>

                  <span className="text-xs font-mono text-[#8E8EA0]">
                    Percentile: <strong className="text-white">{overallMetrics.percentile}th</strong>
                  </span>

                  <span className="text-[#3A3A4A] hidden sm:inline">•</span>

                  <span className="text-xs font-mono text-primary-300">
                    Target: Google Software Engineer
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Google Mock Interview Cleared
                </h1>

                <p className="text-xs sm:text-sm text-[#8E8EA0] max-w-xl leading-relaxed">
                  Your overall score of 78% meets the benchmark for Google engineering loops. High scores in Professionalism (88%) and Communication (84%) demonstrate strong candidate executive presence.
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="shrink-0 flex flex-col gap-2.5 min-w-[200px]">
              <Link to="/app/journey">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-glow-primary font-semibold text-sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Return to Journey Hub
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
          <div className="relative z-10 pt-5 border-t border-[#1C1C28] grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            {overallMetrics.competencies.map((comp, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] space-y-1">
                <div className="flex items-center justify-between text-[#8E8EA0] text-[11px]">
                  <span>{comp.name}</span>
                  <span className="text-white font-bold">{comp.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#181822] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${comp.score}%`, backgroundColor: comp.color }}
                  />
                </div>
                <span className="text-[10px] text-[#636375] block">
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
        <Card variant="default" className="p-6 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
          <div className="flex items-center justify-between border-b border-[#1C1C24] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-950/60 border border-primary-800/40 flex items-center justify-center text-primary-400">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Speech Analysis</h3>
                <span className="text-xs text-[#8E8EA0]">Acoustic cadence, filler audit & fluency</span>
              </div>
            </div>
            <Badge variant="primary" size="sm">Audio NLP</Badge>
          </div>

          {/* Key Summary Stats Cards */}
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            {/* Speaking Speed: 142 WPM */}
            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-0.5">
              <span className="text-[10px] uppercase text-[#8E8EA0] block">Speaking Speed</span>
              <span className="text-xl font-bold text-emerald-400">{speechAnalysis.speakingSpeed}</span>
              <span className="text-[10px] text-[#636375] block">{speechAnalysis.speedStatus}</span>
            </div>

            {/* Filler Words: 18 */}
            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-0.5">
              <span className="text-[10px] uppercase text-[#8E8EA0] block">Filler Words</span>
              <span className="text-xl font-bold text-amber-400">{speechAnalysis.fillerWords}</span>
              <span className="text-[10px] text-[#636375] block">{speechAnalysis.fillerStatus}</span>
            </div>

            {/* Pauses: Good */}
            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-0.5">
              <span className="text-[10px] uppercase text-[#8E8EA0] block">Pauses</span>
              <span className="text-xl font-bold text-emerald-400">{speechAnalysis.pauses}</span>
              <span className="text-[10px] text-[#636375] block">Natural Cadence</span>
            </div>
          </div>

          {/* Grammar, Vocabulary, Pronunciation, Fluency Progress Meters */}
          <div className="space-y-3.5 pt-1">
            {speechAnalysis.metrics.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-white font-medium">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#636375] text-[11px]">Benchmark: {item.benchmark}</span>
                    <span className="text-emerald-400 font-bold">{item.value}%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#14141C] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] text-xs text-[#8E8EA0] leading-relaxed">
            <strong className="text-white font-semibold">Diagnostic Cadence:</strong> {speechAnalysis.pauseNote}. Eliminating the 18 filler words will increase overall speech authority by ~6%.
          </div>
        </Card>

        {/* ============================================================
            RIGHT: BODY LANGUAGE (Computer Vision Analysis)
        ============================================================ */}
        <Card variant="default" className="p-6 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
          <div className="flex items-center justify-between border-b border-[#1C1C24] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
                <Eye className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Body Language</h3>
                <span className="text-xs text-[#8E8EA0]">Computer vision pose & eye tracking</span>
              </div>
            </div>
            <Badge variant="success" size="sm">Vision Monitored</Badge>
          </div>

          {/* 6 Body Language Metrics Progress Bars */}
          <div className="space-y-3.5">
            {bodyLanguageMetrics.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-white font-medium">{item.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#636375] text-[10px] hidden sm:inline">{item.note}</span>
                    <span className="text-emerald-400 font-bold">{item.value}%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#14141C] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-primary-400 rounded-full transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A22] text-xs text-[#8E8EA0] leading-relaxed">
            <strong className="text-white font-semibold">Visual Telemetry Verdict:</strong> Camera Position (92%) and Facial Expression (84%) were top-tier. Hand gestures (68%) dropped during the system design question; using virtual whiteboard drawing gestures is recommended.
          </div>
        </Card>
      </div>

      {/* ============================================================
          3. COMMUNICATION COMPETENCY MATRIX
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex items-center justify-between border-b border-[#1C1C24] pb-4 flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary-400" />
              <h3 className="text-base font-bold text-white">Communication Competency Profile</h3>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Granular breakdown across the 7 critical Google behavioral dimensions.
            </p>
          </div>
          <Badge variant="outline" size="sm">7 Dimensions</Badge>
        </div>

        {/* 7 Horizontal Competency Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {communicationMetrics.map((comm, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-2 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">{comm.label}</span>
                <span className={`text-base font-mono font-bold ${comm.value >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {comm.value}%
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#14141C] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${comm.value}%`,
                    backgroundColor: comm.value >= 80 ? '#10B981' : '#F59E0B',
                  }}
                />
              </div>

              <span className="text-[10px] font-mono text-[#636375]">
                {comm.value >= 80 ? 'Exceeds Expectations' : 'Developing Area'}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* ============================================================
          4. RECHARTS RADAR & BAR VISUAL ANALYTICS
      ============================================================ */}
      <Card variant="default" className="p-6 md:p-8 space-y-6 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1C24] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary-400" />
              <h3 className="text-base font-bold text-white">Multi-Modal Performance Graph</h3>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Radial comparison against Google L4/L5 Software Engineer interview cohorts.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#121218] border border-[#22222E]">
            <button
              onClick={() => setActiveChartTab('radar')}
              className={`
                px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'radar'
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-[#8E8EA0] hover:text-white'
                }
              `}
            >
              Competency Radar
            </button>
            <button
              onClick={() => setActiveChartTab('bar')}
              className={`
                px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-all
                ${activeChartTab === 'bar'
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-[#8E8EA0] hover:text-white'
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
                <PolarGrid stroke="#22222E" />
                <PolarAngleAxis
                  dataKey="subject"
                  stroke="#8E8EA0"
                  tick={{ fill: '#A0A0B5', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  stroke="#262632"
                  tick={{ fill: '#636375', fontSize: 9 }}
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
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.1}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#111116',
                    borderColor: '#262632',
                    borderRadius: '10px',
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
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A24" />
                <XAxis dataKey="name" stroke="#8E8EA0" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#8E8EA0" fontSize={11} tickLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#111116',
                    borderColor: '#262632',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="candidate"
                  name="Your Score (%)"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="benchmark"
                  name="Cutoff Benchmark (80%)"
                  fill="#475569"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="googleAvg"
                  name="Google SWE Cohort (85%)"
                  fill="#6366F1"
                  radius={[4, 4, 0, 0]}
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
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">AI Mistake Detection & Moments</h2>
          </div>
          <span className="text-xs font-mono text-amber-400 font-semibold">
            Timestamped Diagnostic Highlights
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mistakeCards.map((item, idx) => (
            <Card
              key={idx}
              variant="default"
              className={`
                p-5 space-y-4 bg-[#09090D] border transition-all flex flex-col justify-between
                ${item.severity === 'Commendation'
                  ? 'border-emerald-500/30 hover:border-emerald-500/60'
                  : 'border-[#1E1E28] hover:border-amber-500/40'
                }
              `}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-primary-300 bg-primary-950/60 px-2.5 py-0.5 rounded border border-primary-800/40 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.timestamp}
                    </span>
                    <span className="text-xs text-[#8E8EA0] font-mono">{item.tag}</span>
                  </div>

                  <Badge
                    variant={item.severity === 'Commendation' ? 'success' : item.severity === 'High Impact' ? 'error' : 'warning'}
                    size="sm"
                  >
                    {item.severity}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <div className="p-2.5 rounded-lg bg-[#050508] border border-[#1A1A22] text-xs font-mono text-[#A5A5B8] italic mt-2">
                    {item.snippet}
                  </div>
                </div>

                <p className="text-xs text-[#8E8EA0] leading-relaxed">
                  {item.aiFeedback}
                </p>
              </div>

              <div className="pt-3 border-t border-[#161620] space-y-1">
                <span className="text-[10px] uppercase font-mono text-primary-400 font-semibold block">
                  Targeted Fix:
                </span>
                <p className="text-xs text-white leading-relaxed">
                  {item.remediation}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ============================================================
          5.5 PREVENT USER DROP-OFF CALLOUT (SCORE -> GAP -> NEXT STEP -> REASSESSMENT)
      ============================================================ */}
      <Card variant="ai" className="p-6 border-primary-500/40 bg-gradient-to-r from-[#12121C] via-[#0E0E14] to-[#0A0A0E] shadow-glow-primary space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                YOUR BIGGEST GAP IDENTIFIED
              </span>
              <Badge variant="warning" size="xs">Needs Improvement</Badge>
            </div>
            <h3 className="text-base font-bold text-white">Technical Interview Communication & STAR Framing</h3>
            <p className="text-xs text-[#8E8EA0] max-w-xl leading-relaxed">
              Your overall score is <strong>72 / 100</strong>. Your architectural knowledge is sound, but answers lacked quantified business metrics and structured STAR conclusions.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to="/app/practice/interview">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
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
      <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-[#1C1C24]">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/app/interview/session')}
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Retake Mock Interview
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/app/journey')}
          >
            Placement Roadmap
          </Button>

          <Link to="/app/journey">
            <Button
              variant="primary"
              size="sm"
              className="shadow-glow-primary"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Complete Round 03 & Proceed
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InterviewResultPage;
