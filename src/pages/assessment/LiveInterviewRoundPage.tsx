import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bot, LoaderCircle, Mic, Send, Square, Trophy, Volume2, VolumeX } from 'lucide-react';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import { useBrowserSpeech } from '../../hooks/useBrowserSpeech';

type Turn = { response: string };
type Complete = { score: number; attempt: { outcome: string }; rubric: { clarity: number; structure: number; relevance: number; delivery: number; filler_words: number }; recovery_plan?: { retake_due: string } | null };
type Transcription = { text: string; storage_notice: string };

export default function LiveInterviewRoundPage() {
  const { companyId, roleId, roundId } = useParams();
  const [question, setQuestion] = useState(''); const [answer, setAnswer] = useState(''); const [answers, setAnswers] = useState<string[]>([]); const [feedback, setFeedback] = useState<string[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [result, setResult] = useState<Complete | null>(null);
  const [recording, setRecording] = useState(false); const [transcribing, setTranscribing] = useState(false); const [recordingNotice, setRecordingNotice] = useState('');
  const recorderRef = React.useRef<MediaRecorder | null>(null); const streamRef = React.useRef<MediaStream | null>(null); const chunksRef = React.useRef<Blob[]>([]);
  const { available: voiceAvailable, enabled: voiceEnabled, setEnabled: setVoiceEnabled, speaking, speak, stop } = useBrowserSpeech();
  const getTurn = async (previous = '') => { if (!companyId || !roleId || !roundId) return; setLoading(true); try { const { data } = await api.post<Turn>('/api/ai-interview/next-turn', { company_id: companyId, role_id: roleId, round_id: roundId, previous_answer: previous }); const parts = data.response.split('NEXT_QUESTION:'); setFeedback((value) => parts[0].replace('FEEDBACK:', '').trim() ? [...value, parts[0].replace('FEEDBACK:', '').trim()] : value); setQuestion((parts[1] ?? data.response).trim()); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to reach local Ollama.'); } finally { setLoading(false); } };
  useEffect(() => { getTurn(); }, []);
  useEffect(() => { if (voiceEnabled && question) speak(question); }, [question, voiceEnabled, speak]);
  useEffect(() => () => { recorderRef.current?.stop(); streamRef.current?.getTracks().forEach((track) => track.stop()); }, []);
  const transcribeRecording = async (blob: Blob) => {
    setTranscribing(true); setError('');
    try {
      const data = new FormData();
      const extension = blob.type.includes('ogg') ? 'ogg' : blob.type.includes('wav') ? 'wav' : 'webm';
      data.append('audio', new File([blob], `interview-answer.${extension}`, { type: blob.type || 'audio/webm' }));
      data.append('language', 'en');
      const { data: transcript } = await api.postForm<Transcription>('/api/ai-interview/transcribe', data);
      setAnswer((value) => value ? `${value}\n${transcript.text}` : transcript.text);
      setRecordingNotice('Transcript added to your editable answer. PlacementOS does not save the recording.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to transcribe this recording. You can type your answer instead.'); }
    finally { setTranscribing(false); }
  };
  const stopRecording = () => { recorderRef.current?.stop(); streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null; setRecording(false); };
  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setError('Your browser does not support microphone recording. Type your answer instead.'); return; }
    setError(''); setRecordingNotice('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = []; streamRef.current = stream; recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => { const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' }); chunksRef.current = []; if (blob.size) void transcribeRecording(blob); };
      recorder.start(); setRecording(true); setRecordingNotice('Recording locally. Stop when you finish; only that answer is sent for transcription.');
    } catch { setError('Microphone permission was not granted. You can type your answer instead.'); }
  };
  const next = async () => { if (answer.trim().length < 20) { setError('Please give a more complete answer before continuing.'); return; } const submitted = answer.trim(); setAnswers((value) => [...value, submitted]); setAnswer(''); setError(''); await getTurn(submitted); };
  const complete = async () => { const all = answer.trim() ? [...answers, answer.trim()] : answers; if (!all.length || !companyId || !roleId || !roundId) return; setLoading(true); try { const { data } = await api.post<Complete>('/api/ai-interview/complete', { company_id: companyId, role_id: roleId, round_id: roundId, answers: all, time_seconds: 0 }); setResult(data); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to evaluate this interview.'); } finally { setLoading(false); } };
  if (result) return <div className="max-w-3xl mx-auto py-10"><Card className="p-8 text-center"><Trophy className="mx-auto w-10 h-10 text-primary-400" /><h1 className="mt-3 text-2xl font-bold text-white">{result.attempt.outcome}</h1><p className="mt-2 text-4xl font-mono font-bold text-white">{result.score}/100</p><div className="mt-5 grid grid-cols-2 gap-3 text-left text-sm text-[#C5C5D0]"><span>Clarity: {result.rubric.clarity}</span><span>Structure: {result.rubric.structure}</span><span>Relevance: {result.rubric.relevance}</span><span>Delivery: {result.rubric.delivery}</span><span>Filler words: {result.rubric.filler_words}</span></div>{result.recovery_plan && <p className="mt-5 text-amber-300">Recovery plan created. Retake date: {result.recovery_plan.retake_due}</p>}<Link to={`/app/companies/${companyId}/journey`} className="inline-block mt-6 rounded-xl bg-primary-600 px-5 py-2.5 font-semibold text-white">View journey</Link></Card></div>;
  return <div className="max-w-4xl mx-auto space-y-5 pb-10">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs text-primary-400">AI INTERVIEW PRACTICE</p><h1 className="text-2xl font-bold text-white">Resume-aware company interview</h1><p className="text-sm text-[#8E8EA0]">Questions use your selected practice blueprint and resume. They are not official company questions.</p></div>
      {voiceAvailable && <button type="button" onClick={() => setVoiceEnabled(!voiceEnabled)} aria-pressed={voiceEnabled} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${voiceEnabled ? 'border-primary-400/40 bg-primary-500/15 text-primary-100' : 'border-[#393949] text-[#C8C8D4]'}`}><span>{voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</span> AI voice {voiceEnabled ? 'on' : 'off'}</button>}
    </header>
    {error && <p className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-red-200">{error}</p>}
    <Card className="p-6"><div className="flex gap-3"><Bot className="w-6 h-6 shrink-0 text-primary-300" /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><p className="text-xs text-primary-300">PLACEMENTOS AI</p>{voiceAvailable && question && <button type="button" onClick={() => speaking ? stop() : speak(question)} className="inline-flex items-center gap-1.5 text-xs text-primary-200 hover:text-white"><Volume2 className="h-3.5 w-3.5" />{speaking ? 'Stop voice' : 'Play voice'}</button>}</div><p className="mt-2 whitespace-pre-wrap text-white">{loading && !question ? <LoaderCircle className="w-5 h-5 animate-spin" /> : question}</p></div></div>{voiceAvailable && <p className="mt-4 text-[11px] text-[#8E8EA0]">The interviewer voice is AI-generated using your browser’s built-in speech service.</p>}</Card>
    {feedback.map((item, index) => <Card key={index} className="p-4 border-primary-500/20"><p className="text-xs text-primary-300">COACHING FEEDBACK</p><p className="mt-2 text-sm text-[#C8C8D4]">{item}</p></Card>)}
    <div className="space-y-2"><textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer or record it. Keep the transcript accurate by reviewing and editing it before you submit." className="min-h-40 w-full rounded-2xl border border-[#30303C] bg-[#111118] p-4 text-white outline-none focus:border-primary-400" />
      <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={recording ? stopRecording : startRecording} disabled={transcribing || loading} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${recording ? 'border-rose-400/50 bg-rose-500/15 text-rose-100' : 'border-primary-400/40 bg-primary-500/15 text-primary-100'}`}>{recording ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-3.5 w-3.5" />}{recording ? 'Stop recording' : transcribing ? 'Transcribing…' : 'Record answer'}</button><p className="text-[11px] text-[#8E8EA0]">Audio is optional. It is sent once for transcription and is not stored by PlacementOS.</p></div>
      {recordingNotice && <p className="text-xs text-primary-200">{recordingNotice}</p>}</div>
    <div className="flex flex-wrap justify-between gap-3"><button onClick={complete} disabled={loading || !answers.length} className="rounded-xl border border-[#393949] px-4 py-2 text-sm text-white disabled:opacity-40">Finish & evaluate</button><button onClick={next} disabled={loading} className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-40"><Send className="w-4 h-4" /> Submit answer & continue</button></div>
  </div>;
}
