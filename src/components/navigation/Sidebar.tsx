import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  Brain,
  Video,
  FileText,
  Building2,
  Compass,
  LineChart,
  User,
  Settings,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Smile,
  Map,
  ClipboardList,
} from 'lucide-react';

export interface NavItemConfig {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string;
}

export interface NavGroupConfig {
  title?: string;
  items: NavItemConfig[];
}

export interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

const defaultNavGroups: NavGroupConfig[] = [
  {
    title: 'Candidate Journey',
    items: [
      { label: 'Overview', path: '/app/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Journey', path: '/app/journey', icon: <Compass className="w-4 h-4" /> },
      { label: 'Assessments', path: '/app/assessment', icon: <ClipboardList className="w-4 h-4" />, badge: 'Diagnostic' },
      { label: 'Skill Gaps', path: '/app/skill-gaps', icon: <AlertTriangle className="w-4 h-4" />, badge: 'Focus' },
      { label: 'Practice Hub', path: '/app/practice', icon: <Code2 className="w-4 h-4" /> },
      { label: 'Adaptive Roadmap', path: '/app/roadmap', icon: <Map className="w-4 h-4" /> },
      { label: 'Progress Tracking', path: '/app/progress', icon: <LineChart className="w-4 h-4" />, badge: 'Live' },
    ],
  },
  {
    title: 'Placement Assets & Drills',
    items: [
      { label: 'ATS Resume Scorer', path: '/app/resume', icon: <FileText className="w-4 h-4" />, badge: 'ATS' },
      { label: 'Target Companies', path: '/app/companies', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Reassessment Calibrator', path: '/app/reassessment', icon: <RotateCcw className="w-4 h-4" />, badge: 'Calibrate' },
      { label: 'AI Placement Mentor', path: '/app/mentor', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Soft Skills', path: '/app/soft-skills', icon: <Smile className="w-4 h-4" /> },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Candidate Passport', path: '/app/profile', icon: <User className="w-4 h-4" /> },
      { label: 'Settings', path: '/app/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  className = '',
}) => {
  return (
    <aside
      className={`
        h-full bg-[#0B0B0D] border-r border-[#222228] flex flex-col transition-all duration-300 select-none
        ${collapsed ? 'w-16' : 'w-64'}
        ${className}
      `}
    >
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center gap-3 border-b border-[#222228] shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary shrink-0">
          OS
        </div>
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-white tracking-tight truncate">Placement OS</span>
            <span className="text-[10px] text-[#8E8EA0] uppercase tracking-wider font-mono truncate">Placement Cockpit</span>
          </div>
        )}
      </div>

      {/* Navigation Group Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {defaultNavGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!collapsed && group.title && (
              <div className="text-[10px] font-semibold text-[#636375] uppercase tracking-wider px-2 py-1">
                {group.title}
              </div>
            )}

            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors
                  ${isActive ? 'bg-[#181820] text-white border border-[#2E2E38] shadow-sm' : 'text-[#8E8EA0] hover:text-white hover:bg-[#121216]'}
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                <span className="shrink-0">{item.icon}</span>

                {!collapsed && (
                  <>
                    <span className="truncate flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-primary-500/20 text-primary-300 border border-primary-500/30">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* Footer / User Profile Status */}
      <div className="p-3 border-t border-[#222228] shrink-0">
        <div className="flex items-center gap-3 p-1.5 rounded-lg bg-[#111114] border border-[#222228]">
          <div className="w-7 h-7 rounded-full bg-[#1A1A22] border border-[#2E2E38] flex items-center justify-center text-xs font-medium text-white shrink-0">
            R
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-medium text-white truncate">Rohith K.</span>
              <span className="text-[10px] text-emerald-400 font-mono">Tier-1 Ready (88%)</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
