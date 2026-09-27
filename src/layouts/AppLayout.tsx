import React from 'react';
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
} from 'lucide-react';
import Tooltip from '../components/ui/Tooltip';
import Badge from '../components/ui/Badge';
import { useUIStore } from '../store/uiStore';
import { useUserStore } from '../store/userStore';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore } from '../store/authStore';
import { useReducedMotion } from '../hooks/useReducedMotion';
import AnimatedDropdown from '../components/animation/AnimatedDropdown';
import PageTransition from '../components/animation/PageTransition';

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
  { label: 'Practice Hub', path: '/app/practice', icon: Code2 },
  { label: 'Adaptive Roadmap', path: '/app/roadmap', icon: Map },
  { label: 'Progress Tracking', path: '/app/progress', icon: LineChart, badge: 'Live' },
];

const secondaryNavItems: NavItem[] = [
  { label: 'ATS Resume Scorer', path: '/app/resume', icon: FileText, badge: 'ATS' },
  { label: 'Target Companies', path: '/app/companies', icon: Building2 },
  { label: 'Reassessment Calibrator', path: '/app/reassessment', icon: RotateCcw, badge: 'Calibrate' },
  { label: 'AI Placement Mentor', path: '/app/mentor', icon: Sparkles, badge: 'Copilot' },
  { label: 'Soft Skills', path: '/app/soft-skills', icon: Smile },
];

