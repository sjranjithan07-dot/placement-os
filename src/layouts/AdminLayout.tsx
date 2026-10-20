import React, { useState } from 'react';
import { Outlet, NavLink, useLocation, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  ExternalLink,
  Shield,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  Cpu,
  Building2,
  FileQuestion,
  BarChart3,
  Bell,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';
import Tooltip from '../components/ui/Tooltip';
import { useAuthStore } from '../store/authStore';
import CosmicParticleField from '../components/animation/CosmicParticleField';
import { PlacementOSBrandLogo, PlacementOSAceIcon, CapgeminiThemeToggle } from '../components/common/CapgeminiBrand';

interface AdminNavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  exactTab?: string;
}

interface AdminNavGroup {
  title: string;
  items: AdminNavItem[];
}

const adminNavGroups: AdminNavGroup[] = [
  {
    title: 'Placement Management',
    items: [
      { label: 'Dashboard Overview', path: '/app/admin?tab=dashboard', icon: LayoutDashboard, exactTab: 'dashboard' },
      { label: 'Students Directory', path: '/app/admin?tab=students', icon: Users, badge: 'Live', exactTab: 'students' },
      { label: 'Companies & Blueprints', path: '/app/admin?tab=companies', icon: Building2, exactTab: 'companies' },
      { label: 'Question Bank', path: '/app/admin?tab=questions', icon: FileQuestion, exactTab: 'questions' },
    ],
  },
  {
    title: 'Analytics & Engagement',
    items: [
      { label: 'Placement Analytics', path: '/app/admin?tab=analytics', icon: BarChart3, exactTab: 'analytics' },
      { label: 'Announcements', path: '/app/admin?tab=announcements', icon: Bell, exactTab: 'announcements' },
    ],
  },
  {
    title: 'Administration & System',
    items: [
      { label: 'Admin & Roles', path: '/app/admin?tab=roles', icon: ShieldCheck, exactTab: 'roles' },
      { label: 'Audit Logs', path: '/app/admin?tab=audit_logs', icon: ClipboardList, exactTab: 'audit_logs' },
      { label: 'System Settings', path: '/app/admin?tab=settings', icon: Settings, exactTab: 'settings' },
    ],
  },
];

const mobileQuickTabs: AdminNavItem[] = [
  { label: 'Dashboard', path: '/app/admin?tab=dashboard', icon: LayoutDashboard, exactTab: 'dashboard' },
  { label: 'Students', path: '/app/admin?tab=students', icon: Users, exactTab: 'students' },
  { label: 'Companies', path: '/app/admin?tab=companies', icon: Building2, exactTab: 'companies' },
  { label: 'Analytics', path: '/app/admin?tab=analytics', icon: BarChart3, exactTab: 'analytics' },
];

