import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CosmicParticleField from '../../components/animation/CosmicParticleField';
import {
  Sparkles, ArrowRight, ArrowLeft, GraduationCap, Code2,
  Briefcase, Building2, UploadCloud, CheckCircle2, Check,
  AlertCircle, File, Layers, Database, Cpu, Target, Zap, Play,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useAuthStore, isAdminUser, isCandidateOnboarded } from '../../store';
import { useUserStore } from '../../store/userStore';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../../components/common/CapgeminiBrand';

const TARGET_ROLES = [
  { id: 'Software Engineer',    title: 'Software Engineer',    desc: 'DSA, System Design & Concurrency', icon: Code2 },
  { id: 'Full Stack Developer', title: 'Full Stack Developer', desc: 'React, REST APIs, DB Architecture', icon: Layers },
  { id: 'Frontend Developer',   title: 'Frontend Developer',   desc: 'React, CSS, Performance & Web Vitals', icon: Cpu },
  { id: 'Backend Developer',    title: 'Backend Developer',    desc: 'Microservices, Caching & Distributed Systems', icon: Database },
  { id: 'Data Analyst',         title: 'Data Analyst',         desc: 'SQL, BI & Statistical Modeling', icon: Briefcase },
  { id: 'AI/ML Engineer',       title: 'AI/ML Engineer',       desc: 'Python, Neural Networks & LLM Integrations', icon: Sparkles },
];

