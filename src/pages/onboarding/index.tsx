import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Code2,
  Briefcase,
  Building2,
  FileText,
  UploadCloud,
  CheckCircle2,
  Check,
  X,
  AlertCircle,
  File,
  Layers,
  Database,
  Cpu,
  Target,
  Clock,
  Play,
  Zap,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { useAuthStore } from '../../store';
import { useUserStore } from '../../store/userStore';

// Target Roles
const TARGET_ROLES = [
  {
    id: 'Software Engineer',
    title: 'Software Engineer',
    desc: 'Core Algorithms, Data Structures, System Design & Concurrency',
    icon: Code2,
  },
  {
    id: 'Full Stack Developer',
    title: 'Full Stack Developer',
    desc: 'Frontend SPAs, REST APIs, Database Architecture & Deployment',
    icon: Layers,
  },
  {
    id: 'Frontend Developer',
    title: 'Frontend Developer',
    desc: 'React, Modern CSS, Performance Optimization, Web Vitals',
    icon: Cpu,
  },
  {
    id: 'Backend Developer',
    title: 'Backend Developer',
    desc: 'Distributed Systems, Microservices, Caching & Relational DBs',
    icon: Database,
  },
  {
    id: 'Data Analyst',
    title: 'Data Analyst',
    desc: 'SQL, Analytics, Business Intelligence & Statistical Modeling',
    icon: Briefcase,
  },
  {
    id: 'AI/ML Engineer',
    title: 'AI/ML Engineer',
    desc: 'Python, Neural Networks, Model Tuning & LLM Integrations',
    icon: Sparkles,
  },
];

// Target Companies
const TARGET_COMPANIES = [
  { id: 'Google', name: 'Google', tier: 'Tier-1 Product' },
  { id: 'Microsoft', name: 'Microsoft', tier: 'Tier-1 Product' },
  { id: 'Amazon', name: 'Amazon', tier: 'Tier-1 Product' },
  { id: 'Zoho', name: 'Zoho', tier: 'Product Engineering' },
  { id: 'TCS', name: 'TCS', tier: 'Digital / Prime' },
  { id: 'Infosys', name: 'Infosys', tier: 'Specialist Programmer' },
  { id: 'Accenture', name: 'Accenture', tier: 'Advanced Tech' },
  { id: 'Freshworks', name: 'Freshworks', tier: 'SaaS Unicorn' },
  { id: 'Adobe', name: 'Adobe', tier: 'Tier-1 Product' },
];

