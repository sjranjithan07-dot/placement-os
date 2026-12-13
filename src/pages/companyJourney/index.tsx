import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Lock,
  Play,
  ShieldCheck,
  Building2,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Trophy,
  ArrowRight,
  Calendar,
  Layers,
  FileCheck
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import {
  Blueprint,
  Round,
  Role,
  EvidenceItem,
  getBlueprintForCompany,
  DEFAULT_RECOVERY_PLAN
} from './mockData';

type RecoveryPlan = {
  id: string;
  failed_round_id: string;
  retake_due: string;
  weak_topics: string[];
  days: {
    day: number;
    focus: string;
    activity?: string;
    minutes?: number;
    completed: boolean;
  }[];
};

type History = {
  attempts: {
    id: string;
    round_id: string;
    score: number;
    outcome: string;
    breakdown: { performance_band?: string };
  }[];
  recovery_plans: RecoveryPlan[];
};

export const CompanyJourneyPage: React.FC = () => {
  const { companyId = 'google' } = useParams();
  const [blueprint, setBlueprint] = useState<Blueprint>(() => getBlueprintForCompany(companyId));
  const [history, setHistory] = useState<History | null>(null);
  const [evidence, setEvidence] = useState<EvidenceItem[]>(() => getBlueprintForCompany(companyId).evidence);
  const [loading, setLoading] = useState(false);
  const [recoveryPlan, setRecoveryPlan] = useState<RecoveryPlan>(() => {
    const saved = localStorage.getItem(`placement_os_recovery_${companyId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore parse error
      }
    }
    return DEFAULT_RECOVERY_PLAN;
  });
  const [resumeUploaded, setResumeUploaded] = useState(() => {
    return localStorage.getItem('placement_os_resume_uploaded') === 'true';
  });

  useEffect(() => {
    const activeBlueprint = getBlueprintForCompany(companyId);
    setBlueprint(activeBlueprint);
    setEvidence(activeBlueprint.evidence);

    let active = true;
    const fetchApiData = async () => {
      try {
        const blueprintResponse = await api.get<Blueprint>(`/api/companies/${companyId}/blueprint`);
        if (!active) return;
        if (blueprintResponse.data && blueprintResponse.data.rounds) {
          setBlueprint(blueprintResponse.data);
        }

        const roleId = blueprintResponse.data?.roles?.[0]?.id || 'sde';
        const historyResponse = await api.get<History>(`/api/journeys/${companyId}/${roleId}/history`);
        if (active && historyResponse.data) {
          setHistory(historyResponse.data);
        }

        const evidenceResponse = await api.get<EvidenceItem[]>(`/api/companies/${companyId}/${roleId}/historical-reports`);
        if (active && evidenceResponse.data?.length) {
          setEvidence(evidenceResponse.data);
        }
      } catch {
        // Keep the static company blueprint; no attempt data is shown without the API.
      }
    };

    fetchApiData();
    return () => { active = false; };
  }, [companyId]);

  const toggleDayComplete = (dayNumber: number) => {
    setRecoveryPlan((prev) => {
      const updatedDays = prev.days.map((d) =>
        d.day === dayNumber ? { ...d, completed: !d.completed } : d
      );
      const updated = { ...prev, days: updatedDays };
      localStorage.setItem(`placement_os_recovery_${companyId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const getRoundActionUrl = (round: Round) => {
    const roleId = blueprint.roles[0]?.id || 'sde';
    if (round.type === 'aptitude') {
      return `/app/company-round/${companyId}/${roleId}/${round.id}`;
    }
    if (round.type === 'interview') {
      return `/app/company-interview/${companyId}/${roleId}/${round.id}`;
    }
    // Default coding rounds
    return '/app/coding/workspace';
  };

  const completedDaysCount = recoveryPlan.days.filter((d) => d.completed).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#8E8EA0]">
        <Link to="/app/companies" className="hover:text-white transition-colors">
          Companies
        </Link>
        <ChevronRight className="w-3 h-3 text-[#505060]" />
        <span className="text-white font-medium">{blueprint.name}</span>
        <ChevronRight className="w-3 h-3 text-[#505060]" />
        <span className="text-primary-400">Preparation Blueprint</span>
      </nav>

      {/* Hero Header Card */}
      <section className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[#111118] via-[#141422] to-[#0E0E14] border border-[#242436] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <Badge variant="ai" size="sm" dot>
                Authentic Campus Blueprint
              </Badge>
              <Badge variant="subtle" size="sm">
                {blueprint.tier}
              </Badge>
              <Badge variant="success" size="sm">
                Verified Pattern
              </Badge>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <Building2 className="w-8 h-8 text-primary-400" />
              <span>{blueprint.name} Preparation Journey</span>
            </h1>
            <p className="text-sm text-[#A0A0B8] max-w-2xl leading-relaxed">
              {blueprint.tagline || `${blueprint.roles[0]?.name} · Complete multi-round diagnostic roadmap tailored for ${blueprint.name}.`}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#727288] font-medium mr-1">Evaluated Core Competencies:</span>
              {blueprint.roles[0]?.requirements.map((req) => (
                <span
                  key={req}
                  className="px-2.5 py-1 rounded-lg bg-[#181826] border border-[#2A2A3D] text-xs font-mono text-primary-200"
                >
                  {req}
                </span>
              ))}
            </div>
          </div>

          <div className="shrink-0 flex flex-col gap-2.5">
            {blueprint.official_careers_url && (
              <a
                href={blueprint.official_careers_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#181826] hover:bg-[#202032] border border-[#2C2C40] text-xs font-semibold text-white transition-all shadow-sm"
              >
                <span>Official Careers Portal</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#8E8EA0]" />
              </a>
            )}
            <Link
              to="/app/resume"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-xs font-semibold text-white transition-all shadow-md"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Check ATS Alignment</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Resume Requirement Notice */}
      {!resumeUploaded && (
        <section className="p-4 rounded-xl bg-amber-950/20 border border-amber-600/30 text-sm text-amber-200 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>
              Upload your resume in the <strong>ATS Analyzer</strong> to unlock automated personalized interview questions and STAR-tailored scenarios for {blueprint.name}.
            </span>
          </div>
          <Link
            to="/app/resume"
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-xs border border-amber-500/40 transition-colors"
          >
            Upload Resume ➔
          </Link>
        </section>
      )}

      {/* Multi-Round Progression Track */}
      <section className="space-y-4" aria-label="Recruitment rounds">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary-400" />
              <span>Diagnostic Recruitment Pipeline</span>
            </h2>
            <p className="text-xs text-[#8E8EA0] mt-0.5">
              Pass each stage to unlock the subsequent hiring round. Passed rounds remain permanently cleared.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
            {blueprint.rounds.filter(r => r.status === 'PASS').length} of {blueprint.rounds.length} Rounds Cleared
          </span>
        </div>

        <div className="space-y-3.5">
          {blueprint.rounds.map((round) => {
            const status = round.status ?? 'UNLOCKED';
            const passed = status === 'PASS' || status === 'EXCELLENT';
            const locked = status === 'LOCKED';
            const actionUrl = getRoundActionUrl(round);

            return (
              <article
                key={round.id}
                className={`p-5 rounded-2xl border transition-all ${
                  passed
                    ? 'bg-[#0D1512] border-emerald-500/30'
                    : locked
                    ? 'bg-[#0E0E14] border-[#1E1E28] opacity-70'
                    : 'bg-[#101018] border-[#252538] hover:border-primary-500/40 shadow-lg'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        passed
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : locked
                          ? 'bg-[#181822] text-[#606074] border border-[#252534]'
                          : 'bg-primary-500/20 text-primary-400 border border-primary-500/40 shadow-glow-primary'
                      }`}
                    >
                      {passed ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : locked ? (
                        <Lock className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs font-mono font-bold text-primary-400">
                          ROUND {round.order}
                        </span>
                        <h3 className="text-base font-bold text-white tracking-tight">
                          {round.name}
                        </h3>
                        <Badge
                          variant={passed ? 'success' : locked ? 'default' : 'primary'}
                          size="sm"
                          dot={!locked && !passed}
                        >
                          {passed ? 'CLEARED' : locked ? 'LOCKED' : 'READY TO START'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#8E8EA0] flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock3 className="w-3.5 h-3.5 text-[#6B6B80]" />
                          <span>Duration: {round.duration_minutes} mins</span>
                        </span>
                        <span>•</span>
                        <span>Pass Threshold: {round.thresholds?.pass ?? 70}/100</span>
                        {round.latest_attempt && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-400 font-semibold">
                              Latest Score: {round.latest_attempt.score}/100 ({round.latest_attempt.outcome})
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {round.topics.map((topic) => (
                          <span
                            key={topic}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-[#161622] text-[#B8B8CC] border border-[#222234]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {passed ? (
                      <Link
                        to={actionUrl}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#161622] hover:bg-[#202030] border border-[#2B2B3E] text-xs font-semibold text-[#B8B8D0] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Round</span>
                      </Link>
                    ) : locked ? (
                      <button
                        disabled
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14141C] border border-[#20202E] text-xs font-medium text-[#606072] cursor-not-allowed"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Complete Round {round.order - 1} First</span>
                      </button>
                    ) : (
                      <Link
                        to={actionUrl}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-xs font-bold text-white shadow-lg shadow-primary-600/20 transition-all hover:scale-[1.02]"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Round {round.order} Practice</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 7-Day Targeted Recovery & Retake Plan */}
      <section className="p-6 md:p-7 rounded-2xl bg-[#0F0F16] border border-[#242436] shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                7-Day Targeted Recovery & Skill Retake Plan
              </h2>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Curated daily micro-drills to fortify identified weak areas before retaking Round 2.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-amber-300 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
              {completedDaysCount}/7 Activities Cleared ({Math.round((completedDaysCount / 7) * 100)}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-[#707084] font-medium mr-1">Target Weak Areas:</span>
          {recoveryPlan.weak_topics.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs font-mono"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {recoveryPlan.days.map((item) => (
            <div
              key={item.day}
              className={`p-3.5 rounded-xl border transition-all ${
                item.completed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                  : 'bg-[#14141E] border-[#252536] text-[#C4C4D4] hover:border-[#34344A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">
                  Day {item.day}: {item.focus}
                </span>
                <button
                  type="button"
                  onClick={() => toggleDayComplete(item.day)}
                  className={`p-1 rounded-md transition-colors ${
                    item.completed
                      ? 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/20'
                      : 'text-[#606074] hover:text-white bg-[#1A1A26]'
                  }`}
                  aria-label={item.completed ? `Mark Day ${item.day} incomplete` : `Mark Day ${item.day} complete`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-[#8E8EA0] mt-1.5 line-clamp-2">
                {item.activity}
              </p>
              {item.minutes && (
                <span className="inline-block mt-2 text-[10px] text-[#707084] font-mono">
                  ⏱ {item.minutes} mins suggested
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Evidence Transparency & Historical Campus Trends */}
      <section className="p-6 md:p-7 rounded-2xl bg-[#0F0F16] border border-[#242436] shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 text-white font-bold text-lg tracking-tight">
          <ShieldCheck className="w-5 h-5 text-primary-400" />
          <span>Evidence Transparency & Historical Debriefs</span>
        </div>
        <p className="text-xs text-[#8E8EA0] leading-relaxed max-w-3xl">
          PlacementOS verifies question patterns against reviewed university campus drive experiences. Blueprint topics and practice difficulty mimic real on-campus evaluation benchmarks.
        </p>

        <div className="space-y-3 pt-2">
          {evidence.map((item, idx) => (
            <div
              key={`${item.topic}-${idx}`}
              className="p-4 rounded-xl bg-[#13131D] border border-[#222232] text-xs text-[#C0C0D4] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <strong className="text-white text-sm">{item.topic}</strong>
                <Badge variant={item.confidence === 'VERY_HIGH' || item.confidence === 'HIGH' ? 'success' : 'default'} size="sm">
                  {item.confidence} Confidence · {item.year}
                </Badge>
              </div>
              <p className="text-[#8E8EA0]">{item.subtopic}</p>
              <p className="text-[11px] text-[#6A6A80]">
                <strong>Source:</strong> {item.source} ({item.source_type}) · Last verified: {item.last_verified}
              </p>
              {item.notes && (
                <p className="text-[11px] text-primary-300/80 bg-primary-500/5 p-2 rounded-lg border border-primary-500/10 mt-1">
                  💡 <strong>Recruiter Insight:</strong> {item.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CompanyJourneyPage;
