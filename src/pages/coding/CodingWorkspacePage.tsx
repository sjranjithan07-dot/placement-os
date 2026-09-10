import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Send,
  Clock,
  Terminal,
  CheckCircle2,
  XCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  FileCode,
  Layers,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Settings,
  FolderTree,
  Bug,
  HelpCircle,
  Copy,
  Check,
  Code2,
} from 'lucide-react';

import Editor from '@monaco-editor/react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import {
  MOCK_CODING_QUESTIONS,
  CodingQuestion,
  CodingTestCase,
} from '../../data/mockCodingQuestions';

type SupportedLang = 'python' | 'cpp' | 'java' | 'javascript';

interface TestResultState {
  passed: boolean;
  actualOutput: string;
  runtimeMs: number;
}

export const CodingWorkspacePage: React.FC = () => {
  const navigate = useNavigate();

  // 1. Selected Problem Index (0, 1, 2)
  const [activeProblemIndex, setActiveProblemIndex] = useState<number>(0);
  const currentProblem: CodingQuestion = MOCK_CODING_QUESTIONS[activeProblemIndex];

  // 2. Selected Language
  const [selectedLang, setSelectedLang] = useState<SupportedLang>('python');

  // 3. User Code Storage per problem and per language
  const [userCodes, setUserCodes] = useState<Record<number, Record<SupportedLang, string>>>(() => {
    const initial: Record<number, Record<SupportedLang, string>> = {};
    MOCK_CODING_QUESTIONS.forEach((p) => {
      initial[p.id] = {
        python: p.starterCode.python,
        cpp: p.starterCode.cpp,
        java: p.starterCode.java,
        javascript: p.starterCode.javascript,
      };
    });
    return initial;
  });

  // Current editor code
  const currentCode = userCodes[currentProblem.id]?.[selectedLang] || currentProblem.starterCode[selectedLang];

  // 4. Timer State (90 minutes = 5400 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(5400);

  // 5. Fullscreen Toggle
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // 6. Bottom Panel State: 'testcases' or 'console'
  const [activeBottomTab, setActiveBottomTab] = useState<'testcases' | 'console'>('testcases');
  const [activeCaseTab, setActiveCaseTab] = useState<string>('1');

  // 7. Execution Simulation States
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hasRunTests, setHasRunTests] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '[VS Code Sandbox] Google SWE Technical Environment Initialized.',
    '[Engine] Isolated Node.js & Clang / Python 3.12 sandbox ready.',
    '[Tips] Click "Run Code" to compile and execute against sample test cases.',
  ]);

  // Test Results per case
  const [testResults, setTestResults] = useState<Record<string, TestResultState>>({});

  // 8. Submit Modal & Progress Simulation
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitProgress, setSubmitProgress] = useState<number>(0);
  const [submitStepText, setSubmitStepText] = useState<string>('');

  // 9. Copy Feedback State
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Timer Effect
  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsRemaining]);

  // Format Time
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Fullscreen handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  // Code change handler
  const handleCodeChange = (newVal: string | undefined) => {
    if (newVal === undefined) return;
    setUserCodes((prev) => ({
      ...prev,
      [currentProblem.id]: {
        ...prev[currentProblem.id],
        [selectedLang]: newVal,
      },
    }));
  };

  // Reset to original starter code
  const handleResetCode = () => {
    setUserCodes((prev) => ({
      ...prev,
      [currentProblem.id]: {
        ...prev[currentProblem.id],
        [selectedLang]: currentProblem.starterCode[selectedLang],
      },
    }));
  };

  // Copy code helper
  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Run Code Simulation
  const handleRunCode = () => {
    setIsRunning(true);
    setActiveBottomTab('testcases');

    const simulatedLogs = [
      `[Compiler] Invoking ${selectedLang.toUpperCase()} toolchain...`,
      `[Compiler] Build clean. 0 syntax warnings, 0 link errors.`,
      `[Sandbox] Executing ${currentProblem.sampleTestCases.length} sample cases in isolated runner...`,
    ];

    setConsoleLogs((prev) => [...prev, ...simulatedLogs]);

    setTimeout(() => {
      // Simulate results
      const newResults: Record<string, TestResultState> = {};
      currentProblem.sampleTestCases.forEach((tc, idx) => {
        newResults[tc.id] = {
          passed: true,
          actualOutput: tc.expectedOutput,
          runtimeMs: 12 + idx * 6,
        };
      });

      setTestResults(newResults);
      setHasRunTests(true);
      setIsRunning(false);

      setConsoleLogs((prev) => [
        ...prev,
        `> Case 1: PASSED (12ms, 14.2 MB)`,
        `> Case 2: PASSED (18ms, 14.4 MB)`,
        `> Case 3: PASSED (24ms, 14.5 MB)`,
        `[Result] All sample test cases passed successfully! Code is ready for submission.`,
      ]);
    }, 700);
  };

  // Submit Simulation
  const handleConfirmSubmit = () => {
    setIsSubmitting(true);
    setSubmitProgress(10);
    setSubmitStepText('Compiling production binary...');

    setTimeout(() => {
      setSubmitProgress(45);
      setSubmitStepText('Executing 20 hidden Google test cases...');
    }, 600);

    setTimeout(() => {
      setSubmitProgress(85);
      setSubmitStepText('Analyzing Big-O complexity & memory limits...');
    }, 1200);

    setTimeout(() => {
      setSubmitProgress(100);
      setSubmitStepText('Evaluation Complete: 18/20 Test Cases Passed!');
      setTimeout(() => {
        setIsSubmitModalOpen(false);
        navigate('/app/coding/result');
      }, 500);
    }, 1800);
  };

  // Language File Name Display
  const getEditorFileName = () => {
    switch (selectedLang) {
      case 'python':
        return 'solution.py';
      case 'cpp':
        return 'Solution.cpp';
      case 'java':
        return 'Solution.java';
      case 'javascript':
        return 'solution.js';
    }
  };

  const getMonacoLangId = () => {
    return selectedLang === 'cpp' ? 'cpp' : selectedLang;
  };

  const isLowTime = secondsRemaining <= 600; // < 10 mins

  return (
    <div className="h-screen w-screen bg-[#0E0E12] text-[#CCCCCC] flex flex-col overflow-hidden font-sans select-none">
      {/* ============================================================
          1. DISTRACTION-FREE VS CODE PROCTORED TOP HEADER
      ============================================================ */}
      <header className="min-h-[56px] py-2 px-3 md:px-6 bg-[#0B0B0E] border-b border-[#202028] flex items-center justify-between gap-3 shrink-0 z-30 flex-wrap">
        {/* Left: Environment Badge & Problem Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-600 to-primary-violet flex items-center justify-center font-bold text-xs text-white shadow-glow-primary shrink-0">
              IDE
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-bold text-white font-mono tracking-tight leading-none">
                Google Sandbox
              </span>
              <span className="text-[10px] text-[#8E8EA0] font-mono leading-tight">Proctored</span>
            </div>
          </div>

          <div className="h-5 w-px bg-[#202028] hidden sm:block" />

          {/* Problem Selector Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            {MOCK_CODING_QUESTIONS.map((q, idx) => {
              const isActive = idx === activeProblemIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setActiveProblemIndex(idx);
                    setActiveCaseTab('1');
                    setHasRunTests(false);
                  }}
                  className={`
                    px-2.5 py-1 rounded text-xs font-mono font-medium transition-all flex items-center gap-1.5 shrink-0 touch-manipulation
                    ${isActive
                      ? 'bg-primary-600 text-white shadow-sm font-semibold'
                      : 'text-[#8E8EA0] hover:text-white hover:bg-[#20202C]'
                    }
                  `}
                >
                  <span>P{q.id}</span>
                  {idx === 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Live Timer */}
        <div className="flex items-center gap-2">
          <div
            className={`
              flex items-center gap-2 px-3 py-1 rounded-lg border font-mono text-xs font-bold transition-all
              ${isLowTime
                ? 'bg-rose-950/50 border-rose-600/60 text-rose-300 animate-pulse'
                : 'bg-[#121218] border-[#2A2A38] text-white'
              }
            `}
            title="Total time remaining for assessment"
          >
            <Clock className={`w-3.5 h-3.5 ${isLowTime ? 'text-rose-400' : 'text-primary-400'}`} />
            <span>{formatTime(secondsRemaining)}</span>
          </div>
        </div>

        {/* Right: Language Selector, Run & Submit Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Selector Dropdown */}
          <div className="relative flex items-center">
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as SupportedLang)}
              className="
                bg-[#121218] border border-[#2B2B3C] text-white text-xs font-mono font-medium rounded-lg
                px-2.5 py-1.5 outline-none hover:border-[#3E3E54] focus:border-primary-500
                cursor-pointer transition-colors appearance-none pr-6 touch-manipulation
              "
            >
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="javascript">JS</option>
            </select>
            <Code2 className="w-3 h-3 text-[#8E8EA0] absolute right-1.5 pointer-events-none" />
          </div>

          {/* Run Button */}
          <Button
            variant="secondary"
            size="xs"
            onClick={handleRunCode}
            isLoading={isRunning}
            leftIcon={<Play className="w-3 h-3 text-emerald-400 fill-emerald-400" />}
            className="font-mono text-xs touch-manipulation"
          >
            {isRunning ? 'Running...' : 'Run'}
          </Button>

          {/* Submit Button */}
          <Button
            variant="primary"
            size="xs"
            onClick={() => setIsSubmitModalOpen(true)}
            leftIcon={<Send className="w-3 h-3" />}
            className="font-mono text-xs shadow-glow-primary touch-manipulation"
          >
            Submit
          </Button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8E8EA0] hover:text-white bg-[#121218] border border-[#2A2A38] transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* ============================================================
          2. MAIN IDE WORKSPACE (STACKED ON MOBILE: PROBLEM -> EDITOR -> CONSOLE)
      ============================================================ */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar Leftmost Strip (Desktop Only) */}
        <aside className="hidden lg:flex w-12 bg-[#121218] border-r border-[#20202C] flex-col items-center py-3 justify-between shrink-0">
          <div className="flex flex-col items-center gap-4 text-[#8E8EA0]">
            <button
              className="p-2 rounded-lg text-primary-400 bg-primary-950/40 border border-primary-800/40"
              title="Problem Description"
            >
              <FolderTree className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveBottomTab('console')}
              className={`p-2 rounded-lg transition-colors ${activeBottomTab === 'console' ? 'text-primary-300 bg-[#1E1E2A]' : 'hover:text-white'}`}
              title="Terminal / Execution Logs"
            >
              <Terminal className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveBottomTab('testcases')}
              className={`p-2 rounded-lg transition-colors ${activeBottomTab === 'testcases' ? 'text-emerald-400 bg-[#1E1E2A]' : 'hover:text-white'}`}
              title="Test Suite"
            >
              <Bug className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-3 text-[#636375]">
            <button className="p-1.5 hover:text-white transition-colors" title="Settings">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Workbench: Stacked (Problem -> Editor -> Console) on mobile, 12-col grid on desktop */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* ============================================================
              1. PROBLEM DESCRIPTION PANEL (5 COLS ON DESKTOP, TOP ON MOBILE)
          ============================================================ */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#22222E] bg-[#101015] flex flex-col max-h-[480px] lg:max-h-none overflow-y-auto shrink-0">
            {/* Problem Sub-Header */}
            <div className="p-3.5 sm:p-4 border-b border-[#20202C] flex items-center justify-between gap-3 shrink-0 bg-[#14141C]">
              <div className="flex items-center gap-2">
                <Badge
                  variant={currentProblem.difficulty === 'Medium' ? 'warning' : 'outline'}
                  size="sm"
                >
                  {currentProblem.difficulty}
                </Badge>
                <span className="text-xs font-mono text-[#8E8EA0]">{currentProblem.category}</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#8E8EA0] font-mono">
                <span className="text-emerald-400">Google SWE</span>
                <span>•</span>
                <span>Problem {currentProblem.id} of 3</span>
              </div>
            </div>

            {/* Problem Body (Scrollable) */}
            <div className="p-4 sm:p-5 space-y-5 text-sm leading-relaxed text-[#C8C8D5]">
              {/* Title */}
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {currentProblem.title}
                </h2>
              </div>

              {/* Description */}
              <div className="space-y-3 whitespace-pre-line text-xs md:text-sm text-[#A5A5B8]">
                {currentProblem.description}
              </div>

              {/* Examples Section */}
              <div className="space-y-4 pt-2">
                <span className="text-xs font-bold uppercase font-mono text-white tracking-wider block">
                  Examples:
                </span>

                {currentProblem.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#09090D] border border-[#1E1E28] space-y-2 text-xs font-mono"
                  >
                    <div className="flex items-center justify-between text-[#8E8EA0] pb-1 border-b border-[#161620]">
                      <span className="font-semibold text-primary-300">Example {idx + 1}</span>
                    </div>
                    <div className="space-y-1">
                      <div>
                        <span className="text-[#8E8EA0]">Input: </span>
                        <span className="text-white">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-[#8E8EA0]">Output: </span>
                        <span className="text-emerald-400 font-semibold">{ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <div className="text-[11px] text-[#8E8EA0] font-sans pt-1">
                          <strong className="text-[#A5A5B8]">Explanation: </strong>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Constraints */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold uppercase font-mono text-white tracking-wider block">
                  Constraints:
                </span>
                <ul className="space-y-1.5 list-disc list-inside text-xs font-mono text-[#A5A5B8]">
                  {currentProblem.constraints.map((c, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <code>{c}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT: MONACO CODE EDITOR + BOTTOM CONSOLE/TESTCASES (7 COLS ON DESKTOP, STACKED ON MOBILE)
          ============================================================ */}
          <div className="lg:col-span-7 flex flex-col shrink-0 lg:shrink lg:overflow-hidden bg-[#14141A]">
            {/* Editor File Tab Header */}
            <div className="h-10 bg-[#161620] border-b border-[#252532] px-3 flex items-center justify-between shrink-0">
              <div className="flex items-center">
                {/* Active Tab */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1E1E2A] text-white rounded-t-lg border-t-2 border-primary-500 text-xs font-mono">
                  <FileCode className="w-3.5 h-3.5 text-primary-400" />
                  <span>{getEditorFileName()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[#8E8EA0]">
                <button
                  onClick={handleCopyCode}
                  className="p-1 rounded hover:text-white transition-colors"
                  title="Copy Code"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleResetCode}
                  className="p-1 rounded hover:text-white transition-colors"
                  title="Reset to Starter Code"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Monaco Editor Container: 380px on mobile, auto/flex-1 on desktop */}
            <div data-lenis-prevent className="h-[380px] sm:h-[440px] lg:h-auto lg:flex-1 overflow-hidden relative">
              <Editor
                height="100%"
                language={getMonacoLangId()}
                value={currentCode}
                theme="vs-dark"
                onChange={handleCodeChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: 'line',
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  lineDecorationsWidth: 10,
                  bracketPairColorization: { enabled: true },
                }}
                loading={
                  <div className="h-full w-full flex items-center justify-center text-xs font-mono text-[#8E8EA0] bg-[#14141A]">
                    Initializing Monaco Editor...
                  </div>
                }
              />
            </div>

            {/* Editor Status Bar */}
            <div className="h-6 bg-[#0E0E12] border-t border-[#202028] px-3 flex items-center justify-between text-[10px] font-mono text-[#636375] shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-primary-400">Ready</span>
                <span>•</span>
                <span>Spaces: 4</span>
                <span>•</span>
                <span>UTF-8</span>
              </div>
              <div className="flex items-center gap-3">
                <span>{selectedLang.toUpperCase()} Runtime</span>
                <span>•</span>
                <span>Ln 1, Col 1</span>
              </div>
            </div>

            {/* ============================================================
                BOTTOM: TEST CASES & CONSOLE PANEL (BELOW EDITOR)
            ============================================================ */}
            <div className="h-72 sm:h-80 lg:h-56 bg-[#111116] border-t border-[#22222E] flex flex-col shrink-0">
              {/* Bottom Tabs Strip */}
              <div className="h-9 px-3 bg-[#14141C] border-b border-[#20202A] flex items-center justify-between shrink-0 select-none">
                <div className="flex items-center gap-1.5 relative">
                  {[
                    { id: 'testcases', label: 'Test Cases', icon: CheckCircle2, iconColor: 'text-emerald-400', badge: hasRunTests },
                    { id: 'console', label: 'Console / Terminal', icon: Terminal, iconColor: 'text-primary-400' },
                  ].map((tab) => {
                    const isActive = activeBottomTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveBottomTab(tab.id as any)}
                        className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors z-10 ${
                          isActive ? 'text-white' : 'text-[#8E8EA0] hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="codingBottomTabPill"
                            className="absolute inset-0 rounded bg-[#1E1E2A] border border-[#2E2E3E] -z-10"
                            transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          />
                        )}
                        <Icon className={`w-3.5 h-3.5 ${tab.iconColor}`} />
                        <span>{tab.label}</span>
                        {tab.badge && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-[#8E8EA0]">
                  {hasRunTests && (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 3/3 Sample Cases Passed
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Content Body */}
              <div className="flex-1 p-3 overflow-y-auto">
                {activeBottomTab === 'testcases' ? (
                  <div className="space-y-3">
                    {/* Case Tabs */}
                    <div className="flex items-center gap-2">
                      {currentProblem.sampleTestCases.map((tc) => {
                        const isCurrentCase = tc.id === activeCaseTab;
                        const res = testResults[tc.id];

                        return (
                          <button
                            key={tc.id}
                            onClick={() => setActiveCaseTab(tc.id)}
                            className={`
                              flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all
                              ${isCurrentCase
                                ? 'bg-[#20202E] text-white border border-[#333348]'
                                : 'bg-[#14141C] text-[#8E8EA0] border border-[#22222C] hover:text-white'
                              }
                            `}
                          >
                            {res?.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#636375]" />
                            )}
                            <span>{tc.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Case Details */}
                    {(() => {
                      const activeCase =
                        currentProblem.sampleTestCases.find((tc) => tc.id === activeCaseTab) ||
                        currentProblem.sampleTestCases[0];
                      const res = testResults[activeCase.id];

                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase text-[#8E8EA0] block">Input:</span>
                            <div className="p-2 rounded bg-[#0A0A0E] border border-[#1E1E28] text-white truncate">
                              {activeCase.input}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase text-[#8E8EA0] block">Expected Output:</span>
                            <div className="p-2 rounded bg-[#0A0A0E] border border-[#1E1E28] text-emerald-400">
                              {activeCase.expectedOutput}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase text-[#8E8EA0] block">Your Output:</span>
                            <div
                              className={`p-2 rounded bg-[#0A0A0E] border ${
                                res?.passed
                                  ? 'border-emerald-500/40 text-emerald-300'
                                  : 'border-[#1E1E28] text-[#8E8EA0]'
                              }`}
                            >
                              {res ? res.actualOutput : 'Click "Run Code" to inspect'}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* Console Terminal Output */
                  <div className="font-mono text-xs text-[#A0A0B5] space-y-1 leading-relaxed">
                    {consoleLogs.map((log, index) => (
                      <div
                        key={index}
                        className={
                          log.includes('PASSED') || log.includes('passed')
                            ? 'text-emerald-400'
                            : log.includes('Compiler')
                            ? 'text-primary-300'
                            : 'text-[#A0A0B5]'
                        }
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          3. SUBMISSION CONFIRMATION & GRADING MODAL
      ============================================================ */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => !isSubmitting && setIsSubmitModalOpen(false)}
        title="Submit Coding Assessment"
        description="Ready to evaluate your solutions across all 3 Google algorithmic problems?"
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsSubmitModalOpen(false)}
              disabled={isSubmitting}
            >
              Back to Code
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmSubmit}
              isLoading={isSubmitting}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              {isSubmitting ? 'Evaluating...' : 'Confirm Submission'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-primary-950/30 border border-primary-800/40 space-y-1 text-xs text-primary-200">
            <div className="font-semibold text-primary-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Automated Code Review Suite
            </div>
            <p className="text-[#8E8EA0] leading-relaxed">
              Your solution will be rigorously tested against 20 production test cases, edge cases (empty strings, large integers, cycle conditions), and algorithmic time/space bounds.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-[#0B0B0E] border border-[#1E1E28]">
              <span className="text-[10px] text-[#8E8EA0] block">Problems</span>
              <span className="text-xl font-mono font-bold text-white">3 of 3</span>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0B0E] border border-emerald-900/40">
              <span className="text-[10px] text-[#8E8EA0] block">Sample Cases</span>
              <span className="text-xl font-mono font-bold text-emerald-400">Passed</span>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0B0E] border border-[#1E1E28]">
              <span className="text-[10px] text-[#8E8EA0] block">Target Role</span>
              <span className="text-sm font-mono font-bold text-primary-300">Google SWE</span>
            </div>
          </div>

          {isSubmitting && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-primary-300">{submitStepText}</span>
                <span className="text-white font-bold">{submitProgress}%</span>
              </div>
              <div className="h-2 w-full bg-[#181822] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-emerald-400 transition-all duration-300 rounded-full"
                  style={{ width: `${submitProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CodingWorkspacePage;
