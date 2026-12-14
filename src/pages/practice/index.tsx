import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import CodingPracticePage from './CodingPracticePage';
import InterviewPracticePage from './InterviewPracticePage';
import CoreCsPracticeSection from './CoreCsPracticeSection';
import AptitudePracticeSection from './AptitudePracticeSection';
import {
  Code2,
  Video,
  Database,
  BrainCircuit,
} from 'lucide-react';

export const PracticePage: React.FC = () => {
  const location = useLocation();
  const isInterviewRoute =
    location.pathname.includes('/practice/interview') || location.pathname.includes('/interview/practice');

  const [activeTab, setActiveTab] = useState<'coding' | 'core_cs' | 'aptitude' | 'interview'>(
    isInterviewRoute ? 'interview' : 'coding'
  );

  return (
    <div className="space-y-4">
      {/* Top Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 max-w-xl overflow-x-auto">
        <button
          onClick={() => setActiveTab('coding')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'coding'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Algorithms & DSA</span>
        </button>

        <button
          onClick={() => setActiveTab('core_cs')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'core_cs'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Core CS (DBMS/OS/CN/OOP)</span>
        </button>

        <button
          onClick={() => setActiveTab('aptitude')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'aptitude'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Aptitude & Logic</span>
        </button>

        <button
          onClick={() => setActiveTab('interview')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'interview'
              ? 'bg-[#0070AD] text-white shadow-sm dark:shadow-glow-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#0B1528]'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Interview & HR</span>
        </button>
      </div>

      {/* Render Active View */}
      {activeTab === 'coding' && <CodingPracticePage />}
      {activeTab === 'core_cs' && <CoreCsPracticeSection />}
      {activeTab === 'aptitude' && <AptitudePracticeSection />}
      {activeTab === 'interview' && <InterviewPracticePage />}
    </div>
  );
};

export { CodingPracticePage, InterviewPracticePage, CoreCsPracticeSection, AptitudePracticeSection };
export default PracticePage;

