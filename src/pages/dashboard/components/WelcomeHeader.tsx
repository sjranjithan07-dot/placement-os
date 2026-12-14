import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

interface WelcomeHeaderProps {
  displayName: string;
  role: string;
}

export const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ displayName, role }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F2A]/50 pb-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Welcome, {displayName} 👋
          </h1>
          <Badge variant="ai" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-primary-300" />}>
            Candidate Cockpit
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs md:text-sm text-[#8E8EA0] flex-wrap mt-1">
          {role ? (
            <>
              <span>Preparing for:</span>
              <Link
                to="/app/settings"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121218] border border-[#2B2B3C] text-white font-semibold hover:border-primary-500/50 hover:bg-[#16161B] transition-all duration-300 shadow-sm"
              >
                <Briefcase className="w-3.5 h-3.5 text-primary-400" />
                <span>{role}</span>
              </Link>
            </>
          ) : (
            <span className="text-[#636375] font-medium">Complete onboarding to set your target role →</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <Link to="/app/assessment">
          <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />} className="shadow-glow-primary">
            Start Assessment
          </Button>
        </Link>
      </div>
    </div>
  );
};
