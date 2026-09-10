import React from 'react';

export interface RecordingIndicatorProps {
  isRecording?: boolean;
  audioLevel?: number; // 0 to 100
  className?: string;
}

export const RecordingIndicator: React.FC<RecordingIndicatorProps> = ({
  isRecording = true,
  audioLevel = 60,
  className = '',
}) => {
  return (
    <div
      className={`
        inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border bg-[#0B0B0D]
        ${isRecording ? 'border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.2)]' : 'border-[#222228] text-[#8E8EA0]'}
        ${className}
      `}
    >
      <span className="relative flex h-2 w-2">
        {isRecording && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${isRecording ? 'bg-rose-500' : 'bg-[#636375]'}`} />
      </span>

      <span className="text-xs font-mono font-medium">
        {isRecording ? 'Listening & Transcribing' : 'Paused'}
      </span>

      {/* Mini audio level meter bars */}
      {isRecording && (
        <div className="flex items-center gap-0.5 ml-1">
          <span className="w-0.5 h-2 bg-rose-400 rounded-full animate-pulse" />
          <span className="w-0.5 h-3.5 bg-rose-500 rounded-full animate-pulse delay-100" />
          <span className="w-0.5 h-1.5 bg-rose-400 rounded-full animate-pulse delay-75" />
          <span className="w-0.5 h-3 bg-rose-500 rounded-full animate-pulse delay-150" />
        </div>
      )}
    </div>
  );
};

export default RecordingIndicator;
