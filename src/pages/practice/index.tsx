import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import CodingPracticePage from './CodingPracticePage';
import InterviewPracticePage from './InterviewPracticePage';
import { Code2, Video } from 'lucide-react';

export const PracticePage: React.FC = () => {
  const location = useLocation();
  const isInterviewRoute =
    location.pathname.includes('/practice/interview') || location.pathname.includes('/interview/practice');

  const [activeTab, setActiveTab] = useState<'coding' | 'interview'>(
    isInterviewRoute ? 'interview' : 'coding'
  );

  return (
    <div className="space-y-4">
      {/* Top Tab Switcher */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 max-w-sm">
        <button
          onClick={() => setActiveTab('coding')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'coding'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Coding Practice</span>
        </button>

        <button
          onClick={() => setActiveTab('interview')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'interview'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Interview Practice</span>
        </button>
      </div>

      {/* Render Active View */}
      {activeTab === 'coding' ? <CodingPracticePage /> : <InterviewPracticePage />}
    </div>
  );
};

export { CodingPracticePage, InterviewPracticePage };
export default PracticePage;
