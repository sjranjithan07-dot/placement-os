import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle2, Clock3, Mail, Info, AlertTriangle, Zap, Trophy, BrainCircuit, Filter, CheckCheck } from 'lucide-react';
import api from '../../services/api';

type Notice = {
  id: string;
  email_type: string;
  subject: string;
  body: string;
  scheduled_for: string;
  sent_at: string | null;
  status: string;
};

// Mock notifications for demo mode
const MOCK_NOTIFICATIONS: Notice[] = [
  {
    id: '1',
    email_type: 'ASSESSMENT_RESULT',
    subject: 'Your Aptitude Assessment Results Are In!',
    body: 'You scored 84% on the Quantitative Reasoning section — above the 78th percentile. Focus areas: Time & Work, Probability. Your next AI-recommended sprint begins tomorrow.',
    scheduled_for: '2026-10-07T09:00:00Z',
    sent_at: '2026-10-07T09:01:22Z',
    status: 'SENT',
  },
  {
    id: '2',
    email_type: 'ROADMAP_UPDATE',
    subject: 'Your 7-Day Roadmap Has Been Recalibrated',
    body: "Based on your latest mock interview performance, we've shifted 20% of your sprint time toward Behavioral Communication (STAR method). Day 4 now includes 3 structured practice sessions.",
    scheduled_for: '2026-10-06T18:00:00Z',
    sent_at: '2026-10-06T18:00:05Z',
    status: 'SENT',
  },
  {
    id: '3',
    email_type: 'STREAK_REMINDER',
    subject: '🔥 Keep Your 14-Day Streak Alive — Practice Due Today',
    body: "You haven't completed today's sprint yet. You have 3 hours left to protect your 14-day preparation streak. Today's focus: Dynamic Programming — Knapsack variants.",
    scheduled_for: '2026-10-07T20:00:00Z',
    sent_at: null,
    status: 'SCHEDULED',
  },
  {
    id: '4',
    email_type: 'COMPANY_MATCH',
    subject: 'New Company Match: You meet 86% of TCS NQT requirements',
    body: 'Based on your current readiness profile, TCS National Qualifier Test (NQT) is a strong match. Your aptitude score (84%) exceeds the average cutoff. View the full blueprint to start company-specific preparation.',
    scheduled_for: '2026-10-05T10:00:00Z',
    sent_at: '2026-10-05T10:00:11Z',
    status: 'SENT',
  },
  {
    id: '5',
    email_type: 'SKILL_GAP_ALERT',
    subject: 'Critical Skill Gap Detected: SQL & Database Design',
    body: 'Our analysis found that your SQL score (49%) is significantly below the target threshold for backend roles (70%). We\'ve added 5 targeted SQL practice modules to your next sprint.',
    scheduled_for: '2026-10-04T14:00:00Z',
    sent_at: '2026-10-04T14:00:04Z',
    status: 'SENT',
  },
];