// Preparation Goals
const PREP_GOALS = [
  {
    id: 'tier1_product',
    title: 'Tier-1 Product Placement',
    desc: 'Targeting Google, Amazon, Microsoft with 30+ LPA compensation benchmarks.',
    duration: '60–90 Days',
    icon: Target,
  },
  {
    id: '30day_blitz',
    title: '30-Day Accelerated Placement Blitz',
    desc: 'Intensive daily sprints to clear imminent on-campus hiring drive cutoffs.',
    duration: '30 Days',
    icon: Zap,
  },
  {
    id: 'first_job',
    title: 'High-Conversion First Tech Job',
    desc: 'Solid foundation in aptitude, problem solving, and clean conversational interview skills.',
    duration: '45 Days',
    icon: Briefcase,
  },
  {
    id: 'mastery',
    title: 'Comprehensive CS & System Mastery',
    desc: 'Holistic coverage of Algorithms, System Design, LLD, and behavioral leadership loops.',
    duration: '90 Days',
    icon: Layers,
  },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setTargetRole, setTargetCompanies, updateProfile } = useUserStore();

  const candidateName = user?.name || 'Akilan';

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 6;

  // Form State
  const [formData, setFormData] = useState({
    degree: 'B.Tech',
    college: 'PSG College of Technology',
    branch: 'Computer Science & Engineering',
    graduationYear: '2026',
    cgpa: '8.8',
    resumeFile: { name: 'Akilan_Resume_2026.pdf', size: '142 KB' } as { name: string; size: string } | null,
    targetRole: 'Full Stack Developer',
    targetCompanies: ['Google', 'Amazon', 'Microsoft', 'Zoho'] as string[],
    prepGoal: 'tier1_product',
  });

  const [validationError, setValidationError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const toggleCompany = (companyId: string) => {
    setFormData((prev) => ({
      ...prev,
      targetCompanies: prev.targetCompanies.includes(companyId)
        ? prev.targetCompanies.filter((c) => c !== companyId)
        : [...prev.targetCompanies, companyId],
    }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setFormData((prev) => ({
        ...prev,
        resumeFile: { name: file.name, size: `${Math.round(file.size / 1024)} KB` },
      }));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData((prev) => ({
        ...prev,
        resumeFile: { name: file.name, size: `${Math.round(file.size / 1024)} KB` },
      }));
    }
  };

  const validateAndProceed = () => {
    setValidationError('');

    if (currentStep === 1) {
      if (!formData.college.trim() || !formData.branch.trim()) {
        setValidationError('Please enter your college name and academic branch.');
        return;
      }
    }

    if (currentStep === 3) {
      if (!formData.targetRole) {
        setValidationError('Please select a target role.');
        return;
      }
    }

    if (currentStep === 4) {
      if (formData.targetCompanies.length === 0) {
        setValidationError('Please select at least 1 target company.');
        return;
      }
    }

    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Step 6 completed: Save to user store and launch assessment!
      setTargetRole(formData.targetRole);
      setTargetCompanies(formData.targetCompanies);
      updateProfile({
        college: formData.college,
        degree: formData.degree,
        branch: formData.branch,
        graduationYear: formData.graduationYear,
        cgpa: formData.cgpa,
      });
      navigate('/app/aptitude');
    }
  };

  const handlePrev = () => {
    setValidationError('');
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const stepTitles = [
    'Basic Profile',
    'Upload Resume',
    'Select Target Role',
    'Select Target Companies',
    'Choose Preparation Goal',
    'Start Assessment',
  ];

  return (
    <div className="min-h-screen bg-[#060608] text-white flex flex-col justify-between font-sans selection:bg-primary-500/30 selection:text-white">
      {/* Top Wizard Navigation */}
      <header className="px-6 py-4 border-b border-[#1E1E28] bg-[#0A0A0E] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-violet-600 flex items-center justify-center font-bold text-xs text-white shadow-glow-primary">
            OS
          </div>
          <div>
            <span className="text-sm font-bold text-white tracking-tight">AI Placement Readiness OS</span>
            <span className="text-[10px] text-[#8E8EA0] block font-mono">Candidate Onboarding Setup</span>
          </div>
        </div>

        {/* Progress Stepper: 1 / 6, 2 / 6... */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-primary-300">
            Step {currentStep} / {totalSteps}
          </span>
          <div className="w-24 sm:w-36 h-2 rounded-full bg-[#161622] overflow-hidden">
            <motion.div
              className="h-full bg-primary-500 rounded-full"
              initial={{ width: '16%' }}
              animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </header>

      {/* Main Form Body */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 flex flex-col justify-center">
        <Card variant="ai" className="p-6 md:p-8 space-y-6 border-primary-500/30 bg-[#0C0C12]">
          {/* Step Indicator Header */}
          <div className="flex items-center justify-between border-b border-[#1C1C28] pb-3">
            <span className="text-xs font-mono uppercase text-[#8E8EA0] font-semibold">
              Step {currentStep}: {stepTitles[currentStep - 1]}
            </span>
            <span className="text-[11px] text-[#636375] font-mono">
              {currentStep === totalSteps ? 'Ready to launch' : 'Guided Setup'}
            </span>
          </div>

          {/* Validation Error Alert */}
          {validationError && (
            <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/50 flex items-center gap-2 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{validationError}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ============================================================
                STEP 1: BASIC PROFILE
            ============================================================ */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white tracking-tight">Academic & College Profile</h2>
                  <p className="text-xs text-[#8E8EA0]">
                    Tell us where you are studying to calibrate your campus recruitment eligibility.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs text-[#8E8EA0] font-mono block mb-1">College / University Name</label>
                    <input
                      type="text"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      placeholder="e.g. PSG College of Technology"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#09090D] border border-[#22222E] text-sm text-white focus:outline-none focus:border-primary-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[#8E8EA0] font-mono block mb-1">Degree</label>
                      <select
                        value={formData.degree}
                        onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#09090D] border border-[#22222E] text-xs text-white focus:outline-none focus:border-primary-500"
                      >
                        <option value="B.Tech">B.Tech / B.E.</option>
                        <option value="M.Tech">M.Tech / M.E.</option>
                        <option value="BCA/MCA">BCA / MCA</option>
                        <option value="B.Sc/M.Sc">B.Sc / M.Sc</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-[#8E8EA0] font-mono block mb-1">Graduation Year</label>
                      <select
                        value={formData.graduationYear}
                        onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#09090D] border border-[#22222E] text-xs text-white focus:outline-none focus:border-primary-500"
                      >
                        <option value="2025">2025</option>
                        <option value="2026">2026 (Batch of 2026)</option>
                        <option value="2027">2027</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[#8E8EA0] font-mono block mb-1">Branch / Major</label>
                      <input
                        type="text"
                        value={formData.branch}
                        onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                        placeholder="e.g. Computer Science"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#09090D] border border-[#22222E] text-xs text-white focus:outline-none focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#8E8EA0] font-mono block mb-1">Current CGPA</label>
                      <input
                        type="text"
                        value={formData.cgpa}
                        onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                        placeholder="e.g. 8.8"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#09090D] border border-[#22222E] text-xs text-white focus:outline-none focus:border-primary-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 2: UPLOAD RESUME
            ============================================================ */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white tracking-tight">Upload Resume for Baseline Scan</h2>
                  <p className="text-xs text-[#8E8EA0]">
                    Our parser checks for ATS keywords, quantifiable metrics, and tech stack alignment.
                  </p>
                </div>

                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed p-8 rounded-2xl text-center transition-all cursor-pointer ${
                    isDragOver ? 'border-primary-400 bg-primary-950/20' : 'border-[#22222E] bg-[#09090D]'
                  }`}
                >
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={handleFileInput}
                    className="hidden"
                    id="resume-upload-input"
                  />
                  <label htmlFor="resume-upload-input" className="cursor-pointer space-y-2 block">
                    <div className="w-12 h-12 rounded-xl bg-[#14141E] border border-[#22222E] flex items-center justify-center mx-auto text-primary-400">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-semibold text-white">
                      Drag & drop your resume here, or <span className="text-primary-400 underline">browse</span>
                    </h4>
                    <p className="text-[11px] text-[#636375]">PDF or DOCX supported (Max 5MB)</p>
                  </label>
                </div>

                {formData.resumeFile && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <File className="w-5 h-5 text-emerald-400" />
                      <div>
                        <span className="text-xs font-bold text-white block">{formData.resumeFile.name}</span>
                        <span className="text-[10px] text-[#8E8EA0] font-mono">{formData.resumeFile.size} • Verified</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">Ready ✓</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* ============================================================
                STEP 3: SELECT TARGET ROLE
            ============================================================ */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white tracking-tight">Select Target Role</h2>
                  <p className="text-xs text-[#8E8EA0]">
                    Your selected role influences all benchmark cutoffs, interview prompts, and roadmap topics.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {TARGET_ROLES.map((role) => {
                    const isSelected = formData.targetRole === role.id;
                    const Icon = role.icon;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, targetRole: role.id })}
                        className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                          isSelected
                            ? 'bg-primary-950/40 border-primary-500 text-white shadow-glow-primary'
                            : 'bg-[#09090D] border-[#1E1E28] text-[#8E8EA0] hover:text-white hover:border-[#2C2C3E]'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                          isSelected ? 'bg-primary-600 border-primary-400 text-white' : 'bg-[#14141C] border-[#22222E] text-primary-400'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{role.title}</h4>
                          <p className="text-[11px] text-[#8E8EA0] mt-0.5 line-clamp-2">{role.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 4: SELECT TARGET COMPANIES
            ============================================================ */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white tracking-tight">Select Target Companies</h2>
                  <p className="text-xs text-[#8E8EA0]">
                    Choose the employers you plan to target to calibrate question difficulty and hiring rubrics.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {TARGET_COMPANIES.map((company) => {
                    const isSelected = formData.targetCompanies.includes(company.id);
                    return (
                      <button
                        key={company.id}
                        type="button"
                        onClick={() => toggleCompany(company.id)}
                        className={`p-3.5 rounded-xl border text-left flex flex-col justify-between min-h-[74px] transition-all ${
                          isSelected
                            ? 'bg-primary-950/40 border-primary-500 text-white shadow-glow-primary'
                            : 'bg-[#09090D] border-[#1E1E28] text-[#8E8EA0] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-bold text-white">{company.name}</span>
                          <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                            isSelected ? 'bg-primary-600 border-primary-400 text-white' : 'border-[#2E2E3E]'
                          }`}>
                            {isSelected && <Check className="w-2.5 h-2.5" />}
                          </div>
                        </div>
                        <span className="text-[10px] text-[#636375] font-mono">{company.tier}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 5: CHOOSE PREPARATION GOAL
            ============================================================ */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white tracking-tight">Choose Preparation Goal</h2>
                  <p className="text-xs text-[#8E8EA0]">
                    Select your primary objective to set roadmap pacing and assessment thresholds.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {PREP_GOALS.map((goal) => {
                    const isSelected = formData.prepGoal === goal.id;
                    const Icon = goal.icon;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, prepGoal: goal.id })}
                        className={`p-4 rounded-xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                          isSelected
                            ? 'bg-primary-950/40 border-primary-500 text-white shadow-glow-primary'
                            : 'bg-[#09090D] border-[#1E1E28] text-[#8E8EA0] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4 text-primary-400" />
                            <h4 className="text-xs font-bold text-white">{goal.title}</h4>
                          </div>
                          <Badge variant={isSelected ? 'success' : 'outline'} size="xs">
                            {goal.duration}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-[#8E8EA0] leading-relaxed">{goal.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 6: START ASSESSMENT
            ============================================================ */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-5"
              >
                <div className="space-y-1 text-center">
                  <Badge variant="success" size="sm" className="mx-auto">
                    Setup Complete
                  </Badge>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Ready to Start Diagnostic Assessment
                  </h2>
                  <p className="text-xs text-[#8E8EA0] max-w-md mx-auto leading-relaxed">
                    Your candidate profile has been calibrated. Take Round 01 (Aptitude & Logic) to establish your baseline and identify primary skill gaps.
                  </p>
                </div>

                {/* Profile Summary Card */}
                <div className="p-4 rounded-xl bg-[#09090E] border border-[#1E1E28] space-y-2.5 text-xs">
                  <div className="flex justify-between border-b border-[#181822] pb-2">
                    <span className="text-[#8E8EA0]">Candidate:</span>
                    <span className="font-bold text-white">{candidateName} ({formData.college})</span>
                  </div>
                  <div className="flex justify-between border-b border-[#181822] pb-2">
                    <span className="text-[#8E8EA0]">Target Role:</span>
                    <span className="font-bold text-primary-400">{formData.targetRole}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#181822] pb-2">
                    <span className="text-[#8E8EA0]">Target Companies:</span>
                    <span className="font-bold text-white">{formData.targetCompanies.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8E8EA0]">Initial Assessment:</span>
                    <span className="font-bold text-emerald-400">Round 01: Quantitative & Logic (30 MCQs)</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1C1C28]">
            {currentStep > 1 ? (
              <Button variant="ghost" size="sm" onClick={handlePrev} leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Previous
              </Button>
            ) : (
              <div />
            )}

            <Button
              variant="primary"
              size="md"
              onClick={validateAndProceed}
              rightIcon={currentStep === totalSteps ? <Play className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            >
              {currentStep === totalSteps ? 'Start Diagnostic Assessment' : 'Continue'}
            </Button>
          </div>
        </Card>
      </main>

      {/* Footer disclaimer */}
      <footer className="py-4 text-center text-xs text-[#636375] border-t border-[#14141E]">
        AI Placement Readiness OS • Mock Client State • Zero External Server Transmission
      </footer>
    </div>
  );
};

export default OnboardingPage;
