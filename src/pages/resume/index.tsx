import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Plus,
  ShieldCheck,
  Zap,
  Eye,
  Code2,
  X,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import Modal from '../../components/ui/Modal';
import { MOCK_RESUME_ANALYSIS, MOCK_RESUME_METRICS } from '../../data/resume';
import { ResumeMetric } from '../../types/resume';
import api from '../../services/api';

export const ResumePage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analysis] = useState(MOCK_RESUME_ANALYSIS);
  const [atsScore, setAtsScore] = useState(analysis.overallScore);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedFixModal, setSelectedFixModal] = useState<string | null>(null);
  const [addedKeywords, setAddedKeywords] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<ResumeMetric[]>(MOCK_RESUME_METRICS);
  const [appliedFixes, setAppliedFixes] = useState<Record<string, boolean>>({});
  const [uploadStatus, setUploadStatus] = useState('');
  const [localAnalysis, setLocalAnalysis] = useState('');

  const missingKeywords = analysis.keywords.missingKeywords.filter((k) => !addedKeywords.includes(k));
  const foundKeywords = [...analysis.keywords.foundKeywords, ...addedKeywords];

  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 1200);
  };

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && file.type !== 'text/plain') {
      setUploadStatus('Please choose a PDF or plain-text resume.');
      return;
    }
    setIsScanning(true);
    setUploadStatus('Uploading and extracting your resume...');
    setLocalAnalysis('');
    try {
      const form = new FormData(); form.append('file', file);
      const token = localStorage.getItem('placement_os_token');
      const response = await fetch('/api/resumes/upload', { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: form });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.detail || 'Resume upload failed.');
      setUploadStatus(`${payload.data.filename} uploaded. Running Groq cloud analysis...`);
      const result = await api.post<{ analysis: string }>('/api/resumes/ai-analysis');
      setLocalAnalysis(result.data.analysis);
      setUploadStatus('Resume analysis is ready. Your resume can now unlock company Round 1.');
    } catch (error) {
      setUploadStatus(error instanceof Error ? error.message : 'Unable to analyze the resume.');
    } finally {
      setIsScanning(false);
      event.target.value = '';
    }
  };

  const handleAddKeyword = (kw: string) => {
    setAddedKeywords((prev) => [...prev, kw]);
    setAtsScore((prev) => Math.min(100, prev + 2));
    setMetrics((prev) =>
      prev.map((m) => (m.label === 'Keywords' ? { ...m, value: Math.min(99, m.value + 2) } : m))
    );
  };

  const handleApplyFix = (fixKey: string) => {
    setAppliedFixes((prev) => ({ ...prev, [fixKey]: true }));
    setAtsScore((prev) => Math.min(100, prev + 3));
    setSelectedFixModal(null);
    if (fixKey === 'achievements') {
      setMetrics((prev) =>
        prev.map((m) => (m.label === 'Achievements' ? { ...m, value: 88, status: 'good' } : m))
      );
    } else if (fixKey === 'experience') {
      setMetrics((prev) =>
        prev.map((m) => (m.label === 'Experience' ? { ...m, value: 89, status: 'good' } : m))
      );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-br from-[#111116] via-[#14141E] to-[#0D0D12] border border-[#22222E] shadow-xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/40 flex items-center justify-center text-primary-400 shrink-0 shadow-glow-primary" aria-hidden="true">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">ATS Resume Analyzer</h1>
              <Badge variant="ai" size="sm" dot>
                Groq ATS Engine
              </Badge>
              <Badge variant="primary" size="sm">
                Target: {analysis.targetRole}
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1 flex items-center gap-2 flex-wrap">
              <span>Current File: <strong className="text-white font-mono">{analysis.fileName}</strong></span>
              <span>•</span>
              <span>{analysis.lastScannedText}</span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">{analysis.parserCompatibilityRate}% Parser Compatibility</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSimulateScan}
            disabled={isScanning}
            leftIcon={<RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin text-primary-400' : ''}`} />}
          >
            {isScanning ? 'Re-scanning...' : 'Re-Scan ATS'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<Upload className="w-4 h-4" />}
          >
            Upload New Version
          </Button>
          <input ref={fileInputRef} type="file" accept="application/pdf,text/plain" className="hidden" onChange={handleResumeUpload} />
        </div>
      </div>

      {uploadStatus && <div className="rounded-xl border border-primary-500/30 bg-primary-500/10 px-4 py-3 text-sm text-primary-100">{uploadStatus}</div>}
      {localAnalysis && <div className="rounded-2xl border border-[#292936] bg-[#0F0F14] p-5"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white"><Sparkles className="h-4 w-4 text-primary-400" /> Groq cloud resume coaching</div><p className="whitespace-pre-wrap text-sm leading-6 text-[#C4C4D0]">{localAnalysis}</p></div>}

      {/* Hero Score & Quick Metrics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main ATS Score Radial Banner */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0F0F14] border border-[#22222E] flex flex-col items-center justify-center text-center relative group">
          <div className="absolute top-4 right-4">
            <Badge variant="success" size="sm" dot>
              Tier-1 Ready
            </Badge>
          </div>

          <div
            className="relative my-4"
            role="progressbar"
            aria-valuenow={atsScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={`${atsScore} out of 100`}
            aria-label={`Overall ATS score: ${atsScore} out of 100`}
          >
            <div className="w-40 h-40 rounded-full border-8 border-[#1C1C26] flex items-center justify-center relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  stroke="#1E1E28"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  stroke="url(#atsGradient)"
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 68}
                  strokeDashoffset={2 * Math.PI * 68 * (1 - atsScore / 100)}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="atsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="50%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-white tracking-tight">{atsScore}</span>
                <span className="text-xs font-mono text-[#8E8EA0] uppercase">out of 100</span>
              </div>
            </div>
          </div>

          <h2 className="text-base font-semibold text-white">ATS Pass Threshold: 80+</h2>
          <p className="text-xs text-[#8E8EA0] mt-1 max-w-xs">
            Your resume ranks in the <span className="text-emerald-400 font-semibold">top 8%</span> of applicants for Google, Amazon, and Microsoft campus drives.
          </p>

          <div className="w-full grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-[#1F1F2A]">
            <div className="p-2.5 rounded-xl bg-[#14141C] border border-[#242430]">
              <span className="text-[10px] text-[#8E8EA0] uppercase block">Parse Rate</span>
              <span className="text-sm font-bold text-white">99.2%</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#14141C] border border-[#242430]">
              <span className="text-[10px] text-[#8E8EA0] uppercase block">Readability</span>
              <span className="text-sm font-bold text-emerald-400">9.4 / 10</span>
            </div>
          </div>
        </div>

        {/* 6 Core Metrics Grid */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="region" aria-label="Resume component metrics">
          {metrics.map((metric) => {
            const statusText = metric.value >= 90 ? 'Excellent' : metric.value >= 80 ? 'Good' : 'Needs Polish';
            return (
              <div
                key={metric.label}
                className="p-4 rounded-xl bg-[#0E0E13] border border-[#20202A] hover:border-[#2D2D3B] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#A0A0B2]">{metric.label}</span>
                    <span
                      className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                        metric.value >= 90
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : metric.value >= 80
                          ? 'text-primary-400 bg-primary-500/10'
                          : 'text-amber-400 bg-amber-500/10'
                      }`}
                    >
                      {statusText}: {metric.value}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#717182] mt-1.5 leading-relaxed">{metric.description}</p>
                </div>

                <div className="mt-4">
                  <ProgressBar
                    value={metric.value}
                    variant={metric.value >= 90 ? 'success' : metric.value >= 80 ? 'primary' : 'warning'}
                    size="sm"
                    label={`${metric.label} score: ${metric.value}% (${statusText})`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Suggestions & Actionable Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Suggestions List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">AI Diagnostics & Action Items</h2>
            </div>
            <span className="text-xs text-[#8E8EA0]">1 Strength • 3 Optimizations</span>
          </div>

          {/* Strength Item */}
          <div className="p-4 rounded-xl bg-[#0D1612] border border-[#18392B] flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-emerald-300">Strong technical projects</h3>
                <Badge variant="success" size="sm">
                  Passed • 94% Score
                </Badge>
              </div>
              <p className="text-xs text-[#8BA89B] mt-1">
                Your portfolio projects feature distributed architectures, state management, and real production patterns (WebSockets, microservices) that immediately impress engineering managers.
              </p>
            </div>
          </div>

          {/* Suggestion 1: Add measurable achievements */}
          <div className="p-4 rounded-xl bg-[#14120D] border border-[#3A2D14] flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-amber-300">Add measurable achievements</h3>
                {appliedFixes['achievements'] ? (
                  <Badge variant="success" size="sm">Fixed (+3 ATS)</Badge>
                ) : (
                  <Badge variant="warning" size="sm">Action Required • High Priority</Badge>
                )}
              </div>
              <p className="text-xs text-[#A89878] mt-1">
                Several bullet points lack quantifiable business metrics. Resumes with exact % improvements (e.g. "reduced latency by 42%") convert 3.1x higher into Tier-1 on-sites.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={appliedFixes['achievements'] ? 'View applied metrics' : 'Generate STAR metrics with AI'}
                  onClick={() => setSelectedFixModal('achievements')}
                  leftIcon={<Sparkles className="w-3.5 h-3.5 text-primary-400" />}
                >
                  {appliedFixes['achievements'] ? 'View Applied Metrics' : 'Generate STAR Metrics with AI'}
                </Button>
              </div>
            </div>
          </div>

          {/* Suggestion 2: Improve experience descriptions */}
          <div className="p-4 rounded-xl bg-[#14120D] border border-[#3A2D14] flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-amber-300">Improve experience descriptions</h3>
                {appliedFixes['experience'] ? (
                  <Badge variant="success" size="sm">Fixed (+3 ATS)</Badge>
                ) : (
                  <Badge variant="warning" size="sm">Action Required • Medium Priority</Badge>
                )}
              </div>
              <p className="text-xs text-[#A89878] mt-1">
                Passive verbs detected like "Assisted in", "Responsible for". Replace them with active power verbs like "Architected", "Spearheaded", "Optimized".
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={appliedFixes['experience'] ? 'Review active verbs' : 'Rewrite experience with active verbs'}
                  onClick={() => setSelectedFixModal('experience')}
                  leftIcon={<Zap className="w-3.5 h-3.5 text-amber-400" />}
                >
                  {appliedFixes['experience'] ? 'Review Active Verbs' : 'Rewrite with Active Verbs'}
                </Button>
              </div>
            </div>
          </div>

          {/* Suggestion 3: Add missing keywords */}
          <div className="p-4 rounded-xl bg-[#14120D] border border-[#3A2D14] flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-amber-300">Add missing keywords</h3>
                <Badge variant="warning" size="sm">{missingKeywords.length} Missing</Badge>
              </div>
              <p className="text-xs text-[#A89878] mt-1">
                Your target roles regularly screen for cloud caching and telemetry tools. Click to inject them into relevant project bullets:
              </p>
              <div className="flex items-center gap-2 flex-wrap mt-2.5">
                {missingKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    aria-label={`Add keyword ${kw} to resume`}
                    onClick={() => handleAddKeyword(kw)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#241E11] hover:bg-[#342A16] border border-[#483718] text-amber-300 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>{kw}</span>
                  </button>
                ))}
                {missingKeywords.length === 0 && (
                  <span className="text-xs text-emerald-400 font-medium">✓ All critical keywords matched!</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Keyword Match Cloud & Live Annotated Resume Preview */}
        <div className="lg:col-span-5 space-y-4">
          {/* Keyword Match Cloud */}
          <div className="p-5 rounded-2xl bg-[#0F0F14] border border-[#22222E]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-primary-400" aria-hidden="true" />
                <span>ATS Keyword Coverage</span>
              </h3>
              <span className="text-xs font-mono text-emerald-400">91% match</span>
            </div>
            <p className="text-[11px] text-[#8E8EA0] mb-3">
              Algorithms extract terms from JD requirements of Google, Amazon & Tier-1 startups.
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1" role="list" aria-label="Detected ATS keywords">
              {foundKeywords.map((kw) => (
                <span
                  key={kw}
                  role="listitem"
                  className="px-2 py-0.5 rounded-md bg-[#161622] border border-[#2A2A3E] text-primary-300 text-[11px] font-mono"
                >
                  ✓ {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Annotated Resume Preview Snippet */}
          <div className="p-5 rounded-2xl bg-[#0F0F14] border border-[#22222E]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Live ATS Annotation View</span>
              </h3>
              <span className="text-[11px] text-[#636375] font-mono">Page 1 Snippet</span>
            </div>

            <div className="p-4 rounded-xl bg-[#070709] border border-[#1E1E26] font-mono text-[11px] text-[#C4C4D4] space-y-3 leading-relaxed select-none">
              <div>
                <span className="text-white font-bold block text-xs border-b border-[#22222E] pb-1">
                  EXPERIENCE • Frontend Engineering Intern
                </span>
                <p className="mt-1 text-[#8E8EA0]">
                  CloudScale Systems • Bangalore, India (Jan 2025 - Jun 2025)
                </p>
              </div>

              <div className="space-y-1.5 pl-2 border-l-2 border-primary-500/50">
                <p>
                  •{' '}
                  <span className="bg-emerald-500/15 text-emerald-300 px-1 rounded">
                    Architected real-time WebSocket dashboard
                  </span>{' '}
                  reducing page latency by{' '}
                  <span className="bg-emerald-500/20 text-emerald-300 font-bold px-1 rounded">
                    38%
                  </span>{' '}
                  for 12,000 concurrent enterprise users.
                </p>
                <p>
                  • Engineered responsive micro-frontend modules with TypeScript & TailwindCSS, achieving{' '}
                  <span className="bg-emerald-500/20 text-emerald-300 font-bold px-1 rounded">
                    99.4%
                  </span>{' '}
                  unit test coverage.
                </p>
                <p className="text-[#A0A060]">
                  •{' '}
                  <span className="bg-amber-500/20 text-amber-300 px-1 rounded border border-amber-500/40">
                    [Needs Measurable Metric]
                  </span>{' '}
                  Collaborated with product team on client intake workflows.
                </p>
              </div>

              <div>
                <span className="text-white font-bold block text-xs border-b border-[#22222E] pb-1 pt-1">
                  PROJECTS • High-Frequency Placement Engine
                </span>
                <p className="mt-1 pl-2 border-l-2 border-primary-500/50">
                  • Deployed containerized microservices utilizing Docker & Kafka to orchestrate 5,000 mock assessments/min.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Fix Modal */}
      <Modal
        isOpen={!!selectedFixModal}
        onClose={() => setSelectedFixModal(null)}
        title={selectedFixModal === 'achievements' ? 'AI STAR Metric Enhancer' : 'Active Power Verb Rewriter'}
        size="lg"
      >
        {selectedFixModal && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary-500/20 text-primary-400 flex items-center justify-center shrink-0" aria-hidden="true">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#8E8EA0]">
                  Applying Google 'XYZ' formula: Accomplished [X] as measured by [Y], by doing [Z]
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1E1E26]">
              <span className="text-[10px] uppercase font-mono text-[#8E8EA0] block mb-1">Original Resume Bullet</span>
              <p className="text-xs text-[#B0B0C0] line-through">
                "Responsible for building front-end user forms and handling validation."
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0D1812] border border-[#1E3C26]">
              <span className="text-[10px] uppercase font-mono text-emerald-400 block mb-1">
                ✓ AI Recommended High-Impact Replacement
              </span>
              <p className="text-xs text-emerald-200 font-medium leading-relaxed">
                "Spearheaded redesign of mission-critical customer onboarding forms using React & Zod, decreasing form drop-off rate by 27% and preventing 4,000+ monthly validation errors."
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#20202E]">
              <span className="text-xs text-[#8E8EA0] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                ATS Score boost: <strong className="text-emerald-400">+3 Points</strong>
              </span>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSelectedFixModal(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApplyFix(selectedFixModal)}
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Apply Fix to Resume
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ResumePage;
