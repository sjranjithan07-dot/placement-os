import React, { useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  FileCheck,
  Code2,
  Zap,
  Mic,
  Building2,
  ChevronDown,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const FeaturesPage: React.FC = () => {
  const featureList = [
    {
      icon: <BrainCircuit className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Neural Assessment',
      title: 'AI Mock Interview Simulator',
      desc: 'Real-time eye-contact tracking, voice pitch analysis, speech pause analysis, and STAR-method competency scoring against 120+ tech rubrics.',
    },
    {
      icon: <FileCheck className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Resume Intelligence',
      title: 'ATS Resume Scorer & Tailor',
      desc: 'Instant parser detecting missing keywords, formatting discrepancies, quantifiable metrics, and semantic alignment with Tier-1 engineering job descriptions.',
    },
    {
      icon: <Code2 className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Monaco Sandbox',
      title: 'Algorithmic Coding Sandbox',
      desc: 'Monaco-powered multi-language execution engine with automated test cases, edge condition diagnostics, memory footprints, and time complexity benchmarking.',
    },
    {
      icon: <Zap className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Adaptive Engine',
      title: 'Dynamic Aptitude Drills',
      desc: 'Computer-adaptive testing tailored across Quantitative Ability, Logical Reasoning, and Verbal Comprehension with real-time velocity metrics.',
    },
    {
      icon: <Mic className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Vocal Telemetry',
      title: 'Speech & Soft Skills Telemetry',
      desc: 'Tracks speech pace (WPM), filler word density, confidence cadence, and conversational clarity to eliminate interview nervousness.',
    },
    {
      icon: <Building2 className="w-5 h-5 text-[#0070AD] dark:text-[#00C2FF]" />,
      tag: 'Targeted Tracks',
      title: 'Capgemini & Tier-1 Journeys',
      desc: 'Dedicated preparation tracks and round-by-round assessment simulations calibrated specifically for Capgemini, TCS, Microsoft, and top Tech employers.',
    },
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Page Header */}
      <div className="max-w-3xl space-y-4">
        <span className="cg-section-tag">— EXPERTISE & CAPABILITIES</span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111827] dark:text-white leading-tight">
          Engineering Your Placement Break-Through
        </h1>
        <p className="text-base text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
          Explore the intelligence modules powering the 78/100 candidate readiness benchmark and Tier-1 mass & dream recruitment conversions.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {featureList.map((f, i) => (
          <div
            key={i}
            className="group p-8 rounded-xl bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 cg-card-shadow flex flex-col justify-between"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-lg bg-[#0070AD]/10 dark:bg-white/10 flex items-center justify-center">
                  {f.icon}
                </div>
                <span className="text-[11px] font-semibold text-[#0070AD] dark:text-[#00C2FF] uppercase tracking-wider">
                  — {f.tag}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#111827] dark:text-white tracking-tight">
                {f.title}
              </h3>
              <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                {f.desc}
              </p>
            </div>
            <div className="pt-6 border-t border-[#F3F4F6] dark:border-white/10 mt-6 flex items-center text-xs font-semibold text-[#0070AD] dark:text-[#00C2FF] group-hover:translate-x-1 transition-transform">
              <span>Deep-dive capability</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </div>
          </div>
        ))}
      </div>

      {/* Bleed Banner Box */}
      <div className="p-10 rounded-2xl bg-[#0070AD] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-2 max-w-xl">
          <span className="text-xs uppercase tracking-widest text-[#00C2FF] font-semibold">
            — START ASSESSMENT
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold">
            Ready to test your readiness for 2026 drives?
          </h2>
          <p className="text-sm text-blue-100">
            Launch your baseline diagnostic now. Get your readiness index and pinpoint gaps for Capgemini & Top Recruiters.
          </p>
        </div>
        <Link
          to="/login"
          className="px-8 py-3.5 rounded-full bg-white text-[#0070AD] hover:bg-[#F3F4F6] font-semibold text-sm transition-all shadow-md shrink-0 flex items-center gap-2"
        >
          <span>Launch Diagnostic</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export const FAQPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does the Capgemini PlacementOS readiness score work?',
      a: 'The readiness index aggregates data from four key pillars: Quantitative & Logical aptitude drills, Monaco DSA sandbox code correctness and complexity, real-time vocal & eye-contact telemetry during simulated interviews, and ATS keyword relevance against 120+ tech recruitment rubrics.',
    },
    {
      q: 'Can I simulate interviews for specific companies like Capgemini, Google, and TCS?',
      a: 'Yes. PlacementOS provides targeted company tracks calibrated with real past interview formats, round structures, typical problem variations, and technical depth expectations.',
    },
    {
      q: 'Does PlacementOS require any paid subscription or payment to practice?',
      a: 'No. The entire workbench is 100% free with all assessments, code compilers, mock interviews, and ATS resume analyzers completely unlocked.',
    },
    {
      q: 'How does the ATS Resume Analyzer score my uploaded resume?',
      a: 'Our neural resume parser scans for ATS parsing compliance, detects weak passive phrasing, verifies measurable quantitative impact in bullet points, and provides side-by-side keyword optimization against specific job postings.',
    },
    {
      q: 'Can college placement cells track their students with PlacementOS?',
      a: 'Yes. Our Campus Enterprise edition offers institution-wide cohorts, student readiness leaderboards, and automated drive readiness diagnostics to boost campus placement statistics.',
    },
  ];

  return (
    <div className="space-y-12 max-w-3xl py-8">
      <div className="space-y-3">
        <span className="cg-section-tag">— KNOWLEDGE BASE</span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111827] dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#4B5563] dark:text-[#9CA3AF]">
          Everything you need to know about preparing for technical placement cycles with Capgemini PlacementOS.
        </p>
      </div>

      <div className="space-y-4 pt-2">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={i}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className={`p-6 rounded-xl border transition-all cursor-pointer ${
                isOpen
                  ? 'bg-white dark:bg-[#0B1528] border-[#0070AD] dark:border-[#00C2FF] shadow-md'
                  : 'bg-white dark:bg-[#08101E] border-[#E5E7EB] dark:border-white/10 hover:border-[#0070AD]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-base font-bold text-[#111827] dark:text-white tracking-tight">
                  {faq.q}
                </h4>
                <div
                  className={`w-7 h-7 rounded-full border border-[#D1D5DB] dark:border-white/20 flex items-center justify-center shrink-0 text-[#6B7280] dark:text-white transition-transform ${
                    isOpen ? 'rotate-180 text-[#0070AD] border-[#0070AD]' : ''
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
              {isOpen && (
                <p className="text-sm text-[#4B5563] dark:text-[#CBD5E1] leading-relaxed pt-4 border-t border-[#F3F4F6] dark:border-white/10 mt-4">
                  {faq.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-12 max-w-xl py-8">
      <div className="space-y-3">
        <span className="cg-section-tag">— CONNECT WITH US</span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          Contact PlacementOS Campus Team
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Have questions regarding candidate readiness, campus partnerships, or mock recruitment tests?
        </p>
      </div>

      <div className="p-8 rounded-2xl bg-white dark:bg-[#0B1528] border border-[#E5E7EB] dark:border-white/10 shadow-lg">
        {submitted ? (
          <div className="text-center py-10 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#111827] dark:text-white">
              Inquiry Transmitted
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] max-w-sm mx-auto">
              Thank you for reaching out! Our placement engineering team responds within 2-4 business hours.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="cg-btn-outline !text-xs !py-2 !px-5"
            >
              Send Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                Full Name
              </label>
              <input
                required
                className="w-full bg-[#F9FAFB] dark:bg-[#070D18] border border-[#D1D5DB] dark:border-white/15 focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] focus:outline-none rounded-lg px-4 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#9CA3AF] transition-all"
                placeholder="e.g. Arjun Sharma"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                Email Address
              </label>
              <input
                required
                type="email"
                className="w-full bg-[#F9FAFB] dark:bg-[#070D18] border border-[#D1D5DB] dark:border-white/15 focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] focus:outline-none rounded-lg px-4 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#9CA3AF] transition-all"
                placeholder="arjun@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                Institution or College
              </label>
              <input
                required
                className="w-full bg-[#F9FAFB] dark:bg-[#070D18] border border-[#D1D5DB] dark:border-white/15 focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] focus:outline-none rounded-lg px-4 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#9CA3AF] transition-all"
                placeholder="e.g. Anna University / NIT / SRM"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                Message
              </label>
              <textarea
                required
                className="w-full bg-[#F9FAFB] dark:bg-[#070D18] border border-[#D1D5DB] dark:border-white/15 focus:border-[#0070AD] focus:ring-1 focus:ring-[#0070AD] focus:outline-none rounded-lg px-4 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#9CA3AF] transition-all h-28 resize-none"
                placeholder="How can we assist your upcoming campus drive or preparation?"
              />
            </div>
            <button
              type="submit"
              className="cg-btn-primary w-full !py-3 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <span>Transmit Inquiry</span>
              <Send className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              <Clock className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Response latency: ~2 hours</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
