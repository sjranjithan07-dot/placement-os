import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import { PlacementOSBrandLogo } from './CapgeminiBrand';

export const CorporateFooter: React.FC = () => {
  return (
    <footer className="w-full bg-[#F4F5F7] dark:bg-[#060D1A] text-[#1A1A1A] dark:text-[#F3F4F6] border-t border-[#E5E7EB] dark:border-white/[0.08] transition-colors duration-200">
      {/* ── TOP PREPARATION LAUNCH STRIP ── */}
      <div className="border-b border-[#E5E7EB] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#081224]/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#0070AD] dark:text-[#00C2FF]">
                — 100% FREE & UNLOCKED PLACEMENT PREPARATION
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
              Ready to calibrate your placement readiness?
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF] max-w-xl">
              Zero subscriptions, zero paywalls. Practice AI mock interviews, execute code in Monaco sandbox, and inspect Tier-1 company cutoffs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="cg-btn-primary !py-2.5 !px-5 text-xs font-semibold flex items-center gap-2 shadow-md"
            >
              <span>Start Free Diagnostic</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="/#features"
              className="cg-btn-outline !border-[#D1D5DB] dark:!border-white/20 !text-[#1F2937] dark:!text-white hover:!border-[#0070AD] dark:hover:!border-[#00C2FF] !text-xs !py-2.5 !px-5 flex items-center gap-2 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>Explore Features</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── MAIN 5-COLUMN DIRECTORY (100% REAL APPLICATION MODULES) ── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#E5E7EB] dark:border-white/[0.08]">
          {/* Column 1: PlacementOS Brand & Summary (4 Cols) */}
          <div className="lg:col-span-4 space-y-5">
            <PlacementOSBrandLogo />
            
            <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed max-w-sm">
              PlacementOS is an autonomous placement preparation operating system. Calibrating real candidate readiness across Monaco code execution, AI mock interviews, adaptive aptitude, and ATS resume scoring.
            </p>

            <div className="space-y-2 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All 6 Preparation Engines Active • 100% Free</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] pl-1">
                <CheckCircle2 className="w-4 h-4 text-[#0070AD] dark:text-[#00C2FF]" />
                <span>Calibrated for Google, Amazon, Capgemini & TCS Drives</span>
              </div>
            </div>
          </div>

          {/* Column 2: Preparation Engines (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white block">
              Core Engines
            </span>
            <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <li>
                <Link to="/app/interview" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  AI Mock Interview
                </Link>
              </li>
              <li>
                <Link to="/app/coding" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Monaco CodeLab
                </Link>
              </li>
              <li>
                <Link to="/app/aptitude" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Aptitude Practice
                </Link>
              </li>
              <li>
                <Link to="/app/resume" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Resume ATS Scorer
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Company Cutoffs
                </Link>
              </li>
              <li>
                <Link to="/app/roadmap" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  7-Day Roadmap
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Student Workbench (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white block">
              Candidate Tools
            </span>
            <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <li>
                <Link to="/app/dashboard" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Readiness Dashboard
                </Link>
              </li>
              <li>
                <Link to="/app/journey" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Placement Journey
                </Link>
              </li>
              <li>
                <Link to="/app/skill-gaps" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Skill Gap Analysis
                </Link>
              </li>
              <li>
                <Link to="/app/mentor" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  AI Placement Mentor
                </Link>
              </li>
              <li>
                <Link to="/app/soft-skills" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Soft Skills & Voice
                </Link>
              </li>
              <li>
                <Link to="/app/analytics" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Progress Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Target Companies (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white block">
              Target Companies
            </span>
            <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Google SDE
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Amazon SDE-1
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Microsoft Engineer
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Capgemini Specialist
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  TCS Digital / Prime
                </Link>
              </li>
              <li>
                <Link to="/app/companies" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Infosys Specialist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Explore & Support (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white block">
              Explore & Info
            </span>
            <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <li>
                <Link to="/" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Platform Home
                </Link>
              </li>
              <li>
                <a href="/#features" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Platform Features
                </a>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Preparation FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* ── BOTTOM COPYRIGHT BAR ── */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <div>
            © 2026 PlacementOS. All preparation engines, coding sandboxes, and telemetry are 100% free & unlocked.
          </div>
          <div className="text-[11px] font-mono text-[#9CA3AF] dark:text-[#64748B]">
            Engineered for Campus Recruitment Preparation
          </div>
        </div>
      </div>
    </footer>
  );
};
