import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock3, Lock, Play, ShieldCheck } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';

type Round = {
  id: string;
  name: string;
  type: string;
  order: number;
  duration_minutes: number;
  topics: string[];
  thresholds: { excellent: number; pass: number; partial: number };
  status?: 'UNLOCKED' | 'LOCKED' | 'RESUME_REQUIRED' | 'PASS' | 'EXCELLENT' | 'PARTIAL' | 'FAIL';
  latest_attempt?: { score: number; outcome: string; created_at: string } | null;
};

type Blueprint = {
  id: string;
  name: string;
  official_careers_url?: string;
  roles: { id: string; name: string; requirements: string[] }[];
  rounds: Round[];
  evidence: { topic: string; confidence: string; label: string; last_verified: string | null }[];
};

type Journey = { rounds: Round[]; next_action: Round | null; resume_uploaded: boolean };
type RecoveryPlan = { id: string; failed_round_id: string; retake_due: string; weak_topics: string[]; days: { day: number; focus: string; activity?: string; minutes?: number; completed: boolean }[] };
type History = { attempts: { id: string; round_id: string; score: number; outcome: string; breakdown: { performance_band?: string } }[]; recovery_plans: RecoveryPlan[] };
type Evidence = { topic: string; subtopic: string; source: string; source_type: string; year: number; confidence: string; last_verified: string; notes: string };

