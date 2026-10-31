import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Mic,
  Shield,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Settings,
  Wifi,
  Volume2,
  Sliders,
  Cpu,
  RefreshCw,
  Eye,
  Check,
  Building,
  Briefcase,
  Layers,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useUserStore } from '../../store/userStore';
import { MOCK_COMPANIES } from '../../data/companies';

export type InterviewType = 'HR' | 'Technical' | 'Behavioral' | 'Managerial' | 'Full Interview' | 'Project Deep-Dive';

export const InterviewSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, targetRole: userTargetRole, targetCompanies: userTargetCompanies } = useUserStore();

  // Dynamic Company & Role Selection
  const defaultCompanyId = React.useMemo(() => {
    const rawTarget = userTargetCompanies?.[0] || profile?.targetCompany || 'google';
    const found = MOCK_COMPANIES.find(
      (c) => c.id.toLowerCase() === rawTarget.toLowerCase() || c.name.toLowerCase() === rawTarget.toLowerCase()
    );
    return found ? found.id : 'google';
  }, [userTargetCompanies, profile?.targetCompany]);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(defaultCompanyId);

  const selectedCompany = React.useMemo(() => {
    return MOCK_COMPANIES.find((c) => c.id === selectedCompanyId) || MOCK_COMPANIES[0];
  }, [selectedCompanyId]);

  const targetCompany = selectedCompany.name;
  const targetRole = selectedCompany.role || userTargetRole || 'Software Engineer';
  const selectedRoleId = `${selectedCompany.id}_swe`;

  // Setup options
  const [selectedType, setSelectedType] = useState<InterviewType>('Full Interview');
  const [estimatedDuration] = useState('20–30 minutes');

  // Map interview track to verified roundId in company blueprint
  const selectedRoundId = React.useMemo(() => {
    switch (selectedType) {
      case 'Technical':
        return 'round-2';
      case 'Behavioral':
        return 'round-4';
      case 'Managerial':
      case 'HR':
        return 'round-4';
      case 'Project Deep-Dive':
        return 'round-3';
      case 'Full Interview':
      default:
        return 'round-2';
    }
  }, [selectedType]);

  const liveInterviewUrl = `/app/company-interview/${selectedCompany.id}/${selectedRoleId}/${selectedRoundId}`;

  // AI Project Deep-Dive State (Module 09)
  const [projectTitle, setProjectTitle] = useState('AI Interview Preparation System');
  const [projectRepo, setProjectRepo] = useState('https://github.com/ranjithan/placementos');
  const [projectStack, setProjectStack] = useState('React 19, FastAPI, PostgreSQL, Whisper, OpenCV');
  const [projectFocus, setProjectFocus] = useState('Architecture & Scalability');

  // Device Check Simulation States
  const [isDeviceCheckOpen, setIsDeviceCheckOpen] = useState(false);
  const [isCheckingDevices, setIsCheckingDevices] = useState(false);
  const [micVolume, setMicVolume] = useState<number>(68);
  const [deviceCheckComplete, setDeviceCheckComplete] = useState<boolean>(false);
  const [isTestingAudioEcho, setIsTestingAudioEcho] = useState(false);

  // Animate audio level bars for simulated microphone
  useEffect(() => {
    const interval = setInterval(() => {
      setMicVolume(Math.floor(45 + Math.random() * 45));
    }, 180);
    return () => clearInterval(interval);
  }, []);

  const interviewTypes = [
    {
      id: 'Full Interview' as InterviewType,
      title: 'Full Interview (Recommended)',
      duration: '25–30 mins',
      questions: '5 Comprehensive Questions',
      description: 'End-to-end Google loop simulation covering background, system design, STAR behavioral, and crisis management.',
      popular: true,
      badge: 'Google Loop Standard',
    },
    {
      id: 'Technical' as InterviewType,
      title: 'Technical & System Design',
      duration: '20–25 mins',
      questions: '4 In-Depth Questions',
      description: 'Distributed systems scalability, database sharding, latency optimization, and memory profiling.',
      badge: 'Core Architecture',
    },
    {
      id: 'Behavioral' as InterviewType,
      title: 'Behavioral (STAR Method)',
      duration: '15–20 mins',
      questions: '4 STAR Scenarios',
      description: 'Googleyness & leadership, resolving conflicting technical opinions, post-mortems, and team dynamics.',
      badge: 'STAR Framework',
    },
    {
      id: 'Managerial' as InterviewType,
      title: 'Managerial & Cross-Functional',
      duration: '15–20 mins',
      questions: '3 Scenario Questions',
      description: 'Production outages, release deadline tradeoffs, scope triage, and stakeholder communication.',
      badge: 'Leadership & Crisis',
    },
    {
      id: 'HR' as InterviewType,
      title: 'HR & Cultural Alignment',
      duration: '10–15 mins',
      questions: '3 Questions',
      description: 'Career motivations, remote collaboration culture, growth trajectory, and compensation expectations.',
      badge: 'Culture & Fit',
    },
    {
      id: 'Project Deep-Dive' as InterviewType,
      title: 'AI Project Deep-Dive Interview',
      duration: '20–25 mins',
      questions: '4 Architectural Questions',
      description: 'Interrogation on your college capstone / personal projects: tech stack decisions, database schemas, API bottlenecks, and scalability.',
      badge: 'Module 09 • Capstone Defense',
      popular: true,
    },
  ];

  const handleStartDeviceCheck = () => {
    setIsCheckingDevices(true);
    setIsDeviceCheckOpen(true);
    setTimeout(() => {
      setIsCheckingDevices(false);
      setDeviceCheckComplete(true);
    }, 1200);
  };

  const handleTestEcho = () => {
    setIsTestingAudioEcho(true);
    setTimeout(() => {
      setIsTestingAudioEcho(false);
    }, 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans selection:bg-[#0070AD]/20 selection:text-[#0070AD] dark:selection:bg-primary-500/30 dark:selection:text-white pb-16">
      {/* Top Breadcrumbs */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/assessment"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assessment Center</span>
        </Link>

        <Badge variant="ai" size="sm" icon={<Sparkles className="w-3.5 h-3.5" />}>
          Round 03 • AI Simulated Interview Room
        </Badge>
      </div>

      {/* Hero Overview Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          variant="default"
          className="relative p-6 sm:p-10 border-slate-200/90 dark:border-sky-500/30 bg-gradient-to-br from-sky-50/80 via-white to-blue-50/30 dark:from-[#0E1A30] dark:via-[#091224] dark:to-[#050A14] shadow-sm dark:shadow-2xl overflow-hidden space-y-6"
        >
          <div className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 bg-[#0070AD]/10 dark:bg-primary-600/15 blur-3xl rounded-full" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 w-72 h-72 bg-emerald-500/10 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center gap-2 bg-sky-100/90 dark:bg-sky-950/70 px-3 py-1.5 rounded-xl border border-sky-300 dark:border-sky-800/60 shadow-sm">
                  <Building className="w-3.5 h-3.5 text-[#0070AD] dark:text-sky-300" />
                  <span className="text-[11px] font-mono font-bold text-[#0070AD] dark:text-sky-300 uppercase tracking-wider">
                    Company:
                  </span>
                  <select
                    id="interview-company-select"
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-1"
                  >
                    {MOCK_COMPANIES.slice(0, 24).map((c) => (
                      <option key={c.id} value={c.id} className="bg-white dark:bg-[#0B1528] text-slate-900 dark:text-white">
                        {c.name} ({c.tier.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/40 shadow-sm">
                  <Briefcase className="w-3.5 h-3.5" /> {targetRole}
                </span>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span className="text-xs font-mono text-purple-600 dark:text-purple-400 font-medium">
                  CTC: {selectedCompany.avgPackage || 'Competitive'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                AI Mock Interview Setup
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Conduct an immersive real-time simulated interview with Placement OS AI. Evaluates speech delivery, WPM velocity, STAR structure, body language posture, and technical depth against {targetCompany} hiring rubrics.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartDeviceCheck}
                className="w-full justify-center shadow-md text-sm font-semibold"
                rightIcon={<Video className="w-4 h-4" />}
              >
                Check Camera & Microphone
              </Button>

              <span className="text-[11px] text-center text-slate-500 dark:text-slate-400 font-mono">
                Simulated zero-latency proctored setup
              </span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-200/80 dark:border-white/10">
            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                <span>Duration</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">{estimatedDuration}</div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Adaptive question pacing</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Building className="w-3.5 h-3.5 text-emerald-500" />
                <span>Calibrated Target</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{targetCompany}</div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">L4 / L5 SWE Rubric</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Shield className="w-3.5 h-3.5 text-amber-500" />
                <span>Computer Vision</span>
              </div>
              <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">Active Telemetry</div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Posture & Eye Contact</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Volume2 className="w-3.5 h-3.5 text-purple-500" />
                <span>Acoustic NLP</span>
              </div>
              <div className="text-xl font-bold font-mono text-purple-600 dark:text-purple-300">WPM + Filler Audit</div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Real-time transcription</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Interview Format Selector */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Select Interview Track</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Choose the evaluation track tailored to your target preparation phase.
            </p>
          </div>
          <Badge variant="primary" size="sm">5 Specialized Tracks</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {interviewTypes.map((track) => {
            const isSelected = selectedType === track.id;
            return (
              <motion.div
                key={track.id}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.99 }}
                className={track.popular ? 'lg:col-span-2' : ''}
              >
                <Card
                  variant="interactive"
                  onClick={() => setSelectedType(track.id)}
                  className={`
                    p-5 space-y-3 flex flex-col justify-between transition-all cursor-pointer relative h-full rounded-2xl
                    ${isSelected
                      ? 'bg-sky-50/90 dark:bg-[#0070AD]/20 border-[#0070AD] dark:border-[#00C2FF] shadow-md ring-2 ring-[#0070AD]/30'
                      : 'bg-white dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                    }
                  `}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={isSelected ? 'primary' : 'outline'} size="sm">
                        {track.badge}
                      </Badge>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{track.duration}</span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>{track.title}</span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] flex items-center justify-center text-white">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </h3>
                      <span className="text-xs font-mono text-[#0070AD] dark:text-[#00C2FF] font-medium">{track.questions}</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {track.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>AI Senior Staff Evaluator</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Scorecard Included</span>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* AI Project Deep-Dive Configuration Card (Module 09) */}
        {selectedType === 'Project Deep-Dive' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.25 }}
          >
            <Card variant="default" className="p-5 sm:p-6 bg-white dark:bg-[#0B1528]/95 border-[#0070AD]/40 dark:border-sky-500/40 space-y-4 shadow-md rounded-2xl">
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-sans">
                    AI Project Deep-Dive Configuration (College Capstone / SIH)
                  </h4>
                </div>
                <Badge variant="primary" size="xs">Module 09</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase block mb-1 font-semibold">
                    Project Title:
                  </label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#070D18] focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:outline-none font-mono"
                    placeholder="e.g. AI Interview Preparation System"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase block mb-1 font-semibold">
                    GitHub Repository / Documentation Link:
                  </label>
                  <input
                    type="text"
                    value={projectRepo}
                    onChange={(e) => setProjectRepo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#070D18] focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:outline-none font-mono"
                    placeholder="https://github.com/username/project"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase block mb-1 font-semibold">
                    Technology Stack:
                  </label>
                  <input
                    type="text"
                    value={projectStack}
                    onChange={(e) => setProjectStack(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#070D18] focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:outline-none font-mono"
                    placeholder="e.g. React 19, FastAPI, PostgreSQL, Redis, Docker"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase block mb-1 font-semibold">
                    Primary Interrogation Focus:
                  </label>
                  <select
                    value={projectFocus}
                    onChange={(e) => setProjectFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#070D18] focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:outline-none font-mono"
                  >
                    <option value="Architecture & Scalability">System Architecture & Scalability Trade-offs</option>
                    <option value="Database & Caching">Database Normalization, Indexes & Redis Caching</option>
                    <option value="Security & Auth">Security, JWT Token Revocation & Data Privacy</option>
                    <option value="Failure & Resilience">Failure Modes, Edge Cases & Error Recovery</option>
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                * The AI interviewer will act as a Senior Technical Lead interrogating your actual architectural choices, database query bottlenecks, and component lifecycles.
              </p>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Pre-Flight Preparation Guidelines */}
      <Card variant="default" className="p-6 space-y-5 bg-white/95 dark:bg-[#0B1528]/85 border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-slate-200/80 dark:border-white/10 pb-3">
          <Shield className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Interview Best Practices & Guidelines</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0 mt-0.5" />
              <span>Maintain direct eye contact with the camera lens rather than looking down at your notes.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0 mt-0.5" />
              <span>Structure behavioral answers with the <strong>STAR method</strong> (Situation, Task, Action, Result with numbers).</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0 mt-0.5" />
              <span>Target conversational velocity between <strong>130 to 160 WPM</strong> with deliberate 1-second pauses.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF] shrink-0 mt-0.5" />
              <span>For system design questions, clarify functional constraints before proposing database and caching schemas.</span>
            </div>
          </div>

          {/* Quick Hardware Readiness Snapshot */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                Hardware Readiness Telemetry
              </span>
              <Badge variant="success" size="sm">System OK</Badge>
            </div>

            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-500" /> FaceTime HD Camera
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">1080p • 60fps</span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-emerald-500" /> Studio Voice Mic
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Noise Cancelled</span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" /> Network Latency
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">24ms (Optimal)</span>
              </div>
            </div>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleStartDeviceCheck}
              className="w-full justify-center text-xs mt-1"
              leftIcon={<Video className="w-3.5 h-3.5" />}
            >
              Run Full Hardware Check
            </Button>
          </div>
        </div>

        {/* Ready Banner & Start Action */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Track: <strong className="text-slate-900 dark:text-white font-semibold">{selectedType}</strong> • Ready to launch
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleStartDeviceCheck}
              leftIcon={<Settings className="w-3.5 h-3.5" />}
            >
              Device Check
            </Button>

            <Link to={liveInterviewUrl}>
              <Button
                variant="primary"
                size="sm"
                className="shadow-md"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Enter Interview Room
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* ============================================================
          SIMULATED DEVICE CHECK MODAL (Zero WebRTC / Pure Mock)
      ============================================================ */}
      <Modal
        isOpen={isDeviceCheckOpen}
        onClose={() => setIsDeviceCheckOpen(false)}
        title="Hardware & Environment Diagnostics"
        description="Verify audio waveform capture, camera angle framing, and ambient acoustic levels."
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> All diagnostic checks passed
            </span>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setIsDeviceCheckOpen(false)}>
                Done
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setIsDeviceCheckOpen(false);
                  navigate(liveInterviewUrl);
                }}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Launch Interview
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Simulated Video & Audio Testing Viewport */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Camera Frame Simulation */}
            <div className="aspect-video rounded-2xl bg-slate-100 dark:bg-[#09090D] border border-slate-200 dark:border-[#22222E] overflow-hidden relative flex flex-col justify-between p-3 shadow-inner">
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-slate-200/50 to-slate-100 dark:from-[#14141E] dark:to-[#0A0A0F]">
                {/* Facial Mesh Reticle */}
                <div className="relative w-28 h-36 border-2 border-dashed border-emerald-500/70 rounded-2xl flex flex-col items-center justify-center shadow-sm">
                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-white/90 dark:bg-[#08080C] px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800/40 font-bold">
                    FACE DETECTED
                  </span>
                  <div className="mt-2 text-[9px] font-mono text-slate-600 dark:text-slate-400 text-center">
                    Framing: Optimal<br />Eye Contact: 84%
                  </div>
                </div>
              </div>

              {/* Status Pills */}
              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono">
                <span className="bg-white/90 dark:bg-[#0A0A0F]/80 px-2 py-0.5 rounded-md text-slate-800 dark:text-white border border-slate-200 dark:border-[#22222E] flex items-center gap-1 shadow-sm">
                  <Video className="w-3 h-3 text-emerald-500" /> 1080p HD Video
                </span>
                <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-700/50 font-semibold">
                  Lighting: Good (94%)
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-400">
                <span>Position: Centered</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Ready</span>
              </div>
            </div>

            {/* Right: Audio Waveform & Microphone Diagnostics */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#09090D] border border-slate-200 dark:border-[#22222E] space-y-3.5 flex flex-col justify-between shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                    Microphone Input
                  </span>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">Connected</span>
                </div>

                {/* Animated VU Sound Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>Voice Waveform Meter</span>
                    <span className="font-bold">{micVolume} dB</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-[#14141E] rounded-full overflow-hidden flex items-center p-0.5 gap-0.5 border border-slate-200 dark:border-transparent">
                    {Array.from({ length: 24 }).map((_, i) => {
                      const isActive = i < (micVolume / 100) * 24;
                      const isHigh = i > 18;
                      return (
                        <div
                          key={i}
                          className={`h-full flex-1 rounded-sm transition-all duration-75 ${
                            isActive
                              ? isHigh
                                ? 'bg-amber-400'
                                : 'bg-emerald-500'
                              : 'bg-slate-200 dark:bg-[#1E1E2A]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Echo Test Simulation */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#1C1C28]">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  <span>Echo Test Loopback:</span>
                  <button
                    onClick={handleTestEcho}
                    disabled={isTestingAudioEcho}
                    className="text-[#0070AD] dark:text-sky-300 hover:underline flex items-center gap-1 text-xs font-semibold"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{isTestingAudioEcho ? 'Playing echo...' : 'Test Sound'}</span>
                  </button>
                </div>

                <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#111118] border border-slate-200 dark:border-[#1E1E28] text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>Ambient Noise:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">28 dB (Quiet Studio)</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>Noise Suppression: Active</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Passed</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B0B0E] border border-slate-200 dark:border-[#1E1E28] text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-900 dark:text-white font-medium">
              <Shield className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              Proctoring Privacy Check
            </span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">Zero external recording stored</span>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InterviewSetupPage;
