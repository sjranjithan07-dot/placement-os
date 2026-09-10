import React, { useState } from 'react';
import { ShieldCheck, Video, Mic, FileText, CheckCircle2, AlertCircle, ArrowRight, Lock } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export interface InterviewWelcomeProps {
  onStart: () => void;
  targetRole?: string;
  targetCompany?: string;
}

export const InterviewWelcome: React.FC<InterviewWelcomeProps> = ({
  onStart,
  targetRole = 'Software Engineer',
  targetCompany = 'Google',
}) => {
  const [hasConsented, setHasConsented] = useState(true);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Welcome Card */}
      <Card variant="ai" className="p-8 space-y-6 border-primary-500/40 bg-gradient-to-b from-[#12121C] to-[#0A0A0E]">
        <div className="space-y-2 text-center">
          <Badge variant="ai" size="sm" className="mx-auto">
            AI Mock Interview — Phase 1
          </Badge>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Technical & Behavioral Interview Simulator
          </h2>
          <p className="text-xs text-[#8E8EA0] max-w-lg mx-auto leading-relaxed">
            Practice answering in-depth questions tailored for <strong className="text-white">{targetCompany} {targetRole}</strong> drives. Get instant objective feedback on depth, STAR structure, and trade-off justification.
          </p>
        </div>

        {/* Mode Configuration */}
        <div className="space-y-2">
          <span className="text-[11px] uppercase font-mono tracking-wider text-[#636375] font-bold block">
            Select Interview Modality:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Mode 1: Text Interview (Available) */}
            <div className="p-4 rounded-xl bg-primary-950/40 border-2 border-primary-500 flex flex-col justify-between space-y-3 cursor-pointer">
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-primary-400" />
                <Badge variant="success" size="xs">Available</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Text-Based Mode</h4>
                <p className="text-[11px] text-[#8E8EA0] mt-0.5">Type answers with STAR structure guidelines and instant rubric critique.</p>
              </div>
              <span className="text-[10px] font-mono text-primary-300 font-semibold">Active Selection ✓</span>
            </div>

            {/* Mode 2: Voice Interview (Coming Soon) */}
            <div className="p-4 rounded-xl bg-[#0E0E14] border border-[#1E1E28] opacity-75 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <Mic className="w-5 h-5 text-[#636375]" />
                <Badge variant="outline" size="xs">Coming Soon</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#8E8EA0]">Voice Speech Mode</h4>
                <p className="text-[11px] text-[#636375] mt-0.5">Speech-to-text response streaming with cadence and filler-word detection.</p>
              </div>
              <span className="text-[10px] font-mono text-[#636375]">Roadmap Q3</span>
            </div>

            {/* Mode 3: Video Interview (Coming Soon) */}
            <div className="p-4 rounded-xl bg-[#0E0E14] border border-[#1E1E28] opacity-75 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <Video className="w-5 h-5 text-[#636375]" />
                <Badge variant="outline" size="xs">Coming Soon</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#8E8EA0]">Video & Camera Loop</h4>
                <p className="text-[11px] text-[#636375] mt-0.5">Authentic webcam mock round with human-like interviewer avatar.</p>
              </div>
              <span className="text-[10px] font-mono text-[#636375]">Roadmap Q4</span>
            </div>
          </div>
        </div>

        {/* Privacy & Consent Notice */}
        <div className="p-4 rounded-xl bg-[#08080C] border border-[#1A1A24] space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Privacy & Data Protection Notice</span>
          </div>

          <p className="text-xs text-[#8E8EA0] leading-relaxed">
            Your interview responses are processed locally in memory to generate preparation feedback. We do not store or transmit private audio or video feeds. Any future speech recording requires your explicit browser permission.
          </p>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasConsented}
              onChange={(e) => setHasConsented(e.target.checked)}
              className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 bg-[#161622] border-[#2E2E40]"
            />
            <span className="text-xs text-[#C5C5D8]">
              I acknowledge that responses will be evaluated against Tier-1 placement rubrics.
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#636375] font-mono">5 Questions • ~15–20 minutes</span>

          <Button
            variant="primary"
            size="md"
            disabled={!hasConsented}
            onClick={onStart}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Start Text Interview
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default InterviewWelcome;
