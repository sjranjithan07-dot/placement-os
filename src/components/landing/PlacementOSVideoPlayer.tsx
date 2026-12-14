import React from 'react';
import { PlacementOSInteractiveDemo } from './PlacementOSInteractiveDemo';
import {
  Play,
  ExternalLink,
} from 'lucide-react';

export const PlacementOSVideoPlayer: React.FC = () => {
  return (
    <div className="w-full space-y-3">
      {/* Video Bar Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-[#0070AD]/10 dark:bg-[#00C2FF]/10 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/20 dark:border-[#00C2FF]/20 rounded-full text-xs font-semibold">
            <Play className="w-3 h-3 fill-current" />
            <span>Interactive Platform Walkthrough</span>
          </span>
          <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 hidden sm:inline-block">
            6 Chapters • Web Audio + AI Voiceover
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/product-demo.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-mono font-medium text-[#0070AD] dark:text-[#00C2FF] hover:underline bg-[#0070AD]/5 dark:bg-[#00C2FF]/5 px-2.5 py-1 rounded-md border border-[#0070AD]/15 dark:border-[#00C2FF]/15"
            title="Open Fullscreen Standalone Demo"
          >
            <span>Fullscreen Demo</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main Video Frame */}
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#050816] border border-[#1E293B] shadow-2xl">
        <PlacementOSInteractiveDemo />
      </div>
    </div>
  );
};
