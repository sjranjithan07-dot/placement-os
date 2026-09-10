import React, { useState } from 'react';
import { Video, VideoOff, Mic, MicOff, Maximize2, Shield } from 'lucide-react';

export interface CameraPreviewProps {
  candidateName?: string;
  isAiScanning?: boolean;
  className?: string;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  candidateName = 'Candidate Preview',
  isAiScanning = true,
  className = '',
}) => {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);

  return (
    <div className={`relative w-full aspect-[4/3] sm:aspect-video portrait:aspect-[4/3] landscape:aspect-video rounded-2xl overflow-hidden bg-[#0A0A0E] border border-[#222228] shadow-card-subtle flex flex-col justify-between p-4 ${className}`}>
      {/* Background Simulation / Video Placeholder */}
      <div className="absolute inset-0 flex items-center justify-center -z-0">
        {isVideoOn ? (
          <div className="relative w-full h-full bg-gradient-to-b from-[#13131A] via-[#0E0E14] to-[#0A0A0E] flex flex-col items-center justify-center">
            {/* AI Vision Reticle / Facial Mesh Mock */}
            {isAiScanning && (
              <div className="relative w-40 h-48 border border-dashed border-primary-500/30 rounded-3xl flex items-center justify-center">
                <span className="absolute top-2 left-2 w-2 h-2 border-t-2 border-l-2 border-primary-400" />
                <span className="absolute top-2 right-2 w-2 h-2 border-t-2 border-r-2 border-primary-400" />
                <span className="absolute bottom-2 left-2 w-2 h-2 border-b-2 border-l-2 border-primary-400" />
                <span className="absolute bottom-2 right-2 w-2 h-2 border-b-2 border-r-2 border-primary-400" />
                
                {/* Audio Waveform visualization */}
                <div className="flex items-center gap-1">
                  <span className="w-1 h-6 bg-primary-500 rounded-full animate-pulse" />
                  <span className="w-1 h-10 bg-primary-400 rounded-full animate-pulse delay-75" />
                  <span className="w-1 h-4 bg-primary-600 rounded-full animate-pulse delay-150" />
                  <span className="w-1 h-8 bg-purple-400 rounded-full animate-pulse delay-100" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#636375]">
            <VideoOff className="w-8 h-8" />
            <span className="text-xs">Camera Feed Disabled</span>
          </div>
        )}
      </div>

      {/* Top Banner: Status & AI Eye Tracking */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 bg-[#050505]/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-[#222228] text-xs text-white">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">{candidateName}</span>
        </div>

        {isAiScanning && (
          <div className="flex items-center gap-1.5 bg-primary-950/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-primary-500/30 text-[11px] text-primary-200 shadow-glow-primary">
            <Shield className="w-3 h-3 text-primary-400" />
            <span>AI Eye-Contact & Posture Monitored</span>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsVideoOn(!isVideoOn)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              isVideoOn ? 'bg-[#16161B]/80 text-white hover:bg-[#222228]' : 'bg-rose-950/80 text-rose-400 border border-rose-800'
            }`}
          >
            {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsAudioOn(!isAudioOn)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              isAudioOn ? 'bg-[#16161B]/80 text-white hover:bg-[#222228]' : 'bg-rose-950/80 text-rose-400 border border-rose-800'
            }`}
          >
            {isAudioOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
        </div>

        <button className="w-8 h-8 rounded-lg bg-[#16161B]/80 text-[#8E8EA0] hover:text-white flex items-center justify-center transition-colors">
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CameraPreview;
