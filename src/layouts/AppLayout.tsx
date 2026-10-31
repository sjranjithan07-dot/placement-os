import React, { useMemo, useEffect } from 'react';
import { Outlet, NavLink, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import {
  LayoutDashboard,
  Compass,
  FileText,
  Building2,
  Code2,
  Video,
  Smile,
  Sparkles,
  LineChart,
  Map,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  BrainCircuit,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ClipboardList,
  Shield,
  MessageSquarePlus,
  Users,
  Mail,
  GraduationCap,
} from 'lucide-react';
import Tooltip from '../components/ui/Tooltip';
import Badge from '../components/ui/Badge';
import { useUIStore } from '../store/uiStore';
import { useUserStore } from '../store/userStore';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore, isAdminUser } from '../store/authStore';
import { useReducedMotion } from '../hooks/useReducedMotion';
import AnimatedDropdown from '../components/animation/AnimatedDropdown';
import PageTransition from '../components/animation/PageTransition';
import CosmicParticleField from '../components/animation/CosmicParticleField';
import { PlacementOSBrandLogo, PlacementOSAceIcon, CapgeminiThemeToggle } from '../components/common/CapgeminiBrand';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const primaryNavItems: NavItem[] = [
  { label: 'Overview', path: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Journey', path: '/app/journey', icon: Compass },
  { label: 'Assessments', path: '/app/assessment', icon: ClipboardList, badge: 'Diagnostic' },
  { label: 'Skill Gaps', path: '/app/skill-gaps', icon: AlertTriangle, badge: 'Focus' },
  { label: 'Git & LeetCode Analyser', path: '/app/code-intelligence', icon: Code2, badge: 'Git/LC' },
  { label: 'Practice Hub', path: '/app/practice', icon: Code2 },
  { label: 'Adaptive Roadmap', path: '/app/roadmap', icon: Map },
  { label: 'Progress Tracking', path: '/app/progress', icon: LineChart, badge: 'Live' },
];

const secondaryNavItems: NavItem[] = [
  { label: 'ATS Resume Scorer', path: '/app/resume', icon: FileText, badge: 'ATS' },
  { label: 'Target Companies', path: '/app/companies', icon: Building2 },
  { label: 'Reassessment Calibrator', path: '/app/reassessment', icon: RotateCcw, badge: 'Calibrate' },
  { label: 'Soft Skills', path: '/app/soft-skills', icon: Smile },
];

// Mobile Bottom Navigation Bar Links
const mobileBottomLinks = [
  { label: 'Home', path: '/app/dashboard', icon: Home },
  { label: 'Assessments', path: '/app/assessment', icon: ClipboardList },
  { label: 'Practice', path: '/app/practice', icon: Code2 },
  { label: 'Roadmap', path: '/app/roadmap', icon: Map },
  { label: 'Menu', path: '#menu', icon: Menu, isMenuTrigger: true },
];

export const AppLayout: React.FC = () => {
  const { sidebarOpen, toggleSidebar, mobileNavOpen, setMobileNavOpen } = useUIStore();
  const { profile, targetRole } = useUserStore();

  const { unreadCount, notifications, markAllAsRead, markAsRead, fetchNotifications } = useNotificationStore();
  const { logout, user: authUser } = useAuthStore();
  const isReducedMotion = useReducedMotion();
  const isAdmin = isAdminUser(authUser);

  useEffect(() => {
    const pollIfVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void fetchNotifications();
      }
    };

    pollIfVisible();
    const interval = setInterval(pollIfVisible, 60000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchNotifications();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchNotifications]);

  const latestUnreadAdminMessage = useMemo(() => {
    return notifications.find((n) => !n.read && (n.type === 'warning' || n.title.toLowerCase().includes('admin')));
  }, [notifications]);

  const activePrimaryNavItems = primaryNavItems;
  const activeSecondaryNavItems = secondaryNavItems;
  const bottomNavItems: NavItem[] = [
    { label: 'Candidate Passport', path: '/app/profile', icon: User },
    { label: 'Settings', path: '/app/settings', icon: Settings },
    { label: 'Suggestion Box', path: '/app/suggestions', icon: MessageSquarePlus, badge: 'Feedback' },
  ];
  const activeMobileBottomLinks = mobileBottomLinks;

  // Always prefer the real auth user's name; fall back to profile.name for onboarding-set values
  const displayName = authUser?.name || profile.name || (isAdmin ? 'Ranjithan S J' : 'You');
  const displayRole = isAdmin ? 'Platform Administrator' : (targetRole || profile.targetRole || 'Software Engineer');
  const isCollapsed = !sidebarOpen;
  const isMobileDrawerOpen = mobileNavOpen;
  const setIsMobileDrawerOpen = setMobileNavOpen;
  const location = useLocation();

  // Helper to test if a path is active (supporting both /journey and /app/journey)
  const isPathActive = (itemPath: string) => {
    const raw = location.pathname;
    const normalized = raw.replace(/^\/app/, '') || '/';
    const targetNormalized = itemPath.replace(/^\/app/, '') || '/';

    if (itemPath === '/app/admin') {
      return raw === '/app/admin' && !location.search.includes('tab=suggestions');
    }
    if (itemPath.includes('tab=suggestions')) {
      return raw === '/app/admin' && location.search.includes('tab=suggestions');
    }

    if (targetNormalized === '/' || targetNormalized === '/dashboard') {
      return (
        raw === '/app/dashboard' ||
        raw === '/dashboard' ||
        normalized === '/' ||
        normalized === '/dashboard'
      );
    }
    if (targetNormalized === '/journey') {
      return raw.startsWith('/app/journey') || raw.startsWith('/journey') || normalized.startsWith('/journey');
    }
    return (
      raw === itemPath ||
      raw.startsWith(itemPath) ||
      normalized === targetNormalized ||
      normalized.startsWith(targetNormalized)
    );
  };

  // Find active route label for header
  const allNavItems = useMemo(
    () => [...activePrimaryNavItems, ...activeSecondaryNavItems, ...bottomNavItems],
    [activePrimaryNavItems, activeSecondaryNavItems, bottomNavItems]
  );
  const currentItem = allNavItems.find((item) =>
    isPathActive(item.path)
  );

  return (
    <div className="h-screen w-full bg-[#F8FAFC] dark:bg-[#050811] text-[#0F172A] dark:text-white flex overflow-hidden transition-colors duration-200 relative">
      {/* SKIP TO MAIN CONTENT LINK FOR KEYBOARD NAVIGATION */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* ── BACKGROUND COSMIC PARTICLE CONSTELLATION ANIMATION (Same as Public Landing Page) ── */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-65 dark:opacity-85 transition-opacity overflow-hidden" aria-hidden="true">
        <CosmicParticleField particleCount={65} interactive={true} />
        {/* Ambient Glowing Orbs */}
        <div className="absolute top-[-10%] right-[-5%] w-[650px] h-[650px] rounded-full bg-[#0070AD]/20 dark:bg-[#0070AD]/25 blur-[140px] pointer-events-none animate-ambient-1" />
        <div className="absolute bottom-[-10%] left-[5%] w-[600px] h-[600px] rounded-full bg-[#00C2FF]/15 dark:bg-[#00C2FF]/15 blur-[140px] pointer-events-none animate-ambient-2" />
        <div className="absolute top-[35%] left-[30%] w-[500px] h-[500px] rounded-full bg-[#0070AD]/15 dark:bg-[#0070AD]/15 blur-[120px] pointer-events-none animate-pulse-glow" />
        <div className="absolute inset-0 cyber-grid-bg opacity-30 dark:opacity-20 pointer-events-none" />
      </div>

      {/* DESKTOP PERSISTENT SIDEBAR */}
      <aside
        aria-label="Desktop Sidebar Navigation"
        className={`
          hidden md:flex flex-col bg-white/90 dark:bg-[#050811]/90 backdrop-blur-md border-r border-slate-200/80 dark:border-white/[0.08] transition-all duration-300 ease-in-out shrink-0 select-none z-30 shadow-xl
          ${isCollapsed ? 'w-20' : 'w-64'}
        `}
      >
        {/* Brand & Collapse Header */}
        <div className={`h-[4.5rem] flex items-center border-b border-slate-200/80 dark:border-white/[0.08] transition-all ${isCollapsed ? 'px-2 justify-center gap-1.5' : 'px-4 justify-between'}`}>
          <Link
            to="/app/dashboard"
            aria-label="Placement OS Homepage"
            className="flex items-center gap-3 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] rounded-lg p-1"
          >
            {isCollapsed ? (
              <div className="w-9 h-9 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 flex items-center justify-center shadow-sm shrink-0" aria-hidden="true">
                <PlacementOSAceIcon className="w-6 h-6" color="#0070AD" />
              </div>
            ) : (
              <PlacementOSBrandLogo showSubtitle={true} />
            )}
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] transition-colors shrink-0"
            aria-label={isCollapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" aria-hidden="true" /> : <PanelLeftClose className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Modules Navigation"
          className={`flex-1 overflow-y-auto space-y-4 ${isCollapsed ? 'px-2 py-4' : 'px-3 py-4'}`}
          data-lenis-prevent
        >
          {/* Section 1: Candidate Journey */}
          <div className="flex flex-col gap-1 w-full">
            {!isCollapsed && (
              <div className="text-[10px] font-bold text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider px-2 py-1 font-mono">
                Candidate Journey
              </div>
            )}

            {activePrimaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);

              const navLinkElement = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    relative flex items-center rounded-xl text-xs font-medium transition-all duration-150 group
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                    ${isActive
                      ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] font-semibold border border-[#0070AD]/25 dark:border-[#00C2FF]/30 shadow-sm'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                    }
                    ${isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full gap-3 px-3 py-2'}
                  `}
                >
                  {/* Active left accent bar */}
                  {isActive && (
                    <motion.span
                      layoutId="sidebarActiveStrip"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#0070AD] dark:bg-[#00C2FF] rounded-r-full shadow-glow-primary"
                      aria-hidden="true"
                    />
                  )}

                  <Icon className={`w-4 h-4 shrink-0 transition-all ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500 dark:text-[#9CA3AF] group-hover:text-slate-900 dark:group-hover:text-white'}`} aria-hidden="true" />

                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30 ml-2">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={item.path} content={item.label} position="right" wrapperClassName="w-full flex justify-center">
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </div>

          {/* Section 2: Placement Assets */}
          <div className="flex flex-col gap-1 w-full pt-2 border-t border-slate-200/80 dark:border-[#1C1C28]">
            {!isCollapsed && (
              <div className="text-[10px] font-bold text-slate-400 dark:text-[#55556C] uppercase tracking-wider px-2 py-1 font-mono">
                Placement Assets
              </div>
            )}

            {activeSecondaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);

              const navLinkElement = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    relative flex items-center rounded-xl text-xs font-medium transition-all duration-150 group
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                    ${isActive
                      ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] font-semibold border border-[#0070AD]/25 dark:border-[#00C2FF]/30 shadow-sm'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                    }
                    ${isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full gap-3 px-3 py-2'}
                  `}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-all ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500 dark:text-[#9CA3AF] group-hover:text-slate-900 dark:group-hover:text-white'}`} aria-hidden="true" />

                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-[#0070AD]/10 text-[#0070AD] dark:bg-[#0070AD]/25 dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/30 ml-2">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={item.path} content={item.label} position="right" wrapperClassName="w-full flex justify-center">
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </div>
        </nav>

        {/* Bottom Section: Profile & Settings (Candidate only; for Admin it's already in Section 1) */}
        {bottomNavItems.length > 0 && (
          <nav aria-label="Account Navigation" className={`border-t border-slate-200/80 dark:border-white/10 flex flex-col gap-1 w-full shrink-0 ${isCollapsed ? 'p-2' : 'p-3'}`}>
            {!isCollapsed && (
              <div className="text-[10px] font-bold text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider px-2 py-1 font-mono">
                Account
              </div>
            )}

            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);

              const navLinkElement = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    relative flex items-center rounded-xl text-xs font-medium transition-colors
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                    ${isActive
                      ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] font-semibold border border-[#0070AD]/25 dark:border-[#00C2FF]/30 shadow-sm'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                    }
                    ${isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full gap-3 px-3 py-2'}
                  `}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500 dark:text-[#9CA3AF] group-hover:text-slate-900 dark:group-hover:text-white'}`} aria-hidden="true" />
                  {!isCollapsed && (
                    <span className="truncate overflow-hidden whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={item.path} content={item.label} position="right" wrapperClassName="w-full flex justify-center">
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </nav>
        )}

        {/* User Status Bar */}
        <div className={`border-t border-slate-200/80 dark:border-white/10 shrink-0 ${isCollapsed ? 'p-2' : 'p-3'}`}>
          {!isCollapsed ? (
            <div className="overflow-hidden">
              <div className="p-2.5 rounded-xl bg-slate-100/90 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0070AD] to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</span>
                  <span className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-mono truncate">{displayRole}</span>
                </div>
              </div>
            </div>
          ) : (
            <Tooltip content={`${displayName} (${displayRole})`} position="right" wrapperClassName="w-full flex justify-center">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0070AD] to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm cursor-pointer">
                {displayName.charAt(0).toUpperCase()}
              </div>
            </Tooltip>
          )}
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Administrator Workbench Preview Notification Banner */}
        {isAdmin && (
          <div className="bg-amber-500/10 dark:bg-amber-500/15 border-b border-amber-500/25 px-4 md:px-7 py-2 flex items-center justify-between text-xs shrink-0 z-30">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
              <Shield className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-semibold">Candidate Workbench Preview Mode:</span>
              <span className="text-amber-700 dark:text-amber-400 hidden sm:inline">You are inspecting how students see their dashboard.</span>
            </div>
            <Link
              to="/app/admin"
              className="px-3 py-1 rounded-lg bg-[#0070AD] hover:bg-[#005a8c] text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>Back to Admin Console</span>
              <span>→</span>
            </Link>
          </div>
        )}

        {/* Real-time In-App Message from Administrator (for students) */}
        {!isAdmin && latestUnreadAdminMessage && (
          <div className="bg-gradient-to-r from-amber-500/15 via-[#0070AD]/15 to-blue-500/15 border-b border-amber-500/30 px-4 md:px-7 py-2.5 flex items-center justify-between text-xs shrink-0 z-30 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-1 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                <Mail className="w-4 h-4" />
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 min-w-0">
                <span className="font-bold text-slate-900 dark:text-white shrink-0">
                  📩 Message from Administrator (s.j.ranjithan.07@gmail.com):
                </span>
                <span className="text-slate-700 dark:text-slate-300 truncate">
                  <span className="font-semibold text-slate-900 dark:text-white">{latestUnreadAdminMessage.title}</span> — {latestUnreadAdminMessage.message}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-3">
              <Link
                to="/app/suggestions"
                className="px-2.5 py-1 rounded-lg bg-[#0070AD] hover:bg-[#005a8c] text-white text-[11px] font-bold shadow-sm transition-all"
              >
                View & Reply
              </Link>
              <button
                type="button"
                onClick={() => void markAsRead(latestUnreadAdminMessage.id)}
                className="px-2 py-1 rounded-lg bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 text-[11px] font-semibold transition-all cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Top bar header */}
        <header className="h-[4.5rem] px-4 md:px-7 bg-white/90 dark:bg-[#050811]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between shrink-0 select-none z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] touch-manipulation"
              aria-label="Open navigation menu drawer"
              aria-expanded={isMobileDrawerOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Breadcrumbs Landmark */}
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#9CA3AF]">
                <li>
                  <Link to="/app/dashboard" className="text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0070AD] rounded">
                    Placement OS
                  </Link>
                </li>
                <li aria-hidden="true" className="text-slate-300 dark:text-white/20">/</li>
                <li aria-current="page" className="text-slate-900 dark:text-white font-medium truncate max-w-[160px] sm:max-w-none">
                  {currentItem ? currentItem.label : 'Workbench'}
                </li>
              </ol>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Quick search command trigger */}
            <button
              type="button"
              aria-label="Jump to module command palette (Press Command K)"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#9CA3AF] hover:border-slate-300 dark:hover:border-white/20 hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-[#9CA3AF]" aria-hidden="true" />
              <span>Jump to module...</span>
              <kbd className="font-mono text-[10px] bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 px-1.5 py-0.5 rounded text-slate-500 dark:text-[#9CA3AF]" aria-hidden="true">⌘K</kbd>
            </button>

            {/* Candidate Target Role Badge or Admin Badge */}
            {isAdmin ? (
              <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-[#0070AD]/10 border border-[#0070AD]/25 text-xs">
                <Shield className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                <span className="font-semibold text-[#0070AD] dark:text-[#00C2FF]">Platform Administrator</span>
              </div>
            ) : (targetRole || profile.targetRole) ? (
              <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs">
                <span className="text-slate-500 dark:text-[#9CA3AF] font-medium">Preparing for:</span>
                <span className="font-semibold text-[#0070AD] dark:text-[#00C2FF] truncate max-w-[170px]">
                  {targetRole || profile.targetRole}
                </span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-placement-copilot'))}
              className="hidden sm:inline-flex"
              title="Open PlacementOS AI Copilot Assistant"
            >
              <Badge variant="ai" size="sm" dot pulse className="cursor-pointer hover:scale-105 transition-all">
                AI Copilot Active
              </Badge>
            </button>

            {/* Capgemini Dual Theme Toggle */}
            <CapgeminiThemeToggle />

            {/* Notifications Dropdown */}
            <AnimatedDropdown
              align="right"
              id="notifications-header-dropdown"
              trigger={
                <button
                  type="button"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] transition-colors relative"
                  aria-label={`Notifications: ${unreadCount} unread`}
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadCount > 0 ? (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-3.5 px-1 rounded-full bg-[#0070AD] text-[9px] font-bold font-mono text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  ) : (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#0070AD]" aria-hidden="true" />
                  )}
                </button>
              }
            >
              <div className="w-80 max-w-[85vw] p-3 space-y-2 bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl">                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">Notifications ({unreadCount})</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0070AD] rounded transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1.5 no-scrollbar" data-lenis-prevent>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#9CA3AF] text-center py-4">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (!n.read) void markAsRead(n.id);
                        }}
                        className={`p-2.5 rounded-lg transition-colors flex items-start gap-2.5 text-xs cursor-pointer ${
                          n.read
                            ? 'bg-slate-50 dark:bg-[#070D18] opacity-75 hover:opacity-100'
                            : 'bg-sky-50 dark:bg-[#0070AD]/15 border border-sky-200 dark:border-[#0070AD]/30 shadow-sm'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${n.read ? 'bg-slate-400 dark:bg-slate-500' : 'bg-[#0070AD] dark:bg-[#00C2FF]'}`} aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-slate-900 dark:text-white font-bold truncate">{n.title}</p>
                            <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 shrink-0">{n.timestamp}</span>
                          </div>
                          {n.sender && (
                            <span className="text-[10px] font-semibold text-[#0070AD] dark:text-[#00C2FF] block mt-0.5">
                              From: {n.sender}
                            </span>
                          )}
                          <p className="text-[11px] text-slate-600 dark:text-[#9CA3AF] line-clamp-2 mt-0.5">{n.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </AnimatedDropdown>

            {/* User Profile Quick Dropdown */}
            <AnimatedDropdown
              align="right"
              id="user-profile-header-dropdown"
              trigger={
                <button
                  type="button"
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0070AD]/20 to-blue-600/20 border border-[#0070AD]/30 flex items-center justify-center text-xs font-bold text-[#0070AD] dark:text-[#00C2FF] hover:border-[#0070AD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] transition-colors touch-manipulation"
                  aria-label={`User menu for ${displayName}`}
                >
                  {displayName.charAt(0).toUpperCase()}
                </button>
              }
            >
              <div className="w-56 p-2 space-y-1 bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl">
                <div className="px-3 py-2 border-b border-slate-200 dark:border-white/10">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
                  <p className="text-[10px] text-[#0070AD] dark:text-[#00C2FF] font-mono truncate">{displayRole}</p>
                </div>
                <Link
                  to="/app/profile"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-[#CBD5E1] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" aria-hidden="true" />
                  <span>Candidate Passport</span>
                </Link>
                <Link
                  to="/app/settings"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-[#CBD5E1] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
                <div className="pt-1 border-t border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </AnimatedDropdown>
          </div>
        </header>

        {/* Scrollable Main Workbench Area Landmark */}
        <main
          id="main-content"
          tabIndex={-1}
          aria-label="Main Workbench Content"
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:px-8 md:py-7 pb-24 md:pb-8 focus:outline-none relative z-10 bg-transparent"
          data-lenis-prevent
        >
          <PageTransition key={location.pathname} className="max-w-[1440px] mx-auto">
            <Outlet />
          </PageTransition>
        </main>


        {/* MOBILE BOTTOM NAVIGATION BAR */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[#050811]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-around px-2 z-40 pb-safe shadow-lg"
        >
          {activeMobileBottomLinks.map((item) => {
            const Icon = item.icon;
            const isActive = !item.isMenuTrigger && isPathActive(item.path);

            if (item.isMenuTrigger) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(true)}
                  aria-label="Open full navigation menu drawer"
                  aria-expanded={isMobileDrawerOpen}
                  aria-controls="mobile-navigation-drawer"
                  className="flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] text-[10px] font-medium text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] rounded-lg active:scale-95 transition-all touch-manipulation"
                >
                  <div className="p-1 rounded-lg">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="mt-0.5">{item.label}</span>
                </button>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`
                  flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] text-[10px] font-medium active:scale-95 transition-all touch-manipulation
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] rounded-lg
                  ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF] font-semibold' : 'text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'}
                `}
              >
                <div className={`p-1 rounded-lg transition-transform ${isActive ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] scale-105' : ''}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="mt-0.5">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* MOBILE FULL DRAWER MENU */}
        <AnimatePresence>
          {isMobileDrawerOpen && (
            <div
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
              className="fixed inset-0 z-50 flex md:hidden"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm"
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={isReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                animate={isReducedMotion ? { opacity: 1 } : { x: 0 }}
                exit={isReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-72 max-w-[80vw] h-full bg-white dark:bg-[#0B1528] border-r border-slate-200 dark:border-white/10 p-4 flex flex-col justify-between z-10 shadow-2xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <PlacementOSBrandLogo showSubtitle={false} />
                    </div>
                    <div className="flex items-center gap-2">
                      <CapgeminiThemeToggle />
                      <button
                        type="button"
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white"
                        aria-label="Close navigation menu drawer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <nav aria-label="Mobile Drawer Navigation" className="space-y-4 overflow-y-auto max-h-[calc(100dvh-12rem)] no-scrollbar" data-lenis-prevent>
                    {/* Platform Administration or Candidate Journey Section */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 dark:text-[#636375] uppercase tracking-wider px-2 py-1 font-mono">
                        {isAdmin ? 'Platform Administration' : 'Candidate Journey'}
                      </div>
                      {activePrimaryNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = isPathActive(item.path);

                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => setIsMobileDrawerOpen(false)}
                            className={`
                              flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                              ${isActive
                                ? 'bg-[#0070AD]/10 dark:bg-[#181820] text-[#0070AD] dark:text-white font-semibold'
                                : 'text-slate-600 dark:text-[#8E8EA0] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141420]'
                              }
                            `}
                          >
                            <Icon className={`w-4 h-4 ${isActive ? 'text-[#0070AD] dark:text-primary-400' : ''}`} aria-hidden="true" />
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-[#0070AD]/10 text-[#0070AD] dark:bg-primary-500/20 dark:text-primary-300 ml-auto border border-[#0070AD]/20 dark:border-primary-500/30">
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>

                    {/* Student View or Placement Assets Section */}
                    <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-[#1C1C24]">
                      <div className="text-[10px] font-bold text-slate-400 dark:text-[#636375] uppercase tracking-wider px-2 py-1 font-mono">
                        {isAdmin ? 'Student View' : 'Placement Assets'}
                      </div>
                      {activeSecondaryNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = isPathActive(item.path);

                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => setIsMobileDrawerOpen(false)}
                            className={`
                              flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                              ${isActive
                                ? 'bg-[#0070AD]/10 dark:bg-[#181820] text-[#0070AD] dark:text-white font-semibold'
                                : 'text-slate-600 dark:text-[#8E8EA0] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141420]'
                              }
                            `}
                          >
                            <Icon className={`w-4 h-4 ${isActive ? 'text-[#0070AD] dark:text-primary-400' : ''}`} aria-hidden="true" />
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-[#0070AD]/10 text-[#0070AD] dark:bg-primary-500/20 dark:text-primary-300 ml-auto border border-[#0070AD]/20 dark:border-primary-500/30">
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  </nav>
                </div>

                {bottomNavItems.length > 0 && (
                  <nav aria-label="Mobile Account Navigation" className="pt-4 border-t border-slate-200 dark:border-[#222228] space-y-1">
                    {bottomNavItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = isPathActive(item.path);
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => setIsMobileDrawerOpen(false)}
                          className={`
                            flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]
                            ${isActive
                              ? 'bg-[#0070AD]/10 dark:bg-[#181820] text-[#0070AD] dark:text-white font-semibold'
                              : 'text-slate-600 dark:text-[#8E8EA0] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141420]'
                            }
                          `}
                        >
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#0070AD] dark:text-primary-400' : ''}`} aria-hidden="true" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </nav>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AppLayout;

