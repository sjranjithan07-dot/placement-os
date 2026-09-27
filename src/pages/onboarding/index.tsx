import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ArrowRight, ArrowLeft, GraduationCap, Code2,
  Briefcase, Building2, UploadCloud, CheckCircle2, Check,
  AlertCircle, File, Layers, Database, Cpu, Target, Zap, Play,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useAuthStore } from '../../store';
import { useUserStore } from '../../store/userStore';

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
  { id: 'tier1_product', title: 'Tier-1 Product Placement', desc: 'Targeting Google, Amazon, Microsoft with 30+ LPA benchmarks.', duration: '60–90 Days', icon: Target },
  { id: '30day_blitz',   title: '30-Day Placement Blitz',   desc: 'Intensive sprints to clear imminent on-campus drive cutoffs.', duration: '30 Days',   icon: Zap },
  { id: 'first_job',     title: 'First Tech Job',           desc: 'Aptitude, problem solving, and clean interview skills.', duration: '45 Days',   icon: Briefcase },
  { id: 'mastery',       title: 'CS & System Mastery',      desc: 'Algorithms, System Design, LLD & behavioral loops.', duration: '90 Days',   icon: Layers },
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
  const { setTargetRole, setTargetCompanies, updateProfile, saveProfileToBackend } = useUserStore();
  const candidateName = user?.name || 'Candidate';

  const [currentStep, setCurrentStep] = useState(1);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState('');

  const [formData, setFormData] = useState({
    degree: 'B.Tech',
    college: '',
    branch: '',
    graduationYear: '2026',
    cgpa: '',
    arrears: '0',
    resumeFile: null as { name: string; size: string } | null,
    targetRole: 'Software Engineer',
    targetCompanies: [] as string[],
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
      setTargetRole(formData.targetRole);
      setTargetCompanies(formData.targetCompanies);
      updateProfile({ college: formData.college, degree: formData.degree, branch: formData.branch, graduationYear: formData.graduationYear, cgpa: formData.cgpa });
      // Persist to backend so profile survives across devices / sessions
      saveProfileToBackend({
        targetRole: formData.targetRole,
        targetCompanies: formData.targetCompanies,
        college: formData.college,
        degree: formData.degree,
        branch: formData.branch,
        graduationYear: formData.graduationYear,
        cgpa: formData.cgpa,
      } as any);
      navigate('/app/assessment');
    }
  };

  const inputCls = 'w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-outline';
  const selectCls = 'w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors';

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col selection:bg-primary/30">

      {/* ── Top bar ── */}
      <header className="h-14 px-6 border-b border-outline-variant/20 bg-surface-container-lowest flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-xs text-on-primary">
            OS
          </div>
          <div>
            <span className="text-sm font-bold text-on-surface tracking-tight">PlacementOS</span>
            <span className="text-[10px] text-outline block font-mono">Candidate Setup</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-primary font-semibold">
            {currentStep} / 6
          </span>
          <div className="w-28 h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-tertiary rounded-full"
              animate={{ width: `${(currentStep / 6) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </header>

      {/* ── Body: sidebar + form ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left sidebar — step timeline (hidden on mobile) ── */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-outline-variant/20 bg-surface-container-lowest px-6 py-8 gap-2">
          <p className="text-xs font-mono text-outline uppercase tracking-widest mb-4">Setup Steps</p>
          {STEPS.map(step => {
            const Icon = step.icon;
            const done    = currentStep > step.num;
            const active  = currentStep === step.num;
            return (
              <div key={step.num} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${active ? 'bg-primary/10 border border-primary/30' : 'border border-transparent'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold transition-all ${done ? 'bg-tertiary/20 text-tertiary' : active ? 'bg-primary text-on-primary' : 'bg-surface-container text-outline'}`}>
                  {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${active ? 'text-on-surface' : done ? 'text-on-surface-variant' : 'text-outline'}`}>
                    {step.label}
                  </p>
                  <p className="text-[10px] font-mono text-outline">Step {step.num}</p>
                </div>
              </div>
            );
          })}

          {/* Divider + hint */}
          <div className="mt-auto pt-6 border-t border-outline-variant/20">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-tertiary/5 border border-tertiary/20">
              <span className="h-1.5 w-1.5 rounded-full bg-tertiary animate-pulse shrink-0" />
              <p className="text-[11px] text-on-surface-variant leading-tight">AI adapts your roadmap based on your answers</p>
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
                  className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-error-container/30 border border-error/30 text-xs text-error"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {validationError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form card */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 shadow-xl overflow-hidden">

              {/* Card top bar */}
              <div className="px-6 py-4 border-b border-outline-variant/20 bg-surface-container flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-outline uppercase tracking-widest block">Step {currentStep} of 6</span>
                  <span className="text-sm font-bold text-on-surface">{STEPS[currentStep - 1].label}</span>
                </div>
                <Badge variant="primary" size="sm">
                  {currentStep < 6 ? 'In Progress' : 'Ready'}
                </Badge>
              </div>

              <div className="px-6 py-6">
                <AnimatePresence mode="wait">

                  {/* ── STEP 1: Academic Profile ── */}
                  {currentStep === 1 && (
                    <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-on-surface">Academic & College Profile</h2>
                        <p className="text-sm text-on-surface-variant mt-1">Tell us where you're studying to calibrate your campus recruitment eligibility.</p>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-mono text-outline block mb-1.5">College / University Name</label>
                          <input type="text" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} placeholder="e.g. PSG College of Technology" className={inputCls} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-mono text-outline block mb-1.5">Degree</label>
                            <select value={formData.degree} onChange={e => setFormData({ ...formData, degree: e.target.value })} className={selectCls}>
                              <option value="B.Tech">B.Tech / B.E.</option>
                              <option value="M.Tech">M.Tech / M.E.</option>
                              <option value="BCA/MCA">BCA / MCA</option>
                              <option value="B.Sc/M.Sc">B.Sc / M.Sc</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-mono text-outline block mb-1.5">Graduation Year</label>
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
                            <label className="text-xs font-mono text-outline block mb-1.5">Branch / Major</label>
                            <input type="text" value={formData.branch} onChange={e => setFormData({ ...formData, branch: e.target.value })} placeholder="e.g. Computer Science" className={inputCls} />
                          </div>
                          <div>
                            <label className="text-xs font-mono text-outline block mb-1.5">Current CGPA</label>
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
                        <h2 className="text-lg font-bold text-on-surface">Resume Baseline Scan</h2>
                        <p className="text-sm text-on-surface-variant mt-1">Our AI parser checks ATS keywords, quantifiable metrics, and tech stack alignment.</p>
                      </div>
                      <div
                        onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${isDragOver ? 'border-primary bg-primary/5' : 'border-outline-variant/40 bg-surface-container hover:border-primary/50'}`}
                      >
                        <input type="file" accept=".pdf,.docx,.doc" onChange={handleFileInput} className="hidden" id="resume-upload" />
                        <label htmlFor="resume-upload" className="cursor-pointer space-y-3 block">
                          <div className="w-12 h-12 rounded-2xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center mx-auto">
                            <UploadCloud className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-on-surface">Drop your resume here</p>
                            <p className="text-xs text-outline mt-0.5">or <span className="text-primary underline">browse files</span> · PDF / DOCX · Max 5MB</p>
                          </div>
                        </label>
                      </div>
                      {formData.resumeFile && (
                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-tertiary/5 border border-tertiary/20">
                          <File className="w-4 h-4 text-tertiary shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-on-surface truncate">{formData.resumeFile.name}</p>
                            <p className="text-[10px] font-mono text-outline">{formData.resumeFile.size}</p>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                        </div>
                      )}
                      <p className="text-xs text-outline text-center">Skipping is fine — you can upload later from the Resume page.</p>
                    </motion.div>
                  )}

                  {/* ── STEP 3: Target Role ── */}
                  {currentStep === 3 && (
                    <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-on-surface">Select Target Role</h2>
                        <p className="text-sm text-on-surface-variant mt-1">This sets benchmark cutoffs, interview question patterns, and your roadmap topics.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {TARGET_ROLES.map(role => {
                          const active = formData.targetRole === role.id;
                          const Icon = role.icon;
                          return (
                            <button key={role.id} type="button" onClick={() => setFormData({ ...formData, targetRole: role.id })}
                              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${active ? 'bg-primary/10 border-primary/50 shadow-md' : 'bg-surface-container border-outline-variant/20 hover:border-primary/30'}`}
                            >
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-primary'}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${active ? 'text-on-surface' : 'text-on-surface-variant'}`}>{role.title}</p>
                                <p className="text-[11px] text-outline mt-0.5 line-clamp-2">{role.desc}</p>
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
                        <h2 className="text-lg font-bold text-on-surface">Target Companies</h2>
                        <p className="text-sm text-on-surface-variant mt-1">Pick your dream employers — grouped by tier. This calibrates question difficulty and hiring rubrics.</p>
                      </div>

                      {/* Tier groups */}
                      {[
                        { tier: 'Tier-1', label: 'Tier-1', sub: 'FAANG & Top Product', color: 'text-tertiary', bg: 'bg-tertiary/10 border-tertiary/30' },
                        { tier: 'Tier-2', label: 'Tier-2', sub: 'High Growth & SaaS Unicorns', color: 'text-primary', bg: 'bg-primary/10 border-primary/30' },
                        { tier: 'Tier-3', label: 'Tier-3', sub: 'Enterprise IT & Services', color: 'text-secondary', bg: 'bg-secondary/10 border-secondary/30' },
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
                                  className={`px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${active ? `${group.bg} ${group.color} font-bold` : 'bg-surface-container border-outline-variant/20 text-on-surface-variant hover:border-outline/40'}`}
                                >
                                  <span className="text-xs font-semibold truncate">{co.name}</span>
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${active ? 'bg-current border-current' : 'border-outline-variant/30'}`}>
                                    {active && <Check className="w-2.5 h-2.5 text-surface-container-lowest" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {formData.targetCompanies.length > 0 && (
                        <p className="text-xs font-mono text-outline text-right">
                          {formData.targetCompanies.length} selected
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* ── STEP 5: Prep Goal ── */}
                  {currentStep === 5 && (
                    <motion.div key="s5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-on-surface">Preparation Goal</h2>
                        <p className="text-sm text-on-surface-variant mt-1">Sets roadmap pacing and assessment intensity thresholds.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {PREP_GOALS.map(goal => {
                          const active = formData.prepGoal === goal.id;
                          const Icon = goal.icon;
                          return (
                            <button key={goal.id} type="button" onClick={() => setFormData({ ...formData, prepGoal: goal.id })}
                              className={`p-4 rounded-xl border text-left flex flex-col gap-3 transition-all ${active ? 'bg-primary/10 border-primary/50 shadow-md' : 'bg-surface-container border-outline-variant/20 hover:border-primary/30'}`}
                            >
                              {/* Top row: icon + title + duration */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-primary'}`}>
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <span className={`text-sm font-bold leading-tight ${active ? 'text-on-surface' : 'text-on-surface-variant'}`}>{goal.title}</span>
                                </div>
                                <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full shrink-0 border ${active ? 'bg-primary/20 text-primary border-primary/30' : 'bg-surface-container-high text-outline border-outline-variant/20'}`}>
                                  {goal.duration}
                                </span>
                              </div>
                              {/* Description */}
                              <p className="text-xs text-outline leading-relaxed">{goal.desc}</p>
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
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-tertiary flex items-center justify-center shadow-lg shadow-primary/20">
                          <CheckCircle2 className="w-8 h-8 text-on-primary" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-on-surface">You're all set, {candidateName.split(' ')[0]}!</h2>
                          <p className="text-sm text-on-surface-variant mt-1 max-w-sm mx-auto">Your cockpit is calibrated. Start the diagnostic assessment to unlock your personalized roadmap.</p>
                        </div>
                      </div>
                      <div className="text-left rounded-xl bg-surface-container border border-outline-variant/20 divide-y divide-outline-variant/10 overflow-hidden">
                        {[
                          { label: 'College',   value: formData.college || '—' },
                          { label: 'Role',      value: formData.targetRole },
                          { label: 'Companies', value: formData.targetCompanies.join(', ') || '—' },
                          { label: 'Goal',      value: PREP_GOALS.find(g => g.id === formData.prepGoal)?.title || '—' },
                        ].map(row => (
                          <div key={row.label} className="flex items-center justify-between px-4 py-2.5 text-xs">
                            <span className="text-outline font-mono">{row.label}</span>
                            <span className="font-semibold text-on-surface text-right max-w-[60%] truncate">{row.value}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* ── Card footer ── */}
              <div className="px-6 py-4 border-t border-outline-variant/20 bg-surface-container flex items-center justify-between">
                {currentStep > 1 ? (
                  <button onClick={() => { setValidationError(''); setCurrentStep(p => p - 1); }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                ) : <div />}

                <Button
                  variant="primary"
                  size="md"
                  onClick={validateAndProceed}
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
