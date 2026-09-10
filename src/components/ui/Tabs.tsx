import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'underline' | 'pills' | 'segmented';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
  className = '',
}) => {
  if (variant === 'segmented') {
    return (
      <div className={`inline-flex p-1 bg-[#0B0B0D] border border-[#222228] rounded-xl gap-1 ${className}`}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all
                ${isActive ? 'bg-[#1A1A22] text-white shadow-sm border border-[#2E2E38]' : 'text-[#8E8EA0] hover:text-white hover:bg-[#131317]'}
                ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-primary-500/20 text-primary-300' : 'bg-[#1C1C24] text-[#8E8EA0]'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'pills') {
    return (
      <div className={`flex items-center gap-1.5 flex-wrap ${className}`}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-all
                ${isActive ? 'bg-primary-500/15 border-primary-500/30 text-primary-200' : 'bg-[#111114] border-[#222228] text-[#8E8EA0] hover:text-white hover:border-[#2E2E38]'}
                ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // Default: underline
  return (
    <div className={`flex items-center gap-6 border-b border-[#222228] ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-2 pb-2.5 text-sm font-medium border-b-2 transition-all -mb-[1px]
              ${isActive ? 'border-primary-500 text-white font-semibold' : 'border-transparent text-[#8E8EA0] hover:text-white hover:border-[#383844]'}
              ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="text-xs text-[#636375]">({tab.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
