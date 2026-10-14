import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, Mic, MicOff, Square, Radio, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';

export interface AnswerEditorProps {
  onSubmit: (answerText: string) => void;
  isSubmitting?: boolean;
  sampleAnswer?: string;
  className?: string;
}

export const AnswerEditor: React.FC<AnswerEditorProps> = ({
  onSubmit,
  isSubmitting = false,
  sampleAnswer,
  className = '',
}) => {
  const [answer, setAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Reference to store speech recognition instance
  const recognitionRef = useRef<any>(null);

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const charCount = answer.length;

  // Real-time speech-to-text initialization
  const startRecording = useCallback(() => {
    setSpeechError(null);
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please type your response.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
          } else {
            currentTranscript += transcript;
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission denied. Allow mic access to speak.');
        } else if (event.error !== 'no-speech') {
          setSpeechError(`Speech error: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setSpeechError('Unable to start speech recognition.');
      setIsRecording(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Cleanup
        }
      }
    };
  }, []);

  const insertTemplate = (prefix: string) => {
    setAnswer((prev) => (prev ? `${prev}\n\n${prefix}: ` : `${prefix}: `));
  };

  const handleUseSample = () => {
    if (sampleAnswer) {
      setAnswer(sampleAnswer);
    } else {
      setAnswer(
        'Situation: During our final-year campus portal project at Easwari Engineering College, the database server crashed under 3,000 concurrent student logins.\n\nTask: I was responsible for identifying the query bottlenecks and preventing system outages.\n\nAction: I implemented Redis caching for active student session tokens and created composite B-tree indexes on the student records table.\n\nResult: This reduced database query latency by 82% and allowed the portal to sustain peak traffic without dropped requests.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || isSubmitting) return;
    if (isRecording) {
      stopRecording();
    }
    onSubmit(answer);
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label htmlFor="interview-answer-input" className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
          <span>Your Response (STAR Method):</span>
          {isRecording && (
            <span className="flex items-center gap-1.5 text-xs text-rose-500 dark:text-rose-400 font-sans font-semibold animate-pulse">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
              </span>
              Recording speech via microphone…
            </span>
          )}
        </label>

        {/* Quick Structure Framework Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mr-1">Insert Marker:</span>
          {['Situation', 'Task', 'Action', 'Result'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => insertTemplate(tag)}
              className="px-2.5 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/10 text-[10px] font-mono text-slate-700 dark:text-sky-300 hover:text-slate-900 dark:hover:text-white transition-all transform hover:-translate-y-0.5"
            >
              +{tag}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`relative rounded-2xl border transition-all duration-300 shadow-sm ${
          isRecording
            ? 'bg-rose-50/20 dark:bg-rose-950/20 border-rose-500/80 ring-2 ring-rose-500/30'
            : 'bg-white dark:bg-[#070D18]/90 border-slate-200/90 dark:border-white/10 focus-within:border-[#0070AD] dark:focus-within:border-[#00C2FF] focus-within:ring-2 focus-within:ring-[#0070AD]/20 dark:focus-within:ring-[#00C2FF]/20'
        }`}
      >
        <textarea
          id="interview-answer-input"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Speak into your microphone or type your response here... (Explain Situation, Task, Action you took, and measurable Results)"
          rows={7}
          className="w-full p-4 sm:p-5 rounded-2xl bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-y leading-relaxed font-sans"
        />

        <div className="p-3 sm:px-5 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono bg-slate-50/60 dark:bg-white/[0.02] rounded-b-2xl">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{wordCount} words</span>
            <span>•</span>
            <span>{charCount} chars</span>
            {wordCount >= 40 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium hidden sm:inline flex items-center gap-1">
                ✓ Good depth
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Real-time Speech-to-Text Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-sans font-medium flex items-center gap-1.5 transition-all shadow-sm ${
                isRecording
                  ? 'bg-rose-600 text-white animate-pulse shadow-glow-rose'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3 h-3 text-white fill-white" />
                  <span>Stop Recording</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
                  <span>Speak Answer (Voice AI)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleUseSample}
              className="text-xs text-[#0070AD] dark:text-[#00C2FF] hover:underline flex items-center gap-1 font-sans font-medium ml-1 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sample STAR Answer</span>
            </button>
          </div>
        </div>
      </div>

      {speechError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{speechError}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Tip: Quantify your results (latency reduction %, queries per second, user growth).
        </span>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!answer.trim() || isSubmitting}
          isLoading={isSubmitting}
          className="shadow-md"
          rightIcon={<Send className="w-3.5 h-3.5" />}
        >
          Submit for AI Evaluation
        </Button>
      </div>
    </form>
  );
};

export default AnswerEditor;