export const AdminLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const { user: authUser, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isItemActive = (item: AdminNavItem) => {
    if (location.pathname === '/app/settings') {
      return item.path === '/app/settings';
    }
    if (location.pathname === '/app/admin') {
      const search = location.search;
      const tabParam = new URLSearchParams(search).get('tab') || 'dashboard';
      if (item.exactTab === 'dashboard') {
        return !new URLSearchParams(search).get('tab') || tabParam === 'dashboard';
      }
      return tabParam === item.exactTab;
    }
    return false;
  };

  return (
    <div className="h-screen w-full bg-[#F8FAFC] dark:bg-[#050811] text-[#0F172A] dark:text-white flex overflow-hidden transition-colors duration-200 relative font-sans">
      {/* Background Ambience */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-60 dark:opacity-80 transition-opacity overflow-hidden" aria-hidden="true">
        <CosmicParticleField particleCount={50} interactive={true} />
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#0070AD]/20 dark:bg-[#0070AD]/25 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[5%] w-[550px] h-[550px] rounded-full bg-[#00C2FF]/15 dark:bg-[#00C2FF]/15 blur-[140px] pointer-events-none" />
        <div className="absolute inset-0 cyber-grid-bg opacity-25 dark:opacity-20 pointer-events-none" />
      </div>

      {/* DESKTOP ADMIN SIDEBAR */}
      <aside
        aria-label="Admin Navigation Sidebar"
        className={`
          hidden md:flex flex-col bg-white/95 dark:bg-[#070D18]/95 backdrop-blur-md border-r border-slate-200/90 dark:border-white/[0.08] transition-all duration-300 ease-in-out shrink-0 select-none z-30 shadow-xl
          ${isCollapsed ? 'w-20' : 'w-64'}
        `}
      >
        {/* Brand Header */}
        <div className={`h-[4.5rem] flex items-center border-b border-slate-200/80 dark:border-white/[0.08] transition-all ${isCollapsed ? 'px-2 justify-center gap-1.5' : 'px-4 justify-between'}`}>
          <Link
            to="/app/admin"
            className="flex items-center gap-3 overflow-hidden focus-visible:outline-none rounded-lg p-1"
            title="PlacementOS Admin Console"
          >
            {isCollapsed ? (
              <div className="w-9 h-9 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 flex items-center justify-center shadow-sm shrink-0">
                <PlacementOSAceIcon className="w-6 h-6" color="#0070AD" />
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <PlacementOSAceIcon className="w-7 h-7 shrink-0" color="#0070AD" />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">Placement<span className="text-[#0070AD] dark:text-[#00C2FF]">OS</span></span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wide uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono">Admin</span>
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-[#94A3B8] font-mono">Control Center</span>
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Admin Navigation Links */}
        <nav className={`flex-1 overflow-y-auto space-y-4 ${isCollapsed ? 'px-2 py-4' : 'px-3 py-4'}`}>
          {adminNavGroups.map((group, gIdx) => (
            <div key={group.title || gIdx} className="flex flex-col gap-1 w-full">
              {!isCollapsed && (
                <div className="text-[10px] font-bold text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider px-2 py-1 font-mono flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>{group.title}</span>
                </div>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item);

                const navLink = (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`
                      relative flex items-center rounded-xl text-xs font-medium transition-all duration-150 group
                      ${isActive
                        ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] font-semibold border border-[#0070AD]/25 dark:border-[#00C2FF]/30 shadow-sm'
                        : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                      }
                      ${isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full gap-3 px-3 py-2'}
                    `}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="adminSidebarActiveStrip"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#0070AD] dark:bg-[#00C2FF] rounded-r-full"
                      />
                    )}

                    <Icon className={`w-4 h-4 shrink-0 transition-all ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500 dark:text-[#9CA3AF] group-hover:text-slate-900 dark:group-hover:text-white'}`} />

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
                    {navLink}
                  </Tooltip>
                ) : (
                  navLink
                );
              })}
            </div>
          ))}

          {/* Student View Section */}
          <div className="flex flex-col gap-1 w-full pt-3 border-t border-slate-200/80 dark:border-white/10">
            {!isCollapsed && (
              <div className="text-[10px] font-bold text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider px-2 py-1 font-mono flex items-center justify-between">
                <span>Candidate Portal</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono">Preview</span>
              </div>
            )}

            {(() => {
              const previewLink = (
                <NavLink
                  to="/app/dashboard"
                  className={`
                    relative flex items-center rounded-xl text-xs font-medium transition-all duration-150 group text-slate-600 dark:text-[#9CA3AF] hover:text-[#0070AD] dark:hover:text-[#00C2FF] hover:bg-[#0070AD]/5 dark:hover:bg-white/5 border border-dashed border-slate-300 dark:border-white/15
                    ${isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full gap-3 px-3 py-2.5'}
                  `}
                >
                  <ExternalLink className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400 group-hover:scale-110 transition-transform" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">View Student Dashboard</span>
                      <span className="text-[10px] text-slate-400 dark:text-gray-500 font-mono">Workbench</span>
                    </div>
                  )}
                </NavLink>
              );

              return isCollapsed ? (
                <Tooltip content="Preview Student Dashboard" position="right" wrapperClassName="w-full flex justify-center">
                  {previewLink}
                </Tooltip>
              ) : (
                previewLink
              );
            })()}
          </div>
        </nav>

        {/* Admin Profile & Logout Bar */}
        <div className={`border-t border-slate-200/80 dark:border-white/10 shrink-0 ${isCollapsed ? 'p-2' : 'p-3'}`}>
          {!isCollapsed ? (
            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-slate-100/90 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0070AD] to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm">
                  {authUser?.name ? authUser.name.charAt(0).toUpperCase() : 'R'}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {authUser?.name || 'Ranjithan S J'}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono truncate">
                    Platform Administrator
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Tooltip content={`${authUser?.name || 'Admin'} (Super Admin)`} position="right" wrapperClassName="w-full flex justify-center">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0070AD] to-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-sm cursor-pointer">
                  {authUser?.name ? authUser.name.charAt(0).toUpperCase() : 'R'}
                </div>
              </Tooltip>
              <Tooltip content="Sign Out" position="right" wrapperClassName="w-full flex justify-center">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Top Header */}
        <header className="h-[4.5rem] px-4 md:px-7 bg-white/95 dark:bg-[#070D18]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between shrink-0 select-none z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Open Admin Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Breadcrumb Landmark */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 dark:text-gray-500">Placement OS</span>
              <span className="text-slate-300 dark:text-white/20">/</span>
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <Shield className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                <span>Executive Administration Console</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* System Status Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Platform Core: Active</span>
            </div>

            {/* Switch to Student Workbench Button */}
            <Link
              to="/app/dashboard"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-white/10 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
              <span>Student View</span>
            </Link>

            {/* Theme Toggle */}
            <CapgeminiThemeToggle />

            {/* Direct Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#9CA3AF] hover:text-red-500 hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto no-scrollbar relative p-4 md:p-6" data-lenis-prevent>
          <Outlet />
        </main>

        {/* MOBILE BOTTOM NAVIGATION BAR FOR ADMIN */}
        <nav
          aria-label="Admin Mobile Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[#070D18]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-around px-2 z-40 pb-safe shadow-lg"
        >
          {mobileQuickTabs.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`
                  flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] text-[10px] font-medium active:scale-95 transition-all
                  ${isActive ? 'text-[#0070AD] dark:text-[#00C2FF] font-semibold' : 'text-slate-500 dark:text-[#9CA3AF]'}
                `}
              >
                <div className={`p-1 rounded-lg ${isActive ? 'bg-[#0070AD]/10 dark:bg-[#0070AD]/20' : ''}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="mt-0.5">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] text-[10px] font-medium text-slate-500 dark:text-[#9CA3AF]"
          >
            <div className="p-1 rounded-lg">
              <Menu className="w-4 h-4" />
            </div>
            <span className="mt-0.5">More</span>
          </button>
        </nav>

        {/* MOBILE FULL DRAWER MENU FOR ADMIN */}
        <AnimatePresence>
          {isMobileDrawerOpen && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex md:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm"
                onClick={() => setIsMobileDrawerOpen(false)}
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-[#0B1528] border-r border-slate-200 dark:border-white/10 p-4 flex flex-col justify-between z-10 shadow-2xl overflow-y-auto"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <PlacementOSBrandLogo showSubtitle={false} />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {adminNavGroups.map((group) => (
                      <div key={group.title} className="space-y-1">
                        <div className="text-[10px] font-bold text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider px-2 py-1 font-mono">
                          {group.title}
                        </div>
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = isItemActive(item);

                          return (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              onClick={() => setIsMobileDrawerOpen(false)}
                              className={`
                                flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors
                                ${isActive
                                  ? 'bg-[#0070AD]/10 dark:bg-[#181820] text-[#0070AD] dark:text-[#00C2FF] font-semibold'
                                  : 'text-slate-600 dark:text-[#8E8EA0] hover:bg-slate-100 dark:hover:bg-[#141420]'
                                }
                              `}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{item.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-white/10">
                    <NavLink
                      to="/app/dashboard"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Preview Student Dashboard</span>
                    </NavLink>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
                  <div className="px-2 text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {authUser?.name || 'Ranjithan S J'}
                  </div>
                  <div className="px-2 text-[10px] text-slate-500 font-mono truncate">
                    {authUser?.email || 's.j.ranjithan.07@gmail.com'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-red-500 bg-red-500/10 font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminLayout;
