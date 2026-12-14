import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Zap,
  BookOpen,
  ChevronRight,
  Target,
  TrendingUp,
  Clock,
  Star,
  Icon,
  Code2,
  Map,
  FileText,
  Building2,
  ClipboardList,
  ClipboardCheck,
  LineChart,
  AlertTriangle,
  Smile,
  Compass,
} from 'lucide-react';
import { useUserStore } from '../../store/userStore';

/* -----------------------------------------------
   Quick Jump links — context-aware per route
----------------------------------------------- */
interface QuickLink {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const ALL_QUICK_LINKS: QuickLink[] = [
  { label: 'Practice Hub',  path: '/app/practice',    icon: Code2,         color: 'text-emerald-500' },
  { label: 'Roadmap',       path: '/app/roadmap',     icon: Map,           color: 'text-sky-500'     },
  { label: 'Assessments',   path: '/app/assessment',  icon: ClipboardList, color: 'text-amber-500'   },
  { label: 'Skill Gaps',    path: '/app/skill-gaps',  icon: AlertTriangle, color: 'text-rose-500'    },
  { label: 'Progress',      path: '/app/progress',    icon: LineChart,     color: 'text-primary'     },
  { label: 'ATS Resume',    path: '/app/resume',      icon: FileText,      color: 'text-orange-500'  },
  { label: 'Companies',     path: '/app/companies',   icon: Building2,     color: 'text-teal-500'    },
  { label: 'Assessment Log', path: '/app/reassessment', icon: ClipboardCheck, color: 'text-amber-500' },
  { label: 'Soft Skills',   path: '/app/soft-skills', icon: Smile,         color: 'text-lime-500'    },
  { label: 'Journey',       path: '/app/journey',     icon: Compass,       color: 'text-cyan-500'    },
];

/* -----------------------------------------------
   Motivational tips that rotate
----------------------------------------------- */
const TIPS = [
  '🔥 Consistency beats intensity. Practice daily.',
  '💡 Target 3 companies today for your shortlist.',
  '📊 Review your skill gaps — close the biggest one first.',
  '⚡ 45-min focused DSA session > 3h distracted.',
  '🎯 Update your resume ATS score this week.',
  '🧠 Mock interview today = real confidence tomorrow.',
  '📚 Read one system design concept before bed.',
  '🚀 Companies respect problem-solvers, not memorizers.',
];

/* -----------------------------------------------
   On-This-Page section links per route
----------------------------------------------- */
interface TocSection {
  id: string;
  label: string;
}

const ROUTE_TOC: Record<string, TocSection[]> = {
  '/app/dashboard': [
    { id: 'overview',   label: 'Overview'        },
    { id: 'readiness',  label: 'Readiness Score' },
    { id: 'next-steps', label: 'Next Steps'      },
    { id: 'activity',   label: 'Recent Activity' },
  ],
  '/app/practice': [
    { id: 'filters',  label: 'Problem Filters' },
    { id: 'problems', label: 'Problem List'    },
    { id: 'stats',    label: 'Your Stats'      },
  ],
  '/app/roadmap': [
    { id: 'phases',     label: 'Phases'     },
    { id: 'milestones', label: 'Milestones' },
    { id: 'timeline',   label: 'Timeline'   },
  ],
  '/app/skill-gaps': [
    { id: 'gaps',      label: 'Identified Gaps' },
    { id: 'resources', label: 'Resources'        },
    { id: 'plan',      label: 'Closure Plan'     },
  ],
  '/app/resume': [
    { id: 'score',       label: 'ATS Score'        },
    { id: 'suggestions', label: 'Suggestions'      },
    { id: 'keywords',    label: 'Missing Keywords' },
  ],
  '/app/assessment': [
    { id: 'pending',   label: 'Pending Tests' },
    { id: 'completed', label: 'Completed'     },
    { id: 'insights',  label: 'Insights'      },
  ],
};

/* -----------------------------------------------
   Main Component
----------------------------------------------- */
export const RightSidebar: React.FC = () => {
  const location = useLocation();
  const { profile, targetRole } = useUserStore();
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * TIPS.length));

  // Rotate tip every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((i) => (i + 1) % TIPS.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const currentToc  = ROUTE_TOC[location.pathname] ?? [];
  const quickLinks  = ALL_QUICK_LINKS.filter((l) => !location.pathname.startsWith(l.path)).slice(0, 6);
  const displayName = profile.name || 'Candidate';
  const readiness   = profile.readiness ?? 62;

  return (
    <aside
      aria-label="Page Quick Reference Sidebar"
      className="hidden xl:flex flex-col w-60 shrink-0 bg-surface border-l border-outline/10 overflow-y-auto"
      data-lenis-prevent
    >
      <div className="flex flex-col gap-0 py-4">

        {/* ── Candidate Status ── */}
        <section className="px-4 pb-4 border-b border-outline/10">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-[11px] font-bold text-primary shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-label-md text-on-surface font-semibold truncate">{displayName}</p>
              <p className="text-[10px] text-primary truncate font-mono">{targetRole || 'No role set'}</p>
            </div>
          </div>

          {/* Readiness progress bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-on-surface-variant uppercase tracking-wider font-mono">Readiness</span>
              <span className="text-[11px] font-bold text-primary">{readiness}%</span>
            </div>
            <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-700"
                style={{ width: `${readiness}%` }}
              />
            </div>
            <p className="text-[10px] text-on-surface-variant">
              {readiness < 40 ? 'Early stage — keep grinding!' : readiness < 70 ? 'Good progress — stay consistent' : 'Almost placement-ready! 🎯'}
            </p>
          </div>
        </section>

        {/* ── On This Page (TOC) ── */}
        {currentToc.length > 0 && (
          <section className="px-4 py-3 border-b border-outline/10">
            <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3 h-3" />
              On This Page
            </h3>
            <ul className="space-y-0.5">
              {currentToc.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors group"
                  >
                    <span className="w-1 h-1 rounded-full bg-outline/30 group-hover:bg-primary transition-colors shrink-0" />
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Quick Jump ── */}
        <section className="px-4 py-3 border-b border-outline/10">
          <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Zap className="w-3 h-3" />
            Quick Jump
          </h3>
          <ul className="space-y-0.5">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors group"
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${link.color}`} />
                    <span className="truncate">{link.label}</span>
                    <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── Tip of the Day ── */}
        <section className="px-4 py-3 border-b border-outline/10">
          <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Star className="w-3 h-3 text-amber-500" />
            Tip of the Day
          </h3>
          <div
            key={tipIndex}
            className="p-2.5 rounded-xl bg-surface-container-low border border-outline/10 font-body-sm text-body-sm text-on-surface-variant leading-relaxed"
            style={{ animation: 'fadeInUp 0.4s ease' }}
          >
            {TIPS[tipIndex]}
          </div>
        </section>

        {/* ── Session Timer ── */}
        <section className="px-4 py-3 border-b border-outline/10">
          <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Session
          </h3>
          <SessionTimer />
        </section>

        {/* ── AI Copilot CTA ── */}
        <section className="px-4 py-3">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-placement-copilot'))}
            className="w-full text-left flex items-center gap-2.5 p-3 rounded-2xl bg-primary/5 border border-primary/15 hover:bg-primary/10 hover:border-primary/30 transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(53,37,205,0.25)] group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-on-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-label-md text-on-surface font-semibold">AI Copilot</p>
              <p className="text-[10px] text-primary font-mono">Ask anything →</p>
            </div>
          </button>
        </section>

        {/* ── Hot Topics ── */}
        <section className="px-4 py-3 border-t border-outline/10">
          <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            Hot Topics
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['LeetCode 75', 'System Design', 'DSA Patterns', 'STAR Method', 'ATS Tips', 'HLD/LLD'].map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-full bg-surface-container-low border border-outline/15 text-on-surface-variant hover:border-primary/30 hover:text-primary cursor-pointer transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* ── Your Targets ── */}
        <section className="px-4 py-3 border-t border-outline/10">
          <h3 className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Target className="w-3 h-3 text-rose-500" />
            Your Targets
          </h3>
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-on-surface-variant">Role:</span>
              <span className="font-label-md text-label-md text-on-surface font-medium truncate">{targetRole || profile.targetRole || '—'}</span>
            </div>
            {profile.targetCompanies && profile.targetCompanies.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {profile.targetCompanies.slice(0, 4).map((c) => (
                  <span
                    key={c}
                    className="text-[10px] px-1.5 py-0.5 rounded-md bg-surface-container-low border border-outline/15 text-on-surface-variant"
                  >
                    {c}
                  </span>
                ))}
                {profile.targetCompanies.length > 4 && (
                  <span className="text-[10px] text-on-surface-variant">+{profile.targetCompanies.length - 4} more</span>
                )}
              </div>
            )}
          </div>
        </section>

      </div>
    </aside>
  );
};

/* -----------------------------------------------
   Session Timer sub-component
----------------------------------------------- */
const SessionTimer: React.FC = () => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const h   = Math.floor(seconds / 3600);
  const m   = Math.floor((seconds % 3600) / 60);
  const s   = seconds % 60;
  const fmt = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-surface-container-low border border-outline/10">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
      <span className="font-mono text-[12px] text-on-surface tracking-widest">
        {h > 0 ? `${fmt(h)}:` : ''}{fmt(m)}:{fmt(s)}
      </span>
      <span className="text-[10px] text-on-surface-variant ml-auto">active</span>
    </div>
  );
};

export default RightSidebar;
