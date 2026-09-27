import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock3, LoaderCircle, Send, Trophy } from 'lucide-react';
import Card from '../../components/ui/Card';
import api from '../../services/api';

type Question = { id: string; prompt: string; options: string[]; topic: string; difficulty: string };
type Grade = { score: number; correct_answers: number; incorrect_answers: number; total_questions: number; topic_scores: Record<string, number>; attempt: { outcome: string }; recovery_plan?: { retake_due: string } | null };

export default function LiveAptitudeRoundPage() {
  const { companyId, roleId, roundId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [seconds, setSeconds] = useState(1800);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Grade | null>(null);

  useEffect(() => {
    if (!companyId || !roleId || !roundId) return;
    api.post<{ questions: Question[] }>('/api/questions/allocate', { company_id: companyId, role_id: roleId, round_id: roundId, count: 10 })
      .then(({ data }) => setQuestions(data.questions)).catch((requestError: Error) => setError(requestError.message));
  }, [companyId, roleId, roundId]);
  useEffect(() => { if (result || seconds <= 0) return; const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [seconds, result]);
  const timer = useMemo(() => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`, [seconds]);
  const submit = async () => {
    if (!companyId || !roleId || !roundId) return;
    if (!Object.keys(answers).length) { setError('Select at least one answer before submitting.'); return; }
    setSubmitting(true); setError('');
    try {
      const { data } = await api.post<Grade>('/api/questions/grade', { company_id: companyId, role_id: roleId, round_id: roundId, time_seconds: 1800 - seconds, answers: Object.entries(answers).map(([question_id, selected_index]) => ({ question_id, selected_index })) });
      setResult(data);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to grade this round.'); } finally { setSubmitting(false); }
  };
  if (result) return <div className="max-w-3xl mx-auto py-10"><Card className="p-8 text-center"><Trophy className="w-10 h-10 mx-auto text-primary-400" /><h1 className="mt-4 text-2xl font-bold text-white">{result.attempt.outcome.replace('_', ' ')}</h1><p className="mt-2 text-4xl font-mono font-bold text-white">{result.score}/100</p><p className="mt-2 text-sm text-[#A9A9B8]">{result.correct_answers} correct · {result.incorrect_answers} incorrect · {result.total_questions} total</p><div className="mt-5 text-left rounded-xl bg-[#15151E] p-4 text-sm text-[#C4C4D0]">{Object.entries(result.topic_scores).map(([topic, score]) => <p key={topic}>{topic}: <b>{score}%</b></p>)}</div>{result.recovery_plan && <p className="mt-5 text-amber-300">Recovery plan created. Your retake becomes available on {result.recovery_plan.retake_due}.</p>}<Link to={`/app/companies/${companyId}/journey`} className="inline-block mt-6 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white">View company journey</Link></Card></div>;
  return <div className="max-w-4xl mx-auto space-y-5 pb-12"><header className="flex justify-between items-center border-b border-[#292936] pb-4"><div><p className="text-xs text-primary-400">LIVE COMPANY ROUND</p><h1 className="text-xl font-bold text-white">Aptitude assessment</h1><p className="text-xs text-[#8E8EA0]">New questions are reserved for your account and are not reused in another company journey.</p></div><div className="inline-flex gap-2 items-center rounded-xl bg-[#15151E] px-4 py-2 text-white font-mono"><Clock3 className="w-4 h-4 text-primary-300" /> {timer}</div></header>{error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-200">{error}</p>}{!questions.length && !error && <p className="py-16 text-center text-[#8E8EA0]"><LoaderCircle className="inline w-5 h-5 animate-spin mr-2" /> Preparing your fresh question set...</p>}{questions.map((question, index) => <Card key={question.id} className="p-5"><p className="text-xs text-primary-300">Q{index + 1} · {question.topic} · {question.difficulty}</p><h2 className="mt-2 text-base font-medium text-white">{question.prompt}</h2><div className="mt-4 grid gap-2">{question.options.map((option, optionIndex) => <button key={option} onClick={() => setAnswers((value) => ({ ...value, [question.id]: optionIndex }))} className={`rounded-xl border px-4 py-3 text-left text-sm ${answers[question.id] === optionIndex ? 'border-primary-400 bg-primary-500/15 text-white' : 'border-[#30303C] bg-[#12121A] text-[#B8B8C6]'}`}>{String.fromCharCode(65 + optionIndex)}. {option}</button>)}</div></Card>)}{!!questions.length && <button onClick={submit} disabled={submitting} className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white inline-flex justify-center gap-2"><Send className="w-4 h-4" /> {submitting ? 'Evaluating...' : 'Submit assessment'}</button>}</div>;
}
