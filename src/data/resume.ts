import { ResumeATSAnalysis, ResumeMetric, AISuggestion } from '../types/resume';

export const MOCK_RESUME_METRICS: ResumeMetric[] = [
  {
    label: 'Keywords',
    value: 91,
    description: 'Matched 42 of 46 Tier-1 industry keywords',
    status: 'excellent',
  },
  {
    label: 'Formatting',
    value: 88,
    description: 'Standard single-column, parseable fonts & sections',
    status: 'good',
  },
  {
    label: 'Experience',
    value: 79,
    description: 'Solid tenure, could use stronger action verbs',
    status: 'needs-attention',
  },
  {
    label: 'Projects',
    value: 94,
    description: 'Exceptional architectural depth & GitHub proof',
    status: 'excellent',
  },
  {
    label: 'Skills',
    value: 86,
    description: 'High coverage for SDE & Frontend specialist roles',
    status: 'good',
  },
  {
    label: 'Achievements',
    value: 72,
    description: 'Missing quantifiable ROI & benchmark percentages',
    status: 'needs-attention',
  },
];

export const MOCK_RESUME_SUGGESTIONS: AISuggestion[] = [
  {
    id: 'sug-1',
    type: 'strength',
    title: 'Strong technical projects',
    description:
      'Your portfolio projects feature distributed architectures, state management, and real production patterns (WebSockets, microservices) that immediately impress engineering managers.',
  },
  {
    id: 'sug-2',
    type: 'warning',
    title: 'Add measurable achievements',
    description:
      'Several bullet points lack quantifiable business metrics. Resumes with exact % improvements (e.g. "reduced latency by 42%") convert 3.1x higher into Tier-1 on-sites.',
    priority: 'High Priority',
    actionKey: 'achievements',
    actionButtonText: 'Generate STAR Metrics with AI',
    scoreBoost: 3,
  },
  {
    id: 'sug-3',
    type: 'warning',
    title: 'Improve experience descriptions',
    description:
      'Passive verbs detected like "Assisted in", "Responsible for". Replace them with active power verbs like "Architected", "Spearheaded", "Optimized".',
    priority: 'Medium Priority',
    actionKey: 'experience',
    actionButtonText: 'Rewrite with Active Verbs',
    scoreBoost: 3,
  },
  {
    id: 'sug-4',
    type: 'warning',
    title: 'Add missing keywords',
    description:
      'Your target roles regularly screen for cloud caching and telemetry tools. Click to inject them into relevant project bullets.',
    priority: 'High Priority',
    actionKey: 'keywords',
    scoreBoost: 2,
  },
];

export const MOCK_RESUME_ANALYSIS: ResumeATSAnalysis = {
  overallScore: 86,
  thresholdScore: 80,
  fileName: 'Akilan_Resume_SDE_2026.pdf',
  targetRole: 'Software Engineer',
  lastScannedText: 'Last scanned 12 mins ago',
  parserCompatibilityRate: 98.4,
  readabilityScore: 9.4,
  metrics: MOCK_RESUME_METRICS,
  suggestions: MOCK_RESUME_SUGGESTIONS,
  keywords: {
    matchRatePercent: 91,
    foundKeywords: [
      'React',
      'TypeScript',
      'Node.js',
      'TailwindCSS',
      'Docker',
      'Next.js',
      'PostgreSQL',
      'REST APIs',
      'Git',
      'CI/CD Pipelines',
      'Jest',
      'State Management',
      'Web Vitals',
      'System Architecture',
    ],
    missingKeywords: [
      'Redis Caching',
      'GraphQL',
      'Distributed Tracing',
      'Kubernetes',
    ],
  },
};
