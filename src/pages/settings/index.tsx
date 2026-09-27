import React, { useState } from 'react';
import {
  Settings,
  User,
  Palette,
  Bell,
  Shield,
  Lock,
  Link2,
  Sparkles,
  Sliders,
  CheckCircle2,
  Moon,
  Sun,
  Check,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Terminal,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useUserStore } from '../../store/userStore';
import { useUIStore } from '../../store/uiStore';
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
  const { profile, updateProfile, resetProfile } = useUserStore();
  const { theme, setTheme, reducedMotion, setReducedMotion } = useUIStore();
  const [activeSection, setActiveSection] = useState<SettingsSection>('account');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Settings updated in local state');
  const [diagnosticConsent, setDiagnosticConsent] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Account State
  const [displayName, setDisplayName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');

  // Appearance State
  const [editorFontSize, setEditorFontSize] = useState('14');

  // Notifications State
  const [emailDailyDigest, setEmailDailyDigest] = useState(true);
  const [mockReminders, setMockReminders] = useState(true);
  const [placementAlerts, setPlacementAlerts] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(false);

  // Privacy State
  const [anonymizeLeaderboard, setAnonymizeLeaderboard] = useState(false);
  const [publicProfile, setPublicProfile] = useState(true);
  const [shareTelemetry, setShareTelemetry] = useState(true);

  // Security State
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);

  // Connected Accounts State
  const [connectedAccounts, setConnectedAccounts] = useState({
    github: true,
    leetcode: true,
    linkedin: true,
    codeforces: false,
  });

  // AI Preferences State
  const [aiStrictness, setAiStrictness] = useState<'balanced' | 'hardcore' | 'supportive'>('hardcore');
  const [aiPersona, setAiPersona] = useState('Principal FAANG Interviewer');
  const [autoExplainErrors, setAutoExplainErrors] = useState(true);

  // Assessment Preferences State
  const [defaultLanguage, setDefaultLanguage] = useState('TypeScript');
  const [vimMode, setVimMode] = useState(false);
  const [autoRunTests, setAutoRunTests] = useState(true);
  const [strictFullscreen, setStrictFullscreen] = useState(true);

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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0D0D12] border border-[#20202C]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-purple-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400 shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">System & Workspace Settings</h1>
              <Badge variant="primary" size="sm">
                Frontend Local State
              </Badge>
            </div>
            <p className="text-xs text-[#8E8EA0] mt-1">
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
            className="p-1.5 sm:p-2 rounded-2xl bg-[#0F0F14] border border-[#20202C] flex md:flex-col gap-1 overflow-x-auto no-scrollbar relative"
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
                      : 'text-[#8E8EA0] hover:text-white hover:bg-[#14141E]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="settingsNavPill"
                      className="absolute inset-0 rounded-xl bg-primary-600 shadow-glow-primary -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-primary-400'}`} aria-hidden="true" />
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
          className="md:col-span-8 lg:col-span-9 p-6 rounded-2xl bg-[#0F0F14] border border-[#20202C] space-y-6"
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
                    onClick={() => {
                      updateProfile({ name: displayName, email });
                      triggerToast('Account changes saved to persistent profile');
                    }}
                  >
                    Save Account Changes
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
                  },
                  {
                    id: 'notif-mock',
                    title: 'Mock Interview Reminders',
                    desc: 'Alerts 15 minutes before scheduled AI or peer mock sessions',
                    state: mockReminders,
                    setter: setMockReminders,
                  },
                  {
                    id: 'notif-placement',
                    title: 'Tier-1 Placement Drive Alerts',
                    desc: 'Immediate notifications when Google, Amazon, or Zoho campus drives open',
                    state: placementAlerts,
                    setter: setPlacementAlerts,
                  },
                  {
                    id: 'notif-report',
                    title: 'Weekly Performance Report Card',
                    desc: 'Detailed PDF email breakdown of problem velocity and soft skills scores',
                    state: weeklyReport,
                    setter: setWeeklyReport,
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
                      triggerToast('Leaderboard privacy updated');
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
                      triggerToast('Public showcase privacy updated');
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
                      triggerToast('Diagnostics telemetry updated');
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
                        triggerToast(e.target.checked ? 'Diagnostic consent granted' : 'Diagnostic consent revoked');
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
                    <label htmlFor="settings-2fa" className="text-xs font-bold text-white block cursor-pointer">
                      Two-Factor Authentication (2FA)
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Require authenticator app passcode on new browser sessions</span>
                  </div>
                  <input
                    id="settings-2fa"
                    type="checkbox"
                    checked={twoFactorAuth}
                    onChange={(e) => {
                      setTwoFactorAuth(e.target.checked);
                      triggerToast('2FA status updated');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#12121A] border border-[#20202E] space-y-3">
                  <span className="text-xs font-bold text-white block">Active Assessment Sessions</span>
                  <div className="p-3 rounded-lg bg-[#0C0C10] border border-[#1A1A24] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-white font-medium block">Chrome on Windows 11 (Current Session)</span>
                      <span className="text-[10px] text-emerald-400 font-mono">Bangalore, India • Active Now</span>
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

              <div className="space-y-3">
                {[
                  {
                    key: 'github',
                    name: 'GitHub',
                    desc: 'Connected as @akilankumar (Used for project verification)',
                    status: connectedAccounts.github,
                  },
                  {
                    key: 'leetcode',
                    name: 'LeetCode',
                    desc: 'Connected as @akilan_code (Knight 2040+ rating synced)',
                    status: connectedAccounts.leetcode,
                  },
                  {
                    key: 'linkedin',
                    name: 'LinkedIn',
                    desc: 'Connected (One-click alumni network and recruiter intake)',
                    status: connectedAccounts.linkedin,
                  },
                  {
                    key: 'codeforces',
                    name: 'Codeforces',
                    desc: 'Not connected (Sync Specialist / Candidate Master rating)',
                    status: connectedAccounts.codeforces,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]"
                  >
                    <div>
                      <span className="text-xs font-bold text-white block">{item.name}</span>
                      <span className="text-[11px] text-[#8E8EA0]">{item.desc}</span>
                    </div>
                    <Button
                      variant={item.status ? 'secondary' : 'primary'}
                      size="sm"
                      aria-label={`${item.status ? 'Disconnect from' : 'Connect to'} ${item.name}`}
                      onClick={() => {
                        setConnectedAccounts((prev) => ({
                          ...prev,
                          [item.key]: !item.status,
                        }));
                        triggerToast(`${item.name} connection status toggled`);
                      }}
                    >
                      {item.status ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                ))}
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
                      triggerToast('Auto-explain preference updated');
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
                      triggerToast(`Default language set to ${e.target.value}`);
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
                      triggerToast('Auto-run preference updated');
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
                      triggerToast('Vim keybindings toggled');
                    }}
                    className="w-4 h-4 rounded text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-400 bg-[#1E1E28] border-[#2E2E3E] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#14141C] border border-[#22222E]">
                  <div>
                    <label htmlFor="settings-strict-fullscreen" className="text-xs font-bold text-white block cursor-pointer">
                      Strict Fullscreen Assessment Mode
                    </label>
                    <span className="text-[11px] text-[#8E8EA0]">Warn or trigger proctor alert on window blur / tab switch</span>
                  </div>
                  <input
                    id="settings-strict-fullscreen"
                    type="checkbox"
                    checked={strictFullscreen}
                    onChange={(e) => {
                      setStrictFullscreen(e.target.checked);
                      triggerToast('Proctoring mode preference updated');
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