const TARGET_COMPANIES = [
  // Tier-1: FAANG / Top Product
  { id: 'Google',       name: 'Google',       tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Microsoft',    name: 'Microsoft',    tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Amazon',       name: 'Amazon',       tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Meta',         name: 'Meta',         tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Apple',        name: 'Apple',        tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Adobe',        name: 'Adobe',        tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Uber',         name: 'Uber',         tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },
  { id: 'Atlassian',    name: 'Atlassian',    tier: 'Tier-1', tierLabel: 'Tier-1 · FAANG / Top Product' },

  // Tier-2: High Growth / SaaS Unicorns
  { id: 'Zoho',         name: 'Zoho',         tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Freshworks',   name: 'Freshworks',   tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Razorpay',     name: 'Razorpay',     tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Swiggy',       name: 'Swiggy',       tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Zomato',       name: 'Zomato',       tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Meesho',       name: 'Meesho',       tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'Groww',        name: 'Groww',        tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },
  { id: 'CRED',         name: 'CRED',         tier: 'Tier-2', tierLabel: 'Tier-2 · High Growth / SaaS' },

  // Tier-3: Enterprise IT / Service
  { id: 'TCS',          name: 'TCS',          tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Infosys',      name: 'Infosys',      tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Wipro',        name: 'Wipro',        tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Accenture',    name: 'Accenture',    tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Cognizant',    name: 'Cognizant',    tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'HCL',          name: 'HCL',          tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Capgemini',    name: 'Capgemini',    tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
  { id: 'Tech Mahindra',name: 'Tech Mahindra',tier: 'Tier-3', tierLabel: 'Tier-3 · Enterprise IT' },
];

const PREP_GOALS = [
  {
    id: 'tier1_product',
    title: 'Tier-1 Product Placement',
    tierBadge: 'Tier-1 · 25–45+ LPA',
    desc: 'Targeting Google, Microsoft, Amazon, Adobe with 30+ LPA benchmarks, hard DSA & System Design.',
    duration: '60–90 Days',
    icon: Target,
    badgeColor: 'border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10',
  },
  {
    id: 'tier2_growth',
    title: 'Tier-2 High-Growth & SaaS',
    tierBadge: 'Tier-2 · 12–25 LPA',
    desc: 'Targeting Zoho, Swiggy, Zomato, Razorpay, CRED with practical coding & machine rounds.',
    duration: '45–60 Days',
    icon: Sparkles,
    badgeColor: 'border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
  },
  {
    id: 'tier3_service',
    title: 'Tier-3 Enterprise IT Foundation',
    tierBadge: 'Tier-3 · 4–10 LPA',
    desc: 'Targeting TCS NQT, Infosys, Capgemini, Cognizant, Wipro with aptitude & core programming cutoffs.',
    duration: '30–45 Days',
    icon: Building2,
    badgeColor: 'border-teal-500/30 text-teal-600 dark:text-teal-400 bg-teal-500/10',
  },
  {
    id: '30day_blitz',
    title: '30-Day Placement Blitz',
    tierBadge: 'Sprint · Fast-Track',
    desc: 'Intensive high-yield crash sprints to clear imminent on-campus drives and OA cutoffs.',
    duration: '30 Days',
    icon: Zap,
    badgeColor: 'border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10',
  },
  {
    id: 'mastery',
    title: 'CS & System Design Mastery',
    tierBadge: 'Core CS · Deep Dive',
    desc: 'Deep foundational mastery across Operating Systems, DBMS, Networks, LLD, HLD, and behavioral loops.',
    duration: '90 Days',
    icon: Layers,
    badgeColor: 'border-cyan-500/30 text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
  },
  {
    id: 'first_job',
    title: 'First Tech Job & Startups',
    tierBadge: 'Applied · Web/Cloud',
    desc: 'Strong aptitude base, clean interview communication, Git workflows, and project portfolio polishing.',
    duration: '45 Days',
    icon: Briefcase,
    badgeColor: 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
  },
];

const STEPS = [
  { num: 1, label: 'Academic Profile',   icon: GraduationCap },
  { num: 2, label: 'Resume Upload',      icon: File },
  { num: 3, label: 'Target Role',        icon: Code2 },
  { num: 4, label: 'Target Companies',   icon: Building2 },
  { num: 5, label: 'Prep Goal',          icon: Target },
  { num: 6, label: 'Launch Cockpit',     icon: Play },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, setTargetRole, setTargetCompanies, updateProfile, saveProfileToBackend } = useUserStore();
  const candidateName = user?.name || 'Candidate';

  useEffect(() => {
    if (isCandidateOnboarded(user, profile)) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [user, profile, navigate]);

  const [currentStep, setCurrentStep] = useState(1);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState('');

  const [formData, setFormData] = useState({
    degree: profile?.degree || 'B.Tech',
    college: profile?.college || '',
    branch: profile?.branch || '',
    graduationYear: profile?.graduationYear || '2026',
    cgpa: profile?.cgpa || '',
    arrears: '0',
    resumeFile: null as { name: string; size: string } | null,
    targetRole: profile?.targetRole || 'Software Engineer',
    targetCompanies: (profile?.targetCompanies && profile.targetCompanies.length > 0) ? profile.targetCompanies : [] as string[],
    prepGoal: 'tier1_product',
  });

  const toggleCompany = (id: string) => {
    setFormData(p => ({
      ...p,
      targetCompanies: p.targetCompanies.includes(id)
        ? p.targetCompanies.filter(c => c !== id)
        : [...p.targetCompanies, id],
    }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) setFormData(p => ({ ...p, resumeFile: { name: file.name, size: `${Math.round(file.size / 1024)} KB` } }));
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFormData(p => ({ ...p, resumeFile: { name: file.name, size: `${Math.round(file.size / 1024)} KB` } }));
  };

  const validateAndProceed = () => {
    setValidationError('');
    if (currentStep === 1 && (!formData.college.trim() || !formData.branch.trim())) {
      setValidationError('Please enter your college name and branch.'); return;
    }
    if (currentStep === 3 && !formData.targetRole) {
      setValidationError('Please select a target role.'); return;
    }
    if (currentStep === 4 && formData.targetCompanies.length === 0) {
      setValidationError('Select at least 1 target company.'); return;
    }
    if (currentStep < 6) {
      setCurrentStep(p => p + 1);
    } else {
      if (user?.id) {
        localStorage.setItem(`onboarding_completed_${user.id}`, 'true');
      }
      if (user?.email) {
        localStorage.setItem(`onboarding_completed_${user.email.toLowerCase()}`, 'true');
      }
      localStorage.setItem('onboarding_completed', 'true');
      setTargetRole(formData.targetRole);
      setTargetCompanies(formData.targetCompanies);
      const educationEntry = formData.college ? [{
        institution: formData.college,
        degree: `${formData.degree} ${formData.branch ? `(${formData.branch})` : ''}`,
        score: formData.cgpa ? `${formData.cgpa} CGPA` : 'Pursuing',
        period: `Class of ${formData.graduationYear}`
      }] : [];
      const mappedTier: 'Tier-1' | 'Tier-2' | 'Tier-3' =
        formData.prepGoal === 'tier1_product' || formData.prepGoal === 'mastery' ? 'Tier-1' :
        formData.prepGoal === 'tier2_growth' || formData.prepGoal === '30day_blitz' ? 'Tier-2' : 'Tier-3';

      updateProfile({
        college: formData.college,
        degree: formData.degree,
        branch: formData.branch,
        graduationYear: formData.graduationYear,
        cgpa: formData.cgpa,
        targetRole: formData.targetRole,
        targetTier: mappedTier,
        targetCompanies: formData.targetCompanies,
        onboarding_completed: true,
        education: educationEntry.length > 0 ? educationEntry : undefined,
      } as any);
      // Persist to backend so profile survives across devices / sessions
      saveProfileToBackend({
        targetRole: formData.targetRole,
        targetTier: mappedTier,
        targetCompanies: formData.targetCompanies,
        college: formData.college,
        degree: formData.degree,
        branch: formData.branch,
        graduationYear: formData.graduationYear,
        cgpa: formData.cgpa,
        onboarding_completed: true,
      } as any);
      navigate('/app/dashboard');
    }
  };

  const inputCls = 'w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#1A1A24]/60 backdrop-blur-sm border border-slate-200 dark:border-white/[0.1] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#0070AD]/20 dark:focus:ring-primary-500/20 transition-all placeholder:text-slate-400 dark:placeholder:text-[#64748B] hover:border-slate-300 dark:hover:border-white/[0.2]';
  const selectCls = 'w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#1A1A24]/60 backdrop-blur-sm border border-slate-200 dark:border-white/[0.1] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#0070AD]/20 dark:focus:ring-primary-500/20 transition-all hover:border-slate-300 dark:hover:border-white/[0.2]';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#06060A] font-sans text-slate-900 dark:text-[#F3F3F8] flex flex-col selection:bg-[#0070AD]/30 selection:text-white relative overflow-hidden transition-colors duration-200">
      
      {/* ── COSMIC GLOWING BACKGROUND ORBS & GRID ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <CosmicParticleField particleCount={40} interactive={true} />
        <div className="absolute top-[-12%] left-[20%] w-[680px] h-[680px] rounded-full bg-sky-400/10 dark:bg-indigo-600/15 blur-[140px] animate-ambient-1" />
        <div className="absolute top-[38%] right-[-10%] w-[580px] h-[580px] rounded-full bg-blue-500/10 dark:bg-purple-600/15 blur-[150px] animate-ambient-2" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[620px] h-[620px] rounded-full bg-teal-400/10 dark:bg-teal-500/10 blur-[160px] animate-ambient-1" />
        <div className="absolute inset-0 cyber-grid-bg opacity-15 dark:opacity-35" />
      </div>

      {/* ── Top bar ── */}
      <header className="relative z-10 h-16 px-6 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#06060A]/80 backdrop-blur-xl shadow-sm dark:shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <PlacementOSBrandLogo showSubtitle={false} />
          <span className="hidden sm:inline-block text-[10px] font-bold text-[#0070AD] dark:text-[#00C2FF] px-2 py-0.5 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 uppercase tracking-wider font-mono">
            6-Step Calibrator
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <CapgeminiThemeToggle />
          <Link
            to="/app/dashboard"
            className="text-xs text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1 font-medium px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.04]"
          >
            <span>Skip to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#0070AD] dark:text-primary-400 font-semibold">
              {currentStep} / 6
            </span>
            <div className="w-20 sm:w-24 h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.1] overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#0070AD] via-sky-400 to-indigo-500 dark:from-indigo-500 dark:via-primary-500 dark:to-purple-500 rounded-full"
                animate={{ width: `${(currentStep / 6) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* ── Body: sidebar + form ── */}
      <div className="flex flex-1 overflow-hidden relative z-10">

        {/* ── Left sidebar — step timeline (hidden on mobile) ── */}
        <aside className="hidden lg:flex flex-col w-72 shrink-0 border-r border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#06060A]/50 backdrop-blur-md px-6 py-8 gap-2">
          <p className="text-xs font-mono text-slate-400 dark:text-[#64748B] uppercase tracking-widest mb-6 px-4">Setup Steps</p>
          {STEPS.map(step => {
            const Icon = step.icon;
            const done    = currentStep > step.num;
            const active  = currentStep === step.num;
            return (
              <div key={step.num} className={`group flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${active ? 'bg-[#0070AD]/10 dark:bg-gradient-to-r dark:from-primary-500/10 dark:to-transparent border-l-4 border-[#0070AD] dark:border-primary-500 shadow-sm' : 'border-l-4 border-transparent hover:bg-slate-100/60 dark:hover:bg-white/[0.04]'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm transition-all duration-500 shadow-sm ${done ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-emerald-500/20' : active ? 'bg-[#0070AD] dark:bg-gradient-to-br dark:from-indigo-500 dark:via-primary-500 dark:to-purple-600 text-white shadow-md scale-110' : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-[#94A3B8] group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                  {done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate transition-colors ${active ? 'text-slate-900 dark:text-white' : done ? 'text-slate-600 dark:text-[#94A3B8]' : 'text-slate-400 dark:text-[#64748B] group-hover:text-slate-700 dark:group-hover:text-[#94A3B8]'}`}>
                    {step.label}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 dark:text-[#64748B]">Step {step.num}</p>
                </div>
              </div>
            );
          })}

          {/* Divider + hint */}
          <div className="mt-auto pt-6 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0" />
              <p className="text-[11px] text-emerald-700 dark:text-[#94A3B8] leading-tight">AI adapts your roadmap based on your answers</p>
            </div>
          </div>
        </aside>

        {/* ── Right: form area ── */}
        <main className="flex-1 overflow-y-auto flex items-start justify-center px-4 py-10">
          <div className="w-full max-w-xl">

            {/* Validation error */}
            <AnimatePresence>
              {validationError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {validationError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form card */}
            <div className="relative z-10 rounded-3xl bg-white/95 dark:bg-[#0D0D18]/90 backdrop-blur-2xl shadow-xl dark:shadow-2xl border border-slate-200/90 dark:border-white/[0.09] overflow-hidden transition-colors">

              {/* Card top bar */}
              <div className="px-8 py-5 border-b border-slate-200/80 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-[#64748B] uppercase tracking-widest block">Step {currentStep} of 6</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{STEPS[currentStep - 1].label}</span>
                </div>
                <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#0070AD]/10 dark:bg-indigo-500/20 text-[#0070AD] dark:text-indigo-300 text-xs font-semibold border border-[#0070AD]/20 dark:border-indigo-500/30">
                  {currentStep < 6 ? 'In Progress' : 'Ready'}
                </div>
              </div>

              <div className="px-8 py-8">
                <AnimatePresence mode="wait">

                  {/* ── STEP 1: Academic Profile ── */}
                  {currentStep === 1 && (
                    <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Academic & College Profile</h2>
                        <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">Tell us where you're studying to calibrate your campus recruitment eligibility.</p>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-mono text-slate-500 dark:text-[#64748B] block mb-1.5">College / University Name</label>
                          <input type="text" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} placeholder="e.g. PSG College of Technology" className={inputCls} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-mono text-slate-500 dark:text-[#64748B] block mb-1.5">Degree</label>
                            <select value={formData.degree} onChange={e => setFormData({ ...formData, degree: e.target.value })} className={selectCls}>
                              <option value="B.Tech">B.Tech / B.E.</option>
                              <option value="M.Tech">M.Tech / M.E.</option>
                              <option value="BCA/MCA">BCA / MCA</option>
                              <option value="B.Sc/M.Sc">B.Sc / M.Sc</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-mono text-slate-500 dark:text-[#64748B] block mb-1.5">Graduation Year</label>
                            <select value={formData.graduationYear} onChange={e => setFormData({ ...formData, graduationYear: e.target.value })} className={selectCls}>
                              <option value="2025">2025</option>
                              <option value="2026">2026</option>
                              <option value="2027">2027</option>
                              <option value="2028">2028</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-mono text-slate-500 dark:text-[#64748B] block mb-1.5">Branch / Major</label>
                            <input type="text" value={formData.branch} onChange={e => setFormData({ ...formData, branch: e.target.value })} placeholder="e.g. Computer Science" className={inputCls} />
                          </div>
                          <div>
                            <label className="text-xs font-mono text-slate-500 dark:text-[#64748B] block mb-1.5">Current CGPA</label>
                            <input type="text" value={formData.cgpa} onChange={e => setFormData({ ...formData, cgpa: e.target.value })} placeholder="e.g. 8.8" className={`${inputCls} font-mono`} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ── STEP 2: Upload Resume ── */}
                  {currentStep === 2 && (
                    <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Resume Baseline Scan</h2>
                        <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">Our AI parser checks ATS keywords, quantifiable metrics, and tech stack alignment.</p>
                      </div>
                      <div
                        onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${isDragOver ? 'border-[#0070AD] dark:border-primary-500 bg-[#0070AD]/10 dark:bg-primary-500/10' : 'border-slate-300 dark:border-white/[0.1] bg-slate-50/60 dark:bg-white/[0.02] hover:border-[#0070AD]/60 dark:hover:border-primary-500/50'}`}
                      >
                        <input type="file" accept=".pdf,.docx,.doc" onChange={handleFileInput} className="hidden" id="resume-upload" />
                        <label htmlFor="resume-upload" className="cursor-pointer space-y-3 block">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center mx-auto text-[#0070AD] dark:text-primary-400">
                            <UploadCloud className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Drop your resume here</p>
                            <p className="text-xs text-slate-500 dark:text-[#64748B] mt-0.5">or <span className="text-[#0070AD] dark:text-primary-400 underline font-medium">browse files</span> · PDF / DOCX · Max 5MB</p>
                          </div>
                        </label>
                      </div>
                      {formData.resumeFile && (
                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                          <File className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{formData.resumeFile.name}</p>
                            <p className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400/70">{formData.resumeFile.size}</p>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        </div>
                      )}
                      <p className="text-xs text-slate-400 dark:text-[#64748B] text-center">Skipping is fine — you can upload later from the Resume page.</p>
                    </motion.div>
                  )}

                  {/* ── STEP 3: Target Role ── */}
                  {currentStep === 3 && (
                    <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select Target Role</h2>
                        <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">This sets benchmark cutoffs, interview question patterns, and your roadmap topics.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {TARGET_ROLES.map(role => {
                          const active = formData.targetRole === role.id;
                          const Icon = role.icon;
                          return (
                            <button key={role.id} type="button" onClick={() => setFormData({ ...formData, targetRole: role.id })}
                              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${active ? 'bg-[#0070AD]/10 dark:bg-indigo-500/20 border-[#0070AD] dark:border-indigo-500/50 shadow-sm' : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-[#0070AD]/40 dark:hover:border-indigo-500/30'}`}
                            >
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-[#0070AD] dark:bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-white/[0.05] text-[#0070AD] dark:text-indigo-400'}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${active ? 'text-[#0070AD] dark:text-white' : 'text-slate-800 dark:text-[#94A3B8]'}`}>{role.title}</p>
                                <p className="text-[11px] text-slate-500 dark:text-[#64748B] mt-0.5 line-clamp-2">{role.desc}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* ── STEP 4: Target Companies ── */}
                  {currentStep === 4 && (
                    <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Target Companies</h2>
                        <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">Pick your dream employers — grouped by tier. This calibrates question difficulty and hiring rubrics.</p>
                      </div>

                      {/* Tier groups */}
                      {[
                        { tier: 'Tier-1', label: 'Tier-1', sub: 'FAANG & Top Product', color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30', checkActive: 'bg-purple-600 dark:bg-purple-500 border-purple-600 dark:border-purple-400 text-white' },
                        { tier: 'Tier-2', label: 'Tier-2', sub: 'High Growth & SaaS Unicorns', color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30', checkActive: 'bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-400 text-white' },
                        { tier: 'Tier-3', label: 'Tier-3', sub: 'Enterprise IT & Services', color: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/30', checkActive: 'bg-teal-600 dark:bg-teal-500 border-teal-600 dark:border-teal-400 text-white' },
                      ].map(group => (
                        <div key={group.tier} className="space-y-2">
                          {/* Tier header */}
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold font-mono ${group.bg} ${group.color}`}>
                            <span className={`h-1.5 w-1.5 rounded-full bg-current`} />
                            {group.label} · {group.sub}
                          </div>
                          {/* Company grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {TARGET_COMPANIES.filter(c => c.tier === group.tier).map(co => {
                              const active = formData.targetCompanies.includes(co.id);
                              return (
                                <button key={co.id} type="button" onClick={() => toggleCompany(co.id)}
                                  className={`px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${active ? `${group.bg} ${group.color} font-bold shadow-sm` : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-[#94A3B8] hover:border-slate-300 dark:hover:border-white/[0.2]'}`}
                                >
                                  <span className="text-xs font-semibold truncate">{co.name}</span>
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${active ? `${group.checkActive} shadow-sm` : 'border-slate-300 dark:border-white/20 bg-transparent'}`}>
                                    {active && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {formData.targetCompanies.length > 0 && (
                        <p className="text-xs font-mono text-slate-500 dark:text-[#64748B] text-right">
                          {formData.targetCompanies.length} selected
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* ── STEP 5: Prep Goal ── */}
                  {currentStep === 5 && (
                    <motion.div key="s5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Preparation Goal</h2>
                        <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">Sets roadmap pacing and assessment intensity thresholds.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {PREP_GOALS.map(goal => {
                          const active = formData.prepGoal === goal.id;
                          const Icon = goal.icon;
                          return (
                            <button key={goal.id} type="button" onClick={() => setFormData({ ...formData, prepGoal: goal.id })}
                              className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${active ? 'bg-[#0070AD]/10 dark:bg-indigo-500/20 border-[#0070AD] dark:border-indigo-500/50 shadow-md ring-1 ring-[#0070AD]/30 dark:ring-indigo-500/30' : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-[#0070AD]/40 dark:hover:border-indigo-500/30 hover:bg-slate-100/50 dark:hover:bg-white/[0.04]'}`}
                            >
                              {/* Top row: icon + title + duration */}
                              <div className="flex items-start justify-between gap-2 w-full">
                                <div className="flex items-start gap-2.5">
                                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${active ? 'bg-[#0070AD] dark:bg-indigo-500 text-white shadow-sm' : 'bg-slate-100 dark:bg-white/[0.05] text-[#0070AD] dark:text-indigo-400'}`}>
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <span className={`text-sm font-bold leading-tight block ${active ? 'text-[#0070AD] dark:text-white' : 'text-slate-800 dark:text-slate-200'}`}>{goal.title}</span>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border inline-block mt-1 font-semibold ${goal.badgeColor}`}>
                                      {goal.tierBadge}
                                    </span>
                                  </div>
                                </div>
                                <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full shrink-0 border ${active ? 'bg-[#0070AD]/15 text-[#0070AD] dark:bg-indigo-500/20 dark:text-indigo-300 border-[#0070AD]/30 dark:border-indigo-500/30 font-semibold' : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-[#64748B] border-slate-200 dark:border-white/[0.1]'}`}>
                                  {goal.duration}
                                </span>
                              </div>
                              {/* Description */}
                              <p className="text-xs text-slate-500 dark:text-[#94A3B8] leading-relaxed">{goal.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* ── STEP 6: Launch ── */}
                  {currentStep === 6 && (
                    <motion.div key="s6" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-5 text-center">
                      <div className="flex flex-col items-center gap-3 pt-2">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                          <CheckCircle2 className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white">You're all set, {candidateName.split(' ')[0]}!</h2>
                          <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1 max-w-sm mx-auto">Your cockpit is calibrated. Start the diagnostic assessment to unlock your personalized roadmap.</p>
                        </div>
                      </div>
                      <div className="text-left rounded-xl bg-slate-50/90 dark:bg-[#0F0F1A]/50 border border-slate-200/90 dark:border-white/[0.08] divide-y divide-slate-200/80 dark:divide-white/[0.04] overflow-hidden">
                        {[
                          { label: 'College',   value: formData.college || '—' },
                          { label: 'Degree',    value: `${formData.degree} ${formData.branch ? `(${formData.branch})` : ''}` },
                          { label: 'CGPA',      value: formData.cgpa ? `${formData.cgpa} / 10` : '—' },
                          { label: 'Role',      value: formData.targetRole },
                          { label: 'Companies', value: formData.targetCompanies.join(', ') || '—' },
                          { label: 'Goal',      value: PREP_GOALS.find(g => g.id === formData.prepGoal)?.title || '—' },
                        ].map(row => (
                          <div key={row.label} className="flex items-center justify-between px-4 py-2.5 text-xs">
                            <span className="text-slate-500 dark:text-[#64748B] font-mono">{row.label}</span>
                            <span className="font-semibold text-slate-900 dark:text-white text-right max-w-[60%] truncate">{row.value}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* ── Card footer ── */}
              <div className="px-8 py-5 border-t border-slate-200/80 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
                {currentStep > 1 ? (
                  <button onClick={() => { setValidationError(''); setCurrentStep(p => p - 1); }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#64748B] hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                ) : <div />}

                <Button
                  variant="primary"
                  size="md"
                  onClick={validateAndProceed}
                  className="bg-[#0070AD] hover:bg-[#005a8c] text-white font-semibold shadow-md px-5 py-2.5 rounded-xl cursor-pointer"
                  rightIcon={currentStep === 6 ? <Play className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                >
                  {currentStep === 6 ? 'Launch Assessment Hub' : currentStep === 2 ? (formData.resumeFile ? 'Continue' : 'Skip for now') : 'Continue'}
                </Button>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default OnboardingPage;
