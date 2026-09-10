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
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#0D0D12] border border-[#20202A] max-w-sm">
        <button
          onClick={() => setActiveTab('coding')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'coding'
              ? 'bg-primary-600 text-white shadow-glow-primary'
              : 'text-[#8E8EA0] hover:text-white hover:bg-[#14141C]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Coding Practice</span>
        </button>

        <button
          onClick={() => setActiveTab('interview')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'interview'
              ? 'bg-purple-600 text-white shadow-glow-primary'
              : 'text-[#8E8EA0] hover:text-white hover:bg-[#14141C]'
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
