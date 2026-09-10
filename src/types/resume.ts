/**
 * ATS Resume Analyzer Domain Types
 */

export interface ResumeMetric {
  label: 'Keywords' | 'Formatting' | 'Experience' | 'Projects' | 'Skills' | 'Achievements' | string;
  value: number; // 0 - 100
  description: string;
  status: 'excellent' | 'good' | 'needs-attention';
}

export interface AISuggestion {
  id: string;
  type: 'strength' | 'warning';
  title: string;
  description: string;
  priority?: 'High Priority' | 'Medium Priority' | 'Low Priority';
  actionKey?: 'achievements' | 'experience' | 'keywords' | string;
  actionButtonText?: string;
  scoreBoost?: number;
}

export interface KeywordAnalysis {
  foundKeywords: string[];
  missingKeywords: string[];
  matchRatePercent: number;
}

export interface ResumeATSAnalysis {
  overallScore: number; // e.g. 86
  thresholdScore: number; // e.g. 80
  fileName: string;
  targetRole: string;
  lastScannedText: string;
  parserCompatibilityRate: number;
  readabilityScore: number;
  metrics: ResumeMetric[];
  suggestions: AISuggestion[];
  keywords: KeywordAnalysis;
}
