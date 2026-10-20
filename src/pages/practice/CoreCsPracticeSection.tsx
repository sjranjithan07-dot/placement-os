import React, { useState, useMemo } from 'react';
import {
  Database,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  HelpCircle,
  ArrowRight,
  BookOpen,
  Cpu,
  Network,
  Boxes,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { CORE_CS_QUESTIONS, CoreCsQuestion } from '../../data/coreCsQuestions';

export const CoreCsPracticeSection: React.FC = () => {
  const [questions] = useState<CoreCsQuestion[]>(CORE_CS_QUESTIONS);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected answers: { [questionId]: optionId }
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  // Submitted status: { [questionId]: boolean }
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchSub = selectedSubject === 'All' || q.subject === selectedSubject;
      const matchDiff = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
      const matchSearch =
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.companies.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSub && matchDiff && matchSearch;
    });
  }, [questions, selectedSubject, selectedDifficulty, searchQuery]);

  const solvedCount = Object.keys(submittedQuestions).length;
  const correctCount = Object.entries(submittedQuestions).filter(
    ([qId, isSub]) => isSub && userAnswers[Number(qId)] === questions.find((q) => q.id === Number(qId))?.correctOptionId
  ).length;

  const handleSelectOption = (questionId: number, optionId: string) => {
    if (submittedQuestions[questionId]) return; // locked after submission
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitQuestion = (questionId: number) => {
    if (!userAnswers[questionId]) return;
    setSubmittedQuestions((prev) => ({ ...prev, [questionId]: true }));
  };

  const getSubjectIcon = (subject: string) => {
    switch (subject) {
      case 'DBMS':
        return <Database className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />;
      case 'Operating Systems':
        return <Cpu className="w-4 h-4 text-emerald-500" />;
      case 'Computer Networks':
        return <Network className="w-4 h-4 text-amber-500" />;
      case 'OOP':
        return <Boxes className="w-4 h-4 text-purple-500" />;
      default:
        return <BookOpen className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 relative overflow-hidden shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0070AD]/10 dark:bg-white/10 border border-[#0070AD]/20 dark:border-white/20 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Core CS Fundamentals Drill</h1>
              <Badge variant="primary" size="sm">DBMS • OS • Networks • OOP</Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
              Curated conceptual MCQs and interview drills asked in Tier-1 technical screening rounds.
            </p>
          </div>
        </div>

        {/* Live Score Counter */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#94A3B8]">
            Solved: <strong className="text-slate-900 dark:text-white font-mono">{solvedCount}/{questions.length}</strong>
          </div>
          <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-400">
            Accuracy: <strong className="font-mono">{solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0}%</strong>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between p-4 rounded-xl bg-white/95 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search concepts, ACID, Deadlocks, TCP, Normalization, companies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#070D18] px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 text-[11px] font-medium">Domain:</span>
            {['All', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP'].map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  selectedSubject === sub
                    ? 'bg-[#0070AD] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sub === 'Operating Systems' ? 'OS' : sub === 'Computer Networks' ? 'Networks' : sub}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#070D18] px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 text-[11px] font-medium">Difficulty:</span>
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  selectedDifficulty === diff
                    ? 'bg-[#0070AD] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, idx) => {
          const selectedOption = userAnswers[q.id];
          const isSubmitted = submittedQuestions[q.id];
          const isCorrect = isSubmitted && selectedOption === q.correctOptionId;

          return (
            <Card
              key={q.id}
              variant="default"
              className={`p-6 bg-white/95 dark:bg-[#0B1528] border transition-all ${
                isSubmitted
                  ? isCorrect
                    ? 'border-emerald-500/50 dark:border-emerald-500/40'
                    : 'border-rose-500/50 dark:border-rose-500/40'
                  : 'border-slate-200 dark:border-white/10'
              }`}
            >
              {/* Question Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10">
                    {getSubjectIcon(q.subject)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{q.subject}</span>
                    <span className="text-[11px] text-slate-500 dark:text-[#94A3B8] ml-2 font-mono">
                      • {q.topic}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={q.difficulty === 'Easy' ? 'success' : q.difficulty === 'Medium' ? 'warning' : 'danger'}
                    size="xs"
                  >
                    {q.difficulty}
                  </Badge>
                  {q.companies.slice(0, 2).map((comp) => (
                    <span
                      key={comp}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#070D18] text-[10px] text-slate-600 dark:text-slate-400 font-mono border border-slate-200 dark:border-white/10"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Question Text */}
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-4 leading-relaxed">
                {idx + 1}. {q.question}
              </p>

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-4">
                {q.options.map((opt) => {
                  const isChosen = selectedOption === opt.id;
                  const isRightOption = opt.id === q.correctOptionId;

                  let optionStyle =
                    'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070D18] text-slate-800 dark:text-slate-200 hover:border-[#0070AD]/60 dark:hover:border-[#00C2FF]/60';

                  if (isSubmitted) {
                    if (isRightOption) {
                      optionStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 font-semibold';
                    } else if (isChosen && !isRightOption) {
                      optionStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-300';
                    } else {
                      optionStyle = 'border-slate-200/60 dark:border-white/5 bg-slate-100/50 dark:bg-[#070D18]/50 text-slate-400 opacity-60';
                    }
                  } else if (isChosen) {
                    optionStyle = 'border-[#0070AD] dark:border-[#00C2FF] bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] font-semibold';
                  }

                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      disabled={isSubmitted}
                      className={`text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-2.5 ${optionStyle}`}
                    >
                      <span className="w-5 h-5 rounded-md bg-white dark:bg-[#0B1528] border border-inherit font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                        {opt.label}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Action / Explanation */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                {!isSubmitted ? (
                  <div className="flex items-center justify-end w-full">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleSubmitQuestion(q.id)}
                      disabled={!selectedOption}
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Check Answer
                    </Button>
                  </div>
                ) : (
                  <div className="w-full space-y-2">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> Correct Choice!
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-semibold">
                          <XCircle className="w-4 h-4" /> Incorrect Choice
                        </div>
                      )}
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-900 dark:text-white">Explanation: </strong>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CoreCsPracticeSection;