const CompanyJourneyPage: React.FC = () => {
  const { companyId = 'google' } = useParams();
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [journey, setJourney] = useState<Journey | null>(null);
  const [history, setHistory] = useState<History | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingDay, setUpdatingDay] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const blueprintResponse = await api.get<Blueprint>(`/api/companies/${companyId}/blueprint`);
        if (!active) return;
        const nextBlueprint = blueprintResponse.data;
        setBlueprint(nextBlueprint);
        const roleId = nextBlueprint.roles[0]?.id;
        if (!roleId) throw new Error('This company does not yet have a supported role.');
        const journeyResponse = await api.post<Journey>('/api/journeys/start', { company_id: companyId, role_id: roleId });
        if (active) setJourney(journeyResponse.data);
        const historyResponse = await api.get<History>(`/api/journeys/${companyId}/${roleId}/history`);
        if (active) setHistory(historyResponse.data);
        const evidenceResponse = await api.get<Evidence[]>(`/api/companies/${companyId}/${roleId}/historical-reports`);
        if (active) setEvidence(evidenceResponse.data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load this company journey.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [companyId]);

  if (loading) return <div className="p-8 text-sm text-[#8E8EA0]">Loading company journey…</div>;
  if (error || !blueprint) return <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-rose-950/20 border border-rose-800/50 text-rose-200 text-sm">{error || 'Company not found.'}</div>;

  const rounds = journey?.rounds ?? blueprint.rounds;
  const completeDay = async (planId: string, dayNumber: number) => {
    setUpdatingDay(dayNumber); setError('');
    try {
      const { data: updatedPlan } = await api.post<RecoveryPlan>(`/api/journeys/recovery-plans/${planId}/days/${dayNumber}/complete`);
      setHistory((previous) => previous ? { ...previous, recovery_plans: previous.recovery_plans.map((plan) => plan.id === planId ? updatedPlan : plan) } : previous);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to update this recovery activity.');
    } finally { setUpdatingDay(null); }
  };
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <section className="p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C]">
        <Badge variant="ai" size="sm" dot>Company-aware practice blueprint</Badge>
        <h1 className="mt-3 text-3xl font-bold text-white">{blueprint.name} preparation journey</h1>
        <p className="mt-2 text-sm text-[#A0A0B4]">{blueprint.roles[0].name} · A configurable practice sequence, not a claim about a current hiring process.</p>
        {blueprint.official_careers_url && <a href={blueprint.official_careers_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs text-primary-300 hover:underline">View current roles on {blueprint.name} Careers ↗</a>}
        <div className="mt-4 flex flex-wrap gap-2">
          {blueprint.roles[0].requirements.map((item) => <span key={item} className="px-2.5 py-1 rounded-lg bg-[#171722] border border-[#2A2A38] text-xs text-primary-200">{item}</span>)}
        </div>
      </section>

      <section className="space-y-3" aria-label="Recruitment rounds">
        {rounds.map((round) => {
          const status = round.status ?? 'UNLOCKED';
          const passed = status === 'PASS' || status === 'EXCELLENT';
          const locked = status === 'LOCKED';
          return <article key={round.id} className="p-5 rounded-2xl bg-[#0F0F14] border border-[#242432] flex gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${passed ? 'bg-emerald-500/15 text-emerald-300' : locked ? 'bg-[#1B1B22] text-[#727286]' : 'bg-primary-500/15 text-primary-300'}`}>
              {passed ? <CheckCircle2 className="w-5 h-5" /> : locked ? <Lock className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-semibold text-white">Round {round.order}: {round.name}</h2><Badge variant={passed ? 'success' : locked ? 'default' : 'primary'} size="sm">{status}</Badge></div>
              <p className="mt-1 text-xs text-[#8E8EA0] flex items-center gap-1.5"><Clock3 className="w-3.5 h-3.5" /> Suggested practice time: {round.duration_minutes} minutes · Practice target: {round.thresholds.pass}/100</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{round.topics.map((topic) => <span key={topic} className="text-[11px] px-2 py-1 rounded-md bg-[#15151D] text-[#C2C2D0]">{topic}</span>)}</div>
              {round.latest_attempt && <p className="mt-3 text-xs text-[#A0A0B4]">Latest attempt: <strong className="text-white">{round.latest_attempt.score}/100</strong> · {round.latest_attempt.outcome}</p>}
            </div>
          </article>;
        })}
      </section>

      {!journey?.resume_uploaded && <section className="p-4 rounded-xl bg-amber-950/25 border border-amber-700/40 text-sm text-amber-100"><AlertCircle className="inline w-4 h-4 mr-2 text-amber-400" />Upload a resume before starting Round 1. Your resume is used to personalize interview questions and project follow-ups.</section>}

      {history?.recovery_plans[0] && (() => {
        const plan = history.recovery_plans[0];
        const completed = plan.days.filter((day) => day.completed).length;
        return <section className="p-5 rounded-2xl bg-[#101018] border border-amber-500/25">
          <h2 className="text-base font-semibold text-white">7-day recovery and retake plan</h2>
          <p className="mt-1 text-xs text-[#A0A0B4]">Retake date: <strong className="text-amber-300">{plan.retake_due}</strong> · Complete all activities before retrying only this failed round.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{plan.weak_topics.map((topic) => <span key={topic} className="px-2 py-1 rounded-md bg-amber-500/10 text-amber-200 text-xs">{topic}</span>)}</div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{plan.days.map((day) => <div key={day.day} className={`p-3 rounded-lg border text-xs ${day.completed ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200' : 'bg-[#15151D] border-[#292938] text-[#C2C2D0]'}`}><div className="flex items-center justify-between gap-2"><strong>Day {day.day}: {day.focus}</strong>{day.completed ? <CheckCircle2 className="w-4 h-4" /> : <Button size="sm" variant="secondary" disabled={updatingDay === day.day} onClick={() => completeDay(plan.id, day.day)}>{updatingDay === day.day ? 'Saving…' : 'Complete'}</Button>}</div><p className="mt-1 text-[#8E8EA0]">{day.activity ?? 'Focused practice'}{day.minutes ? ` · ${day.minutes} min` : ''}</p></div>)}</div>
          <p className="mt-3 text-xs text-[#8E8EA0]">Progress: {completed}/7 activities completed. Passed earlier rounds remain cleared. Retake remains available only on the scheduled date.</p>
        </section>;
      })()}

      {history?.attempts.length ? <section className="p-5 rounded-2xl bg-[#101018] border border-[#252538]"><h2 className="text-base font-semibold text-white">Attempt history</h2><div className="mt-3 space-y-2">{history.attempts.map((attempt) => <div key={attempt.id} className="flex justify-between gap-3 text-xs text-[#B8B8C8]"><span>{attempt.round_id}</span><span>{attempt.score}/100 · {attempt.outcome} · {attempt.breakdown.performance_band ?? 'Recorded'}</span></div>)}</div></section> : null}

      <section className="p-5 rounded-2xl bg-[#101018] border border-[#252538]">
        <div className="flex items-center gap-2 text-white font-semibold"><ShieldCheck className="w-4 h-4 text-primary-300" /> Evidence transparency</div>
        <p className="mt-2 text-xs text-[#8E8EA0]">Only reviewed evidence should be treated as company information. Topics and practice scores are preparation signals, not hiring guarantees.</p>
        <div className="mt-3 space-y-2">{evidence.length ? evidence.map((item, index) => <div key={`${item.topic}-${index}`} className="rounded-lg border border-[#292938] p-3 text-xs text-[#B8B8C8]"><strong className="text-white">{item.topic}</strong> · {item.subtopic} · {item.confidence.toLowerCase()} confidence · {item.year}<span className="block mt-1 text-[#8E8EA0]">Source: {item.source.startsWith('http') ? <a href={item.source} target="_blank" rel="noreferrer" className="text-primary-300 hover:underline">{item.source}</a> : item.source} · {item.source_type}</span>{item.notes && <span className="block mt-1 text-[#8E8EA0]">{item.notes}</span>}</div>) : <p className="text-xs text-[#8E8EA0]">No reviewed evidence is published yet. Check the employer’s official careers page and your placement cell for current details.</p>}</div>
      </section>
    </div>
  );
};

export default CompanyJourneyPage;