const TYPE_META: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  ASSESSMENT_RESULT: { icon: Trophy, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/30' },
  ROADMAP_UPDATE:   { icon: BrainCircuit, color: 'text-primary-400', bg: 'bg-primary-400/10 border-primary-400/30' },
  STREAK_REMINDER:  { icon: Zap, color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30' },
  COMPANY_MATCH:    { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/30' },
  SKILL_GAP_ALERT:  { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
};

function formatTime(dateStr: string | null) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function NotificationsPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'sent' | 'scheduled'>('all');
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLoading(true);
    api.get<Notice[]>('/api/notifications')
      .then(({ data }) => { setNotices(data); setLoading(false); })
      .catch(() => { setNotices(MOCK_NOTIFICATIONS); setLoading(false); });
  }, []);

  const filtered = notices.filter((n) => {
    if (filter === 'sent') return n.status === 'SENT';
    if (filter === 'scheduled') return n.status === 'SCHEDULED';
    return true;
  });

  const unread = notices.filter((n) => n.status === 'SENT' && !readIds.has(n.id)).length;

  const markAllRead = () => {
    setReadIds(new Set(notices.map((n) => n.id)));
  };

  const markRead = (id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-primary-500/8 blur-2xl" />
        </div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-700/20 border border-primary-500/40 flex items-center justify-center text-primary-300 shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Notifications</h1>
              {unread > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-500/20 border border-primary-500/40 text-primary-300 text-[11px] font-bold">
                  {unread} unread
                </span>
              )}
            </div>
            <p className="text-sm text-[#8E8EA0] mt-1 max-w-md">
              Your preparation updates, round results, roadmap changes, and smart reminders.
            </p>
          </div>
        </div>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-xl border border-[#2E2E3A] bg-[#111118] hover:bg-[#1A1A22] text-[#B9B9C8] text-xs font-medium transition-colors shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-red-200 text-sm">{error}</p>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#0E0E14] border border-[#20202A] rounded-xl">
        {(['all', 'sent', 'scheduled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
              filter === f
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-[#8E8EA0] hover:text-white hover:bg-[#161620]'
            }`}
          >
            {f === 'all' ? `All (${notices.length})` : f === 'sent' ? `Sent (${notices.filter(n => n.status === 'SENT').length})` : `Scheduled (${notices.filter(n => n.status === 'SCHEDULED').length})`}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-5 rounded-2xl border border-[#20202C] bg-[#0F0F14] animate-pulse">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#1A1A22] shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[#1A1A22] rounded-full w-2/3" />
                  <div className="h-3 bg-[#1A1A22] rounded-full w-full" />
                  <div className="h-3 bg-[#1A1A22] rounded-full w-4/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#111118] border border-[#20202C] flex items-center justify-center mb-4">
            <Mail className="w-7 h-7 text-[#636375]" />
          </div>
          <h3 className="text-base font-semibold text-white mb-1">No notifications yet</h3>
          <p className="text-sm text-[#8E8EA0] max-w-sm">
            Complete your first company round or mock interview to start receiving smart preparation updates.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notice, index) => {
            const meta = TYPE_META[notice.email_type] ?? { icon: Info, color: 'text-[#8E8EA0]', bg: 'bg-[#1A1A22] border-[#2E2E38]' };
            const IconComponent = meta.icon;
            const isUnread = notice.status === 'SENT' && !readIds.has(notice.id);

            return (
              <motion.button
                key={notice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.3) }}
                whileHover={{ y: -2 }}
                onClick={() => markRead(notice.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${
                  isUnread
                    ? 'border-[#2E2E3E] bg-[#0F0F18] hover:border-primary-500/40'
                    : 'border-[#20202C] bg-[#0F0F14] hover:border-[#2E2E38]'
                }`}
              >
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.bg}`}>
                    <IconComponent className={`w-5 h-5 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h2 className={`font-semibold text-sm leading-snug ${isUnread ? 'text-white' : 'text-[#D1D1DD]'}`}>
                        {notice.subject}
                      </h2>
                      <div className="flex items-center gap-2 shrink-0">
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                        )}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          notice.status === 'SENT'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {notice.status}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#9E9EA8] mt-1.5 leading-relaxed line-clamp-2">{notice.body}</p>
                    <div className="flex items-center gap-3 mt-3 text-[11px] text-[#636375]">
                      {notice.status === 'SENT' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Sent {formatTime(notice.sent_at)}</span>
                        </>
                      ) : (
                        <>
                          <Clock3 className="w-3.5 h-3.5 text-amber-500" />
                          <span>Scheduled for {formatTime(notice.scheduled_for)}</span>
                        </>
                      )}
                      <span className="ml-auto text-[10px] font-mono bg-[#1A1A22] px-2 py-0.5 rounded-md">
                        {notice.email_type.replaceAll('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Footer Note */}
      {filtered.length > 0 && (
        <p className="text-center text-[11px] text-[#636375]">
          Email delivery requires SMTP to be configured on the backend server.
        </p>
      )}
    </div>
  );
}
