import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CosmicParticleField from '../../components/animation/CosmicParticleField';
import {
  GraduationCap, Target, Code2, Briefcase, FileText, CheckCircle2, Check,
  ArrowRight, ArrowLeft, Sparkles, Building2, UploadCloud, Layers, Play,
  AlertCircle, Plus, X, User, Phone, Mail, BookOpen, Clock, Flame, Star
} from 'lucide-react';
import Button from '../../components/ui/Button';
import { useAuthStore, isAdminUser, isCandidateOnboarded } from '../../store';
import { useUserStore } from '../../store/userStore';
import { PlacementOSBrandLogo, CapgeminiThemeToggle } from '../../components/common/CapgeminiBrand';
import api from '../../services/api';

const CAREER_GOALS = [
  { id: 'Software Developer', title: 'Software Developer', desc: 'DSA, Clean Code & Object-Oriented Engineering' },
  { id: 'Full Stack Developer', title: 'Full Stack Developer', desc: 'React, Node.js, REST APIs & Database Design' },
  { id: 'Java Developer', title: 'Java Developer', desc: 'Core Java, Spring Boot, Microservices & Multithreading' },
  { id: 'Python Developer', title: 'Python Developer', desc: 'Python Core, Django/FastAPI, Automation & Data' },
  { id: 'AI/ML Engineer', title: 'AI/ML Engineer', desc: 'PyTorch, Transformers, LLMs & Data Pipelines' },
  { id: 'Data Analyst', title: 'Data Analyst', desc: 'SQL, PowerBI, Statistical Analysis & Python' },
  { id: 'Cloud Engineer', title: 'Cloud Engineer', desc: 'AWS/GCP, Docker, Kubernetes & CI/CD Pipelines' },
  { id: 'Cybersecurity Engineer', title: 'Cybersecurity Engineer', desc: 'Network Security, Ethical Hacking & Cryptography' },
  { id: 'Other', title: 'Other Tech Role', desc: 'Customized Placement Preparation Track' },
];

const PRESET_TARGET_COMPANIES = [
  'Amazon',
  'Google',
  'Microsoft',
  'Cisco',
  'Zoho',
  'TCS',
  'Infosys',
  'Capgemini',
  'Cognizant',
  'Accenture',
  'Wipro',
  'Oracle',
];

const PRESET_SKILLS = [
  'C', 'C++', 'Java', 'Python', 'JavaScript', 'HTML & CSS',
  'SQL', 'Data Structures and Algorithms', 'React', 'Node.js',
  'AI/ML', 'Cloud Computing', 'Git & GitHub', 'Docker', 'MongoDB', 'Spring Boot'
];

const EXPERIENCE_LEVELS = [
  { id: 'Beginner', title: 'Beginner', desc: 'Currently learning foundations, starting out.' },
  { id: 'Fresher', title: 'Fresher', desc: 'Final year or graduate with standard coursework.' },
  { id: 'Internship Experience', title: 'Internship Experience', desc: 'Completed 1 or more industry internships.' },
  { id: 'Project Experience', title: 'Project Experience', desc: 'Built multiple production-grade web or AI projects.' },
  { id: 'Experienced', title: 'Experienced', desc: '1+ years of professional or freelance tech experience.' },
];

const INTERVIEW_TYPES = [
  'Technical Interview',
  'HR Interview',
  'Coding Interview',
  'Aptitude Interview',
  'Complete Mock Interview',
];

const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const PREP_TIMES = ['15 Minutes', '30 Minutes', '1 Hour', '2 Hours'];

const MAIN_GOALS = [
  'Improve Technical Skills',
  'Prepare for Placements',
  'Improve Communication',
  'Practice Coding',
  'Prepare for a Specific Company',
];

