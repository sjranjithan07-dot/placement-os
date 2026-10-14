import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  Code2,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Shield,
  Award,
  Terminal,
  FileCode,
  ArrowLeft,
  Sparkles,
  Layers,
  AlertCircle,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

export const CodingIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('python');
  const { user } = useAuthStore();

  const languages = [
    {
      id: 'cpp',
      name: 'C++',
      version: 'C++ 20 (GCC 13.2)',
      icon: '⚙️',
      description: 'Ultra-fast runtime execution, STL algorithms & vectors.',
      popularFor: 'Competitive Programming, High Performance',
    },
    {
      id: 'java',
      name: 'Java',
      version: 'Java 21 (OpenJDK LTS)',
      icon: '☕',
      description: 'Strict typing, robust Collection framework & Streams.',
      popularFor: 'Enterprise Systems, Big Tech Standard',
    },
    {
      id: 'python',
      name: 'Python',
      version: 'Python 3.12',
      icon: '🐍',
      description: 'Expressive syntax, built-in collections & bisect modules.',
      popularFor: 'Rapid Prototyping, Clean Algorithms',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      version: 'Node.js v20 LTS',
      icon: '🟨',
      description: 'V8 engine optimization, ES6+ Map/Set/TypedArrays.',
      popularFor: 'Full-Stack & Web Systems Engineering',
    },
  ];

  const questionsOverview = [
    {
      num: '01',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      category: 'Sliding Window & Hash Maps',
      points: '30 pts',
    },
    {
      num: '02',
      title: 'Course Schedule II - Order of Dependencies',
      difficulty: 'Medium',
      category: 'Graphs & Topological Sort',
      points: '35 pts',
    },
    {
      num: '03',
      title: 'Trapping Rain Water - Volumetric Capacity',
      difficulty: 'Hard',
      category: 'Two Pointers & Dynamic Programming',
      points: '35 pts',
    },
  ];

  const rules = [
    'Duration is exactly 90 minutes. Countdown runs continuously across all 3 problems.',
    'You may freely navigate between problems and switch programming languages at any point.',
    'Code is evaluated on hidden test cases (20 test cases per problem), time & space complexity, and clean code quality.',
    'Full-screen VS Code IDE sandbox equipped with syntax highlighting, automatic indentation, and sample test case execution.',
    'Target Cutoff for Google Software Engineer technical round qualification is 80/100 points.',
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* Top Navigation & Status */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/assessment"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#8E8EA0] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assessment Center</span>
        </Link>

        <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
          Round 02 • Technical Assessment
        </Badge>
      </div>

      {/* Main Hero Card */}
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
                <span className="text-xs font-mono font-bold text-primary-300 uppercase tracking-wider bg-primary-950/60 px-2.5 py-0.5 rounded border border-primary-800/40">
                  Target Company: Google
                </span>
                <span className="text-[#4B4B5A]">•</span>
                <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> Tier-1 Algorithmic Benchmark
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Software Engineer Coding Assessment
              </h1>

              <p className="text-sm text-[#8E8EA0] max-w-2xl leading-relaxed">
                Standardized Google technical screening round evaluating algorithmic efficiency, distributed systems data structures, edge-case resilience, and code design.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <Link to="/app/coding/workspace">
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
                VS Code Integrated Sandbox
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
              <div className="text-xl font-bold font-mono text-white">90 minutes</div>
              <span className="text-[10px] text-[#636375]">30 mins / problem avg</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Questions</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">3 Problems</div>
              <span className="text-[10px] text-[#636375]">2 Medium, 1 Hard</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
                <span>Languages</span>
              </div>
              <div className="text-xl font-bold font-mono text-amber-400">4 Supported</div>
              <span className="text-[10px] text-[#636375]">C++, Java, Python, JS</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09090D] border border-[#1C1C24] space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0]">
                <Award className="w-3.5 h-3.5 text-purple-400" />
                <span>Cutoff Score</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">80 / 100</div>
              <span className="text-[10px] text-[#636375]">Google SWE Threshold</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Language Options Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Language Options</h2>
            <p className="text-xs text-[#8E8EA0]">
              Choose your preferred language for the editor. You can also switch dynamically inside the workspace.
            </p>
          </div>
          <Badge variant="outline" size="sm">Multi-Language Sandbox</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {languages.map((lang) => {
            const isSelected = selectedLanguage === lang.id;
            return (
              <Card
                key={lang.id}
                variant="interactive"
                onClick={() => setSelectedLanguage(lang.id)}
                className={`
                  p-5 space-y-3 flex flex-col justify-between transition-all cursor-pointer
                  ${isSelected
                    ? 'bg-primary-950/40 border-primary-500/80 shadow-glow-primary'
                    : 'bg-[#0B0B0E] border-[#1C1C24] hover:border-[#2C2C3A]'
                  }
                `}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{lang.icon}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isSelected ? 'bg-primary-500 text-white font-bold' : 'bg-[#181822] text-[#8E8EA0]'}`}>
                      {lang.id.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {lang.name}
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-primary-400" />}
                    </h3>
                    <span className="text-[11px] font-mono text-primary-300/80">{lang.version}</span>
                  </div>

                  <p className="text-xs text-[#8E8EA0] leading-relaxed">
                    {lang.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#161620] text-[10px] font-mono text-[#636375]">
                  <span>{lang.popularFor}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Problem Set Pre-flight List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Assessment Problem Set</h2>
            <p className="text-xs text-[#8E8EA0]">
              3 algorithm problems calibrated for Google Software Engineering Rounds.
            </p>
          </div>
          <Badge variant="primary" size="sm">3 Problems</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {questionsOverview.map((prob) => (
            <Card
              key={prob.num}
              variant="default"
              className="p-5 space-y-3 bg-[#0B0B0E] border-[#1C1C24] flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-primary-400 bg-primary-950/60 px-2.5 py-0.5 rounded border border-primary-800/40">
                    Problem {prob.num}
                  </span>
                  <Badge variant={prob.difficulty === 'Medium' ? 'warning' : 'outline'} size="sm">
                    {prob.difficulty}
                  </Badge>
                </div>

                <h3 className="text-sm font-bold text-white leading-snug">
                  {prob.title}
                </h3>
                <p className="text-xs text-[#8E8EA0]">
                  {prob.category}
                </p>
              </div>

              <div className="pt-3 border-t border-[#161620] flex items-center justify-between text-xs font-mono">
                <span className="text-[#636375]">Weightage</span>
                <span className="text-emerald-400 font-semibold">{prob.points}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Rules & Environment Instructions */}
      <Card variant="default" className="p-6 space-y-5 bg-[#0B0B0E] border-[#1C1C24]">
        <div className="flex items-center gap-2.5 border-b border-[#1C1C24] pb-3">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Evaluation Guidelines & Proctoring Code</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {rules.map((rule, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-[#8E8EA0]">
                <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[#09090D] border border-primary-500/20 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-primary-300 font-semibold font-mono">
              <Cpu className="w-4 h-4" />
              <span>VS Code Integrated Environment</span>
            </div>
            <p className="text-[#8E8EA0] leading-relaxed">
              The workspace includes Monaco Editor with complete auto-closing brackets, syntax error linter, test case execution runner, and interactive stdout console.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] font-mono text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sandboxed Execution Engine active</span>
            </div>
          </div>
        </div>

        {/* Ready Banner & Action CTA */}
        <div className="pt-4 border-t border-[#1C1C24] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs text-[#8E8EA0]">
              Candidate: <strong className="text-white">{user?.name || 'Candidate'}</strong> • System ready
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate('/app/journey')}>
              Cancel
            </Button>
            <Link to="/app/coding/workspace">
              <Button
                variant="primary"
                size="sm"
                className="shadow-glow-primary"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Launch Workspace
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CodingIntroPage;
