import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Clock3, Mail } from 'lucide-react';
import Card from '../../components/ui/Card';
import api from '../../services/api';

type Notice = { id: string; email_type: string; subject: string; body: string; scheduled_for: string; sent_at: string | null; status: string };

export default function NotificationsPage() {
  const [notices, setNotices] = useState<Notice[]>([]); const [error, setError] = useState('');
  useEffect(() => { api.get<Notice[]>('/api/notifications').then(({ data }) => setNotices(data)).catch((e: Error) => setError(e.message)); }, []);
  return <div className="max-w-4xl mx-auto space-y-6"><header><div className="inline-flex items-center gap-2 text-primary-300 text-xs"><Bell className="w-4 h-4" /> NOTIFICATIONS</div><h1 className="mt-2 text-3xl font-bold text-white">Preparation updates</h1><p className="mt-2 text-sm text-[#8E8EA0]">Your recovery plans, retake reminders, and round results. Email sends when SMTP is configured in the backend.</p></header>{error && <p className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-red-200">{error}</p>}{!notices.length && !error && <Card className="p-8 text-center text-[#8E8EA0]"><Mail className="w-7 h-7 mx-auto mb-3" />No notifications yet. Complete a company round to begin.</Card>}{notices.map((notice) => <Card key={notice.id} className="p-5"><div className="flex gap-3"><div className="mt-0.5 text-primary-300">{notice.status === 'SENT' ? <CheckCircle2 className="w-5 h-5" /> : <Clock3 className="w-5 h-5" />}</div><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-white">{notice.subject}</h2><span className="rounded-full bg-[#20202C] px-2 py-0.5 text-[10px] text-[#B9B9C8]">{notice.email_type.replaceAll('_', ' ')}</span></div><p className="mt-2 text-sm text-[#BEBECC]">{notice.body}</p><p className="mt-3 text-xs text-[#7E7E90]">{notice.status === 'SENT' ? `Sent ${notice.sent_at}` : `Scheduled ${notice.scheduled_for}`} · {notice.status}</p></div></div></Card>)}</div>;
}
