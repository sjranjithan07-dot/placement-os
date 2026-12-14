import React from 'react';
import {
  Search,
  Bell,
  Sparkles,
  Menu,
} from 'lucide-react';
import Breadcrumb, { BreadcrumbItem } from './Breadcrumb';
import Badge from '../ui/Badge';

export interface NavbarProps {
  breadcrumbItems?: BreadcrumbItem[];
  onOpenMobileMenu?: () => void;
  aiStatus?: 'idle' | 'analyzing' | 'evaluating';
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  breadcrumbItems = [],
  onOpenMobileMenu,
  aiStatus = 'idle',
  className = '',
}) => {
  return (
    <header
      className={`
        h-14 px-4 md:px-6 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-[#222228]
        flex items-center justify-between gap-4 shrink-0 select-none z-20
        ${className}
      `}
    >
      {/* Left: Mobile trigger & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white hover:bg-[#16161B]"
          aria-label="Open navigation drawer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="hidden sm:block truncate">
          <Breadcrumb items={breadcrumbItems} />
        </div>
      </div>

      {/* Center/Search Quick Trigger */}
      <div className="hidden lg:flex items-center">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111114] border border-[#222228] text-xs text-[#636375] w-64 hover:border-[#2E2E38] cursor-pointer transition-colors">
          <Search className="w-3.5 h-3.5 text-[#636375]" />
          <span>Quick search or command...</span>
          <kbd className="ml-auto font-mono text-[10px] bg-[#1A1A22] px-1.5 py-0.5 rounded border border-[#2E2E38]">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: AI Copilot indicator & Notifications */}
      <div className="flex items-center gap-2.5">
        <Badge variant="ai" size="sm" dot pulse={aiStatus !== 'idle'} icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
          <span className="hidden sm:inline">AI Copilot</span> {aiStatus === 'idle' ? 'Standby' : 'Analyzing'}
        </Badge>

        <button
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white hover:bg-[#16161B] transition-colors relative"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary-500" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
