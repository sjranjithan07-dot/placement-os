import React, { useEffect, useState, useRef } from 'react';

/**
 * IntroSplash — professional full-screen intro that plays once per session.
 * Sequence:
 *  0.0s  – Black screen
 *  0.3s  – Logo icon scales in with glow
 *  0.8s  – "PLACEMENT OS" text reveals letter by letter
 *  1.6s  – Tagline fades up
 *  2.2s  – Progress bar sweeps across
 *  3.0s  – Counter ticks to 100%
 *  3.4s  – Whole screen slides up revealing the app
 */

const LOGO_TEXT = 'PLACEMENT OS';
const TAGLINE = 'AI-Powered Placement Intelligence';

interface IntroSplashProps {
  onComplete: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<
    'idle' | 'logo' | 'text' | 'tagline' | 'progress' | 'count' | 'exit'
  >('idle');
  const [letterCount, setLetterCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [counter, setCounter] = useState(0);
  const [exiting, setExiting] = useState(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Phase timeline
    const t1 = setTimeout(() => setPhase('logo'),    300);
    const t2 = setTimeout(() => setPhase('text'),    800);
    const t3 = setTimeout(() => setPhase('tagline'), 1700);
    const t4 = setTimeout(() => setPhase('progress'),2200);
    const t5 = setTimeout(() => setPhase('count'),   2400);
    const t6 = setTimeout(() => {
      setExiting(true);
      setTimeout(onComplete, 700);
    }, 3600);

    return () => [t1, t2, t3, t4, t5, t6].forEach(clearTimeout);
  }, [onComplete]);

  // Letter-by-letter reveal
  useEffect(() => {
    if (phase !== 'text') return;
    let i = 0;
    const iv = setInterval(() => {
      i += 1;
      setLetterCount(i);
      if (i >= LOGO_TEXT.length) clearInterval(iv);
    }, 55);
    return () => clearInterval(iv);
  }, [phase]);

  // Progress bar sweep
  useEffect(() => {
    if (phase !== 'progress') return;
    let start: number | null = null;
    const duration = 1100;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct < 100) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase]);

  // Counter tick
  useEffect(() => {
    if (phase !== 'count') return;
    let n = 0;
    const iv = setInterval(() => {
      n += Math.ceil(Math.random() * 7);
      if (n >= 100) { n = 100; clearInterval(iv); }
      setCounter(n);
    }, 28);
    return () => clearInterval(iv);
  }, [phase]);

  const showLogo    = phase !== 'idle';
  const showText    = ['text','tagline','progress','count','exit'].includes(phase);
  const showTagline = ['tagline','progress','count','exit'].includes(phase);
  const showBar     = ['progress','count','exit'].includes(phase);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#050505',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transform: exiting ? 'translateY(-100%)' : 'translateY(0)',
        transition: exiting ? 'transform 0.65s cubic-bezier(0.76, 0, 0.24, 1)' : 'none',
      }}
    >
      {/* Ambient center glow */}
      <div
        style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          opacity: showLogo ? 1 : 0,
          transition: 'opacity 1s ease',
          pointerEvents: 'none',
        }}
      />

      {/* Horizontal line top */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.6), transparent)',
          width: showBar ? '100%' : '0%',
          transition: 'width 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Main content */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>

        {/* Logo icon */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: 20,
            color: '#fff',
            letterSpacing: 1,
            boxShadow: showLogo
              ? '0 0 40px rgba(99,102,241,0.5), 0 0 80px rgba(99,102,241,0.2)'
              : 'none',
            opacity: showLogo ? 1 : 0,
            transform: showLogo ? 'scale(1) rotate(0deg)' : 'scale(0.4) rotate(-15deg)',
            transition: 'opacity 0.5s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.5s ease',
          }}
        >
          OS
        </div>

        {/* Letter-by-letter text */}
        <div
          style={{
            display: 'flex',
            gap: 3,
            alignItems: 'center',
            height: 40,
          }}
        >
          {LOGO_TEXT.split('').map((char, i) => (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontSize: char === ' ' ? 16 : 28,
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: 3,
                fontFamily: "'Inter', sans-serif",
                opacity: showText && i < letterCount ? 1 : 0,
                transform: showText && i < letterCount ? 'translateY(0)' : 'translateY(12px)',
                transition: 'opacity 0.2s ease, transform 0.25s ease',
                width: char === ' ' ? 14 : 'auto',
              }}
            >
              {char}
            </span>
          ))}
        </div>

        {/* Tagline */}
        <p
          style={{
            fontSize: 13,
            color: '#8E8EA0',
            letterSpacing: 2,
            fontFamily: "'Inter', sans-serif",
            textTransform: 'uppercase',
            fontWeight: 500,
            opacity: showTagline ? 1 : 0,
            transform: showTagline ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.5s ease 0.1s, transform 0.5s ease 0.1s',
            margin: 0,
          }}
        >
          {TAGLINE}
        </p>
      </div>

      {/* Bottom progress bar + counter */}
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          opacity: showBar ? 1 : 0,
          transition: 'opacity 0.4s ease',
        }}
      >
        {/* Thin progress track */}
        <div
          style={{
            width: 200,
            height: 1,
            background: '#1C1C28',
            borderRadius: 9999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #4F46E5, #7C3AED)',
              borderRadius: 9999,
              boxShadow: '0 0 8px rgba(99,102,241,0.8)',
              transition: 'width 0.05s linear',
            }}
          />
        </div>

        {/* Counter */}
        <span
          style={{
            fontFamily: "'Inter', monospace",
            fontSize: 11,
            color: '#636375',
            letterSpacing: 2,
          }}
        >
          {String(counter).padStart(3, '0')}%
        </span>
      </div>

      {/* Corner decoration — bottom right */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          right: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 2,
          opacity: showTagline ? 0.4 : 0,
          transition: 'opacity 0.6s ease',
        }}
      >
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#636375', letterSpacing: 1 }}>
          v2.0.0
        </span>
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#636375', letterSpacing: 1 }}>
          PLACEMENT AI ENGINE
        </span>
      </div>

      {/* Corner decoration — bottom left */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: 40,
          opacity: showTagline ? 0.4 : 0,
          transition: 'opacity 0.6s ease',
        }}
      >
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#636375', letterSpacing: 1 }}>
          EST. 2026
        </span>
      </div>
    </div>
  );
};

export default IntroSplash;
