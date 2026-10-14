import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Video, Mic, FileText, CheckCircle2, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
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
  const [selectedModality, setSelectedModality] = useState<'text' | 'voice' | 'video'>('text');

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Welcome Card */}
      <Card
        variant="default"
        className="p-6 sm:p-10 space-y-7 rounded-2xl bg-white/95 dark:bg-[#0B1528]/90 border-slate-200/90 dark:border-white/10 backdrop-blur-md shadow-sm dark:shadow-2xl transition-all"
      >
        <div className="space-y-3 text-center">
          <Badge variant="ai" size="sm" className="mx-auto" icon={<Sparkles className="w-3.5 h-3.5" />}>
            AI Mock Interview Suite • Active Session
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Technical & Behavioral Interview Simulator
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            Practice answering in-depth questions tailored for <strong className="text-slate-900 dark:text-white">{targetCompany} {targetRole}</strong> recruitment rounds. Get instant objective feedback on depth, STAR structure, and trade-off justification.
          </p>
        </div>

        {/* Mode Configuration */}
        <div className="space-y-3">
          <span className="text-[11px] uppercase font-mono tracking-wider text-slate-500 dark:text-slate-400 font-bold block">
            Select Interview Modality:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Mode 1: Text Interview */}
            <motion.div
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedModality('text')}
              className={`p-4 rounded-xl border-2 flex flex-col justify-between space-y-3 cursor-pointer transition-all ${
                selectedModality === 'text'
                  ? 'bg-sky-50/80 dark:bg-sky-950/30 border-[#0070AD] dark:border-[#00C2FF] shadow-md ring-1 ring-[#0070AD]/30'
                  : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <FileText className={`w-5 h-5 ${selectedModality === 'text' ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500'}`} />
                <Badge variant={selectedModality === 'text' ? 'primary' : 'outline'} size="xs">Recommended</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Text + STAR Mode</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Type answers with structured STAR hints, word count tracking, and instant rubric critique.
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold">
                {selectedModality === 'text' ? 'Active Selection ✓' : 'Select'}
              </span>
            </motion.div>

            {/* Mode 2: Voice Interview */}
            <motion.div
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedModality('voice')}
              className={`p-4 rounded-xl border-2 flex flex-col justify-between space-y-3 cursor-pointer transition-all ${
                selectedModality === 'voice'
                  ? 'bg-sky-50/80 dark:bg-sky-950/30 border-[#0070AD] dark:border-[#00C2FF] shadow-md ring-1 ring-[#0070AD]/30'
                  : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <Mic className={`w-5 h-5 ${selectedModality === 'voice' ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500'}`} />
                <Badge variant="success" size="xs">Integrated</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Voice AI Speech</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Real-time microphone speech-to-text with speaking cadence, filler detection, and acoustic pacing.
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold">
                {selectedModality === 'voice' ? 'Active Selection ✓' : 'Select'}
              </span>
            </motion.div>

            {/* Mode 3: Video Interview */}
            <motion.div
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedModality('video')}
              className={`p-4 rounded-xl border-2 flex flex-col justify-between space-y-3 cursor-pointer transition-all ${
                selectedModality === 'video'
                  ? 'bg-sky-50/80 dark:bg-sky-950/30 border-[#0070AD] dark:border-[#00C2FF] shadow-md ring-1 ring-[#0070AD]/30'
                  : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <Video className={`w-5 h-5 ${selectedModality === 'video' ? 'text-[#0070AD] dark:text-[#00C2FF]' : 'text-slate-500'}`} />
                <Badge variant="success" size="xs">Telemetry Live</Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Proctored Video Loop</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Webcam composure telemetry with facial centering, eye contact presence, and STAR teleprompter.
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#0070AD] dark:text-[#00C2FF] font-semibold">
                {selectedModality === 'video' ? 'Active Selection ✓' : 'Select'}
              </span>
            </motion.div>
          </div>
        </div>

        {/* Privacy & Consent Notice */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Privacy & Ethical AI Protection Standard</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Your interview responses and audio transcripts are processed locally in your browser memory to generate diagnostic feedback. No biometric surveillance or private recordings are stored externally.
          </p>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasConsented}
              onChange={(e) => setHasConsented(e.target.checked)}
              className="w-4 h-4 rounded text-[#0070AD] focus:ring-[#0070AD] bg-white dark:bg-[#0B1528] border-slate-300 dark:border-white/20"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
              I acknowledge that answers will be scored against Google L4/L5 engineering rubrics.
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            5 Diagnostic Questions • ~15–20 minutes
          </span>

          <Button
            variant="primary"
            size="md"
            disabled={!hasConsented}
            onClick={onStart}
            className="shadow-md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Launch Interview Session
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export default InterviewWelcome;
