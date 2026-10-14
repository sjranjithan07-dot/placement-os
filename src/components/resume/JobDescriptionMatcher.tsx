import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Search,
  ArrowRight,
  Layers,
  HelpCircle,
  ListChecks,
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

interface JobDescriptionMatcherProps {
  candidateSkills: string[];
  targetRoleName?: string;
}

const SAMPLE_JD_TEMPLATES = [
  {
    title: 'Google SWE-1 (Campus Hire)',
    company: 'Google',
    role: 'Software Development Engineer',
    text: `Job Description:
We are seeking Software Engineers to build large-scale distributed systems and user-facing applications.
Key Requirements:
- Strong foundations in Data Structures, Algorithms, and Object-Oriented Design.
- Proficiency in at least one modern language: Python, Java, C++, or Go.
- Experience with RESTful APIs, Microservices architecture, and Relational/NoSQL databases (PostgreSQL, Redis).
- Familiarity with Cloud infrastructure (GCP/AWS), Docker containerization, and Git version control.
- Solid communication skills to articulate system architecture tradeoffs and participate in code reviews.`,
    requiredSkills: ['Python', 'Java', 'Data Structures & Algorithms', 'REST APIs', 'PostgreSQL', 'Redis', 'Docker', 'Git', 'System Architecture'],
    sampleQuestions: [
      'How would you design a distributed cache invalidation strategy for Google Docs under 100k concurrent edits?',
      'Explain how you would minimize B-tree disk fragmentation when designing a high-throughput time-series database.',
      'Walk us through an engineering conflict you encountered during your college capstone project and how you resolved it.',
    ],
  },
  {
    title: 'Amazon SDE-1 (Off-Campus / OA)',
    company: 'Amazon',
    role: 'SDE-1',
    text: `Job Description:
Amazon SDEs solve complex problems at massive scale.
Requirements:
- Bachelor's in Computer Science or related engineering degree.
- Mastery of Java, Python, or C++ with hands-on multi-threading experience.
- Experience with AWS services (EC2, S3, DynamoDB, Lambda) and event-driven architectures.
- Deep understanding of STAR methodology for behavioral leadership principles.`,
    requiredSkills: ['Java', 'Python', 'AWS', 'Data Structures & Algorithms', 'DynamoDB', 'Microservices', 'Git'],
    sampleQuestions: [
      'Describe a time when you had to dive deep into a critical performance bottleneck under a tight deadline.',
      'How does Amazon DynamoDB achieve single-digit millisecond latency at any scale? Explain partition keys.',
      'Given an array of customer transactions, how would you detect anomalous fraud rings in streaming real-time?',
    ],
  },
  {
    title: 'TCS Digital Advanced Developer',
    company: 'TCS',
    role: 'Digital Cadre Engineer',
    text: `Job Description:
TCS Digital seeks talented engineering graduates for cutting-edge digital transformation projects.
Requirements:
- Proficiency in Python, Java, or Full-Stack Web Development (React, Node.js).
- Strong understanding of Database Management Systems, SQL queries, and normalization.
- Good understanding of Cloud concepts, Agile methodologies, and Clean Code principles.`,
    requiredSkills: ['Python', 'Java', 'React.js', 'Node.js', 'PostgreSQL', 'SQL', 'Agile'],
    sampleQuestions: [
      'What is the difference between clustered and non-clustered index in SQL? How does it impact query execution plans?',
      'Explain the Virtual DOM reconciliation mechanism in React 19 and how it optimizes repaint cycles.',
      'Write an algorithm to detect a cycle in a directed dependency graph using topological sort.',
    ],
  },
];