const bottomNavItems: NavItem[] = [
  { label: 'Candidate Passport', path: '/app/profile', icon: User },
  { label: 'Settings', path: '/app/settings', icon: Settings },
  { label: 'Admin Console', path: '/app/admin', icon: Shield },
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

  const { unreadCount, notifications, markAllAsRead } = useNotificationStore();
  const { logout, user: authUser } = useAuthStore();
  const isReducedMotion = useReducedMotion();

  // Always prefer the real auth user's name; fall back to profile.name for onboarding-set values
  const displayName = authUser?.name || profile.name || 'You';
  const displayRole = targetRole || profile.targetRole || 'Setting up...';
  const isCollapsed = !sidebarOpen;
  const isMobileDrawerOpen = mobileNavOpen;
  const setIsMobileDrawerOpen = setMobileNavOpen;
  const location = useLocation();

  // Helper to test if a path is active (supporting both /journey and /app/journey)
  const isPathActive = (itemPath: string) => {
    const raw = location.pathname;
    const normalized = raw.replace(/^\/app/, '') || '/';
    const targetNormalized = itemPath.replace(/^\/app/, '') || '/';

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
  const allNavItems = [...primaryNavItems, ...secondaryNavItems, ...bottomNavItems];
  const currentItem = allNavItems.find((item) =>
    isPathActive(item.path)
  );

  return (
    <div className="h-screen w-full bg-[#06060A] text-white flex overflow-hidden">
      {/* CRT Scanline + Vignette Overlay */}


      {/* SKIP TO MAIN CONTENT LINK FOR KEYBOARD NAVIGATION */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* DESKTOP PERSISTENT SIDEBAR */}
      <aside
        aria-label="Desktop Sidebar Navigation"
        className={`
          hidden md:flex flex-col bg-indigo-700 border-r border-indigo-600 transition-all duration-300 ease-in-out shrink-0 select-none z-30 shadow-lg
          ${isCollapsed ? 'w-18' : 'w-64'}
        `}
      >
        {/* Brand & Collapse Header */}
        <div className="h-[4.5rem] px-4 flex items-center justify-between border-b border-white/10">
          <Link
            to="/app/dashboard"
            aria-label="Placement OS Homepage"
            className="flex items-center gap-3 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-lg p-1"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-cyan-300 flex items-center justify-center font-bold text-xs text-slate-950 shadow-lg shadow-indigo-950/30 shrink-0" aria-hidden="true">
              PO
            </div>
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                  animate={isReducedMotion ? { opacity: 1 } : { opacity: 1, width: 'auto' }}
                  exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col min-w-0 overflow-hidden whitespace-nowrap"
                >
                  <span className="font-label-md text-label-md font-semibold text-white tracking-tight truncate">PlacementOS</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-[0.14em] font-mono truncate">Career intelligence</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" aria-hidden="true" /> : <PanelLeftClose className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Modules Navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
          data-lenis-prevent
        >
          {/* Section 1: Candidate Journey */}
          <div className="space-y-1">
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider px-2 py-1"
                >
                  Candidate Journey
                </motion.div>
              )}
            </AnimatePresence>

            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);

              const navLinkElement = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 group
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                    ${isActive
                      ? 'bg-primary/10 text-primary font-semibold border border-primary/20'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                    }
                    ${isCollapsed ? 'justify-center px-0 w-10 h-10 mx-auto' : ''}
                  `}
                >
                  {/* Active left accent bar */}
                  {isActive && (
                    <motion.span
                      layoutId="sidebarActiveStrip"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-primary rounded-r-full"
                      aria-hidden="true"
                    />
                  )}

                  <Icon className={`w-4 h-4 shrink-0 transition-all ${isActive ? 'text-primary' : 'group-hover:text-primary'}`} aria-hidden="true" />

                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        animate={isReducedMotion ? { opacity: 1 } : { opacity: 1, width: 'auto' }}
                        exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap"
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-primary-500/20 text-primary-300 border border-primary-500/30 ml-2">
                            {item.badge}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={item.path} content={item.label} position="right">
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </div>

          {/* Section 2: Placement Assets & Drills */}
          <div className="space-y-1 pt-2 border-t border-outline/10">
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider px-2 py-1"
                >
                  Placement Assets
                </motion.div>
              )}
            </AnimatePresence>

            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);

              const navLinkElement = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 group
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                    ${isActive
                      ? 'bg-primary/10 text-primary font-semibold border border-primary/20'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                    }
                    ${isCollapsed ? 'justify-center px-0 w-10 h-10 mx-auto' : ''}
                  `}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-all ${isActive ? 'text-primary' : 'group-hover:text-primary'}`} aria-hidden="true" />

                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        animate={isReducedMotion ? { opacity: 1 } : { opacity: 1, width: 'auto' }}
                        exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap"
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-primary-500/20 text-primary-300 border border-primary-500/30 ml-2">
                            {item.badge}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip key={item.path} content={item.label} position="right">
                  {navLinkElement}
                </Tooltip>
              ) : (
                navLinkElement
              );
            })}
          </div>
        </nav>

        {/* Bottom Section: Profile & Settings */}
        <nav aria-label="Account Navigation" className="p-3 border-t border-outline/10 space-y-1 shrink-0">
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider px-2 py-1"
              >
                Account
              </motion.div>
            )}
          </AnimatePresence>

          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = isPathActive(item.path);

            const navLinkElement = (
              <NavLink
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`
                  relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                  ${isActive
                    ? 'bg-primary/10 text-primary font-semibold border border-primary/20'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                  }
                  ${isCollapsed ? 'justify-center px-0 w-10 h-10 mx-auto' : ''}
                `}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : 'group-hover:text-primary'}`} aria-hidden="true" />
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.span
                      initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                      animate={isReducedMotion ? { opacity: 1 } : { opacity: 1, width: 'auto' }}
                      exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
                      transition={{ duration: 0.15 }}
                      className="truncate overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            );

            return isCollapsed ? (
              <Tooltip key={item.path} content={item.label} position="right">
                {navLinkElement}
              </Tooltip>
            ) : (
              navLinkElement
            );
          })}


          {/* User Status Bar */}
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="pt-2 overflow-hidden"
              >
                <div className="p-2 rounded-xl bg-surface-container-low border border-outline/10 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-medium text-on-surface truncate">{displayName}</span>
                    <span className="text-[10px] text-primary font-mono truncate">{displayRole}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top bar header */}
        <header className="h-[4.5rem] px-4 md:px-7 bg-[#0A0A0F] border-b border-[#1A1A24] flex items-center justify-between shrink-0 select-none z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary touch-manipulation"
              aria-label="Open navigation menu drawer"
              aria-expanded={isMobileDrawerOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Breadcrumbs Landmark */}
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-xs text-on-surface-variant">
                <li>
                  <Link to="/app/dashboard" className="text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                    Placement OS
                  </Link>
                </li>
                <li aria-hidden="true" className="text-outline/40">/</li>
                <li aria-current="page" className="text-on-surface font-medium truncate max-w-[160px] sm:max-w-none">
                  {currentItem ? currentItem.label : 'Workbench'}
                </li>
              </ol>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick search command trigger */}
            <button
              type="button"
              aria-label="Jump to module command palette (Press Command K)"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-xs text-on-surface-variant hover:border-outline/30 hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-outline" aria-hidden="true" />
              <span>Jump to module...</span>
              <kbd className="font-mono text-[10px] bg-surface-container border border-outline/20 px-1.5 py-0.5 rounded" aria-hidden="true">⌘K</kbd>
            </button>

            {/* Candidate Target Role Badge */}
            {(targetRole || profile.targetRole) && (
              <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low border border-outline/15 text-xs">
                <span className="text-on-surface-variant font-medium">Preparing for:</span>
                <span className="font-semibold text-primary truncate max-w-[170px]">
                  {targetRole || profile.targetRole}
                </span>
              </div>
            )}

            <Badge variant="ai" size="sm" dot pulse>
              AI Copilot Standby
            </Badge>

            {/* Notifications Dropdown */}
            <AnimatedDropdown
              align="right"
              id="notifications-header-dropdown"
              trigger={
                <button
                  type="button"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors relative"
                  aria-label={`Notifications: ${unreadCount} unread`}
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadCount > 0 ? (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-3.5 px-1 rounded-full bg-primary-500 text-[9px] font-bold font-mono text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  ) : (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary-500" aria-hidden="true" />
                  )}
                </button>
              }
            >
              <div className="w-80 max-w-[85vw] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-800">Notifications ({unreadCount})</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[10px] text-primary-400 hover:text-primary-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-400 rounded transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1.5 no-scrollbar" data-lenis-prevent>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        className={`p-2 rounded-lg transition-colors flex items-start gap-2 text-xs ${
                          n.read ? 'bg-slate-50 opacity-70' : 'bg-indigo-50 border border-indigo-100'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-slate-300' : 'bg-indigo-500'}`} aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-800 font-medium truncate">{n.title}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                          <span className="text-[9px] font-mono text-slate-400 mt-1 block">{n.timestamp}</span>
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
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600/30 to-purple-600/30 border border-primary-500/40 flex items-center justify-center text-xs font-bold text-primary-300 hover:border-primary-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 transition-colors touch-manipulation"
                  aria-label={`User menu for ${displayName}`}
                >
                  {displayName.charAt(0).toUpperCase()}
                </button>
              }
            >
              <div className="w-56 p-2 space-y-1">
                <div className="px-3 py-2 border-b border-slate-200">
                  <p className="text-xs font-semibold text-slate-800 truncate">{displayName}</p>
                  <p className="text-[10px] text-indigo-500 font-mono truncate">{displayRole}</p>
                </div>
                <Link
                  to="/app/profile"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-primary-400" aria-hidden="true" />
                  <span>Candidate Passport</span>
                </Link>
                <Link
                  to="/app/settings"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#8E8EA0] hover:text-white hover:bg-[#181822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-primary-400" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
                <div className="pt-1 border-t border-[#222228]">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors text-left"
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
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:px-8 md:py-7 pb-24 md:pb-8 focus:outline-none"
          data-lenis-prevent
        >
          <PageTransition key={location.pathname} className="max-w-[1440px] mx-auto">
            <Outlet />
          </PageTransition>
        </main>


        {/* MOBILE BOTTOM NAVIGATION BAR */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0A0A0F] border-t border-[#1A1A24] flex items-center justify-around px-2 z-40 pb-safe"
        >
          {mobileBottomLinks.map((item) => {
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
                  className="flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] text-[10px] font-medium text-[#8E8EA0] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-lg active:scale-95 transition-all touch-manipulation"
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
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-lg
                  ${isActive ? 'text-primary-400 font-semibold' : 'text-[#8E8EA0] hover:text-white'}
                `}
              >
                <div className={`p-1 rounded-lg transition-transform ${isActive ? 'bg-primary-500/15 text-primary-300 scale-105' : ''}`}>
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
                className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={isReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                animate={isReducedMotion ? { opacity: 1 } : { x: 0 }}
                exit={isReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-72 max-w-[80vw] h-full bg-[#0B0B0D] border-r border-[#222228] p-4 flex flex-col justify-between z-10 shadow-2xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#222228]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-gradient-to-br from-primary-500 to-primary-violet flex items-center justify-center font-bold text-xs text-white" aria-hidden="true">
                        OS
                      </div>
                      <h2 className="font-semibold text-white text-sm">Placement OS Menu</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 touch-manipulation"
                      aria-label="Close navigation menu drawer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <nav aria-label="Mobile Drawer Navigation" className="space-y-4 overflow-y-auto max-h-[calc(100dvh-12rem)] no-scrollbar" data-lenis-prevent>
                    {/* Candidate Journey Section */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-[#636375] uppercase tracking-wider px-2 py-1">
                        Candidate Journey
                      </div>
                      {primaryNavItems.map((item) => {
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
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                              ${isActive ? 'bg-[#181820] text-white font-semibold' : 'text-[#8E8EA0] hover:text-white'}
                            `}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-primary-500/20 text-primary-300 ml-auto border border-primary-500/30">
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>

                    {/* Placement Assets Section */}
                    <div className="space-y-1 pt-2 border-t border-[#1C1C24]">
                      <div className="text-[10px] font-semibold text-[#636375] uppercase tracking-wider px-2 py-1">
                        Placement Assets
                      </div>
                      {secondaryNavItems.map((item) => {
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
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                              ${isActive ? 'bg-[#181820] text-white font-semibold' : 'text-[#8E8EA0] hover:text-white'}
                            `}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-primary-500/20 text-primary-300 ml-auto border border-primary-500/30">
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  </nav>
                </div>

                <nav aria-label="Mobile Account Navigation" className="pt-4 border-t border-[#222228] space-y-1">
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
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                          ${isActive ? 'bg-[#181820] text-white font-semibold' : 'text-[#8E8EA0] hover:text-white'}
                        `}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AppLayout;

