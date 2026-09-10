import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import AppLayout from '../layouts/AppLayout';
import AssessmentLayout from '../layouts/AssessmentLayout';

// Protection & Guards
import ProtectedRoute from './ProtectedRoute';
import AssessmentLockGuard from '../components/assessment/AssessmentLockGuard';

// Public Pages
import LandingPage from '../pages/landing';
import { FeaturesPage, PricingPage, FAQPage, ContactPage } from '../pages/public';

// Auth Pages
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from '../pages/auth';

// Onboarding
import OnboardingPage from '../pages/onboarding';

// App Pages
import DashboardPage from '../pages/dashboard';
import JourneyPage from '../pages/journey';
import ResumePage from '../pages/resume';
import CompaniesPage from '../pages/companies';
import SoftSkillsPage from '../pages/softSkills';
import MentorPage from '../pages/mentor';
import AnalyticsPage from '../pages/analytics';
import RoadmapPage from '../pages/roadmap';
import ProfilePage from '../pages/profile';
import SettingsPage from '../pages/settings';
import PracticePage, { CodingPracticePage, InterviewPracticePage } from '../pages/practice';

// Assessment Flow Pages
import { AptitudeIntroPage, AptitudeTestPage, AptitudeResultPage } from '../pages/aptitude';
import { CodingIntroPage, CodingWorkspacePage, CodingResultPage } from '../pages/coding';
import { InterviewSetupPage, InterviewSessionPage, InterviewResultPage } from '../pages/interview';
import CodingAssessment from '../pages/coding/CodingAssessment';
import InterviewAssessment from '../pages/interview/InterviewAssessment';

// Interactive Component Library Showcase
import ComponentShowcase from '../pages/showcase/ComponentShowcase';

// Skill Gap & Continuous Reassessment Pages
import SkillGapAnalysisPage from '../pages/skillGaps';
import ReassessmentPage from '../pages/reassessment';
import AssessmentHubPage from '../pages/assessment';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* ==========================================
          1. PUBLIC MARKETING & INFORMATIONAL ROUTES
      ========================================== */}
      <Route path="/" element={<LandingPage />} />

      <Route element={<PublicLayout />}>
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* ==========================================
          2. AUTHENTICATION ROUTES (Public)
      ========================================== */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth" element={<Navigate to="/login" replace />} />
      </Route>

      {/* ==========================================
          3. ONBOARDING
      ========================================== */}
      <Route path="/onboarding" element={<OnboardingPage />} />

      {/* ==========================================
          4. PROTECTED APPLICATION ROUTES (/app/*)
          Guarded by ProtectedRoute: redirects to /login if unauthenticated
      ========================================== */}
      <Route element={<ProtectedRoute />}>
        {/* Core Workbench Shell */}
        <Route element={<AppLayout />}>
          <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/app/dashboard" element={<DashboardPage />} />
          <Route path="/app/journey" element={<JourneyPage />} />
          <Route path="/app/resume" element={<ResumePage />} />
          <Route path="/app/companies" element={<CompaniesPage />} />

          {/* Dedicated Diagnostic Assessments Hub */}
          <Route path="/app/assessment" element={<AssessmentHubPage />} />

          {/* Assessment Gateways with Lock Logic */}
          <Route path="/app/aptitude" element={<AptitudeIntroPage />} />
          <Route path="/app/aptitude/result" element={<AptitudeResultPage />} />

          <Route
            path="/app/coding"
            element={
              <AssessmentLockGuard type="coding">
                <CodingIntroPage />
              </AssessmentLockGuard>
            }
          />
          <Route path="/app/coding/result" element={<CodingResultPage />} />

          <Route
            path="/app/interview"
            element={
              <AssessmentLockGuard type="interview">
                <InterviewSetupPage />
              </AssessmentLockGuard>
            }
          />
          <Route path="/app/interview/setup" element={<Navigate to="/app/interview" replace />} />
          <Route path="/app/interview/result" element={<InterviewResultPage />} />

          {/* Practice Hubs */}
          <Route path="/app/practice" element={<PracticePage />} />
          <Route path="/app/practice/coding" element={<CodingPracticePage />} />
          <Route path="/app/practice/interview" element={<InterviewPracticePage />} />

          {/* Placement OS Modules */}
          <Route path="/app/soft-skills" element={<SoftSkillsPage />} />
          <Route path="/app/mentor" element={<MentorPage />} />
          <Route path="/app/analytics" element={<AnalyticsPage />} />
          <Route path="/app/progress" element={<AnalyticsPage />} />
          <Route path="/app/roadmap" element={<RoadmapPage />} />
          <Route path="/app/skill-gaps" element={<SkillGapAnalysisPage />} />
          <Route path="/app/reassessment" element={<ReassessmentPage />} />
          <Route path="/app/profile" element={<ProfilePage />} />
          <Route path="/app/settings" element={<SettingsPage />} />
        </Route>

        {/* Distraction-Free Proctored Test Environments (No standard sidebar/chrome) */}
        <Route path="/app/aptitude/test" element={<AptitudeTestPage />} />
        <Route
          path="/app/coding/workspace"
          element={
            <AssessmentLockGuard type="coding">
              <CodingWorkspacePage />
            </AssessmentLockGuard>
          }
        />
        <Route
          path="/app/interview/session"
          element={
            <AssessmentLockGuard type="interview">
              <InterviewSessionPage />
            </AssessmentLockGuard>
          }
        />
        <Route element={<AssessmentLayout />}>
          <Route path="/assessment/coding" element={<CodingAssessment />} />
          <Route path="/assessment/interview" element={<InterviewAssessment />} />
        </Route>
      </Route>

      {/* ==========================================
          5. LEGACY REDIRECTS & ALIASES
      ========================================== */}
      <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/journey" element={<Navigate to="/app/journey" replace />} />
      <Route path="/resume" element={<Navigate to="/app/resume" replace />} />
      <Route path="/companies" element={<Navigate to="/app/companies" replace />} />
      <Route path="/coding" element={<Navigate to="/app/coding" replace />} />
      <Route path="/interview" element={<Navigate to="/app/interview" replace />} />
      <Route path="/practice" element={<Navigate to="/app/practice" replace />} />
      <Route path="/practice/coding" element={<Navigate to="/app/practice/coding" replace />} />
      <Route path="/practice/interview" element={<Navigate to="/app/practice/interview" replace />} />
      <Route path="/soft-skills" element={<Navigate to="/app/soft-skills" replace />} />
      <Route path="/mentor" element={<Navigate to="/app/mentor" replace />} />
      <Route path="/analytics" element={<Navigate to="/app/analytics" replace />} />
      <Route path="/roadmap" element={<Navigate to="/app/roadmap" replace />} />
      <Route path="/progress" element={<Navigate to="/app/progress" replace />} />
      <Route path="/assessment" element={<Navigate to="/app/assessment" replace />} />
      <Route path="/skill-gaps" element={<Navigate to="/app/skill-gaps" replace />} />
      <Route path="/reassessment" element={<Navigate to="/app/reassessment" replace />} />
      <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
      <Route path="/settings" element={<Navigate to="/app/settings" replace />} />
      <Route path="/aptitude" element={<Navigate to="/app/aptitude" replace />} />
      <Route path="/aptitude/test" element={<Navigate to="/app/aptitude/test" replace />} />
      <Route path="/coding/workspace" element={<Navigate to="/app/coding/workspace" replace />} />
      <Route path="/interview/session" element={<Navigate to="/app/interview/session" replace />} />

      {/* Component Showcase */}
      <Route path="/showcase" element={<ComponentShowcase />} />

      {/* 404 Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
