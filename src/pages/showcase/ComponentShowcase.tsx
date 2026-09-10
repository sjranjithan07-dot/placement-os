import React, { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Modal,
  Badge,
  Card,
  ProgressBar,
  ProgressRing,
  Tooltip,
  Tabs,
  Dropdown,
  Skeleton,
} from '../../components/ui';

import {
  Navbar,
  Sidebar,
  Breadcrumb,
} from '../../components/navigation';

import {
  ScoreCard,
  StatCard,
  ActivityChart,
  CompanyCard,
  AIInsight,
  JourneyCard,
} from '../../components/dashboard';

import {
  QuestionCard,
  Timer,
  QuestionNavigator,
  AssessmentHeader,
  SubmitModal,
} from '../../components/assessment';

import {
  CodeEditor,
  LanguageSelector,
  TestCases,
  Console,
  SubmissionResult,
} from '../../components/coding';

import {
  CameraPreview,
  InterviewTimer,
  QuestionPanel,
  RecordingIndicator,
  AIAnalysis,
  InterviewScore,
} from '../../components/interview';

import {
  LineChartWrapper,
  BarChartWrapper,
  RadarChartWrapper,
  RadialChartWrapper,
} from '../../components/charts';

import { Sparkles, Terminal, Shield, Play, Layers, Compass, Code2, Video, BarChart3, Check } from 'lucide-react';