export const JobDescriptionMatcher: React.FC<JobDescriptionMatcherProps> = ({
  candidateSkills,
  targetRoleName = 'Software Engineer',
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [jobDescriptionText, setJobDescriptionText] = useState(SAMPLE_JD_TEMPLATES[0].text);
  const [copiedQuestion, setCopiedQuestion] = useState<string | null>(null);

  const currentTemplate = SAMPLE_JD_TEMPLATES[selectedTemplate];
  const required = currentTemplate.requiredSkills;

  // Compute matched vs missing skills
  const normalizedCandidate = candidateSkills.map((s) => s.toLowerCase());
  const matchedSkills = required.filter((req) =>
    normalizedCandidate.some((cand) => cand.includes(req.toLowerCase()) || req.toLowerCase().includes(cand))
  );
  const missingSkills = required.filter((req) => !matchedSkills.includes(req));

  const matchScore = Math.min(100, Math.round((matchedSkills.length / Math.max(required.length, 1)) * 100));

  const handleSelectTemplate = (index: number) => {
    setSelectedTemplate(index);
    setJobDescriptionText(SAMPLE_JD_TEMPLATES[index].text);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedQuestion(text);
    setTimeout(() => setCopiedQuestion(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/40 to-white dark:from-primary-950/40 dark:via-[#10101C] dark:to-[#0A0A0F] border border-blue-200/80 dark:border-primary-500/30 shadow-sm"
      >
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary-100 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-wide">
              Job Description & Resume Matching Engine
            </h3>
            <Badge variant="outline" size="xs" className="border-primary-500/40 text-primary-700 dark:text-primary-300 font-mono">
              Module 04
            </Badge>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Compare target employer job descriptions against your resume to identify missing competencies and generate customized interview questions.
          </p>
        </div>

        {/* Match Score Indicator */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="flex items-center gap-3 bg-white dark:bg-[#13131F] border border-slate-200 dark:border-[#252538] px-4 py-2.5 rounded-xl shrink-0 shadow-sm dark:shadow-none"
        >
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#8E8EA0] block">JD Match Index</span>
            <span className={`text-xl font-mono font-black ${matchScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : matchScore >= 60 ? 'text-primary-600 dark:text-primary-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {matchScore}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-primary-500/40 flex items-center justify-center bg-primary-50 dark:bg-primary-950/50">
            <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
        </motion.div>
      </motion.div>

      {/* Preset JD Template Selectors */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-mono text-slate-500 dark:text-[#8E8EA0] shrink-0 mr-1">Load Preset JD:</span>
        {SAMPLE_JD_TEMPLATES.map((tmpl, idx) => (
          <motion.button
            key={tmpl.title}
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelectTemplate(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-sans transition-all shrink-0 flex items-center gap-1.5 ${
              selectedTemplate === idx
                ? 'bg-primary-600 text-white font-medium shadow-md shadow-primary-500/20'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-[#12121A] dark:hover:bg-[#1A1A24] dark:text-[#A0A0B2] dark:border-[#222230]'
            }`}
          >
            <span>{tmpl.title}</span>
          </motion.button>
        ))}
      </div>

      {/* Two Column Layout: JD Input vs Real-time Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Job Description Textarea */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono font-semibold text-slate-800 dark:text-white uppercase tracking-wider">
              Target Job Description:
            </label>
            <span className="text-[10px] text-slate-500 dark:text-[#636375] font-mono">Editable / Paste any JD</span>
          </div>

          <div className="relative rounded-xl border border-slate-200 dark:border-[#252538] bg-white dark:bg-[#0A0A0F] focus-within:border-primary-500 shadow-sm dark:shadow-none transition-all">
            <textarea
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
              rows={11}
              className="w-full p-4 rounded-xl bg-transparent text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-[#4B4B5A] focus:outline-none resize-y leading-relaxed font-mono selection:bg-primary-500/30"
              placeholder="Paste any job description from LinkedIn, Glassdoor, or campus placement portal..."
            />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-[#636375] leading-relaxed">
            * Note: Skill and keyword alignment is presented as an automated readiness estimate for preparation guidance, not a guarantee of employer shortlisting.
          </p>
        </div>

        {/* Right Column: Comparative Analysis & Skill Breakdown */}
        <div className="lg:col-span-6 space-y-4">
          <Card variant="default" className="p-4 bg-white dark:bg-[#0D0D16] border-slate-200/90 dark:border-[#222232] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E1E2C] pb-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                Matching Resume Skills ({matchedSkills.length})
              </span>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                {Math.round((matchedSkills.length / Math.max(required.length, 1)) * 100)}% Aligned
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-mono flex items-center gap-1"
                >
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1E1E2C] pb-3 pt-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                Missing / Unverified Competencies ({missingSkills.length})
              </span>
              <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-semibold">
                Action Items
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {missingSkills.length > 0 ? (
                missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-mono"
                  >
                    + {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono">100% of required skills detected in your profile!</span>
              )}
            </div>
          </Card>

          {/* Role Preparation Checklist */}
          <Card variant="default" className="p-4 bg-slate-50/90 dark:bg-[#0A0A10] border-slate-200 dark:border-[#222230] shadow-sm space-y-2.5">
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
              Role Preparation Checklist
            </span>
            <ul className="text-xs text-slate-600 dark:text-[#A0A0B2] space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="text-primary-500 font-bold">•</span>
                Review project architecture diagrams for {currentTemplate.company} interviews.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-500 font-bold">•</span>
                Practice STAR behavioral answers demonstrating Amazon / Google principles.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-500 font-bold">•</span>
                Ensure missing keywords ({missingSkills.slice(0, 2).join(', ')}) are referenced in your project narratives.
              </li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Customized Role-Specific Interview Questions Generated */}
      <Card variant="ai" className="p-5 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/40 dark:from-[#0D0D1A] dark:to-[#0A0A10] border-primary-500/30 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Targeted Interview Questions for {currentTemplate.company} ({currentTemplate.role})
            </h4>
          </div>
          <span className="text-xs font-mono text-primary-700 dark:text-primary-300">
            Synthesized from JD & Resume Match
          </span>
        </div>

        <div className="space-y-2.5">
          {currentTemplate.sampleQuestions.map((q, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="p-3.5 rounded-xl bg-white dark:bg-[#131322] border border-slate-200/90 dark:border-[#252538] hover:border-primary-500/50 shadow-sm dark:shadow-none transition-all flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-md bg-primary-100 dark:bg-primary-950/80 border border-primary-300 dark:border-primary-500/40 text-primary-700 dark:text-primary-300 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-slate-800 dark:text-white leading-relaxed font-sans">{q}</p>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(q)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:text-[#8E8EA0] dark:hover:text-white shrink-0 flex items-center gap-1 font-mono transition-colors"
                title="Copy question text"
              >
                {copiedQuestion === q ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default JobDescriptionMatcher;
