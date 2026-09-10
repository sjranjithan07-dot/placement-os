import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  answeredCount: number;
  unansweredCount: number;
  flaggedCount: number;
  totalQuestions: number;
  isSubmitting?: boolean;
}

export const SubmitModal: React.FC<SubmitModalProps> = ({
  isOpen,
  onClose,
  onConfirmSubmit,
  answeredCount,
  unansweredCount,
  flaggedCount,
  totalQuestions,
  isSubmitting = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Assessment"
      description="Please review your test progress summary before final submission."
      maxWidth="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isSubmitting}>
            Return to Questions
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onConfirmSubmit}
            isLoading={isSubmitting}
          >
            Confirm & Finish Assessment
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {unansweredCount > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200">
              <span className="font-semibold text-amber-300">Unanswered Questions:</span> You still have{' '}
              {unansweredCount} question(s) left without responses.
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-[#0B0B0D] border border-[#222228] text-center">
            <span className="text-[11px] text-[#8E8EA0] block">Answered</span>
            <span className="text-lg font-bold font-mono text-emerald-400">{answeredCount}</span>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0B0D] border border-[#222228] text-center">
            <span className="text-[11px] text-[#8E8EA0] block">Unanswered</span>
            <span className="text-lg font-bold font-mono text-rose-400">{unansweredCount}</span>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0B0D] border border-[#222228] text-center">
            <span className="text-[11px] text-[#8E8EA0] block">Flagged</span>
            <span className="text-lg font-bold font-mono text-amber-400">{flaggedCount}</span>
          </div>
        </div>

        <p className="text-xs text-[#8E8EA0] text-center">
          Once confirmed, answers will be evaluated by the Placement OS evaluation engine.
        </p>
      </div>
    </Modal>
  );
};

export default SubmitModal;
