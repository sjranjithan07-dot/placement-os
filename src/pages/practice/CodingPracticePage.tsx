import React, { useState, useMemo } from 'react';
import {
  Code2,
  Search,
  CheckCircle2,
  Clock,
  Circle,
  X,
  Play,
  Terminal,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useNavigate } from 'react-router-dom';

import { MOCK_CODING_PROBLEMS, MOCK_TOPIC_STATS } from '../../data/coding';
import { CodingProblem } from '../../types/coding';

export type PracticeProblem = CodingProblem;
export const MOCK_PRACTICE_PROBLEMS = MOCK_CODING_PROBLEMS;
export const TOPIC_STATS = MOCK_TOPIC_STATS;

export const CodingPracticePage: React.FC = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<PracticeProblem[]>(() => MOCK_PRACTICE_PROBLEMS.map((p) => ({ ...p, status: 'Unsolved' })));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCompany, setSelectedCompany] = useState<string>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Quick Solve Modal State
  const [activeProblemModal, setActiveProblemModal] = useState<PracticeProblem | null>(null);
  const [simulatedOutput, setSimulatedOutput] = useState<string | null>(null);
  const [isRunningCode, setIsRunningCode] = useState(false);

  // Toggle problem status
  const handleToggleStatus = (id: number) => {
    setProblems((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextStatus =
            p.status === 'Solved' ? 'In Progress' : p.status === 'In Progress' ? 'Unsolved' : 'Solved';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.companies.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchTopic = selectedTopic === 'All' || p.topic === selectedTopic;
      const matchDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
      const matchComp = selectedCompany === 'All' || p.companies.includes(selectedCompany);
      const matchLang = selectedLanguage === 'All' || p.languages.includes(selectedLanguage);
      const matchStatus = selectedStatus === 'All' || p.status === selectedStatus;

      return matchSearch && matchTopic && matchDiff && matchComp && matchLang && matchStatus;
    });
  }, [problems, searchQuery, selectedTopic, selectedDifficulty, selectedCompany, selectedLanguage, selectedStatus]);

  const solvedCount = problems.filter((p) => p.status === 'Solved').length;

  const handleOpenSolveModal = (p: PracticeProblem) => {
    setActiveProblemModal(p);
    setSimulatedOutput(null);
    setIsRunningCode(false);
  };

  const handleSimulateRun = () => {
    setIsRunningCode(true);
    setSimulatedOutput(null);
    setTimeout(() => {
      setIsRunningCode(false);
      setSimulatedOutput(
        `✓ Test Case 1 Passed: [2, 7, 11, 15], Target = 9 -> Output: [0, 1] (0.24ms)\n` +
        `✓ Test Case 2 Passed: [3, 2, 4], Target = 6 -> Output: [1, 2] (0.19ms)\n` +
        `✓ Test Case 3 Passed: [3, 3], Target = 6 -> Output: [0, 1] (0.18ms)\n\n` +
        `All 3/3 system test suites passed. Runtime: 62ms (Beats 89.4%). Memory: 42.8MB.`
      );
      if (activeProblemModal) {
        setProblems((prev) =>
          prev.map((pr) => (pr.id === activeProblemModal.id ? { ...pr, status: 'Solved' } : pr))
        );
      }
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 relative overflow-hidden shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 border border-[#0070AD]/20 dark:border-white/20 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shrink-0" aria-hidden="true">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Coding Practice Drills</h1>
              <Badge variant="primary" size="sm">
                Algorithms & DSA
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#9CA3AF] mt-1">
              Curated placement problem set categorized by topic distributions, company tags, and verified algorithmic patterns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-[#9CA3AF] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Progress: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{solvedCount}</strong> / {problems.length} Solved</span>
          </div>
        </div>
      </div>

      {/* Topic Statistics Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TOPIC_STATS.map((t) => {
          const isSelected = selectedTopic === t.name;
          return (
            <button
              type="button"
              key={t.name}
              onClick={() => setSelectedTopic(isSelected ? 'All' : t.name)}
              aria-pressed={isSelected}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] ${
                isSelected
                  ? 'bg-sky-50 dark:bg-[#0070AD]/20 border-[#0070AD] dark:border-[#00C2FF]/40 shadow-sm'
                  : 'bg-white/95 dark:bg-[#0B1528] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{t.name}</span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-[#9CA3AF]">{t.total} Problems</span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-white/10 text-center font-mono" aria-label={`${t.name} difficulty breakdown`}>
                <div className="p-1.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
                  <span className="text-[9px] text-emerald-700 dark:text-emerald-300 block uppercase">Easy</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{t.easy}</span>
                </div>
                <div className="p-1.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40">
                  <span className="text-[9px] text-amber-700 dark:text-amber-300 block uppercase">Med</span>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{t.medium}</span>
                </div>
                <div className="p-1.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40">
                  <span className="text-[9px] text-rose-700 dark:text-rose-300 block uppercase">Hard</span>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">{t.hard}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 5-Dimensional Filtering Bar */}
      <div className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <input
              type="text"
              id="coding-search-input"
              aria-label="Search problem title, keyword or company"
              placeholder="Search problem title, keyword or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]"
            />
          </div>

          {/* Reset Filters */}
          {(selectedTopic !== 'All' ||
            selectedDifficulty !== 'All' ||
            selectedCompany !== 'All' ||
            selectedLanguage !== 'All' ||
            selectedStatus !== 'All' ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('All');
                setSelectedDifficulty('All');
                setSelectedCompany('All');
                setSelectedLanguage('All');
                setSelectedStatus('All');
                setSearchQuery('');
              }}
              className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline font-medium px-2 py-1 flex items-center gap-1 shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0070AD] rounded"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Reset All
            </button>
          )}
        </div>

        {/* Filter Dropdowns / Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 border-t border-slate-100 dark:border-white/10">
          {/* Topic Filter */}
          <div>
            <label htmlFor="filter-coding-topic" className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#9CA3AF] block mb-1">Topic</label>
            <select
              id="filter-coding-topic"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-[#CBD5E1] rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]"
            >
              <option value="All">All Topics</option>
              <option value="Arrays">Arrays</option>
              <option value="Sliding Window">Sliding Window</option>
              <option value="Dynamic Programming">Dynamic Programming</option>
              <option value="Trees & Graphs">Trees & Graphs</option>
              <option value="Linked Lists">Linked Lists</option>
              <option value="Stack & Queue">Stack & Queue</option>
              <option value="Binary Search">Binary Search</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label htmlFor="filter-coding-difficulty" className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#9CA3AF] block mb-1">Difficulty</label>
            <select
              id="filter-coding-difficulty"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-[#CBD5E1] rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD]"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {/* Company Filter */}
          <div>
            <label htmlFor="filter-coding-company" className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#9CA3AF] block mb-1">Company</label>
            <select
              id="filter-coding-company"
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-[#CBD5E1] rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              <option value="All">All Companies</option>
              <option value="Google">Google</option>
              <option value="Amazon">Amazon</option>
              <option value="Microsoft">Microsoft</option>
              <option value="Adobe">Adobe</option>
              <option value="Zoho">Zoho</option>
              <option value="TCS">TCS</option>
              <option value="Infosys">Infosys</option>
              <option value="Accenture">Accenture</option>
              <option value="Freshworks">Freshworks</option>
            </select>
          </div>

          {/* Language Filter */}
          <div>
            <label htmlFor="filter-coding-language" className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#9CA3AF] block mb-1">Language</label>
            <select
              id="filter-coding-language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-[#CBD5E1] rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              <option value="All">All Languages</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Python">Python</option>
              <option value="C++">C++</option>
              <option value="Java">Java</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label htmlFor="filter-coding-status" className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#9CA3AF] block mb-1">Status</label>
            <select
              id="filter-coding-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-[#CBD5E1] rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              <option value="All">All Statuses</option>
              <option value="Solved">Solved</option>
              <option value="In Progress">In Progress</option>
              <option value="Unsolved">Unsolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Problem Cards List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9CA3AF] px-1">
          <span>Showing {filteredProblems.length} challenges</span>
          <span>Click status icon to toggle progress</span>
        </div>

        {filteredProblems.map((problem) => {
          const diffBadge =
            problem.difficulty === 'Easy'
              ? 'text-emerald-800 bg-emerald-100 border-emerald-300 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/30'
              : problem.difficulty === 'Medium'
              ? 'text-amber-800 bg-amber-100 border-amber-300 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/30'
              : 'text-rose-800 bg-rose-100 border-rose-300 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/30';

          return (
            <div
              key={problem.id}
              className="p-4 rounded-xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-[#00C2FF]/30 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center md:justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5 flex-1">
                {/* Status indicator toggle button with text label */}
                <button
                  type="button"
                  onClick={() => handleToggleStatus(problem.id)}
                  aria-label={`Toggle challenge status. Currently ${problem.status}`}
                  className="mt-0.5 p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] transition-colors flex items-center gap-1.5 shrink-0"
                >
                  {problem.status === 'Solved' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  ) : problem.status === 'In Progress' ? (
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                  <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border ${
                    problem.status === 'Solved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40'
                      : problem.status === 'In Progress'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40'
                      : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#070D18] dark:text-[#9CA3AF] dark:border-white/10'
                  }`}>
                    {problem.status}
                  </span>
                </button>

                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors">
                      {problem.id}. {problem.title}
                    </h3>
                    <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${diffBadge}`}>
                      {problem.difficulty}
                    </span>
                    <span className="text-[10px] font-mono text-slate-600 dark:text-[#9CA3AF] bg-slate-100 dark:bg-[#070D18] px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">
                      {problem.topic}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-[#9CA3AF] mt-1 line-clamp-1">{problem.description}</p>

                  <div className="flex items-center gap-3 mt-2.5 flex-wrap">
                    {/* Companies */}
                    <div className="flex items-center gap-1">
                      {problem.companies.map((c) => (
                        <span
                          key={c}
                          className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#070D18] text-slate-700 dark:text-[#CBD5E1] border border-slate-200 dark:border-white/10"
                        >
                          {c}
                        </span>
                      ))}
                    </div>

                    <span className="text-[11px] text-slate-400 dark:text-slate-500" aria-hidden="true">•</span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-[#9CA3AF]">
                      Acceptance: <strong className="text-slate-800 dark:text-white">{problem.acceptance}</strong>
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500" aria-hidden="true">•</span>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      {problem.languages.join(' / ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActiveProblemModal(problem);
                    setSimulatedOutput(null);
                  }}
                  leftIcon={<Terminal className="w-3.5 h-3.5 text-primary-400" />}
                >
                  Quick Solve
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/app/coding/workspace')}
                  leftIcon={<Play className="w-3.5 h-3.5" />}
                >
                  Open in IDE
                </Button>
              </div>
            </div>
          );
        })}

        {filteredProblems.length === 0 && (
          <div className="p-8 text-center rounded-xl bg-[#0F0F14] border border-[#20202A]">
            <p className="text-sm text-slate-500 dark:text-[#9CA3AF]">No challenges matched your filter criteria.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('All');
                setSelectedDifficulty('All');
                setSelectedCompany('All');
                setSelectedLanguage('All');
                setSelectedStatus('All');
                setSearchQuery('');
              }}
              className="mt-2 text-xs text-primary-400 underline font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-400 rounded"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Accessible Quick Solve Modal */}
      <Modal
        isOpen={!!activeProblemModal}
        onClose={() => setActiveProblemModal(null)}
        title={activeProblemModal?.title}
        description={`Difficulty: ${activeProblemModal?.difficulty} • Topic: ${activeProblemModal?.topic}`}
        maxWidth="lg"
        footer={
          activeProblemModal && (
            <div className="w-full flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-[#9CA3AF] flex items-center gap-1.5">
                Status:
                <strong className={`font-mono px-1.5 py-0.5 rounded border ${
                  activeProblemModal.status === 'Solved'
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
                    : 'bg-amber-950/40 text-amber-300 border-amber-800/40'
                }`}>
                  {activeProblemModal.status}
                </strong>
              </span>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setActiveProblemModal(null)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSimulateRun}
                  disabled={isRunningCode}
                  leftIcon={<Play className={`w-3.5 h-3.5 ${isRunningCode ? 'animate-spin' : ''}`} />}
                >
                  {isRunningCode ? 'Evaluating Tests...' : 'Run Test Cases'}
                </Button>
              </div>
            </div>
          )
        }
      >
        {activeProblemModal && (
          <div className="space-y-4">
            <p className="text-xs text-[#A0A0B4] leading-relaxed">{activeProblemModal.description}</p>

            <div className="p-3.5 rounded-xl bg-[#08080C] border border-[#1E1E28]">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9CA3AF] font-mono mb-2">
                <span>Solution Skeleton (TypeScript / O(N))</span>
                <span className="text-emerald-400">Memory: O(1) aux</span>
              </div>
              <pre className="text-xs font-mono text-[#7BD499] overflow-x-auto p-2 bg-[#050508] rounded border border-[#161622]" tabIndex={0} aria-label="Solution code template">
{`function solve(input: number[]): number {
  let maxLen = 0;
  const map = new Map<number, number>();
  for (let i = 0; i < input.length; i++) {
    // Optimal single pass pointer algorithm
    map.set(input[i], i);
  }
  return maxLen;
}`}
              </pre>
            </div>

            {/* Simulated Output Terminal */}
            {simulatedOutput && (
              <div
                role="status"
                aria-live="polite"
                className="p-3.5 rounded-xl bg-[#09150E] border border-[#183924] font-mono text-xs text-emerald-300 whitespace-pre-line animate-fade-in"
              >
                {simulatedOutput}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CodingPracticePage;

