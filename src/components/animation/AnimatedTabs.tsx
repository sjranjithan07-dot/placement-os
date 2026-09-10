import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface AnimatedTabsProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  layoutId?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'pill' | 'underline' | 'card';
  className?: string;
  'aria-label'?: string;
}

export function AnimatedTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  layoutId = 'animatedTabPill',
  size = 'md',
  variant = 'pill',
  className = '',
  'aria-label': ariaLabel,
}: AnimatedTabsProps<T>) {
  const isReducedMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const sizeClasses = {
    sm: 'px-2.5 py-1 text-xs gap-1.5 min-h-[36px]',
    md: 'px-3.5 py-1.5 text-xs sm:text-sm gap-2 min-h-[40px]',
    lg: 'px-4 py-2 text-sm sm:text-base gap-2.5 min-h-[44px]',
  }[size];

  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    let targetIndex = -1;

    if (e.key === 'ArrowRight') {
      targetIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = tabs.length - 1;
    }

    if (targetIndex !== -1) {
      e.preventDefault();
      const targetTab = tabs[targetIndex];
      onChange(targetTab.id);
      tabRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      aria-label={ariaLabel || 'Content navigation tabs'}
      className={`
        flex items-center gap-1 p-1 rounded-xl bg-[#0F0F14] border border-[#20202C] overflow-x-auto no-scrollbar select-none
        ${className}
      `}
    >
      {tabs.map((tab, idx) => {
        const isActive = activeTab === tab.id;
        const tabKeyId = `tab-${layoutId}-${tab.id}`;
        const panelKeyId = `panel-${layoutId}-${tab.id}`;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={tabKeyId}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={panelKeyId}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`
              relative flex items-center justify-center font-medium rounded-lg transition-colors shrink-0 touch-manipulation z-10
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:z-20
              ${sizeClasses}
              ${isActive ? 'text-white font-semibold' : 'text-[#8E8EA0] hover:text-white'}
            `}
          >
            {/* Active Sliding Background Pill / Underline */}
            {isActive && (
              <motion.div
                layoutId={isReducedMotion ? undefined : layoutId}
                className={
                  variant === 'pill'
                    ? 'absolute inset-0 rounded-lg bg-primary-600 shadow-glow-primary -z-10'
                    : variant === 'card'
                    ? 'absolute inset-0 rounded-lg bg-[#1C1C26] border border-[#2E2E3C] -z-10'
                    : 'absolute bottom-0 left-2 right-2 h-0.5 bg-primary-500 shadow-glow-primary -z-10'
                }
                transition={{
                  type: 'spring',
                  stiffness: 450,
                  damping: 35,
                }}
              />
            )}

            {tab.icon && <span className="shrink-0" aria-hidden="true">{tab.icon}</span>}
            <span className="truncate">{tab.label}</span>

            {tab.badge !== undefined && (
              <span
                className={`
                  text-[10px] font-mono px-1.5 py-0.2 rounded-full
                  ${isActive ? 'bg-white/20 text-white' : 'bg-[#181820] text-[#8E8EA0]'}
                `}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default AnimatedTabs;

