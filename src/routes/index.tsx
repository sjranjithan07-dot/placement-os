import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts (lazy loaded to prevent blocking initial landing/auth load)
const PublicLayout = lazy(() => import('../layouts/PublicLayout'));
const AuthLayout = lazy(() => import('../layouts/AuthLayout'));
const AppLayout = lazy(() => import('../layouts/AppLayout'));
const AssessmentLayout = lazy(() => import('../layouts/AssessmentLayout'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout'));

// Protection & Guards
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';
import AdminRoute from './AdminRoute';
import AssessmentLockGuard from '../components/assessment/AssessmentLockGuard';

const named = <T extends Record<string, React.ComponentType>>(load: () => Promise<T>, key: keyof T) => lazy(async () => ({ default: (await load())[key] }));

const LandingPage = lazy(() => import('../pages/landing'));
const FeaturesPage = named(() => import('../pages/public'), 'FeaturesPage');
const FAQPage = named(() => import('../pages/public'), 'FAQPage');
const ContactPage = named(() => import('../pages/public'), 'ContactPage');
const LoginPage = named(() => import('../pages/auth'), 'LoginPage');
const RegisterPage = named(() => import('../pages/auth'), 'RegisterPage');
const ForgotPasswordPage = named(() => import('../pages/auth'), 'ForgotPasswordPage');
const ResetPasswordPage = named(() => import('../pages/auth'), 'ResetPasswordPage');
const GoogleCallbackPage = named(() => import('../pages/auth'), 'GoogleCallbackPage');
const AdminLoginPage = lazy(() => import('../pages/auth/AdminLoginPage'));
const NotFoundPage = lazy(() => import('../pages/error/NotFoundPage'));
const OnboardingPage = lazy(() => import('../pages/onboarding'));
const DashboardPage = lazy(() => import('../pages/dashboard/index'));
const JourneyPage = lazy(() => import('../pages/journey'));
const ResumePage = lazy(() => import('../pages/resume'));
const PlacementDrivesPage = lazy(() => import('../pages/drives'));
const CompaniesPage = lazy(() => import('../pages/companies'));
const CompanyJourneyPage = lazy(() => import('../pages/companyJourney'));
const SoftSkillsPage = lazy(() => import('../pages/softSkills'));
const MentorPage = lazy(() => import('../pages/mentor'));
const AnalyticsPage = lazy(() => import('../pages/analytics'));
const RoadmapPage = lazy(() => import('../pages/roadmap'));
const ProfilePage = lazy(() => import('../pages/profile'));
const SettingsPage = lazy(() => import('../pages/settings'));
const PracticePage = lazy(() => import('../pages/practice'));
const CodingPracticePage = lazy(() => import('../pages/practice/CodingPracticePage'));
const InterviewPracticePage = lazy(() => import('../pages/practice/InterviewPracticePage'));
const AptitudeIntroPage = named(() => import('../pages/aptitude'), 'AptitudeIntroPage');
const AptitudeTestPage = named(() => import('../pages/aptitude'), 'AptitudeTestPage');
const AptitudeResultPage = named(() => import('../pages/aptitude'), 'AptitudeResultPage');
const CodingIntroPage = named(() => import('../pages/coding'), 'CodingIntroPage');
const CodingWorkspacePage = named(() => import('../pages/coding'), 'CodingWorkspacePage');
const CodingResultPage = named(() => import('../pages/coding'), 'CodingResultPage');
const InterviewSetupPage = named(() => import('../pages/interview'), 'InterviewSetupPage');
const InterviewSessionPage = named(() => import('../pages/interview'), 'InterviewSessionPage');
const InterviewResultPage = named(() => import('../pages/interview'), 'InterviewResultPage');
const CodingAssessment = lazy(() => import('../pages/coding/CodingAssessment'));
const InterviewAssessment = lazy(() => import('../pages/interview/InterviewAssessment'));
const ComponentShowcase = lazy(() => import('../pages/showcase/ComponentShowcase'));
const SkillGapAnalysisPage = lazy(() => import('../pages/skillGaps'));
const CodeIntelligencePage = lazy(() => import('../pages/codeIntelligence'));
const ReassessmentPage = lazy(() => import('../pages/reassessment'));
const AssessmentHubPage = lazy(() => import('../pages/assessment'));
const LiveAptitudeRoundPage = lazy(() => import('../pages/assessment/LiveAptitudeRoundPage'));
const LiveInterviewRoundPage = lazy(() => import('../pages/assessment/LiveInterviewRoundPage'));
const NotificationsPage = lazy(() => import('../pages/notifications'));
const SuggestionBoxPage = lazy(() => import('../pages/suggestions'));
const AdminPage = lazy(() => import('../pages/admin'));
const DemoApp = lazy(() => import('../demo/App'));
const PageLoader = () => <main className="min-h-screen bg-[#0A0A0F] grid place-items-center text-sm text-[#BDBDD0]" role="status">Loading PlacementOS…</main>;

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}><Routes>
      {/* ==========================================
          1. PUBLIC MARKETING & INFORMATIONAL ROUTES
      ========================================== */}
      <Route path="/" element={<LandingPage />} />

      <Route element={<PublicLayout />}>
        <Route path="/pricing" element={<Navigate to="/" replace />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* ==========================================
          2. AUTHENTICATION ROUTES (Public — guests only)
      ========================================== */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />
        </Route>
      </Route>
      <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
      <Route path="/auth/callback" element={<GoogleCallbackPage />} />

      {/* ==========================================
          2B. DEDICATED STEALTH STAFF / ADMIN GATEWAY
          Hidden from regular students
      ========================================== */}
      <Route path="/staff-portal" element={<AdminLoginPage />} />
      <Route path="/admin/auth" element={<AdminLoginPage />} />
      <Route path="/admin-gateway" element={<AdminLoginPage />} />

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
          <Route path="/app/drives" element={<PlacementDrivesPage />} />
          <Route path="/app/resume" element={<ResumePage />} />
          <Route path="/app/companies" element={<CompaniesPage />} />
          <Route path="/app/companies/:companyId/journey" element={<CompanyJourneyPage />} />

          {/* Dedicated Diagnostic Assessments Hub */}
          <Route path="/app/assessment" element={<AssessmentHubPage />} />
          <Route path="/app/company-round/:companyId/:roleId/:roundId" element={<LiveAptitudeRoundPage />} />
          <Route path="/app/company-interview/:companyId/:roleId/:roundId" element={<LiveInterviewRoundPage />} />
          <Route path="/app/notifications" element={<NotificationsPage />} />
          <Route path="/app/suggestions" element={<SuggestionBoxPage />} />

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
          <Route path="/app/code-intelligence" element={<CodeIntelligencePage />} />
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
          element={<Navigate to="/app/interview" replace />}
        />
        <Route element={<AssessmentLayout />}>
          <Route path="/assessment/coding" element={<CodingAssessment />} />
          <Route path="/assessment/interview" element={<InterviewAssessment />} />
        </Route>
      </Route>

      {/* ==========================================
          5. DEDICATED PLATFORM ADMIN PORTAL
          Completely isolated layout & code for Admin
      ========================================== */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/app/admin" replace />} />
          <Route path="/app/admin" element={<AdminPage />} />
        </Route>
      </Route>

      {/* ==========================================
          6. LEGACY REDIRECTS & ALIASES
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

      {/* New Demo Experience */}
      <Route path="/demo/*" element={<DemoApp />} />
      <Route path="/demo" element={<DemoApp />} />

      {/* Component Showcase */}
      <Route path="/showcase" element={<ComponentShowcase />} />

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes></Suspense>
  );
};

export default AppRoutes;
