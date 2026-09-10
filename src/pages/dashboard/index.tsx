import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileText,
  Code2,
  Video,
  CheckCircle2,
  Lock,
  Play,
  Zap,
  Target,
  ChevronRight,
  AlertTriangle,
  RotateCcw,
  Compass,
  Building2,
  Briefcase,
  Layers,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ReadinessScore from '../../components/ui/ReadinessScore';
import BeforeAfterScore from '../../components/ui/BeforeAfterScore';
import ProgressBar from '../../components/ui/ProgressBar';
import { useUserStore } from '../../store/userStore';
import { useAssessmentStore } from '../../store/assessmentStore';
import { MOCK_TOP_SKILL_GAPS } from '../../data/skillData';
import { MOCK_RECOMMENDATIONS } from '../../data/recommendationData';
import { MOCK_REASSESSMENT_DATA } from '../../data/reassessmentData';

export const DashboardPage: React.FC = () => {
  const { profile, targetRole } = useUserStore();
  const { aptitudePassed, codingPassed } = useAssessmentStore();
  const navigate = useNavigate();

  const primaryGap = MOCK_TOP_SKILL_GAPS[0];
  const primaryRecommendation = MOCK_RECOMMENDATIONS[0];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-sans selection:bg-primary-500/30 selection:text-white pb-12">
      {/* ==========================================
          1. HEADER SECTION & TARGET ROLE
      ========================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F2A] pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Good morning, {profile.name} 👋
            </h1>
            <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
              Candidate Cockpit
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs md:text-sm text-[#8E8EA0] flex-wrap">
            <span>Preparing for:</span>
            <Link
              to="/app/settings"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#181824] border border-[#2B2B3C] text-white font-semibold hover:border-primary-500 transition-colors"
              title="Click to change target role in settings"
            >
              <Briefcase className="w-3 h-3 text-primary-400" />
              <span>{targetRole || 'Full Stack Developer'}</span>
            </Link>
            <span className="text-[#636375]">•</span>
            <span>Targeting Tier-1 Product drives</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link to="/app/reassessment">
            <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
              Reassessment
            </Button>
          </Link>
          <Link to="/app/skill-gaps">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Skill Gap Analysis
            </Button>
          </Link>
        </div>
      </div>

      {/* ==========================================
          2. HIERARCHY LEVEL 1: PLACEMENT READINESS SCORE
      ========================================== */}
      <section aria-labelledby="readiness-heading">
        <ReadinessScore
          score={82}
          delta={12}
          breakdown={{
            resume: 88,
            aptitude: 91,
            coding: 84,
            interview: 69,
            communication: 71,
          }}
          primaryGapTitle={primaryGap.skillName}
          primaryGapCurrent={primaryGap.currentScore}
          primaryGapTarget={primaryGap.targetScore}
        />
      </section>

      {/* ==========================================
          3. HIERARCHY LEVEL 2 & 3: BIGGEST GAP & RECOMMENDED NEXT STEP
          "What should I do next?"
      ========================================== */}
      <section aria-labelledby="next-step-heading">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Recommended Action Callout Banner */}
          <Card
            variant="ai"
            className="lg:col-span-8 p-6 border-l-4 border-l-primary-500 bg-gradient-to-r from-[#12121C] via-[#0E0E16] to-[#0A0A0E] shadow-glow-primary flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] font-mono font-bold text-primary-300 tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  RECOMMENDED NEXT STEP
                </span>
                <Badge variant="warning" size="xs">
                  Highest Preparation ROI
                </Badge>
              </div>

              <div>
                <h3 className="text-lg md:text-xl font-extrabold text-white tracking-tight">
                  Practice Technical Interview Communication
                </h3>
                <p className="text-xs text-[#8E8EA0] leading-relaxed mt-1">
                  Your recent interview answers were technically correct but lacked structured explanations. This is currently your single biggest gap preventing Tier-1 qualification.
                </p>
              </div>

              {/* Specific Why Breakdown */}
              <div className="p-3 rounded-xl bg-[#08080C] border border-[#1A1A26] space-y-1.5 text-xs">
                <span className="text-[10px] uppercase font-mono text-[#636375] font-bold block">
                  Why this is recommended:
                </span>
                <ul className="space-y-1 text-[#8E8EA0] text-[11px]">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    <span>Technical Interview Communication score (69) is 11 points below your target benchmark of 80.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    <span>Focus on STAR answer structure, project architecture explanations, and concise problem clarification.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1C1C28] flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 text-xs text-[#8E8EA0]">
                <span>Estimated duration:</span>
                <span className="font-mono text-white font-semibold">15 mins</span>
                <span className="text-[#636375]">•</span>
                <span className="text-emerald-400 font-medium">Text mode available</span>
              </div>

              <div className="flex items-center gap-2">
                <Link to="/app/practice/interview">
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Start Practice
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Biggest Skill Gap Spotlight Card */}
          <Card variant="interactive" className="lg:col-span-4 p-6 flex flex-col justify-between space-y-4 border-amber-500/30">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono font-bold text-amber-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  PRIMARY SKILL GAP
                </span>
                <Badge variant="warning" size="xs">Needs Improvement</Badge>
              </div>

              <div>
                <h4 className="text-base font-bold text-white leading-snug">{primaryGap.skillName}</h4>
                <p className="text-xs text-[#8E8EA0] mt-1 line-clamp-2">
                  Struggled with answer structure and pauses during high-pressure trade-off explanations.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#09090D] border border-[#1C1C24] space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#8E8EA0]">Current Level:</span>
                  <span className="text-amber-300 font-bold">{primaryGap.currentScore} / 100</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#8E8EA0]">Required Target:</span>
                  <span className="text-emerald-400 font-bold">{primaryGap.targetScore} / 100</span>
                </div>
                <ProgressBar value={primaryGap.currentScore} variant="warning" size="xs" />
              </div>
            </div>

            <Link to="/app/skill-gaps" className="pt-2 border-t border-[#1C1C24]">
              <Button variant="secondary" size="xs" className="w-full justify-between">
                <span>View Evidence & All Gaps</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* ==========================================
          4. HIERARCHY LEVEL 4: YOUR PROGRESS (BEFORE → AFTER)
      ========================================== */}
      <section aria-labelledby="progress-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="progress-heading" className="text-base font-bold text-white tracking-tight">
              Your Placement Preparation Progress
            </h3>
            <p className="text-xs text-[#8E8EA0]">
              Measurable skill improvements since your initial baseline assessment.
            </p>
          </div>

          <Link to="/app/progress" className="text-xs text-primary-400 hover:text-white flex items-center gap-1 font-medium transition-colors">
            <span>Progress Tracking Dashboard</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <BeforeAfterScore
            label="Coding & Algorithms"
            initialScore={62}
            currentScore={74}
            delta={12}
            category="Technical"
          />
          <BeforeAfterScore
            label="Interview Communication"
            initialScore={61}
            currentScore={72}
            delta={11}
            category="Communication"
          />
          <BeforeAfterScore
            label="Aptitude & Speed Math"
            initialScore={82}
            currentScore={91}
            delta={9}
            category="Analytical"
          />
          <BeforeAfterScore
            label="Overall Readiness"
            initialScore={64}
            currentScore={82}
            delta={18}
            category="Composite Index"
          />
        </div>
      </section>

      {/* ==========================================
          5. HIERARCHY LEVEL 5 & 6: ASSESSMENT SUMMARY & ACTIVE ROADMAP SPRINT
      ========================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Compact Assessment Summary (4-round grid) */}
        <Card variant="default" className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1E1E28] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Assessment Verification Status</h3>
              <p className="text-[11px] text-[#8E8EA0]">Diagnostic benchmarks across core evaluation pillars.</p>
            </div>
            <Link to="/app/assessment" className="text-xs text-primary-400 hover:text-white font-medium flex items-center gap-1">
              <span>Full Suite</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* ATS Resume */}
            <div className="p-3 rounded-xl bg-[#0A0E0C] border border-emerald-900/40 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-[#8E8EA0] uppercase">ATS Asset</span>
                  <Badge variant="success" size="xs">88%</Badge>
                </div>
                <h4 className="text-xs font-bold text-white mt-1">Resume</h4>
              </div>
              <Link to="/app/resume" className="pt-1 block text-[10px] text-primary-400 hover:text-primary-300 font-medium">
                View Scorer →
              </Link>
            </div>

            {/* Aptitude Round */}
            <div className="p-3 rounded-xl bg-[#0A0E0C] border border-emerald-900/40 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-[#8E8EA0] uppercase">Round 01</span>
                  <Badge variant="success" size="xs">PASSED</Badge>
                </div>
                <h4 className="text-xs font-bold text-white mt-1">Aptitude (91%)</h4>
              </div>
              <Link to="/app/aptitude/result" className="pt-1 block text-[10px] text-primary-400 hover:text-primary-300 font-medium">
                Review Test →
              </Link>
            </div>

            {/* Coding Round */}
            <div className={`p-3 rounded-xl border space-y-1.5 flex flex-col justify-between ${codingPassed ? 'bg-[#0A0E0C] border-emerald-900/40' : 'bg-[#12121A] border-primary-500/40'}`}>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-[#8E8EA0] uppercase">Round 02</span>
                  <Badge variant={codingPassed ? 'success' : 'ai'} size="xs">{codingPassed ? 'PASSED' : 'IN PROGRESS'}</Badge>
                </div>
                <h4 className="text-xs font-bold text-white mt-1">Coding (84%)</h4>
              </div>
              <Link to="/app/coding" className="pt-1 block text-[10px] text-primary-400 hover:text-primary-300 font-medium">
                Open Sandbox →
              </Link>
            </div>

            {/* AI Mock Interview */}
            <div className="p-3 rounded-xl bg-[#0A0A0E] border border-[#1E1E28] space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-[#636375] uppercase">Round 03</span>
                  <Badge variant="outline" size="xs">AVAILABLE</Badge>
                </div>
                <h4 className="text-xs font-bold text-white mt-1">Interview (69%)</h4>
              </div>
              <Link to="/app/interview" className="pt-1 block text-[10px] text-primary-400 hover:text-primary-300 font-medium">
                Start Session →
              </Link>
            </div>
          </div>
        </Card>

        {/* Roadmap Sprint Next 2 Tasks Preview */}
        <Card variant="interactive" className="lg:col-span-5 p-6 space-y-4 border-primary-500/30 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-primary-400" />
                <h3 className="text-sm font-bold text-white">Active 7-Day Sprint</h3>
              </div>
              <span className="text-xs font-mono text-primary-300 font-bold">Day 3 of 7</span>
            </div>

            {/* Task 1: Active Today */}
            <div className="p-2.5 rounded-xl bg-[#09090D] border border-primary-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Day 3: Easy Coding Practice (Edge Cases)</span>
                <Badge variant="primary" size="xs">Active Today</Badge>
              </div>
              <p className="text-[11px] text-[#8E8EA0] leading-relaxed">
                Focus on defensive constraints, null input guards, and duplicate handling.
              </p>
            </div>

            {/* Task 2: Next Up */}
            <div className="p-2.5 rounded-xl bg-[#08080C] border border-[#1E1E28] space-y-1 opacity-80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Day 4: STAR Behavioral Interview</span>
                <span className="text-[10px] font-mono text-[#636375]">Next Up</span>
              </div>
              <p className="text-[11px] text-[#8E8EA0] leading-relaxed">
                Practice anchoring project architecture trade-offs with quantitative results.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1C1C24] flex items-center justify-between">
            <Link to="/app/roadmap" className="text-xs text-[#8E8EA0] hover:text-white">
              View All 7/14/30 Days →
            </Link>
            <Link to="/app/practice/coding">
              <Button variant="primary" size="xs" rightIcon={<Play className="w-3 h-3" />}>
                Start Day 3
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* ==========================================
          6. SECONDARY MODULES (FOCUSED, CLEAN ROW)
      ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {/* Target Company Preparation */}
        <Card variant="interactive" className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#14141B] border border-[#22222E] flex items-center justify-center text-primary-400 shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-white truncate">Target: Google</h4>
              <p className="text-[11px] text-[#8E8EA0] truncate">Preparation Readiness: 78%</p>
            </div>
          </div>
          <Link to="/app/companies">
            <Button variant="ghost" size="xs">
              Review
            </Button>
          </Link>
        </Card>

        {/* ATS Resume Analyzer */}
        <Card variant="interactive" className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#14141B] border border-[#22222E] flex items-center justify-center text-emerald-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-white truncate">ATS Resume Scorer</h4>
              <p className="text-[11px] text-[#8E8EA0] truncate">Verified Score: 86 / 100</p>
            </div>
          </div>
          <Link to="/app/resume">
            <Button variant="ghost" size="xs">
              Fixes
            </Button>
          </Link>
        </Card>

        {/* Diagnostic Assessment Suite */}
        <Card variant="interactive" className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#14141B] border border-[#22222E] flex items-center justify-center text-primary-400 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-white truncate">Diagnostic Rounds</h4>
              <p className="text-[11px] text-[#8E8EA0] truncate">3 Tier-1 Gates Benchmark</p>
            </div>
          </div>
          <Link to="/app/assessment">
            <Button variant="ghost" size="xs">
              Open Suite
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
