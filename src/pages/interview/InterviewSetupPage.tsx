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

export type InterviewType = 'HR' | 'Technical' | 'Behavioral' | 'Managerial' | 'Full Interview';

export const InterviewSetupPage: React.FC = () => {
  const navigate = useNavigate();

  // Setup options
  const [selectedType, setSelectedType] = useState<InterviewType>('Full Interview');
  const [targetCompany] = useState('Google');
  const [targetRole] = useState('Software Engineer');
  const [estimatedDuration] = useState('20–30 minutes');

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
    <div className="space-y-8 max-w-5xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-16">
      {/* Top Breadcrumbs */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/journey"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#8E8EA0] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Placement Journey</span>
        </Link>

        <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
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
          variant="ai"
          className="relative p-6 sm:p-10 border-primary-500/40 bg-gradient-to-br from-[#12121E] via-[#0E0E16] to-[#0A0A0F] shadow-modal overflow-hidden space-y-6"
        >
          <div className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 bg-primary-600/15 blur-3xl rounded-full" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 w-72 h-72 bg-emerald-500/10 blur-3xl rounded-full" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-mono font-bold text-primary-300 uppercase tracking-wider bg-primary-950/60 px-2.5 py-0.5 rounded border border-primary-800/40 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5" /> Target: {targetCompany}
                </span>
                <span className="text-[#4B4B5A]">•</span>
                <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {targetRole}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                AI Mock Interview Setup
              </h1>

              <p className="text-sm text-[#8E8EA0] max-w-2xl leading-relaxed">
                Conduct an immersive real-time simulated interview with Placement OS AI. Evaluates speech delivery, WPM velocity, STAR structure, body language posture, and technical depth against Google engineering rubrics.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartDeviceCheck}
                className="w-full justify-center shadow-glow-primary text-sm font-semibold"
                rightIcon={<Video className="w-4 h-4" />}
              >
                Check Camera & Microphone
              </Button>

              <span className="text-[11px] text-center text-[#636375] font-mono">
                Simulated zero-latency proctored setup
              </span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#1C1C28]">
            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Clock className="w-3.5 h-3.5 text-primary-400" />
                <span>Duration</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">{estimatedDuration}</div>
              <span className="text-[10px] text-[#636375]">Adaptive question pacing</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Building className="w-3.5 h-3.5 text-emerald-400" />
                <span>Company Calibrated</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">{targetCompany}</div>
              <span className="text-[10px] text-[#636375]">L4 / L5 SWE Rubric</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>Computer Vision</span>
              </div>
              <div className="text-xl font-bold font-mono text-amber-400">Active Telemetry</div>
              <span className="text-[10px] text-[#636375]">Posture & Eye Contact</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Acoustic NLP</span>
              </div>
              <div className="text-xl font-bold font-mono text-purple-300">WPM + Filler Audit</div>
              <span className="text-[10px] text-[#636375]">Real-time transcription</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Interview Format Selector (HR, Technical, Behavioral, Managerial, Full Interview) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Select Interview Track</h2>
            <p className="text-xs text-[#8E8EA0]">
              Choose the evaluation track tailored to your target preparation phase.
            </p>
          </div>
          <Badge variant="primary" size="sm">5 Specialized Tracks</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {interviewTypes.map((track) => {
            const isSelected = selectedType === track.id;
            return (
              <Card
                key={track.id}
                variant="interactive"
                onClick={() => setSelectedType(track.id)}
                className={`
                  p-5 space-y-3 flex flex-col justify-between transition-all cursor-pointer relative
                  ${isSelected
                    ? 'bg-primary-950/40 border-primary-500/80 shadow-glow-primary ring-1 ring-primary-500/40'
                    : 'bg-[#0B0B0E] border-[#1C1C24] hover:border-[#2C2C3A]'
                  }
                  ${track.popular ? 'lg:col-span-2' : ''}
                `}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={isSelected ? 'primary' : 'outline'} size="sm">
                      {track.badge}
                    </Badge>
                    <span className="text-xs font-mono text-[#8E8EA0]">{track.duration}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white flex items-center justify-between">
                      <span>{track.title}</span>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center text-white">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </h3>
                    <span className="text-xs font-mono text-primary-300/90">{track.questions}</span>
                  </div>

                  <p className="text-xs text-[#8E8EA0] leading-relaxed">
                    {track.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#161620] flex items-center justify-between text-[11px] font-mono text-[#636375]">
                  <span>AI Senior Staff Evaluator</span>
                  <span className="text-emerald-400">Scorecard Included</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Pre-Flight Preparation Guidelines */}
      <Card variant="default" className="p-6 space-y-5 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex items-center gap-2.5 border-b border-[#1C1C24] pb-3">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Interview Best Practices & Guidelines</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5 text-xs text-[#8E8EA0]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
              <span>Maintain direct eye contact with the camera lens rather than looking down at your notes.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
              <span>Structure behavioral answers with the <strong>STAR method</strong> (Situation, Task, Action, Result with numbers).</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
              <span>Target conversational velocity between <strong>130 to 160 WPM</strong> with deliberate 1-second pauses.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
              <span>For system design questions, clarify functional constraints before proposing database and caching schemas.</span>
            </div>
          </div>

          {/* Quick Hardware Readiness Snapshot */}
          <div className="p-4 rounded-xl bg-[#09090D] border border-primary-500/20 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-primary-400" />
                Simulated Device Readiness
              </span>
              <Badge variant="success" size="sm">System OK</Badge>
            </div>

            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex items-center justify-between text-[#8E8EA0]">
                <span className="flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-400" /> FaceTime HD Camera
                </span>
                <span className="text-emerald-400">1080p • 60fps</span>
              </div>

              <div className="flex items-center justify-between text-[#8E8EA0]">
                <span className="flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-emerald-400" /> Studio Voice Mic
                </span>
                <span className="text-emerald-400">Noise Cancelled</span>
              </div>

              <div className="flex items-center justify-between text-[#8E8EA0]">
                <span className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Network Latency
                </span>
                <span className="text-emerald-400">24ms (Optimal)</span>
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
        <div className="pt-4 border-t border-[#1C1C24] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs text-[#8E8EA0]">
              Track: <strong className="text-white">{selectedType}</strong> • Ready to launch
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

            <Link to="/app/company-interview/google/swe/technical">
              <Button
                variant="primary"
                size="sm"
                className="shadow-glow-primary"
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
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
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
                  navigate('/app/company-interview/google/swe/technical');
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
            <div className="aspect-video rounded-xl bg-[#09090D] border border-[#22222E] overflow-hidden relative flex flex-col justify-between p-3">
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#14141E] to-[#0A0A0F]">
                {/* Facial Mesh Reticle */}
                <div className="relative w-28 h-36 border border-dashed border-emerald-500/50 rounded-2xl flex flex-col items-center justify-center">
                  <span className="text-[10px] font-mono text-emerald-400 bg-[#08080C] px-1.5 py-0.5 rounded border border-emerald-800/40">
                    FACE DETECTED
                  </span>
                  <div className="mt-2 text-[9px] font-mono text-[#8E8EA0] text-center">
                    Framing: Optimal<br />Eye Contact: 84%
                  </div>
                </div>
              </div>

              {/* Status Pills */}
              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono">
                <span className="bg-[#0A0A0F]/80 px-2 py-0.5 rounded text-white border border-[#22222E] flex items-center gap-1">
                  <Video className="w-3 h-3 text-emerald-400" /> 1080p HD Video
                </span>
                <span className="bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700/50">
                  Lighting: Good (94%)
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#8E8EA0]">
                <span>Face Position: Centered</span>
                <span className="text-emerald-400">Ready</span>
              </div>
            </div>

            {/* Right: Audio Waveform & Microphone Diagnostics */}
            <div className="p-4 rounded-xl bg-[#09090D] border border-[#22222E] space-y-3.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-primary-400" />
                    Microphone Input
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">Connected</span>
                </div>

                {/* Animated VU Sound Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#8E8EA0]">
                    <span>Voice Waveform Meter</span>
                    <span>{micVolume} dB</span>
                  </div>
                  <div className="h-3 w-full bg-[#14141E] rounded-full overflow-hidden flex items-center p-0.5 gap-0.5">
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
                                : 'bg-emerald-400'
                              : 'bg-[#1E1E2A]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Echo Test Simulation */}
              <div className="space-y-2 pt-2 border-t border-[#1C1C28]">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#8E8EA0]">
                  <span>Echo Test Loopback:</span>
                  <button
                    onClick={handleTestEcho}
                    disabled={isTestingAudioEcho}
                    className="text-primary-300 hover:text-white flex items-center gap-1 text-xs"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{isTestingAudioEcho ? 'Playing echo...' : 'Test Sound'}</span>
                  </button>
                </div>

                <div className="p-2 rounded bg-[#111118] border border-[#1E1E28] text-[11px] font-mono text-[#8E8EA0] flex items-center justify-between">
                  <span>Background Noise:</span>
                  <span className="text-emerald-400">28 dB (Quiet Studio)</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-[#636375]">
                <span>Noise Suppression: AI Enhanced</span>
                <span className="text-emerald-400">Passed</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0B0E] border border-[#1E1E28] text-xs text-[#8E8EA0] flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-white">
              <Shield className="w-3.5 h-3.5 text-primary-400" />
              Proctoring Privacy Check
            </span>
            <span className="font-mono text-emerald-400">No external recording stored</span>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InterviewSetupPage;