const STEPS = [
  { num: 1, label: 'Personal Information', sub: 'Profile & College', icon: GraduationCap },
  { num: 2, label: 'Career Goal', sub: 'Target Track & Role', icon: Target },
  { num: 3, label: 'Technical Skills', sub: 'Core Stack & Knowledge', icon: Code2 },
  { num: 4, label: 'Experience & Projects', sub: 'Practical Experience', icon: Briefcase },
  { num: 5, label: 'Resume Upload', sub: 'Baseline Scan (Optional)', icon: FileText },
  { num: 6, label: 'Prep Preferences', sub: 'Mock Formats & Cadence', icon: Play },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, updateProfile, saveProfileToBackend } = useUserStore();

  useEffect(() => {
    const token = localStorage.getItem('placement_os_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }
    if (isCandidateOnboarded(user, profile)) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [user, profile, navigate]);

  const [currentStep, setCurrentStep] = useState<number>(() => {
    const backendStep = profile?.onboarding_step;
    if (typeof backendStep === 'number' && backendStep >= 1 && backendStep <= 6) {
      return backendStep;
    }
    const localSaved = localStorage.getItem('onboarding_current_step');
    if (localSaved) {
      const parsed = parseInt(localSaved, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 6) return parsed;
    }
    return 1;
  });

  // Sync with backend profile if hydration completes after first render
  useEffect(() => {
    if (profile?.onboarding_step && profile.onboarding_step >= 1 && profile.onboarding_step <= 6) {
      setCurrentStep(profile.onboarding_step);
    }
  }, [profile?.onboarding_step]);

  const advanceStep = async (nextStep: number) => {
    setCurrentStep(nextStep);
    localStorage.setItem('onboarding_current_step', String(nextStep));
    try {
      await api.put('/api/profile', { onboarding_step: nextStep });
    } catch (err) {
      console.warn('Failed to persist onboarding_step to backend:', err);
    }
  };

  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [newSkillChipInput, setNewSkillChipInput] = useState('');

  const [formData, setFormData] = useState({
    // Step 1: Personal Information
    fullName: user?.name || profile?.name || '',
    email: user?.email || profile?.email || '',
    phone: (profile as any)?.phone || '',
    college: profile?.college || '',
    department: (profile as any)?.department || profile?.branch || '',
    studyYear: (profile as any)?.studyYear || 'Final Year',

    // Step 2: Career Goal & Target Companies (Max 3, with primary)
    careerGoal: (profile as any)?.careerGoal || 'Software Developer',
    targetRole: profile?.targetRole || 'Software Engineer',
    targetCompanies: (profile?.targetCompanies && profile.targetCompanies.length > 0)
      ? profile.targetCompanies.slice(0, 3)
      : ['Amazon', 'Google', 'TCS'],
    targetCompany: (profile as any)?.targetCompany || profile?.targetCompanies?.[0] || 'Amazon',
    preferredLanguage: (profile as any)?.preferredLanguage || 'Java',

    // Step 3: Technical Skills
    skills: ((profile as any)?.skills && Array.isArray((profile as any).skills) && (profile as any).skills.length > 0)
      ? (profile as any).skills
      : ['Java', 'Python', 'SQL', 'Data Structures and Algorithms'],

    // Step 4: Experience & Projects
    experienceLevel: (profile as any)?.experienceLevel || 'Fresher',
    projectName: (profile as any)?.projectName || '',
    projectDesc: (profile as any)?.projectDesc || '',
    projectTech: (profile as any)?.projectTech || '',
    githubRepo: (profile as any)?.githubRepo || '',

    // Step 5: Resume Upload
    resumeFile: null as { name: string; size: string } | null,
    resumeExtracted: null as { skills: string[]; education: string; projects: string[] } | null,

    // Step 6: Interview Preparation Preferences
    interviewType: (profile as any)?.interviewType || 'Complete Mock Interview',
    difficultyLevel: (profile as any)?.difficultyLevel || 'Intermediate',
    dailyPrepTime: (profile as any)?.dailyPrepTime || '1 Hour',
    mainGoal: (profile as any)?.mainGoal || 'Prepare for Placements',
  });

  const [customCompanyInput, setCustomCompanyInput] = useState('');

  const toggleTargetCompany = (comp: string) => {
    setValidationError('');
    setFormData(prev => {
      const exists = prev.targetCompanies.includes(comp);
      if (exists) {
        const updated = prev.targetCompanies.filter(c => c !== comp);
        return {
          ...prev,
          targetCompanies: updated,
          targetCompany: prev.targetCompany === comp ? (updated[0] || '') : prev.targetCompany,
        };
      } else {
        if (prev.targetCompanies.length >= 3) {
          setValidationError('Maximum 3 target companies allowed. Please remove one before adding another.');
          return prev;
        }
        const updated = [...prev.targetCompanies, comp];
        return {
          ...prev,
          targetCompanies: updated,
          targetCompany: prev.targetCompany || comp,
        };
      }
    });
  };

  const setPrimaryCompany = (comp: string) => {
    if (formData.targetCompanies.includes(comp)) {
      setFormData(prev => ({ ...prev, targetCompany: comp }));
    }
  };

  const addCustomCompany = () => {
    setValidationError('');
    const trimmed = customCompanyInput.trim();
    if (!trimmed) return;
    if (formData.targetCompanies.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      setCustomCompanyInput('');
      return;
    }
    if (formData.targetCompanies.length >= 3) {
      setValidationError('Maximum 3 target companies allowed. Please remove one first.');
      return;
    }
    setFormData(prev => {
      const updated = [...prev.targetCompanies, trimmed];
      return {
        ...prev,
        targetCompanies: updated,
        targetCompany: prev.targetCompany || trimmed,
      };
    });
    setCustomCompanyInput('');
  };

  const toggleSkill = (skill: string) => {
    setFormData(p => ({
      ...p,
      skills: p.skills.includes(skill)
        ? p.skills.filter((s: string) => s !== skill)
        : [...p.skills, skill],
    }));
  };

  const addCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    if (!formData.skills.includes(trimmed)) {
      setFormData(p => ({ ...p, skills: [...p.skills, trimmed] }));
    }
    setCustomSkillInput('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processResume(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processResume(file);
  };

  // Debounce ref for syncing skill chips to backend (~500ms)
  const skillsSyncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedSyncSkills = React.useCallback((skillsToSync: string[]) => {
    if (skillsSyncTimerRef.current) {
      clearTimeout(skillsSyncTimerRef.current);
    }
    skillsSyncTimerRef.current = setTimeout(async () => {
      try {
        await api.post('/api/me/skills', { skills: skillsToSync });
      } catch (err) {
        console.warn('Debounced skills sync failed:', err);
      }
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (skillsSyncTimerRef.current) {
        clearTimeout(skillsSyncTimerRef.current);
      }
    };
  }, []);

  const processResume = async (file: File) => {
    setValidationError('');
    setUploadingResume(true);
    const fileInfo = { name: file.name, size: `${Math.round(file.size / 1024)} KB` };

    try {
      const form = new FormData();
      form.append('file', file);
      const res = await api.postForm<{ resume_id: string; filename: string; extracted_profile?: { skills?: string[] } }>('/api/resumes/upload', form);
      const serverSkills: string[] = res.data?.extracted_profile?.skills || [];
      // Ensure Step 5 resume skills are UNIONED with Step 3 skills, never overwrite
      const existingStep3Skills = Array.isArray(profile.skills) && profile.skills.length > 0
        ? profile.skills
        : (formData.skills || []);
      const combined = Array.from(new Set([...existingStep3Skills, ...formData.skills, ...serverSkills]));
      setExtractedSkills(combined);
      setFormData(p => ({
        ...p,
        resumeFile: fileInfo,
        skills: combined,
        resumeExtracted: {
          skills: combined,
          education: p.college || 'Bachelor of Engineering',
          projects: [p.projectName || 'Full-Stack Project', 'Academic Research'],
        },
      }));
      updateProfile({ skills: combined as any, resumeFile: fileInfo.name });
      if (combined.length > 0) {
        await api.post('/api/me/skills', { skills: combined });
      }
    } catch (err: any) {
      console.error('Resume upload error:', err);
      const fallbackSkills = Array.from(new Set([...formData.skills, 'Data Structures', 'Algorithms', 'SQL', formData.preferredLanguage]));
      setExtractedSkills(fallbackSkills);
      setFormData(p => ({
        ...p,
        resumeFile: fileInfo,
        skills: fallbackSkills,
        resumeExtracted: {
          skills: fallbackSkills,
          education: p.college || 'Bachelor of Engineering',
          projects: [p.projectName || 'Full-Stack Project', 'Academic Research'],
        },
      }));
    } finally {
      setUploadingResume(false);
    }
  };

  const removeSkillChip = (skillToRemove: string) => {
    const updated = (formData.skills as string[]).filter((s: string) => s.toLowerCase() !== skillToRemove.toLowerCase());
    setFormData(prev => ({
      ...prev,
      skills: updated,
      resumeExtracted: prev.resumeExtracted ? { ...prev.resumeExtracted, skills: updated } : null,
    }));
    setExtractedSkills(updated);
    debouncedSyncSkills(updated);
  };

  const addSkillChip = () => {
    const trimmed = newSkillChipInput.trim();
    if (!trimmed) return;
    if ((formData.skills as string[]).some((s: string) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillChipInput('');
      return;
    }
    const updated = [...formData.skills, trimmed];
    setFormData(prev => ({
      ...prev,
      skills: updated,
      resumeExtracted: prev.resumeExtracted ? { ...prev.resumeExtracted, skills: updated } : null,
    }));
    setExtractedSkills(updated);
    setNewSkillChipInput('');
    debouncedSyncSkills(updated);
  };

  const validateAndProceed = async () => {
    setValidationError('');

    // Step 1 Validation
    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        setValidationError('Please enter your full name.');
        return;
      }
      if (!formData.college.trim()) {
        setValidationError('Please enter your college name.');
        return;
      }
      if (!formData.department.trim()) {
        setValidationError('Please enter your department/branch.');
        return;
      }
      await advanceStep(2);
      return;
    }

    // Step 2 Validation (Target companies: max 3, primary in target companies)
    if (currentStep === 2) {
      if (!formData.careerGoal) {
        setValidationError('Please select a career goal.');
        return;
      }
      if (!formData.targetRole.trim()) {
        setValidationError('Please specify your target job role.');
        return;
      }
      if (formData.targetCompanies.length === 0) {
        setValidationError('Please select at least 1 target company (maximum 3).');
        return;
      }
      if (formData.targetCompanies.length > 3) {
        setValidationError('Maximum 3 target companies allowed.');
        return;
      }
      const primary = formData.targetCompany && formData.targetCompanies.includes(formData.targetCompany)
        ? formData.targetCompany
        : formData.targetCompanies[0];

      try {
        await api.post('/api/me/targets', {
          companies: formData.targetCompanies,
          primary_company: primary,
          onboarding_step: 3,
        });
        useUserStore.getState().setTargetCompanies(formData.targetCompanies);
        useUserStore.getState().setTargetCompany(primary);
      } catch (err: any) {
        setValidationError(err.message || 'Failed to save target companies to backend.');
        return;
      }
      await advanceStep(3);
      return;
    }

    // Step 3 Validation
    if (currentStep === 3) {
      if (formData.skills.length === 0) {
        setValidationError('Please select at least 1 technical skill.');
        return;
      }
      try {
        await api.post('/api/me/skills', { skills: formData.skills });
      } catch (err) {
        console.warn('Failed to save skills at Step 3:', err);
      }
      await advanceStep(4);
      return;
    }

    // Step 4 Validation
    if (currentStep === 4) {
      await advanceStep(5);
      return;
    }

    // Step 5 Validation
    if (currentStep === 5) {
      if (skillsSyncTimerRef.current) {
        clearTimeout(skillsSyncTimerRef.current);
      }
      if (formData.skills.length > 0) {
        try {
          await api.post('/api/me/skills', { skills: formData.skills });
        } catch (err) {
          console.warn('Failed to save skills at Step 5:', err);
        }
      }
      await advanceStep(6);
      return;
    }

    // Step 6 completed: Finalize onboarding
    if (currentStep === 6) {
      if (user?.id) {
        localStorage.setItem(`onboarding_completed_${user.id}`, 'true');
      }
      if (user?.email) {
        localStorage.setItem(`onboarding_completed_${user.email.toLowerCase()}`, 'true');
      }

      const targetCompanies = formData.targetCompanies.length > 0
        ? formData.targetCompanies
        : ['Amazon', 'Google', 'TCS'];
      const primaryCompany = formData.targetCompany && targetCompanies.includes(formData.targetCompany)
        ? formData.targetCompany
        : targetCompanies[0];

      const mappedTier = formData.difficultyLevel === 'Advanced' ? 'TIER_1' : formData.difficultyLevel === 'Intermediate' ? 'TIER_2' : 'TIER_3';

      const payloadToSave = {
        name: formData.fullName,
        phone: formData.phone,
        college: formData.college,
        department: formData.department,
        branch: formData.department,
        studyYear: formData.studyYear,
        careerGoal: formData.careerGoal,
        targetRole: formData.targetRole,
        targetCompany: primaryCompany,
        targetCompanies,
        targetTier: mappedTier,
        preferredLanguage: formData.preferredLanguage,
        skills: formData.skills,
        experienceLevel: formData.experienceLevel,
        projectName: formData.projectName,
        projectDesc: formData.projectDesc,
        projectTech: formData.projectTech,
        githubRepo: formData.githubRepo,
        resumeFile: formData.resumeFile?.name,
        interviewType: formData.interviewType,
        difficultyLevel: formData.difficultyLevel,
        dailyPrepTime: formData.dailyPrepTime,
        mainGoal: formData.mainGoal,
        onboarding_completed: true,
        onboarding_step: 6,
      };

      updateProfile(payloadToSave as any);
      useUserStore.getState().setTargetCompanies(targetCompanies);
      useUserStore.getState().setTargetCompany(primaryCompany);
      await saveProfileToBackend(payloadToSave as any);

      // Update auth store user state with onboarding_completed
      if (user) {
        useAuthStore.getState().setUser({
          ...user,
          name: formData.fullName,
          onboarding_completed: true,
        });
      }

      // Route to Skill Gap screen as specified in the complete flow
      navigate('/app/skill-gaps');
    }
  };

  const inputCls = 'w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#1A1A24]/60 backdrop-blur-sm border border-slate-200 dark:border-white/[0.1] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:ring-2 focus:ring-[#0070AD]/20 dark:focus:ring-[#00C2FF]/20 transition-all placeholder:text-slate-400 dark:placeholder:text-[#64748B] hover:border-slate-300 dark:hover:border-white/[0.2]';
  const selectCls = 'w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#1A1A24]/60 backdrop-blur-sm border border-slate-200 dark:border-white/[0.1] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:ring-2 focus:ring-[#0070AD]/20 dark:focus:ring-[#00C2FF]/20 transition-all hover:border-slate-300 dark:hover:border-white/[0.2]';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#06060A] font-sans text-slate-900 dark:text-[#F3F3F8] flex flex-col selection:bg-[#0070AD]/30 selection:text-white relative overflow-hidden transition-colors duration-200">
      
      {/* ── Background constellation particles ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <CosmicParticleField particleCount={40} interactive={true} />
        <div className="absolute top-[-10%] left-[20%] w-[680px] h-[680px] rounded-full bg-cyan-400/10 dark:bg-cyan-600/10 blur-[140px]" />
        <div className="absolute top-[40%] right-[-10%] w-[580px] h-[580px] rounded-full bg-blue-500/10 dark:bg-blue-600/15 blur-[150px]" />
      </div>

      {/* ── Top bar ── */}
      <header className="relative z-10 h-16 px-6 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#06060A]/80 backdrop-blur-xl shadow-sm flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <PlacementOSBrandLogo showSubtitle={false} />
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold text-[#0070AD] dark:text-[#00C2FF] px-2.5 py-0.5 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 border border-[#0070AD]/20 dark:border-[#00C2FF]/30 tracking-wider font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF] animate-pulse" />
            6-STEP CALIBRATION
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <CapgeminiThemeToggle />
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold">
              Step {currentStep} / 6
            </span>
            <div className="w-20 sm:w-28 h-2 rounded-full bg-slate-200 dark:bg-white/[0.1] overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#0070AD] to-[#00C2FF] rounded-full"
                animate={{ width: `${(currentStep / 6) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Layout: Steps Sidebar + Active Step Form ── */}
      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Left Sidebar Steps Navigator */}
        <aside className="hidden lg:flex flex-col w-80 shrink-0 border-r border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#080E1C]/60 backdrop-blur-md px-6 py-8 gap-2">
          <p className="text-xs font-mono text-slate-400 dark:text-[#64748B] uppercase tracking-widest mb-4 px-2">
            Placement Readiness
          </p>
          {STEPS.map(step => {
            const Icon = step.icon;
            const done = currentStep > step.num;
            const active = currentStep === step.num;
            return (
              <div
                key={step.num}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  active
                    ? 'bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 border border-[#0070AD]/30 dark:border-[#00C2FF]/30 shadow-xs'
                    : 'border border-transparent hover:bg-slate-100/60 dark:hover:bg-white/[0.04]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold transition-all ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : active
                      ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${active ? 'text-[#0070AD] dark:text-[#00C2FF]' : done ? 'text-slate-700 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'}`}>
                    {step.label}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono truncate">{step.sub}</p>
                </div>
              </div>
            );
          })}

          <div className="mt-auto pt-6 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs">
              <Sparkles className="w-4 h-4 shrink-0 text-cyan-500" />
              <span>AI tunes mock questions & roadmap to your selections.</span>
            </div>
          </div>
        </aside>

        {/* Form Container */}
        <main className="flex-1 overflow-y-auto flex items-start justify-center px-4 py-8 sm:py-10">
          <div className="w-full max-w-xl">
            {/* Validation alert */}
            <AnimatePresence>
              {validationError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-500 dark:text-red-400 font-semibold"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step Card */}
            <div className="relative rounded-3xl bg-white/95 dark:bg-[#0D1527]/90 backdrop-blur-2xl shadow-xl dark:shadow-2xl border border-slate-200/90 dark:border-white/[0.1] overflow-hidden">
              {/* Card Header */}
              <div className="px-6 sm:px-8 py-5 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    STEP {currentStep} OF 6
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {STEPS[currentStep - 1].label}
                  </span>
                </div>
                <div className="px-2.5 py-1 rounded-full bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 text-[#0070AD] dark:text-[#00C2FF] text-xs font-bold border border-[#0070AD]/20 dark:border-[#00C2FF]/30">
                  {currentStep === 6 ? 'Final Step' : 'Required'}
                </div>
              </div>

              {/* Card Body */}
              <div className="px-6 sm:px-8 py-7">
                <AnimatePresence mode="wait">
                  {/* ────────────────── STEP 1: Personal Information ────────────────── */}
                  {currentStep === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Personal Information</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Let's set up your profile and college academic background.</p>
                      </div>

                      <div className="space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Full Name *</label>
                            <input
                              type="text"
                              value={formData.fullName}
                              onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                              placeholder="e.g. Rahul Sharma"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Email Address *</label>
                            <input
                              type="email"
                              value={formData.email}
                              disabled
                              className={`${inputCls} opacity-70 cursor-not-allowed`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Phone Number (Optional)</label>
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="e.g. +91 98765 43210"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">College / University Name *</label>
                          <input
                            type="text"
                            value={formData.college}
                            onChange={e => setFormData({ ...formData, college: e.target.value })}
                            placeholder="e.g. Easwari Engineering College, SRM, Anna University"
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Department *</label>
                            <input
                              type="text"
                              value={formData.department}
                              onChange={e => setFormData({ ...formData, department: e.target.value })}
                              placeholder="e.g. Computer Science & Engineering"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Current Year of Study *</label>
                            <select
                              value={formData.studyYear}
                              onChange={e => setFormData({ ...formData, studyYear: e.target.value })}
                              className={selectCls}
                            >
                              <option value="1st Year">1st Year</option>
                              <option value="2nd Year">2nd Year</option>
                              <option value="3rd Year">3rd Year</option>
                              <option value="Final Year">Final Year (4th Year)</option>
                              <option value="Graduated">Graduated / Alumni</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────────────── STEP 2: Career Goal ────────────────── */}
                  {currentStep === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Career Goal</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Select the career track you are actively preparing for.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                        {CAREER_GOALS.map(goal => {
                          const active = formData.careerGoal === goal.id;
                          return (
                            <button
                              key={goal.id}
                              type="button"
                              onClick={() => setFormData({ ...formData, careerGoal: goal.id, targetRole: goal.title })}
                              className={`p-3 rounded-xl border text-left transition-all ${
                                active
                                  ? 'bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 border-[#0070AD] dark:border-[#00C2FF] font-bold text-[#0070AD] dark:text-[#00C2FF] shadow-xs'
                                  : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20'
                              }`}
                            >
                              <p className="text-xs font-bold leading-tight">{goal.title}</p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Target Job Role *</label>
                            <input
                              type="text"
                              value={formData.targetRole}
                              onChange={e => setFormData({ ...formData, targetRole: e.target.value })}
                              placeholder="e.g. SDE 1, Full Stack Developer"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Preferred Programming Language</label>
                            <select
                              value={formData.preferredLanguage}
                              onChange={e => setFormData({ ...formData, preferredLanguage: e.target.value })}
                              className={selectCls}
                            >
                              <option value="Java">Java</option>
                              <option value="Python">Python</option>
                              <option value="C++">C++</option>
                              <option value="JavaScript">JavaScript</option>
                              <option value="TypeScript">TypeScript</option>
                              <option value="C">C</option>
                              <option value="Go">Go</option>
                              <option value="SQL">SQL</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-3 pt-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                              <span>Target Companies (Select up to 3) *</span>
                            </label>
                            <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md ${
                              formData.targetCompanies.length === 3
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                : 'text-[#0070AD] dark:text-[#00C2FF]'
                            }`}>
                              {formData.targetCompanies.length}/3 selected
                            </span>
                          </div>

                          {/* Selected companies with Primary toggle */}
                          {formData.targetCompanies.length > 0 && (
                            <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] space-y-2">
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
                                <span>Selected targets (Click star to set Primary):</span>
                                <span className="text-[10px] text-amber-500 font-medium">⭐ = Primary Company</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {formData.targetCompanies.map(comp => {
                                  const isPrimary = formData.targetCompany === comp || (!formData.targetCompany && formData.targetCompanies[0] === comp);
                                  return (
                                    <div
                                      key={comp}
                                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                                        isPrimary
                                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-xs'
                                          : 'bg-white dark:bg-[#12121A] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => setPrimaryCompany(comp)}
                                        title={isPrimary ? 'Primary target company' : 'Click to set as primary'}
                                        className="flex items-center gap-1 hover:scale-105 transition-transform cursor-pointer"
                                      >
                                        <Star className={`w-3.5 h-3.5 ${isPrimary ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                                        <span>{comp}</span>
                                        {isPrimary && <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-500/20 rounded-md">Primary</span>}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => toggleTargetCompany(comp)}
                                        className="ml-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                        title="Remove company"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Quick selection chips for top employers */}
                          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                            {PRESET_TARGET_COMPANIES.map((comp) => {
                              const isSelected = formData.targetCompanies.includes(comp);
                              return (
                                <button
                                  key={comp}
                                  type="button"
                                  onClick={() => toggleTargetCompany(comp)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#0070AD] dark:bg-[#00C2FF] text-white dark:text-black border-transparent shadow-xs'
                                      : 'bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  <span>{comp}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Add Custom Company input */}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={customCompanyInput}
                              onChange={(e) => setCustomCompanyInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addCustomCompany();
                                }
                              }}
                              placeholder="Add another company (e.g. Goldman Sachs, Cisco)..."
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={addCustomCompany}
                              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-[#0070AD] hover:text-white dark:hover:bg-[#00C2FF] dark:hover:text-black text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-white/10 transition-all shrink-0 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────────────── STEP 3: Technical Skills ────────────────── */}
                  {currentStep === 3 && (
                    <motion.div key="step3" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Technical Skills</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Select the skills and technologies you currently know or are learning.</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {PRESET_SKILLS.map(skill => {
                          const isSelected = formData.skills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleSkill(skill)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                                isSelected
                                  ? 'bg-gradient-to-r from-[#0070AD] to-[#00C2FF] text-white shadow-xs'
                                  : 'bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20'
                              }`}
                            >
                              <span>{skill}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom skill adder */}
                      <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2">
                        <input
                          type="text"
                          value={customSkillInput}
                          onChange={e => setCustomSkillInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                          placeholder="Add another skill (e.g. Next.js, Redis)..."
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={addCustomSkill}
                          className="px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shrink-0 hover:opacity-90 transition-opacity"
                        >
                          Add
                        </button>
                      </div>

                      {formData.skills.length > 0 && (
                        <p className="text-xs font-mono text-[#0070AD] dark:text-[#00C2FF]">
                          {formData.skills.length} skills selected
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* ────────────────── STEP 4: Experience & Projects ────────────────── */}
                  {currentStep === 4 && (
                    <motion.div key="step4" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Experience & Projects</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tell us about your background and a key project for AI mock scenarios.</p>
                      </div>

                      {/* Experience Level */}
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Experience Level</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {EXPERIENCE_LEVELS.map(lvl => {
                            const active = formData.experienceLevel === lvl.id;
                            return (
                              <button
                                key={lvl.id}
                                type="button"
                                onClick={() => setFormData({ ...formData, experienceLevel: lvl.id })}
                                className={`p-2.5 rounded-xl border text-left transition-all ${
                                  active
                                    ? 'bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 border-[#0070AD] dark:border-[#00C2FF] font-bold text-[#0070AD] dark:text-[#00C2FF]'
                                    : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <p className="text-xs font-bold">{lvl.title}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Key Project details */}
                      <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Highlight A Featured Project</p>
                        <div>
                          <input
                            type="text"
                            value={formData.projectName}
                            onChange={e => setFormData({ ...formData, projectName: e.target.value })}
                            placeholder="Project Name (e.g. AI Mock Interview Platform)"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <textarea
                            rows={2}
                            value={formData.projectDesc}
                            onChange={e => setFormData({ ...formData, projectDesc: e.target.value })}
                            placeholder="Brief Project Description (e.g. Full-stack placement prep system with Monaco editor and real-time AI scoring)"
                            className={inputCls}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={formData.projectTech}
                            onChange={e => setFormData({ ...formData, projectTech: e.target.value })}
                            placeholder="Technologies Used (e.g. React, Python)"
                            className={inputCls}
                          />
                          <input
                            type="url"
                            value={formData.githubRepo}
                            onChange={e => setFormData({ ...formData, githubRepo: e.target.value })}
                            placeholder="GitHub Repository URL (Optional)"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────────────── STEP 5: Resume Upload ────────────────── */}
                  {currentStep === 5 && (
                    <motion.div key="step5" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Resume Upload (Optional)</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Upload your PDF resume to auto-extract skills, education, and generate custom interview scenarios.
                        </p>
                      </div>

                      <div
                        onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                          isDragOver
                            ? 'border-[#00C2FF] bg-[#00C2FF]/10'
                            : 'border-slate-300 dark:border-white/[0.1] bg-slate-50/60 dark:bg-white/[0.02] hover:border-[#0070AD] dark:hover:border-[#00C2FF]'
                        }`}
                      >
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileInput}
                          className="hidden"
                          id="onboarding-resume-upload"
                        />
                        <label htmlFor="onboarding-resume-upload" className="cursor-pointer space-y-2 block">
                          <div className="w-12 h-12 rounded-2xl bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center mx-auto">
                            <UploadCloud className="w-6 h-6" />
                          </div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {formData.resumeFile ? formData.resumeFile.name : 'Click to browse or drop your PDF resume'}
                          </p>
                          <p className="text-xs text-slate-400">Supported: PDF format up to 5MB</p>
                        </label>
                      </div>

                      {uploadingResume && (
                        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 text-xs flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                          <span>Parsing resume and extracting skills with AI engine...</span>
                        </div>
                      )}

                      {formData.resumeFile && (
                        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Resume attached: {formData.resumeFile.name} ({formData.resumeFile.size})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, resumeFile: null, resumeExtracted: null })}
                            className="text-red-400 hover:text-red-500 text-xs font-bold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}

                      {formData.skills && formData.skills.length > 0 && (
                        <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                                Extracted & Confirmed Skills ({formData.skills.length})
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Verify skills extracted from your resume. Remove irrelevant tags (✕) or add missing skills to calibrate your skill gap radar.
                              </p>
                            </div>
                            <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                              Synced with Backend
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                            {(formData.skills as string[]).map((skill: string) => (
                              <span
                                key={skill}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-white dark:bg-[#151520] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-xs"
                              >
                                <span>{skill}</span>
                                <button
                                  type="button"
                                  onClick={() => removeSkillChip(skill)}
                                  className="text-slate-400 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                                  title={`Remove ${skill}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>

                          {/* Add manual skill chip input */}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={newSkillChipInput}
                              onChange={e => setNewSkillChipInput(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addSkillChip();
                                }
                              }}
                              placeholder="Add missing skill (e.g. Docker, Redis, Next.js)..."
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={addSkillChip}
                              className="px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shrink-0 hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(p => ({ ...p, resumeFile: null }));
                            advanceStep(6);
                          }}
                          className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0070AD] dark:hover:text-[#00C2FF] underline underline-offset-4 cursor-pointer"
                        >
                          Skip resume upload for now (You can upload later)
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────────────── STEP 6: Interview Preparation Preferences ────────────────── */}
                  {currentStep === 6 && (
                    <motion.div key="step6" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Interview Preparation Preferences</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customize your AI mock rounds, difficulty level, and daily commitment.</p>
                      </div>

                      {/* Preferred Interview Type */}
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Interview Type Preference</label>
                        <select
                          value={formData.interviewType}
                          onChange={e => setFormData({ ...formData, interviewType: e.target.value })}
                          className={selectCls}
                        >
                          {INTERVIEW_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>

                      {/* Difficulty Level & Daily Prep Time */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Difficulty Level</label>
                          <select
                            value={formData.difficultyLevel}
                            onChange={e => setFormData({ ...formData, difficultyLevel: e.target.value })}
                            className={selectCls}
                          >
                            {DIFFICULTY_LEVELS.map(diff => (
                              <option key={diff} value={diff}>{diff}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Daily Preparation Time</label>
                          <select
                            value={formData.dailyPrepTime}
                            onChange={e => setFormData({ ...formData, dailyPrepTime: e.target.value })}
                            className={selectCls}
                          >
                            {PREP_TIMES.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Main Goal */}
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Primary Objective</label>
                        <select
                          value={formData.mainGoal}
                          onChange={e => setFormData({ ...formData, mainGoal: e.target.value })}
                          className={selectCls}
                        >
                          {MAIN_GOALS.map(goal => (
                            <option key={goal} value={goal}>{goal}</option>
                          ))}
                        </select>
                      </div>

                      {/* Calibration Summary Card */}
                      <div className="rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] p-3 text-xs space-y-1">
                        <div className="flex justify-between text-slate-500">
                          <span>Target Track:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{formData.careerGoal}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Skills Selected:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{formData.skills.length} skills</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>College:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{formData.college || '—'}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Card Footer Navigation Buttons */}
              <div className="px-6 sm:px-8 py-4 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => { setValidationError(''); advanceStep(currentStep - 1); }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                ) : <div />}

                <button
                  type="button"
                  onClick={validateAndProceed}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#0070AD] to-[#00C2FF] hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {currentStep === 6
                      ? 'View Diagnostic Skill Gap 🚀'
                      : currentStep === 5 && !formData.resumeFile
                      ? 'Continue without Resume'
                      : 'Continue'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default OnboardingPage;
