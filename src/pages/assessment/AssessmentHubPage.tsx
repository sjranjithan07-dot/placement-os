import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, BriefcaseBusiness, CheckCircle2, Clock3, Code2, FileUp, LockKeyhole, MessageSquare, Play, RefreshCw } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import api from '../../services/api';

type Round = { id: string; name: string; type: string; order: number; duration_minutes: number; topics: string[]; thresholds: { pass: number }; status: string; latest_attempt?: { score: number; outcome: string; created_at: string } | null };
type Company = { id: string; name: string; official_careers_url?: string; roles: { id: string; name: string }[]; rounds: Round[] };
type Journey = { resume_uploaded: boolean; rounds: Round[] };

const iconFor = (type: string) => type === 'coding' ? Code2 : type === 'aptitude' ? Brain : MessageSquare;
const routeFor = (companyId: string, roleId: string, round: Round) => round.type === 'coding' ? '/app/coding' : round.type === 'aptitude' ? `/app/company-round/${companyId}/${roleId}/${round.id}` : `/app/company-interview/${companyId}/${roleId}/${round.id}`;
const label = (status?: string | null) => (status || '').replaceAll('_', ' ');

export const AssessmentHubPage: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [journey, setJourney] = useState<Journey | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Company[]>('/api/companies').then(({ data }) => {
      setCompanies(data); setSelectedId(data[0]?.id ?? '');
    }).catch(() => setError('Company catalogue could not be loaded. Please start the backend and refresh.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const company = companies.find((item) => item.id === selectedId);
    const roleId = company?.roles[0]?.id;
    if (!company || !roleId) return;
    setJourney(null);
    api.post<Journey>('/api/journeys/start', { company_id: company.id, role_id: roleId })
      .then(({ data }) => setJourney(data))
      .catch((requestError: Error) => setError(requestError.message));
  }, [companies, selectedId]);

  const company = companies.find((item) => item.id === selectedId);
  const rounds = journey?.rounds ?? company?.rounds ?? [];
  const cleared = rounds.filter((round) => ['PASS', 'EXCELLENT'].includes(round.status)).length;
  const current = rounds.find((round) => ['UNLOCKED', 'RESUME_REQUIRED', 'FAIL', 'PARTIAL'].includes(round.status));

  return <div className="max-w-6xl mx-auto space-y-7 pb-12">
    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222228] pb-6">
      <div><Badge variant="ai" size="sm" dot>Company-aware assessment hub</Badge><h1 className="mt-3 text-3xl font-bold text-white">Your placement practice journey</h1><p className="mt-2 text-sm text-[#8E8EA0] max-w-2xl">Choose a company and role template. PlacementOS creates practice rounds and fresh questions; verify current employer process details through official sources.</p></div>
      <Link to="/app/companies" className="text-sm text-primary-400 hover:text-primary-300 inline-flex items-center gap-2"><BriefcaseBusiness className="w-4 h-4" /> Explore company blueprints</Link>
    </section>
    {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}
    <section className="flex flex-wrap gap-2" aria-label="Select a company">{companies.map((item) => <button key={item.id} onClick={() => setSelectedId(item.id)} className={`rounded-xl px-4 py-2 text-sm border transition-colors ${item.id === selectedId ? 'bg-primary-600 border-primary-400 text-white' : 'bg-[#12121A] border-[#292936] text-[#A9A9B8] hover:text-white'}`}>{item.name}</button>)}</section>
    {loading ? <Card className="p-8 text-center text-[#8E8EA0]">Loading your assessment journey...</Card> : company && <>
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4"><Card className="p-4"><p className="text-xs text-[#8E8EA0]">Target role</p><p className="mt-2 font-semibold text-white">{company.roles[0]?.name}</p></Card><Card className="p-4"><p className="text-xs text-[#8E8EA0]">Rounds cleared</p><p className="mt-2 font-mono text-2xl font-bold text-white">{cleared} / {rounds.length}</p></Card><Card className="p-4"><p className="text-xs text-[#8E8EA0]">Next action</p><p className="mt-2 font-semibold text-primary-300">{current ? label(current.status) : 'Journey complete'}</p></Card></section>
      {!journey?.resume_uploaded && <Card className="p-5 border-amber-500/30 bg-amber-500/5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"><div><p className="font-semibold text-white">Resume required before Round 1</p><p className="mt-1 text-sm text-[#A9A9B8]">Upload it once to personalize interviews and unlock the first company round.</p></div><Link to="/app/resume" className="shrink-0 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-black inline-flex items-center justify-center gap-2"><FileUp className="w-4 h-4" /> Upload resume</Link></Card>}
      <section className="space-y-3"><div><h2 className="text-lg font-semibold text-white">{company.name} practice sequence</h2><p className="text-xs text-[#8E8EA0]">This is an editable practice template, not an official selection process.</p>{company.official_careers_url && <a href={company.official_careers_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-primary-300 hover:underline">Verify current roles at {company.name} Careers ↗</a>}</div>{rounds.map((round) => {
        const Icon = iconFor(round.type); const open = round.status === 'UNLOCKED'; const blocked = round.status === 'LOCKED'; const needsResume = round.status === 'RESUME_REQUIRED'; const retry = ['FAIL', 'PARTIAL'].includes(round.status);
        return <Card key={round.id} className="p-5"><div className="flex flex-col md:flex-row gap-5 md:items-center justify-between"><div className="flex gap-4 min-w-0"><div className="w-11 h-11 shrink-0 rounded-xl bg-primary-500/10 text-primary-300 flex items-center justify-center"><Icon className="w-5 h-5" /></div><div><div className="flex flex-wrap gap-2 items-center"><span className="font-mono text-xs text-primary-400">PRACTICE {String(round.order).padStart(2, '0')}</span><Badge variant={['PASS','EXCELLENT'].includes(round.status) ? 'success' : retry ? 'warning' : 'subtle'} size="xs">{label(round.status)}</Badge></div><h3 className="mt-1 font-semibold text-white">{round.name}</h3><p className="mt-1 text-xs text-[#8E8EA0]">{round.topics.join(' · ')} · Suggested {round.duration_minutes} min · practice target {round.thresholds.pass}/100</p>{round.latest_attempt && <p className="mt-1 text-xs text-[#A9A9B8]">Latest attempt: {round.latest_attempt.score}/100 — {label(round.latest_attempt.outcome)}</p>}</div></div><div className="shrink-0">{needsResume ? <Link to="/app/resume" className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 px-4 py-2 text-sm text-amber-300">Upload resume</Link> : blocked ? <span className="inline-flex items-center gap-2 text-xs text-[#666678]"><LockKeyhole className="w-4 h-4" /> Clear previous round</span> : retry ? <Link to={`/app/companies/${company.id}/journey`} className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 px-4 py-2 text-sm text-amber-300"><RefreshCw className="w-4 h-4" /> View recovery plan</Link> : open ? <button onClick={() => navigate(routeFor(company.id, company.roles[0].id, round))} className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 px-4 py-2 text-sm font-semibold text-white"><Play className="w-4 h-4" /> Start practice</button> : <span className="inline-flex items-center gap-2 text-xs text-emerald-300"><CheckCircle2 className="w-4 h-4" /> Cleared</span>}</div></div></Card>;
      })}</section>
      <p className="text-xs text-[#6F6F80] inline-flex gap-2 items-center"><Clock3 className="w-4 h-4" /> A failed round keeps earlier passed rounds safe. Complete its recovery plan before the retake date.</p>
    </>}
  </div>;
};

export default AssessmentHubPage;
