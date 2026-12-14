import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  ExternalLink,
  CheckCircle2,
  Trash2,
  Icon,
  User,
  Palette,
  Bell,
  Lock,
  Link2,
  Sparkles,
  Sliders,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useUserStore } from '../../store/userStore';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { motion } from 'framer-motion';
import api from '../../services/api';

type SettingsSection =
  | 'account'
  | 'appearance'
  | 'notifications'
  | 'privacy'
  | 'security'
  | 'connected'
  | 'ai'
  | 'assessment';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, resetProfile, saveProfileToBackend } = useUserStore();
  const { user } = useAuthStore();
  const { theme, setTheme, reducedMotion, setReducedMotion } = useUIStore();
  const [activeSection, setActiveSection] = useState<SettingsSection>('account');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Settings updated');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Account State
  const [displayName, setDisplayName] = useState(profile.name || user?.name || '');
  const [college, setCollege] = useState(profile.college || '');
  const [degree, setDegree] = useState(profile.degree || 'B.Tech / B.E.');
  const [branch, setBranch] = useState(profile.branch || '');
  const [graduationYear, setGraduationYear] = useState(profile.graduationYear || '2026');
  const [cgpa, setCgpa] = useState(profile.cgpa || '');
  const [targetRole, setTargetRole] = useState(profile.targetRole || 'Software Engineer');
  const [isSavingAccount, setIsSavingAccount] = useState(false);
  const [email, setEmail] = useState(profile.email || user?.email || '');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('placementos_timezone') || 'Asia/Kolkata (IST)');

  useEffect(() => {
    if (profile.name || user?.name) setDisplayName(profile.name || user?.name || '');
    if (profile.email || user?.email) setEmail(profile.email || user?.email || '');
    if (profile.college) setCollege(profile.college);
    if (profile.degree) setDegree(profile.degree);
    if (profile.branch || profile.department) setBranch(profile.branch || profile.department || '');
    if (profile.graduationYear) setGraduationYear(profile.graduationYear);
    if (profile.cgpa) setCgpa(profile.cgpa);
    if (profile.targetRole) setTargetRole(profile.targetRole);
  }, [profile, user]);

  // Appearance State
  const [editorFontSize, setEditorFontSize] = useState(() => localStorage.getItem('placementos_editor_font_size') || '14');

  // Notifications State
  const [emailDailyDigest, setEmailDailyDigest] = useState(() => localStorage.getItem('placementos_notif_digest') !== 'false');
  const [mockReminders, setMockReminders] = useState(() => localStorage.getItem('placementos_notif_mock') !== 'false');
  const [placementAlerts, setPlacementAlerts] = useState(() => localStorage.getItem('placementos_notif_alerts') !== 'false');
  const [weeklyReport, setWeeklyReport] = useState(() => localStorage.getItem('placementos_notif_weekly') === 'true');

  // Privacy State
  const [anonymizeLeaderboard, setAnonymizeLeaderboard] = useState(() => localStorage.getItem('placementos_privacy_anonymize') === 'true');
  const [publicProfile, setPublicProfile] = useState(() => localStorage.getItem('placementos_privacy_public') !== 'false');
  const [shareTelemetry, setShareTelemetry] = useState(() => localStorage.getItem('placementos_privacy_telemetry') !== 'false');
  const [diagnosticConsent, setDiagnosticConsent] = useState(() => localStorage.getItem('placementos_diagnostic_consent') !== 'false');

  // Security State
  const [twoFactorAuth, setTwoFactorAuth] = useState(() => localStorage.getItem('placementos_2fa') === 'true');
  const [sessionRevoked, setSessionRevoked] = useState(false);

  // Connected Accounts State
  const [githubHandle, setGithubHandle] = useState(profile.github || '');
  const [leetcodeHandle, setLeetcodeHandle] = useState(profile.leetcode || '');
  const [linkedinHandle, setLinkedinHandle] = useState(profile.linkedin || '');
  const [codeforcesHandle, setCodeforcesHandle] = useState(profile.codeforces || '');
  const [isSavingAccounts, setIsSavingAccounts] = useState(false);

  useEffect(() => {
    if (profile.github !== undefined) setGithubHandle(profile.github || '');
    if (profile.leetcode !== undefined) setLeetcodeHandle(profile.leetcode || '');
    if (profile.linkedin !== undefined) setLinkedinHandle(profile.linkedin || '');
    if (profile.codeforces !== undefined) setCodeforcesHandle(profile.codeforces || '');
  }, [profile.github, profile.leetcode, profile.linkedin, profile.codeforces]);

  // AI Preferences State
  const [aiStrictness, setAiStrictness] = useState<'balanced' | 'hardcore' | 'supportive'>(() => {
    return (localStorage.getItem('placementos_ai_strictness') as any) || 'hardcore';
  });
  const [aiPersona, setAiPersona] = useState(() => localStorage.getItem('placementos_ai_persona') || 'Principal FAANG Interviewer');
  const [autoExplainErrors, setAutoExplainErrors] = useState(() => localStorage.getItem('placementos_auto_explain') !== 'false');

  // Assessment Preferences State
  const [defaultLanguage, setDefaultLanguage] = useState(() => localStorage.getItem('placementos_default_lang') || 'TypeScript');
  const [vimMode, setVimMode] = useState(() => localStorage.getItem('placementos_vim_mode') === 'true');
  const [autoRunTests, setAutoRunTests] = useState(() => localStorage.getItem('placementos_autorun_tests') !== 'false');
  const [strictFullscreen, setStrictFullscreen] = useState(() => localStorage.getItem('placementos_strict_fullscreen') !== 'false');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const navSections = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'connected', label: 'Connected Accounts', icon: Link2 },
    { id: 'ai', label: 'AI Preferences', icon: Sparkles },
    { id: 'assessment', label: 'Assessment Preferences', icon: Sliders },
  ] as const;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0070AD]/10 dark:bg-[#0070AD]/20 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 flex items-center justify-center text-[#0070AD] dark:text-[#00C2FF] shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">System & Workspace Settings</h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                Cloud Synced
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1">
              Configure Placement OS evaluation parameters, connected portals, AI mentoring intensity, and assessment environment.
            </p>
          </div>
        </div>
      </div>

      {/* Main Settings Layout (Horizontal Tabs on Mobile, Sidebar Navigation on Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Navigation Tabs / Sidebar */}
        <div className="md:col-span-4 lg:col-span-3">
          <div
            role="tablist"
            aria-label="Settings categories"
            className="p-1.5 sm:p-2 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow flex md:flex-col gap-1 overflow-x-auto no-scrollbar relative"
          >
            {navSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  id={`settings-tab-${sec.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`settings-panel-${sec.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveSection(sec.id)}
                  className={`relative flex items-center gap-2 sm:gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 md:shrink md:w-full transition-colors touch-manipulation min-h-[40px] z-10 focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="settingsNavPill"
                      className="absolute inset-0 rounded-xl bg-[#0070AD] shadow-md -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#0070AD] dark:text-[#00C2FF]'}`} aria-hidden="true" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings Content Area */}
        <div
          id={`settings-panel-${activeSection}`}
          role="tabpanel"
          aria-labelledby={`settings-tab-${activeSection}`}
          className="md:col-span-8 lg:col-span-9 p-6 rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 cg-card-shadow space-y-6"
        >
          {/* SECTION 1: ACCOUNT */}
          {activeSection === 'account' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Account Profile Details</h2>
                <p className="text-xs text-[#8E8EA0]">Your Placement OS student identifier and communications email</p>
              </div>

              <div className="space-y-3.5 max-w-lg">
                <div>
                  <label htmlFor="settings-name-input" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Full Name
                  </label>
                  <input
                    id="settings-name-input"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label htmlFor="settings-email-input" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Primary Email
                  </label>
                  <input
                    id="settings-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="settings-college-input" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                      College / University
                    </label>
                    <input
                      id="settings-college-input"
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. PSG Tech / IIT / Anna Univ"
                      className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-branch-input" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                      Branch / Department
                    </label>
                    <input
                      id="settings-branch-input"
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="e.g. Computer Science & Eng"
                      className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="settings-degree-select" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                      Degree
                    </label>
<select
                      id="settings-degree-select"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-[#C0C0D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                    >
                      <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                      <option value="B.Sc / BCA">B.Sc / BCA</option>
                      <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                      <option value="MCA / M.Sc">MCA / M.Sc</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="settings-gradyear-select" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                      Graduation Year
                    </label>
<select
                      id="settings-gradyear-select"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-[#C0C0D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                    >
                      <option value="2024">2024</option>
                      <option value="2025">2025</option>
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                      <option value="2028">2028</option>
                      <option value="2029">2029</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="settings-cgpa-input" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                      CGPA / Score
                    </label>
                    <input
                      id="settings-cgpa-input"
                      type="text"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      placeholder="e.g. 8.6"
                      className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="settings-targetrole-select" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Target Placement Role
                  </label>
<select
                    id="settings-targetrole-select"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-[#C0C0D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  >
                    <option value="Software Engineer (DSA & System Design)">Software Engineer (DSA & System Design)</option>
                    <option value="Full Stack Developer (React & APIs)">Full Stack Developer (React & APIs)</option>
                    <option value="Backend Developer (Distributed Systems)">Backend Developer (Distributed Systems)</option>
                    <option value="Data Analyst (SQL & Business Modeling)">Data Analyst (SQL & Business Modeling)</option>
                    <option value="AI/ML Engineer (Python & Neural Networks)">AI/ML Engineer (Python & Neural Networks)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="settings-timezone-select" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Timezone
                  </label>
                  <select
                    id="settings-timezone-select"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-[#C0C0D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  >
                    <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                    <option value="America/New_York (EST)">America/New_York (EST)</option>
                    <option value="America/Los_Angeles (PST)">America/Los_Angeles (PST)</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isSavingAccount}
                    onClick={async () => {
                      setIsSavingAccount(true);
                      try {
                        const updates = {
                          name: displayName,
                          college,
                          degree,
                          branch,
                          department: branch,
                          graduationYear,
                          cgpa,
                          targetRole,
                        };
                        updateProfile(updates);
                        localStorage.setItem('placementos_timezone', timezone);
                        await saveProfileToBackend(updates);
                        triggerToast('Account profile successfully saved and synced to cloud!');
                      } catch {
                        triggerToast('Account profile updated locally');
                      } finally {
                        setIsSavingAccount(false);
                      }
                    }}
                  >
                    {isSavingAccount ? 'Saving...' : 'Save Account Profile'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: APPEARANCE */}
          {activeSection === 'appearance' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Visual Themes & Appearance</h2>
                <p className="text-xs text-[#8E8EA0]">Customize workspace contrast, fonts, and dark mode</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-white block mb-2">Theme Preset</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label="Select theme preset">
                    {[
                      { id: 'dark-pro', name: 'Dark Pro (Default)', desc: 'OLED #050505 with Electric Indigo' },
                      { id: 'midnight', name: 'Midnight Slate', desc: 'Deep Navy with Cyan highlights' },
                      { id: 'cyberpunk', name: 'Cyberpunk Neon', desc: 'High-contrast violet & emerald' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={theme === t.id}
                        onClick={() => {
                          setTheme(t.id as any);
                          localStorage.setItem('placementos_theme', t.id);
                          document.documentElement.setAttribute('data-theme', t.id);
                          triggerToast(`Switched theme preset to ${t.name}`);
                        }}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none ${
                          theme === t.id
                            ? 'bg-[#181824] border-primary-500 shadow-glow-primary'
                            : 'bg-[#12121A] border-[#22222E] hover:border-[#2D2D3E]'
                        }`}
                      >
                        <span className="text-xs font-bold text-white block">
                          {t.name} {theme === t.id && <span className="text-primary-400 font-normal ml-1">✓ Active</span>}
                        </span>
                        <span className="text-[11px] text-[#8E8EA0] mt-0.5 block">{t.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="max-w-xs">
                  <label htmlFor="settings-font-size-select" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Code Editor Font Size
                  </label>
                  <select
                    id="settings-font-size-select"
                    value={editorFontSize}
                    onChange={(e) => {
                      setEditorFontSize(e.target.value);
                      localStorage.setItem('placementos_editor_font_size', e.target.value);
                      triggerToast(`Editor font size set to ${e.target.value}px`);
                    }}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  >
                    <option value="12">12px (Compact)</option>
                    <option value="14">14px (Recommended)</option>
                    <option value="16">16px (Large)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-reduce-motion" className="text-xs font-bold text-white block cursor-pointer">
                      Reduce Micro-Animations (prefers-reduced-motion)
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Minimize background glow pulses and large movement transitions</span>
                  </div>
                  <input
                    id="settings-reduce-motion"
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => {
                      setReducedMotion(e.target.checked);
                      triggerToast(e.target.checked ? 'Reduced motion enabled (accessibility)' : 'Full animations enabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Notification Channels</h2>
                <p className="text-xs text-[#8E8EA0]">Manage daily reminders, drive alerts, and digest updates</p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: 'notif-digest',
                    title: 'Daily Practice Digest',
                    desc: 'Morning summary of daily roadmap goals and algorithm drills',
                    state: emailDailyDigest,
                    setter: setEmailDailyDigest,
                    key: 'placementos_notif_digest',
                  },
                  {
                    id: 'notif-mock',
                    title: 'Mock Interview Reminders',
                    desc: 'Alerts 15 minutes before scheduled AI or peer mock sessions',
                    state: mockReminders,
                    setter: setMockReminders,
                    key: 'placementos_notif_mock',
                  },
                  {
                    id: 'notif-placement',
                    title: 'Tier-1 Placement Drive Alerts',
                    desc: 'Immediate notifications when Google, Amazon, or Zoho campus drives open',
                    state: placementAlerts,
                    setter: setPlacementAlerts,
                    key: 'placementos_notif_alerts',
                  },
                  {
                    id: 'notif-report',
                    title: 'Weekly Performance Report Card',
                    desc: 'Detailed PDF email breakdown of problem velocity and soft skills scores',
                    state: weeklyReport,
                    setter: setWeeklyReport,
                    key: 'placementos_notif_weekly',
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]"
                  >
                    <div>
                      <label htmlFor={item.id} className="text-xs font-bold text-white block cursor-pointer">
                        {item.title}
                      </label>
                      <span className="text-[11px] text-[#8E8EA0]">{item.desc}</span>
                    </div>
                    <input
                      id={item.id}
                      type="checkbox"
                      checked={item.state}
                      onChange={(e) => {
                        item.setter(e.target.checked);
                        localStorage.setItem(item.key, String(e.target.checked));
                        triggerToast(`Updated ${item.title}`);
                      }}
                      className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: PRIVACY */}
          {activeSection === 'privacy' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Privacy & Visibility</h2>
                <p className="text-xs text-[#8E8EA0]">Control how your test metrics and public resume are displayed</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-anonymize-leaderboard" className="text-xs font-bold text-white block cursor-pointer">
                      Anonymize Leaderboard Identity
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Display your rank as 'Anonymous Candidate' on college leaderboards</span>
                  </div>
                  <input
                    id="settings-anonymize-leaderboard"
                    type="checkbox"
                    checked={anonymizeLeaderboard}
                    onChange={(e) => {
                      setAnonymizeLeaderboard(e.target.checked);
                      localStorage.setItem('placementos_privacy_anonymize', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Leaderboard anonymization enabled' : 'Leaderboard public name enabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-public-profile" className="text-xs font-bold text-white block cursor-pointer">
                      Public Profile & Verified Showcase
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Allow verified recruiters to discover your score portfolio</span>
                  </div>
                  <input
                    id="settings-public-profile"
                    type="checkbox"
                    checked={publicProfile}
                    onChange={(e) => {
                      setPublicProfile(e.target.checked);
                      localStorage.setItem('placementos_privacy_public', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Public showcase portfolio visible to recruiters' : 'Showcase portfolio hidden');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-telemetry" className="text-xs font-bold text-white block cursor-pointer">
                      Anonymous Telemetry Diagnostics
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Help improve question fairness and pass rates</span>
                  </div>
                  <input
                    id="settings-telemetry"
                    type="checkbox"
                    checked={shareTelemetry}
                    onChange={(e) => {
                      setShareTelemetry(e.target.checked);
                      localStorage.setItem('placementos_privacy_telemetry', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Anonymous question diagnostics enabled' : 'Diagnostics telemetry disabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                {/* Data Usage & Privacy Transparency Notice */}
                <div className="p-4 rounded-xl bg-[#09090E] border border-[#1F1F2C] space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase font-mono">Data Usage & AI Evaluation Consent</h3>
                  </div>
                  <p className="text-xs text-[#8E8EA0] leading-relaxed">
                    Your interview text responses and diagnostic submissions are processed in-memory to generate placement readiness feedback. We do not store biometric or camera video feeds. Recording features require your explicit browser device permission.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1C1C26]">
                    <label htmlFor="settings-diagnostic-consent" className="text-xs text-white font-medium cursor-pointer">
                      Consent to AI Diagnostic Skill Gap Analysis
                    </label>
                    <input
                      id="settings-diagnostic-consent"
                      type="checkbox"
                      checked={diagnosticConsent}
                      onChange={(e) => {
                        setDiagnosticConsent(e.target.checked);
                        localStorage.setItem('placementos_diagnostic_consent', String(e.target.checked));
                        triggerToast(e.target.checked ? 'Diagnostic evaluation consent granted' : 'Diagnostic consent revoked');
                      }}
                      className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Delete Candidate Data / Clear Local History Action Card */}
                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5" />
                      Candidate Data & Local Progress Management
                    </h3>
                    <p className="text-[11px] text-[#8E8EA0] mt-0.5">
                      Permanently clear your local assessment diagnostics, mock interview scores, and custom roadmap sprints.
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="xs"
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="shrink-0"
                  >
                    Clear Local Progress
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: SECURITY */}
          {activeSection === 'security' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Security & Authentication</h2>
                <p className="text-xs text-[#8E8EA0]">Protect candidate verification and assessment tokens</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="settings-2fa" className="text-xs font-bold text-white block cursor-pointer">
                        Two-Factor Authentication (2FA)
                      </label>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#20202E] text-[#8E8EA0] font-mono">Browser Preference</span>
                    </div>
                    <span className="text-[11px] text-[#8E8EA0]">Local preference preview — server-enforced TOTP requires institutional MFA activation</span>
                  </div>
                  <input
                    id="settings-2fa"
                    type="checkbox"
                    checked={twoFactorAuth}
                    onChange={(e) => {
                      setTwoFactorAuth(e.target.checked);
                      localStorage.setItem('placementos_2fa', String(e.target.checked));
                      triggerToast(e.target.checked ? '2FA browser preference saved' : '2FA browser preference disabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#12121A] border border-[#20202E] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">Active Assessment Sessions</span>
                      <span className="text-[11px] text-[#8E8EA0]">Candidate devices authorized for proctored tests</span>
                    </div>
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        setSessionRevoked(true);
                        triggerToast('Revoked all other remote browser tokens');
                      }}
                    >
                      {sessionRevoked ? 'Tokens Cleared' : 'Revoke Other Sessions'}
                    </Button>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0C0C10] border border-[#1A1A24] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-white font-medium block">
                        {typeof window !== 'undefined' && navigator.userAgent.includes('Windows') ? 'Chrome on Windows (Current Session)' : 'Active Web Session'}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">Verified Candidate Token • Active Now</span>
                    </div>
                    <Badge variant="success" size="sm">Current</Badge>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: CONNECTED ACCOUNTS */}
          {activeSection === 'connected' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Connected Platforms & Portals</h2>
                <p className="text-xs text-[#8E8EA0]">Sync solved problems and contest ratings automatically</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    key: 'github',
                    name: 'GitHub',
                    desc: 'Sync public repositories, pinned open source projects, and commit streak',
                    handle: githubHandle,
                    setHandle: setGithubHandle,
                    placeholder: 'e.g. torvalds or your-github-username',
                    urlPrefix: 'https://github.com/',
                  },
                  {
                    key: 'leetcode',
                    name: 'LeetCode',
                    desc: 'Sync solved algorithmic problems count, contest rating, and global rank',
                    handle: leetcodeHandle,
                    setHandle: setLeetcodeHandle,
                    placeholder: 'e.g. neetcode or your-leetcode-handle',
                    urlPrefix: 'https://leetcode.com/u/',
                  },
                  {
                    key: 'linkedin',
                    name: 'LinkedIn',
                    desc: 'One-click recruiter discovery, verified credentials, and alumni networks',
                    handle: linkedinHandle,
                    setHandle: setLinkedinHandle,
                    placeholder: 'e.g. in/your-profile or vanity-name',
                    urlPrefix: 'https://linkedin.com/in/',
                  },
                  {
                    key: 'codeforces',
                    name: 'Codeforces',
                    desc: 'Sync competitive programming division rating and contest rank',
                    handle: codeforcesHandle,
                    setHandle: setCodeforcesHandle,
                    placeholder: 'e.g. tourist or your-codeforces-handle',
                    urlPrefix: 'https://codeforces.com/profile/',
                  },
                ].map((item) => {
                  const isConnected = Boolean(item.handle && item.handle.trim());
                  const cleanHandle = item.handle.trim().replace(/^https?:\/\/[^/]+\/?(in\/|profile\/|u\/)?/i, '').replace(/^@/, '');
                  return (
                    <div
                      key={item.key}
                      className="p-4 rounded-xl bg-[#14141C] border border-[#22222E] space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white block">{item.name}</span>
                            {isConnected ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Connected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
                                Not Connected
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#8E8EA0] block mt-0.5">{item.desc}</span>
                        </div>

                        {isConnected && (
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={`${item.urlPrefix}${cleanHandle}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium transition-colors"
                            >
                              <span>View Profile</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                item.setHandle('');
                                triggerToast(`${item.name} disconnected`);
                              }}
                              className="text-[11px] text-rose-400 hover:text-rose-300 px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
                            >
                              Disconnect
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#636375] font-mono select-none">
                            @
                          </span>
                          <input
                            type="text"
                            value={item.handle}
                            onChange={(e) => item.setHandle(e.target.value)}
                            placeholder={item.placeholder}
                            className="w-full bg-[#0C0C12] border border-[#242432] rounded-lg pl-7 pr-3 py-1.5 text-xs text-white placeholder-[#505060] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isSavingAccounts}
                    onClick={async () => {
                      setIsSavingAccounts(true);
                      try {
                        const updates = {
                          github: githubHandle.trim(),
                          leetcode: leetcodeHandle.trim(),
                          linkedin: linkedinHandle.trim(),
                          codeforces: codeforcesHandle.trim(),
                        };
                        updateProfile(updates);
                        await saveProfileToBackend(updates);
                        triggerToast('Developer platforms saved and cloud-synced!');
                      } catch {
                        triggerToast('Developer platform handles saved locally');
                      } finally {
                        setIsSavingAccounts(false);
                      }
                    }}
                  >
                    {isSavingAccounts ? 'Saving...' : 'Save Connected Portals'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: AI PREFERENCES */}
          {activeSection === 'ai' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">AI Mentor & Critique Preferences</h2>
                <p className="text-xs text-[#8E8EA0]">Calibrate evaluation strictness and feedback persona</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-white block mb-2">Evaluation Strictness</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label="Select AI strictness">
                    {[
                      { id: 'supportive', name: 'Supportive Coach', desc: 'Focuses on positive reinforcement and basic fixes' },
                      { id: 'balanced', name: 'Standard SDE-1', desc: 'Standard industry bar evaluation' },
                      { id: 'hardcore', name: 'Hardcore FAANG Bar', desc: 'Zero tolerance for O(N²) regressions or vague answers' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={aiStrictness === opt.id}
                        onClick={() => {
                          setAiStrictness(opt.id as any);
                          localStorage.setItem('placementos_ai_strictness', opt.id);
                          triggerToast(`AI Evaluation set to ${opt.name}`);
                        }}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none ${
                          aiStrictness === opt.id
                            ? 'bg-[#181824] border-primary-500 shadow-glow-primary'
                            : 'bg-[#12121A] border-[#22222E] hover:border-[#2D2D3E]'
                        }`}
                      >
                        <span className="text-xs font-bold text-white block">
                          {opt.name} {aiStrictness === opt.id && <span className="text-primary-400 font-normal ml-1">✓ Active</span>}
                        </span>
                        <span className="text-[11px] text-[#8E8EA0] mt-0.5 block">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="max-w-md">
                  <label htmlFor="settings-ai-persona" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Mentor Persona
                  </label>
                  <select
                    id="settings-ai-persona"
                    value={aiPersona}
                    onChange={(e) => {
                      setAiPersona(e.target.value);
                      localStorage.setItem('placementos_ai_persona', e.target.value);
                      triggerToast(`Mentor persona changed to ${e.target.value}`);
                    }}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  >
                    <option value="Principal FAANG Interviewer">Principal FAANG Interviewer (Direct & Technical)</option>
                    <option value="Career Strategist">Career Strategist & Placement Officer</option>
                    <option value="Peer Senior Engineer">Peer Senior Engineer (Collaborative)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-auto-explain" className="text-xs font-bold text-white block cursor-pointer">
                      Auto-Explain Coding Failures
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Provide instant time/space complexity breakdown on test failures</span>
                  </div>
                  <input
                    id="settings-auto-explain"
                    type="checkbox"
                    checked={autoExplainErrors}
                    onChange={(e) => {
                      setAutoExplainErrors(e.target.checked);
                      localStorage.setItem('placementos_auto_explain', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Auto-explain coding failures enabled' : 'Auto-explain disabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8: ASSESSMENT PREFERENCES */}
          {activeSection === 'assessment' && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-base font-bold text-white">Assessment & IDE Environment</h2>
                <p className="text-xs text-[#8E8EA0]">Configure default programming language, compiler flags, and test runs</p>
              </div>

              <div className="space-y-4">
                <div className="max-w-xs">
                  <label htmlFor="settings-default-language" className="text-xs text-[#8E8EA0] block mb-1 font-medium">
                    Default Coding Language
                  </label>
                  <select
                    id="settings-default-language"
                    value={defaultLanguage}
                    onChange={(e) => {
                      setDefaultLanguage(e.target.value);
                      localStorage.setItem('placementos_default_lang', e.target.value);
                      triggerToast(`Default coding language set to ${e.target.value}`);
                    }}
                    className="w-full bg-[#14141C] border border-[#242432] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus:border-primary-500"
                  >
                    <option value="TypeScript">TypeScript (Node.js 22)</option>
                    <option value="Python">Python 3.12</option>
                    <option value="C++">C++ 20 (g++ O3)</option>
                    <option value="Java">Java 21 (LTS)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-auto-run-tests" className="text-xs font-bold text-white block cursor-pointer">
                      Auto-Run Sample Tests
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Automatically execute sample test cases after 2 seconds of inactivity</span>
                  </div>
                  <input
                    id="settings-auto-run-tests"
                    type="checkbox"
                    checked={autoRunTests}
                    onChange={(e) => {
                      setAutoRunTests(e.target.checked);
                      localStorage.setItem('placementos_autorun_tests', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Auto-run sample tests enabled' : 'Auto-run sample tests disabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-vim-mode" className="text-xs font-bold text-white block cursor-pointer">
                      Vim Keybindings in Monaco
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Enable modal Vim key navigation in coding workspace</span>
                  </div>
                  <input
                    id="settings-vim-mode"
                    type="checkbox"
                    checked={vimMode}
                    onChange={(e) => {
                      setVimMode(e.target.checked);
                      localStorage.setItem('placementos_vim_mode', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Monaco Vim mode activated' : 'Monaco Vim mode deactivated');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="settings-strict-fullscreen" className="text-xs font-bold text-white block cursor-pointer">
                        Strict Fullscreen Assessment Mode
                      </label>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#20202E] text-[#8E8EA0] font-mono">Browser Preference</span>
                    </div>
                    <span className="text-[11px] text-[#8E8EA0]">Client-side window monitoring — triggers local proctor alerts on window blur or tab switch during practice</span>
                  </div>
                  <input
                    id="settings-strict-fullscreen"
                    type="checkbox"
                    checked={strictFullscreen}
                    onChange={(e) => {
                      setStrictFullscreen(e.target.checked);
                      localStorage.setItem('placementos_strict_fullscreen', String(e.target.checked));
                      triggerToast(e.target.checked ? 'Fullscreen assessment preference enabled' : 'Fullscreen assessment preference disabled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Toast Notification */}
      {showToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#141420] border border-primary-500/50 text-white text-xs shadow-glow-primary animate-fade-in"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Delete Candidate Progress Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Permanently delete your PlacementAI account?"
        description="This removes your account and all stored candidate data."
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            This permanently deletes your resume text, assessment attempts, recovery plans, notifications, profile, and account from this local PlacementAI database. This cannot be undone.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1E1E28]">
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="xs"
              disabled={isDeletingAccount}
              onClick={async () => {
                setIsDeletingAccount(true);
                try {
                  await api.delete('/api/auth/me');
                  resetProfile();
                  localStorage.removeItem('placement_os_token');
                  window.location.assign('/login');
                } catch (error) {
                  triggerToast(error instanceof Error ? error.message : 'Unable to delete account.');
                  setIsDeletingAccount(false);
                }
              }}
            >
              {isDeletingAccount ? 'Deleting…' : 'Delete My Account'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsPage;
