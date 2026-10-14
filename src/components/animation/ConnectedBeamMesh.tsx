import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Code2, Mic, FileText, Building2, Sparkles, CheckCircle2 } from 'lucide-react';
import AnimatedScore from './AnimatedScore';

export interface ConnectedBeamMeshProps {
  className?: string;
}

export const ConnectedBeamMesh: React.FC<ConnectedBeamMeshProps> = ({ className = '' }) => {
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const nodes = [
    {
      id: 'interview',
      label: 'AI Mock Interview',
      metric: '88.4% STAR',
      icon: Mic,
      color: '#A855F7', // purple
      coords: { x: '18%', y: '16%' },
      path: 'M 110,85 C 160,120 200,160 250,200',
    },
    {
      id: 'target',
      label: 'Google SDE-1',
      metric: '84% Cutoff Cleared',
      icon: Building2,
      color: '#10B981', // emerald
      coords: { x: '82%', y: '16%' },
      path: 'M 390,85 C 340,120 300,160 250,200',
    },
    {
      id: 'coding',
      label: 'Coding Sandbox',
      metric: '78% Runtime O(1)',
      icon: Code2,
      color: '#06B6D4', // cyan
      coords: { x: '18%', y: '84%' },
      path: 'M 110,315 C 160,280 200,240 250,200',
    },
    {
      id: 'resume',
      label: 'ATS Resume Scorer',
      metric: '92% Matched',
      icon: FileText,
      color: '#F59E0B', // amber
      coords: { x: '82%', y: '84%' },
      path: 'M 390,315 C 340,280 300,240 250,200',
    },
  ];

  return (
    <div className={`relative w-full aspect-[5/4] max-w-[540px] mx-auto select-none ${className}`}>
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-purple-500/5 to-transparent rounded-3xl blur-2xl -z-10 pointer-events-none" />

      {/* SVG Connecting Beams Container */}
      <svg
        viewBox="0 0 500 400"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        <defs>
          {/* Animated linear gradient beam */}
          <linearGradient id="beamGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.2" />
          </linearGradient>

          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Grid Lines in SVG */}
        <line x1="250" y1="20" x2="250" y2="380" stroke="#FFFFFF" strokeOpacity="0.04" strokeDasharray="3 3" />
        <line x1="20" y1="200" x2="480" y2="200" stroke="#FFFFFF" strokeOpacity="0.04" strokeDasharray="3 3" />

        {/* Connection Curves */}
        {nodes.map((node) => {
          const isActive = activeNode === node.id;
          return (
            <g key={node.id}>
              {/* Background static path */}
              <path
                d={node.path}
                fill="none"
                stroke={node.color}
                strokeOpacity={isActive ? 0.6 : 0.2}
                strokeWidth={isActive ? 2.5 : 1.5}
                strokeDasharray="4 4"
                className="transition-all duration-300"
              />

              {/* Glowing animated pulse beam */}
              <motion.path
                d={node.path}
                fill="none"
                stroke={node.color}
                strokeWidth={isActive ? 3.5 : 2}
                filter="url(#glowFilter)"
                initial={{ pathLength: 0.2, pathOffset: 0, opacity: 0.8 }}
                animate={{
                  pathOffset: [0, 1],
                  opacity: [0.4, 0.9, 0.4],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* ── CENTRAL BRAIN CORE (Readiness Dial) ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-br from-primary-500/40 via-[#121222] to-purple-600/40 shadow-[0_0_40px_rgba(99,102,241,0.35)] cursor-pointer backdrop-blur-xl border border-white/15 flex items-center justify-center"
        >
          {/* Subtle spinning radar ring */}
          <div
            className="absolute inset-0 rounded-full border border-dashed border-primary-400/40 animate-spin"
            style={{ animationDuration: '24s' }}
          />

          <div className="w-full h-full rounded-full bg-[#0B0B14] flex flex-col items-center justify-center p-2 text-center relative overflow-hidden">
            <span className="text-[9px] uppercase font-mono tracking-wider text-primary-300 font-semibold flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-primary-400 animate-pulse" />
              Core AI
            </span>
            <div className="flex items-baseline justify-center">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                <AnimatedScore value={82} duration={1.5} />
              </span>
              <span className="text-[10px] text-[#8E8EA0] font-mono ml-0.5">/100</span>
            </div>
            <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
              Tier-1 Ready
            </span>
          </div>
        </motion.div>
      </div>

      {/* ── 4 SATELLITE CONNECTION NODES ── */}
      {nodes.map((node) => {
        const Icon = node.icon;
        const isHovered = activeNode === node.id;
        return (
          <motion.div
            key={node.id}
            onMouseEnter={() => setActiveNode(node.id)}
            onMouseLeave={() => setActiveNode(null)}
            style={{ left: node.coords.x, top: node.coords.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer"
          >
            <motion.div
              whileHover={{ y: -3, scale: 1.04 }}
              className={`
                px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl backdrop-blur-xl border transition-all duration-200 flex items-center gap-2.5 shadow-xl
                ${
                  isHovered
                    ? 'bg-[#121224] border-white/25 shadow-[0_0_25px_rgba(99,102,241,0.3)]'
                    : 'bg-[#0E0E1A]/90 border-white/[0.08] hover:border-white/15'
                }
              `}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-transform"
                style={{
                  backgroundColor: `${node.color}15`,
                  borderColor: `${node.color}40`,
                  color: node.color,
                }}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex flex-col text-left min-w-0">
                <span className="text-[11px] font-bold text-white tracking-tight truncate">
                  {node.label}
                </span>
                <span className="text-[10px] font-mono font-medium truncate" style={{ color: node.color }}>
                  {node.metric}
                </span>
              </div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ConnectedBeamMesh;
