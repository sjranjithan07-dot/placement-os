import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Shield,
  Award,
  Layers,
  Sparkles,
  BarChart2,
  BrainCircuit,
  FileText,
  PieChart,
  ArrowLeft,
  Flame,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

export const AptitudeIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const sections = [
    {
      name: 'Quantitative',
      questions: '10 Questions',
      topics: 'Speed Distance Time, Probability, Percentages, Work & Time, P&L',
      icon: BarChart2,
      accent: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40',
    },
    {
      name: 'Logical',
      questions: '10 Questions',
      topics: 'Syllogisms, Blood Relations, Coding-Decoding, Seating Arrangements',
      icon: BrainCircuit,
      accent: 'text-primary-400 bg-primary-950/40 border-primary-800/40',
    },
    {
      name: 'Verbal',
      questions: '10 Questions',
      topics: 'Reading Comprehension, Sentence Correction, Vocabulary, Para Jumbles',
      icon: FileText,
      accent: 'text-amber-400 bg-amber-950/40 border-amber-800/40',
    },
    {
      name: 'Data Interpretation',
      questions: '10 Questions',
      topics: 'Bar Charts, Pie Charts, Tables, Caselets, Trend Analytics',
      icon: PieChart,
      accent: 'text-purple-400 bg-purple-950/40 border-purple-800/40',
    },
  ];

  const guidelines = [
    'The assessment runs for 60 minutes continuously without pause.',
    '40 total multiple-choice questions across 4 mandatory sections.',
    'Negative marking is active: +1.0 for correct, -0.25 for incorrect answers.',
    'You may mark questions for review and navigate freely between sections.',
    'A minimum overall score of 80% is required to clear Round 01 for Tier-1 drives.',
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Top Breadcrumb / Back Link */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/assessment"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#8E8EA0] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assessment Center</span>
        </Link>

        <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
          Round 01 Screening Standard
        </Badge>
      </div>

      {/* Hero Banner Card */}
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
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-primary-300 uppercase tracking-wider">
                  Diagnostic Gateway
                </span>
                <span className="text-[#4B4B5A]">•</span>
                <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> Google Tier-1 Calibrated
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Aptitude & Logic Assessment
              </h1>

              <p className="text-sm text-[#8E8EA0] max-w-2xl leading-relaxed">
                Standardized high-speed pre-placement screening evaluating quantitative arithmetic, logical deduction, verbal reasoning, and data interpretation.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <Link to="/app/aptitude/test">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-glow-primary text-sm font-semibold"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Start Assessment
                </Button>
              </Link>

              <span className="text-[11px] text-center text-[#636375] font-mono">
                Full-screen distraction-free mode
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
              <div className="text-xl font-bold font-mono text-white">60 min</div>
              <span className="text-[10px] text-[#636375]">Timed countdown</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Questions</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">40</div>
              <span className="text-[10px] text-[#636375]">4 sections (10 each)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Negative Marking</span>
              </div>
              <div className="text-xl font-bold font-mono text-amber-400">Yes (-0.25)</div>
              <span className="text-[10px] text-[#636375]">+1.0 correct / -0.25 wrong</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Award className="w-3.5 h-3.5 text-purple-400" />
                <span>Passing Cutoff</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">80%</div>
              <span className="text-[10px] text-[#636375]">Tier-1 Benchmark: 32/40</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Sections Overview Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Assessment Sections</h2>
            <p className="text-xs text-[#8E8EA0]">
              The 40 questions are divided equally across 4 core competencies.
            </p>
          </div>
          <Badge variant="primary" size="sm">4 Modules</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <Card
                key={idx}
                variant="interactive"
                className="p-5 space-y-3 flex flex-col justify-between bg-[#0B0B0E] border-[#1C1C24] hover:border-[#2C2C3A]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${sec.accent}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#8E8EA0]">{sec.questions}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white">{sec.name}</h3>
                  <p className="text-[11px] text-[#8E8EA0] leading-relaxed">
                    {sec.topics}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#161620] flex items-center justify-between text-[10px] font-mono text-[#636375]">
                  <span>Weightage: 25%</span>
                  <span className="text-emerald-400">10 Marks</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Instructions & Proctored Guidelines */}
      <Card variant="default" className="p-6 space-y-5 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex items-center gap-2.5 border-b border-[#1C1C24] pb-3">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Guidelines & Examination Code</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {guidelines.map((rule, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-[#8E8EA0]">
                <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[#09090D] border border-amber-900/40 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-amber-400 font-semibold font-mono">
              <AlertTriangle className="w-4 h-4" />
              <span>Negative Marking Caution</span>
            </div>
            <p className="text-[#8E8EA0] leading-relaxed">
              Every incorrect answer deducts <strong className="text-white font-mono">0.25 marks</strong>. It is strongly advised to skip uncertain questions rather than making speculative guesses.
            </p>
          </div>
        </div>

        {/* Ready Banner & Start Assessment Button */}
        <div className="pt-4 border-t border-[#1C1C24] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs text-[#8E8EA0]">
              Candidate Cockpit: <strong className="text-white">{user?.name || 'Candidate'}</strong> • System ready
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate('/app/journey')}>
              Cancel
            </Button>
            <Link to="/app/aptitude/test">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Start Assessment Now
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AptitudeIntroPage;