export const ComponentShowcase: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [inputText, setInputText] = useState('Rohith Kumar');
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [codeValue, setCodeValue] = useState(`def findMedianSortedArrays(nums1: list[int], nums2: list[int]) -> float:
    # AI Placement Diagnostic Sandbox
    merged = sorted(nums1 + nums2)
    n = len(merged)
    if n % 2 == 1:
        return float(merged[n // 2])
    return (merged[n // 2 - 1] + merged[n // 2]) / 2.0
`);
  const [selectedOption, setSelectedOption] = useState('opt-b');
  const [isFlagged, setIsFlagged] = useState(false);
  const [activeTab, setActiveTab] = useState('tab-1');

  // Chart Mock Data
  const lineChartData = [
    { week: 'W1', score: 62, target: 75 },
    { week: 'W2', score: 68, target: 75 },
    { week: 'W3', score: 74, target: 80 },
    { week: 'W4', score: 81, target: 80 },
    { week: 'W5', score: 86, target: 85 },
    { week: 'W6', score: 92, target: 85 },
  ];

  const barChartData = [
    { topic: 'DSA', solved: 145 },
    { topic: 'System Design', solved: 48 },
    { topic: 'OS & DBMS', solved: 72 },
    { topic: 'Aptitude', solved: 110 },
    { topic: 'Mock Voice', solved: 34 },
  ];

  const radarData = [
    { subject: 'Data Structures', score: 92 },
    { subject: 'System Design', score: 78 },
    { subject: 'Quant & Logic', score: 88 },
    { subject: 'Voice Pitch', score: 85 },
    { subject: 'Resume Impact', score: 94 },
    { subject: 'Core CS (OS/CN)', score: 81 },
  ];

  const radialData = [
    { name: 'Tier-1 Target', value: 88, fill: '#4F46E5' },
    { name: 'MAANG Bar', value: 76, fill: '#7C3AED' },
    { name: 'National Avg', value: 54, fill: '#10B981' },
  ];

  const categoryTabs = [
    { id: 'all', label: 'All Components', count: 32 },
    { id: 'ui', label: 'UI Primitives', count: 12 },
    { id: 'navigation', label: 'Navigation', count: 4 },
    { id: 'dashboard', label: 'Dashboard', count: 6 },
    { id: 'assessment', label: 'Assessment', count: 5 },
    { id: 'coding', label: 'Coding Sandbox', count: 5 },
    { id: 'interview', label: 'AI Interview', count: 6 },
    { id: 'charts', label: 'Charts & Graphs', count: 4 },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 space-y-10 selection:bg-primary-500/30 selection:text-white">
      {/* Header Banner */}
      <div className="border-b border-[#222228] pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
                Design System & Component Library Verification
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Placement OS Component Showcase
            </h1>
            <p className="text-xs text-[#8E8EA0] mt-1">
              Interactive test harness for verifying styling, props, loading/active states, and responsiveness.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(true)}>
              Test Modal Primitive
            </Button>
            <Button variant="primary" size="sm" onClick={() => setIsSubmitModalOpen(true)}>
              Test Assessment Submit
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mt-6">
          <Tabs
            tabs={categoryTabs}
            activeTab={activeCategory}
            onChange={setActiveCategory}
            variant="segmented"
          />
        </div>
      </div>

      {/* SECTION 1: UI PRIMITIVES */}
      {(activeCategory === 'all' || activeCategory === 'ui') && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <Layers className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">1. Core UI Primitives</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Buttons */}
            <Card variant="default" className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Buttons & States</h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm">Primary</Button>
                <Button variant="secondary" size="sm">Secondary</Button>
                <Button variant="outline" size="sm">Outline</Button>
                <Button variant="ghost" size="sm">Ghost</Button>
                <Button variant="danger" size="sm">Danger</Button>
                <Button variant="ai" size="sm" leftIcon={<Sparkles className="w-3.5 h-3.5" />}>AI Action</Button>
                <Button variant="primary" size="sm" isLoading>Loading</Button>
                <Button variant="primary" size="sm" disabled>Disabled</Button>
              </div>
            </Card>

            {/* Badges */}
            <Card variant="default" className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Badges & Indicators</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">Default</Badge>
                <Badge variant="primary" dot>Primary</Badge>
                <Badge variant="ai" pulse icon={<Sparkles className="w-3 h-3 text-primary-300" />}>AI Insight</Badge>
                <Badge variant="success" dot>Success</Badge>
                <Badge variant="warning" dot>Warning</Badge>
                <Badge variant="error" dot>Critical</Badge>
              </div>
            </Card>

            {/* Progress Rings & Bars */}
            <Card variant="default" className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Progress Rings & Bars</h3>
              <div className="flex items-center justify-around">
                <ProgressRing value={88} size={64} variant="primary" label="DSA" />
                <ProgressRing value={94} size={64} variant="success" label="Quant" glow />
                <ProgressRing value={65} size={64} variant="warning" label="Design" />
              </div>
              <ProgressBar value={72} showLabel label="Roadmap Completion" variant="electric" glow />
            </Card>

            {/* Inputs & Select */}
            <Card variant="default" className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Form Inputs</h3>
              <Input
                label="Candidate Full Name"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                helperText="Synced with verified candidate record"
              />
              <Select
                label="Target Tier Domain"
                options={[
                  { value: 'tier1', label: 'Tier-1 High Frequency (Google, Amazon, Microsoft)' },
                  { value: 'fintech', label: 'High-Frequency FinTech (Tower, Graviton, DE Shaw)' },
                  { value: 'unicorns', label: 'Top Tier Unicorns (Razorpay, Swiggy, Cred)' },
                ]}
              />
            </Card>

            {/* Dropdown & Tooltip */}
            <Card variant="default" className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Dropdown & Tooltips</h3>
              <div className="flex items-center gap-4">
                <Dropdown
                  trigger={<Button variant="secondary" size="sm">Workspace Options</Button>}
                  items={[
                    { id: '1', label: 'Reset Diagnostic Benchmarks' },
                    { id: '2', label: 'Download Verified Passport' },
                    { id: '3', label: 'Purge Candidate Cache', danger: true },
                  ]}
                />

                <Tooltip content="Verified AI Readiness Score calculated from 40+ mock metrics">
                  <span className="text-xs text-primary-300 underline cursor-pointer">Hover for Tooltip</span>
                </Tooltip>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-xs text-[#8E8EA0]">Skeleton Loaders</span>
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="rectangular" height={32} />
              </div>
            </Card>

            {/* Tab Styles */}
            <Card variant="default" className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8EA0]">Tabs Variations</h3>
              <Tabs
                tabs={[
                  { id: 'tab-1', label: 'Overview' },
                  { id: 'tab-2', label: 'Diagnostics', count: 4 },
                  { id: 'tab-3', label: 'History' },
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
                variant="pills"
              />
            </Card>
          </div>
        </section>
      )}

      {/* SECTION 2: NAVIGATION */}
      {(activeCategory === 'all' || activeCategory === 'navigation') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <Compass className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">2. Navigation Shell Components</h2>
          </div>

          <div className="space-y-4">
            <Card variant="subtle" className="p-0 overflow-hidden">
              <Navbar
                breadcrumbItems={[
                  { label: 'Intelligence Cockpit', href: '/dashboard' },
                  { label: 'Component Library Visualizer' },
                ]}
              />
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-96 rounded-xl overflow-hidden border border-[#222228]">
                <Sidebar />
              </div>
              <div className="lg:col-span-2 space-y-4">
                <Card variant="default">
                  <h3 className="text-xs font-semibold text-[#8E8EA0] uppercase tracking-wider mb-2">Breadcrumbs</h3>
                  <Breadcrumb
                    items={[
                      { label: 'Placement Engine', href: '/dashboard' },
                      { label: 'Technical Drills', href: '/coding' },
                      { label: 'Dynamic Programming & Graphs' },
                    ]}
                  />
                </Card>
                <Card variant="default">
                  <h3 className="text-xs font-semibold text-[#8E8EA0] uppercase tracking-wider mb-2">Navigation Highlights</h3>
                  <p className="text-xs text-[#8E8EA0] leading-relaxed">
                    The navigation system integrates command bar triggers (⌘K), live AI copilot standby indicators,
                    and clean candidate tier passport summaries without external backend calls.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: DASHBOARD */}
      {(activeCategory === 'all' || activeCategory === 'dashboard') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <BarChart3 className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">3. Dashboard Intelligence Components</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Overall Readiness Index" value="88 / 100" change={14.2} changePeriod="vs initial diagnostic" />
            <StatCard label="ATS Resume Compatibility" value="94%" change={8.5} changePeriod="vs target tier JD" />
            <StatCard label="Mock Interview Score" value="4.8 / 5.0" change={2.1} changePeriod="top 6 percentile" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ScoreCard score={88} percentile={94} />
            <ActivityChart currentStreak={18} totalSubmissions={312} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CompanyCard
              name="Google"
              role="Software Engineer (L3/L4)"
              fitScore={91}
              ctcRange="₹36 - 48 LPA"
              keyTopics={['Graphs & Shortest Path', 'Dynamic Programming', 'Concurrency', 'System Architecture']}
            />
            <AIInsight
              title="Graph Traversal Pacing Bottleneck"
              description="Your BFS/DFS solution latency is 22% higher than Tier-1 candidates. Practicing bidirectional BFS can elevate your score."
              type="improvement"
              metricImpact="+9% Target Probability"
              actionLabel="Practice Bidirectional BFS"
            />
            <JourneyCard
              stepNumber={3}
              title="System Design & Concurrency"
              category="Milestone 3"
              duration="4 Days Remaining"
              status="current"
              score={82}
            />
          </div>
        </section>
      )}

      {/* SECTION 4: ASSESSMENT */}
      {(activeCategory === 'all' || activeCategory === 'assessment') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <Shield className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">4. Assessment Engine Components</h2>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#222228]">
            <AssessmentHeader
              title="Google Placement Diagnostic Assessment"
              category="Section 2: Algorithmic Complexity & Logic"
              totalTimeSeconds={1200}
              onSubmitClick={() => setIsSubmitModalOpen(true)}
              progressPercentage={60}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <QuestionCard
                questionNumber={4}
                totalQuestions={15}
                title="What is the amortized time complexity of inserting N items into a dynamically resized vector?"
                description="Consider an initial capacity of 1 with a 2x doubling strategy when capacity is exceeded."
                codeSnippet={`std::vector<int> vec;
for(int i = 0; i < N; ++i) {
    vec.push_back(i); // Amortized cost?
}`}
                difficulty="Medium"
                category="Algorithms & Data Structures"
                options={[
                  { id: 'opt-a', text: 'O(N^2) worst-case due to frequent reallocation' },
                  { id: 'opt-b', text: 'O(1) amortized per operation, O(N) total across all insertions' },
                  { id: 'opt-c', text: 'O(log N) amortized per operation' },
                  { id: 'opt-d', text: 'O(N log N) total' },
                ]}
                selectedOptionId={selectedOption}
                onSelectOption={setSelectedOption}
                isFlagged={isFlagged}
                onToggleFlag={() => setIsFlagged(!isFlagged)}
              />
            </div>

            <div>
              <QuestionNavigator
                questions={[
                  { id: '1', number: 1, status: 'answered' },
                  { id: '2', number: 2, status: 'answered' },
                  { id: '3', number: 3, status: 'answered' },
                  { id: '4', number: 4, status: 'current' },
                  { id: '5', number: 5, status: 'flagged' },
                  { id: '6', number: 6, status: 'unvisited' },
                  { id: '7', number: 7, status: 'unvisited' },
                  { id: '8', number: 8, status: 'unvisited' },
                  { id: '9', number: 9, status: 'unvisited' },
                  { id: '10', number: 10, status: 'unvisited' },
                ]}
                currentQuestionNumber={4}
                onSelectQuestion={(num) => console.log('Selected question:', num)}
              />
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: CODING SANDBOX */}
      {(activeCategory === 'all' || activeCategory === 'coding') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <Code2 className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">5. Coding Sandbox Components (Monaco Editor)</h2>
          </div>

          <div className="flex items-center justify-between">
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
            />

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="xs">Run Tests</Button>
              <Button variant="primary" size="xs" leftIcon={<Play className="w-3 h-3" />}>Submit Solution</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <CodeEditor
                value={codeValue}
                onChange={(val) => setCodeValue(val || '')}
                language={selectedLanguage}
                height="320px"
              />
              <Console
                logs={[
                  '[Sandbox Compiler] Compiled successfully in 12ms',
                  'Test 1 Input: nums1 = [1,3], nums2 = [2] -> Output: 2.0 (Passed)',
                  'Test 2 Input: nums1 = [1,2], nums2 = [3,4] -> Output: 2.5 (Passed)',
                ]}
                runtimeMs={18}
                memoryKb={14280}
              />
            </div>

            <div className="space-y-4">
              <SubmissionResult
                status="Accepted"
                passedCount={48}
                totalCount={48}
                runtimeMs={22}
                memoryMb={15.2}
                beatsPercent={93.8}
              />

              <TestCases
                testCases={[
                  { id: 'tc-1', label: 'Case 1', input: 'nums1 = [1,3], nums2 = [2]', expectedOutput: '2.0', actualOutput: '2.0', passed: true },
                  { id: 'tc-2', label: 'Case 2', input: 'nums1 = [1,2], nums2 = [3,4]', expectedOutput: '2.5', actualOutput: '2.5', passed: true },
                  { id: 'tc-3', label: 'Case 3 (Edge)', input: 'nums1 = [0,0], nums2 = [0,0]', expectedOutput: '0.0', actualOutput: '0.0', passed: true },
                ]}
              />
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: INTERVIEW */}
      {(activeCategory === 'all' || activeCategory === 'interview') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <Video className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">6. AI Mock Interview Components</h2>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <RecordingIndicator isRecording={true} audioLevel={75} />
            <span className="text-xs text-[#8E8EA0]">Simulated AI Behavioral & Technical Assessment Feed</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <CameraPreview candidateName="Rohith Kumar (Candidate Feed)" isAiScanning={true} />
              <QuestionPanel
                questionNumber={2}
                totalQuestions={5}
                questionText="Tell me about a time when you experienced an unexpected service outage in production. How did you isolate root cause and communicate with stakeholders?"
                category="Behavioral (STAR Method)"
                targetCompetencies={['Crisis Management', 'Technical RCA', 'Stakeholder Communication', 'Blameless Post-Mortem']}
              />
            </div>

            <div className="space-y-4">
              <InterviewTimer recommendedSeconds={120} />
              <AIAnalysis fillerWordCount={2} />
              <InterviewScore overallScore={91} recommendation="Strong Hire" />
            </div>
          </div>
        </section>
      )}

      {/* SECTION 7: CHARTS */}
      {(activeCategory === 'all' || activeCategory === 'charts') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1C1C24] pb-2">
            <BarChart3 className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">7. Recharts Visualizations & Wrappers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Line Chart */}
            <Card variant="default" className="space-y-2">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Readiness Trajectory (Line)</h3>
              <LineChartWrapper
                data={lineChartData}
                xAxisKey="week"
                series={[
                  { dataKey: 'score', name: 'Candidate Score', color: '#6366F1' },
                  { dataKey: 'target', name: 'Target Tier Threshold', color: '#10B981' },
                ]}
                showLegend
              />
            </Card>

            {/* Bar Chart */}
            <Card variant="default" className="space-y-2">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Problems Solved by Category (Bar)</h3>
              <BarChartWrapper
                data={barChartData}
                xAxisKey="topic"
                series={[{ dataKey: 'solved', name: 'Problems Completed', color: '#7C3AED' }]}
                showLegend
              />
            </Card>

            {/* Radar Chart */}
            <Card variant="default" className="space-y-2">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Candidate Competency Matrix (Radar)</h3>
              <RadarChartWrapper data={radarData} color="#4F46E5" />
            </Card>

            {/* Radial Bar Chart */}
            <Card variant="default" className="space-y-2">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Placement Benchmark Bands (Radial)</h3>
              <RadialChartWrapper data={radialData} />
            </Card>
          </div>
        </section>
      )}

      {/* Modals Testing */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Diagnostic Re-Evaluation Protocol"
        description="Verify changes to candidate preparation profile."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>Save Benchmark</Button>
          </>
        }
      >
        <div className="space-y-3 text-xs text-[#8E8EA0]">
          <p>
            Your current baseline evaluates you against Tier-1 Product Companies (CTC: ₹24L - ₹45L).
            Adjusting this benchmark updates all interview question weights and mock coding difficulty thresholds.
          </p>
          <div className="p-3 rounded-lg bg-[#0B0B0D] border border-[#222228] text-white">
            <span className="text-emerald-400 font-semibold">Active Benchmark:</span> Tier-1 Product Engineering
          </div>
        </div>
      </Modal>

      <SubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirmSubmit={() => {
          alert('Assessment submitted successfully!');
          setIsSubmitModalOpen(false);
        }}
        answeredCount={12}
        unansweredCount={3}
        flaggedCount={2}
        totalQuestions={15}
      />
    </div>
  );
};

export default ComponentShowcase;
