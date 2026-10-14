import React, { useState, useMemo, useId } from 'react';
import {
  Video,
  Mic,
  Search,
  Sparkles,
  Play,
  X,
  StopCircle,
  Award,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

import { MOCK_INTERVIEW_QUESTIONS_BANK } from '../../data/interview';
import { InterviewQuestion } from '../../types/interview';

export type InterviewCardQuestion = InterviewQuestion;
export const MOCK_INTERVIEW_PRACTICE_QUESTIONS = MOCK_INTERVIEW_QUESTIONS_BANK;

export const InterviewPracticePage: React.FC = () => {
  const searchId = useId();
  const companyFilterId = useId();
  const diffFilterId = useId();
  const answerTextareaId = useId();

  const [questions] = useState<InterviewCardQuestion[]>(MOCK_INTERVIEW_PRACTICE_QUESTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCompany, setSelectedCompany] = useState<string>('All');

  // Practice Modal State
  const [activeModalQuestion, setActiveModalQuestion] = useState<InterviewCardQuestion | null>(null);
  const [practiceMode, setPracticeMode] = useState<'audio' | 'text'>('text');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [textAnswer, setTextAnswer] = useState('');
  const [aiEvaluation, setAiEvaluation] = useState<{
    clarity: number;
    depth: number;
    structure: number;
    feedback: string[];
  } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchSearch =
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = selectedCategory === 'All' || q.category === selectedCategory;
      const matchDiff = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
      const matchComp = selectedCompany === 'All' || q.company === selectedCompany;

      return matchSearch && matchCat && matchDiff && matchComp;
    });
  }, [questions, searchQuery, selectedCategory, selectedDifficulty, selectedCompany]);

  const handleStartPractice = (q: InterviewCardQuestion) => {
    setActiveModalQuestion(q);
    setTextAnswer('');
    setAiEvaluation(null);
    setIsRecording(false);
    setRecordedSeconds(0);
  };

  const handleSimulateSubmit = () => {
    setIsEvaluating(true);
    setAiEvaluation(null);
    setTimeout(() => {
      setIsEvaluating(false);
      setAiEvaluation({
        clarity: 9.1,
        depth: 8.7,
        structure: 8.9,
        feedback: [
          'Excellent conciseness — stayed well within the recommended response window.',
          'Strong adherence to STAR framework with concrete metric outcomes.',
          'Tip: Mentioning fallback architectures or edge conditions would elevate this to Senior SDE level.',
        ],
      });
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 cg-card-shadow relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0070AD]/20 to-[#00C2FF]/20 border border-[#0070AD]/40 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shrink-0" aria-hidden="true">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Interview Practice Question Bank</h1>
              <Badge variant="ai" size="sm" dot>
                AI Response Evaluator
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
              Master HR, Technical, Behavioral, and Managerial rounds with real company questions and automated critique.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#94A3B8] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" aria-hidden="true" />
            <span>Mock Readiness: <strong className="text-[#0070AD] dark:text-[#00C2FF] font-mono">84.2%</strong></span>
          </div>
        </div>
      </div>

      {/* Category Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="group" aria-label="Filter questions by round category">
        {[
          { label: 'HR Rounds', val: 'HR', desc: 'Icebreakers & culture fit' },
          { label: 'Technical Rounds', val: 'Technical', desc: 'System design & core CS' },
          { label: 'Behavioral (STAR)', val: 'Behavioral', desc: 'Leadership principles & conflict' },
          { label: 'Managerial Rounds', val: 'Managerial', desc: 'Roadmaps & priority trade-offs' },
        ].map((cat) => {
          const isSelected = selectedCategory === cat.val;
          return (
            <button
              key={cat.val}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(isSelected ? 'All' : cat.val)}
              className={`p-3.5 rounded-xl border text-left transition-all focus-visible:ring-2 focus-visible:ring-[#0070AD] focus-visible:outline-none ${
                isSelected
                  ? 'bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 border-[#0070AD] dark:border-[#00C2FF] shadow-glow-primary'
                  : 'bg-white/95 dark:bg-[#0B1528]/85 border-slate-200 dark:border-white/10 hover:border-[#0070AD]/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">{cat.label}</span>
                <span className="text-[10px] font-mono text-slate-500 dark:text-[#94A3B8]">{isSelected ? 'Active Filter' : cat.val}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] mt-1">{cat.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Filters Bar: Company, Difficulty, Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search questions or keywords
          </label>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <input
            id={searchId}
            type="text"
            placeholder="Search questions or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] focus:border-[#0070AD]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Company Filter */}
          <div>
            <label htmlFor={companyFilterId} className="sr-only">
              Filter by company
            </label>
            <select
              id={companyFilterId}
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] focus:border-[#0070AD]"
            >
              <option value="All">All Companies</option>
              <option value="Google">Google</option>
              <option value="Amazon">Amazon</option>
              <option value="Microsoft">Microsoft</option>
              <option value="Adobe">Adobe</option>
              <option value="Zoho">Zoho</option>
              <option value="TCS">TCS</option>
              <option value="Freshworks">Freshworks</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label htmlFor={diffFilterId} className="sr-only">
              Filter by difficulty
            </label>
            <select
              id={diffFilterId}
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] focus:border-[#0070AD]"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {(selectedCategory !== 'All' || selectedDifficulty !== 'All' || selectedCompany !== 'All' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedDifficulty('All');
                setSelectedCompany('All');
                setSearchQuery('');
              }}
              className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline font-medium px-2 py-1 flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-[#0070AD] focus-visible:outline-none rounded"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Question Cards Grid */}
      <div className="space-y-3" role="feed" aria-label="Practice questions list">
        {filteredQuestions.map((item) => {
          const diffBadge =
            item.difficulty === 'Easy'
              ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30'
              : item.difficulty === 'Medium'
              ? 'text-amber-500 bg-amber-500/10 border-amber-500/30'
              : 'text-rose-500 bg-rose-500/10 border-rose-500/30';

          const catBadge =
            item.category === 'Technical'
              ? 'text-[#0070AD] dark:text-[#00C2FF] bg-[#0070AD]/10 border-[#0070AD]/30'
              : item.category === 'Behavioral'
              ? 'text-purple-500 dark:text-purple-400 bg-purple-500/10 border-purple-500/30'
              : item.category === 'Managerial'
              ? 'text-amber-500 bg-amber-500/10 border-amber-500/30'
              : 'text-teal-500 bg-teal-500/10 border-teal-500/30';

          return (
            <article
              key={item.id}
              className="p-5 rounded-xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200/90 dark:border-white/10 hover:border-[#0070AD]/40 dark:hover:border-[#00C2FF]/40 transition-all flex flex-col md:flex-row md:items-center md:justify-between gap-4 group cg-card-shadow"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${catBadge}`}>
                    {item.category}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${diffBadge}`}>
                    Difficulty: {item.difficulty}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#070D18] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                    🏢 {item.company}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono ml-auto">
                    Recommended: {Math.floor(item.durationSeconds / 60)} mins
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#0070AD] dark:group-hover:text-[#00C2FF] transition-colors leading-relaxed">
                  "{item.question}"
                </h2>

                <div className="flex items-center gap-2 mt-2.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">Key focus points:</span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    {item.keyPoints.join(' • ')}
                  </span>
                </div>
              </div>

              {/* Action */}
              <div className="shrink-0 self-end md:self-center">
                <Button
                  variant="primary"
                  size="sm"
                  aria-label={`Practice answer for question: ${item.question}`}
                  onClick={() => handleStartPractice(item)}
                  leftIcon={<Mic className="w-3.5 h-3.5" />}
                >
                  Practice Answer
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Answer Practice Modal */}
      <Modal
        isOpen={!!activeModalQuestion}
        onClose={() => setActiveModalQuestion(null)}
        title={activeModalQuestion ? `Practice: ${activeModalQuestion.category} Question` : 'Practice Answer'}
        size="lg"
      >
        {activeModalQuestion && (
          <div className="space-y-4">
            {/* Modal Subheader Badges */}
            <div className="flex items-center gap-2">
              <Badge variant="primary" size="sm">
                {activeModalQuestion.category}
              </Badge>
              <Badge variant="default" size="sm">
                {activeModalQuestion.company}
              </Badge>
              <span className="text-xs font-mono text-emerald-500 dark:text-emerald-400">
                Difficulty: {activeModalQuestion.difficulty}
              </span>
            </div>

            <p className="text-base font-bold text-slate-900 dark:text-white">"{activeModalQuestion.question}"</p>

            {/* Key Expected Points Checklist */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
              <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#94A3B8] block mb-1.5 font-semibold">
                Key Points Evaluated by Interviewers:
              </span>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {activeModalQuestion.keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] shrink-0" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mode switch: Text or Speech Simulation */}
            <div className="flex items-center gap-2" role="group" aria-label="Practice input mode">
              <button
                type="button"
                aria-pressed={practiceMode === 'text'}
                onClick={() => setPracticeMode('text')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#0070AD] focus-visible:outline-none ${
                  practiceMode === 'text'
                    ? 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/40'
                    : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Type Your Answer
              </button>
              <button
                type="button"
                aria-pressed={practiceMode === 'audio'}
                onClick={() => setPracticeMode('audio')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[#0070AD] focus-visible:outline-none ${
                  practiceMode === 'audio'
                    ? 'bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/40'
                    : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Mic className="w-3 h-3" aria-hidden="true" />
                Speech Recording Mode
              </button>
            </div>

            {/* Input area based on mode */}
            {practiceMode === 'text' ? (
              <div>
                <label htmlFor={answerTextareaId} className="sr-only">
                  Your Answer
                </label>
                <textarea
                  id={answerTextareaId}
                  rows={4}
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  placeholder="Draft your response here... (or click 'Insert Verified Good Answer' below)"
                  className="w-full bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070AD] focus:border-[#0070AD] leading-relaxed"
                />
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-center space-y-3">
                <div className="flex items-center justify-center">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                      isRecording ? 'bg-rose-500/20 text-rose-500 animate-pulse border border-rose-500' : 'bg-[#0070AD]/20 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/40'
                    }`}
                    aria-hidden="true"
                  >
                    <Mic className="w-6 h-6" />
                  </div>
                </div>

                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white block">
                    {isRecording ? 'Recording active: Speak clearly into microphone...' : 'Speech Simulation Ready'}
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-[#94A3B8]">
                    {isRecording ? `00:${recordedSeconds.toString().padStart(2, '0')} / 03:00` : 'AI will analyze vocal cadence, confidence, and keyword density'}
                  </span>
                </div>

                <Button
                  variant={isRecording ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => setIsRecording(!isRecording)}
                  leftIcon={isRecording ? <StopCircle className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                >
                  {isRecording ? 'Stop Recording & Transcribe' : 'Start Speech Recording'}
                </Button>
              </div>
            )}

            {/* Sample Answer Toggle */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setTextAnswer(activeModalQuestion.sampleAnswer)}
                className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline font-medium focus-visible:ring-2 focus-visible:ring-[#0070AD] focus-visible:outline-none rounded"
              >
                Insert Verified Good Answer
              </button>
            </div>

            {/* AI Evaluation Results */}
            {aiEvaluation && (
              <div
                className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-3 animate-fade-in"
                role="region"
                aria-label="AI Critique and Evaluation Results"
              >
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">AI Critique & Scoring</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">Overall Rating: High (8.9 / 10)</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded bg-white dark:bg-[#070D18] border border-emerald-500/20">
                    <span className="text-[10px] text-slate-500 dark:text-[#94A3B8] uppercase block">Clarity</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">Excellent: {aiEvaluation.clarity}/10</span>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-[#070D18] border border-emerald-500/20">
                    <span className="text-[10px] text-slate-500 dark:text-[#94A3B8] uppercase block">Depth</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">Strong: {aiEvaluation.depth}/10</span>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-[#070D18] border border-emerald-500/20">
                    <span className="text-[10px] text-slate-500 dark:text-[#94A3B8] uppercase block">Structure</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">High: {aiEvaluation.structure}/10</span>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {aiEvaluation.feedback.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-500 dark:text-emerald-400 mt-0.5" aria-hidden="true">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/10">
              <Button variant="ghost" size="sm" onClick={() => setActiveModalQuestion(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSimulateSubmit}
                disabled={isEvaluating}
                leftIcon={<Sparkles className={`w-3.5 h-3.5 ${isEvaluating ? 'animate-spin' : ''}`} />}
              >
                {isEvaluating ? 'Evaluating with AI...' : 'Submit for AI Critique'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InterviewPracticePage;
