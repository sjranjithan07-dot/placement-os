import React, { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb,
  Send,
  MessageSquarePlus,
  CheckCircle2,
  Clock,
  Building2,
  ShieldCheck,
  RefreshCw,
  Icon,
  Sparkles,
  Code2,
  Layers,
  Bug,
  MessageCircle,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export interface StudentSuggestion {
  id: string;
  user_id: string;
  category: string;
  title: string;
  message: string;
  target_company: string | null;
  status: 'PENDING' | 'REVIEWED' | 'PLANNED' | 'IMPLEMENTED' | 'REJECTED';
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
}

const CATEGORIES = [
  { id: 'feature', label: 'Feature Request', icon: Sparkles, desc: 'New tools, drills or workflows you need' },
  { id: 'questions', label: 'Questions & Practice', icon: Code2, desc: 'More company blueprint questions, topics' },
  { id: 'ui_ux', label: 'UI / UX Improvement', icon: Layers, desc: 'Layout, editor, timers or visual polish' },
  { id: 'bug', label: 'Report Bug / Glitch', icon: Bug, desc: 'Something not working as expected' },
  { id: 'general', label: 'General Feedback', icon: MessageCircle, desc: 'Thoughts on PlacementOS experience' },
];

const TARGET_COMPANIES = [
  'General Platform',
  'Google',
  'Amazon',
  'Microsoft',
  'TCS',
  'Infosys',
  'Wipro',
  'Capgemini',
  'Cognizant',
  'Accenture',
  'Zoho',
  'Other / Custom'
];

export const SuggestionBoxPage: React.FC = () => {
  const { user } = useAuthStore();
  const [category, setCategory] = useState('feature');
  const [targetCompany, setTargetCompany] = useState('General Platform');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);
  const [errorNotice, setErrorNotice] = useState('');
  const [mySuggestions, setMySuggestions] = useState<StudentSuggestion[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const fetchSuggestions = async () => {
    try {
      setLoadingList(true);
      const res = await api.get<StudentSuggestion[]>('/api/suggestions/my');
      setMySuggestions(res.data || []);
    } catch {
      // Offline / fallback demo data
      setMySuggestions([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setErrorNotice('Please fill in both the title and suggestion description.');
      return;
    }

    setSubmitting(true);
    setErrorNotice('');

    try {
      // 1. Submit feedback to Spring Boot backend
      await api.post('/api/feedback', {
        feedback_message: message.trim(),
        email: user?.email || '',
      }).catch(() => {});

      // 2. Also register in local suggestions
      const res = await api.post<StudentSuggestion>('/api/suggestions', {
        category,
        title: title.trim(),
        message: message.trim(),
        target_company: targetCompany === 'General Platform' ? null : targetCompany,
      });

      setSuccessNotice(true);
      setTitle('');
      setMessage('');
      if (res.data) {
        setMySuggestions((prev) => [res.data, ...prev]);
      }
      setTimeout(() => setSuccessNotice(false), 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to submit suggestion. Please try again.';
      setErrorNotice(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: StudentSuggestion['status']) => {
    switch (status) {
      case 'IMPLEMENTED':
        return <Badge variant="success" size="sm" dot>Shipped & Live 🎉</Badge>;
      case 'PLANNED':
        return <Badge variant="ai" size="sm" dot>Planned for Next Update</Badge>;
      case 'REVIEWED':
        return <Badge variant="primary" size="sm">Reviewed by Admin</Badge>;
      case 'REJECTED':
        return <Badge variant="default" size="sm">Closed</Badge>;
      case 'PENDING':
      default:
        return <Badge variant="warning" size="sm" dot>Under Review</Badge>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 px-2 sm:px-4">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0070AD]/15 via-primary-600/10 to-sky-500/10 dark:from-[#0070AD]/25 dark:via-primary-900/30 dark:to-sky-950/20 border border-[#0070AD]/25 dark:border-[#00C2FF]/30 p-6 sm:p-8 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0070AD]/15 dark:bg-[#0070AD]/30 border border-[#0070AD]/30 text-[#0070AD] dark:text-[#00C2FF] text-xs font-mono font-bold tracking-wide">
              <Lightbulb className="w-3.5 h-3.5" />
              PLACEMENTOS · CANDIDATE FEEDBACK
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Suggestion & Ideas Box
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Have an idea for PlacementOS? Want specific company mock rounds, new interview scenarios, or extra features added?
              Share your suggestions directly with our engineering and mentorship team.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-center shadow-sm">
              <span className="block text-2xl font-black text-[#0070AD] dark:text-[#00C2FF]">
                {mySuggestions.length}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Your Suggestions
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-center shadow-sm">
              <span className="block text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {mySuggestions.filter((s) => s.status === 'IMPLEMENTED').length}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Implemented
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Suggestion Form (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 sm:p-7 border-slate-200/80 dark:border-white/10 shadow-lg">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/25 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center">
                  <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Submit New Suggestion
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Direct channel to PlacementOS Admin
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {/* Category Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Suggestion Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border-[#0070AD] dark:border-[#00C2FF] text-[#0070AD] dark:text-[#00C2FF] shadow-sm'
                            : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-400'}`} />
                        <div>
                          <p className="text-xs font-bold leading-tight">{cat.label}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{cat.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Company (Optional Context) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Target Company / Blueprint Context
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD] transition-all"
                  >
                    {TARGET_COMPANIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Title / Idea Summary
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Add mock technical interview round for Zoho or TCS NQT"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD] transition-all"
                />
              </div>

              {/* Message Textarea */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Suggestion Details & What Would Help You
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Explain what feature or practice drill you want added, where it should appear, and how it will improve your placement readiness..."
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#0070AD] transition-all resize-y"
                />
              </div>

              {/* Status Messages */}
              <AnimatePresence>
                {successNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Your suggestion has been submitted successfully to the PlacementOS admin team!</span>
                  </motion.div>
                )}

                {errorNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs"
                  >
                    {errorNotice}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={submitting}
                  className="w-full sm:w-auto shadow-md"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Submit Suggestion
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* My Suggestions Feed (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 border-slate-200/80 dark:border-white/10 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  My Submitted Ideas
                </h3>
              </div>
              <button
                type="button"
                onClick={fetchSuggestions}
                disabled={loadingList}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                title="Refresh suggestions"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 max-h-[600px] overflow-y-auto no-scrollbar">
              {loadingList ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#0070AD]" />
                  Loading your suggestions...
                </div>
              ) : mySuggestions.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-200 dark:border-white/10">
                  <Lightbulb className="w-8 h-8 mx-auto text-amber-400/80 mb-2" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    No suggestions submitted yet
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    Type your thoughts in the box to suggest new company tracks, questions, or improvements.
                  </p>
                </div>
              ) : (
                mySuggestions.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 space-y-2.5 transition-all hover:border-[#0070AD]/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {item.title}
                      </h4>
                      {getStatusBadge(item.status)}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {item.message}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-200/60 dark:border-white/5 font-mono">
                      <span>{item.category.toUpperCase()} {item.target_company ? `· ${item.target_company}` : ''}</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>

                    {/* Admin Reply Callout */}
                    {item.admin_reply && (
                      <div className="mt-2 p-3 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/25 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-[#0070AD] dark:text-[#00C2FF] font-bold text-[11px]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>PlacementOS Admin Team Reply</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 text-xs">
                          {item.admin_reply}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SuggestionBoxPage;
