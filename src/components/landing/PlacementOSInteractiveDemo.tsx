import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const SCENE_DURATIONS = [20000, 20000, 20000, 20000, 25000, 15000]; // ms
const TOTAL_DURATION = SCENE_DURATIONS.reduce((a, b) => a + b, 0);

const VOICEOVERS = [
  "Are you really placement ready? Prepare smarter, identify your skill gaps, and build the confidence to take on your dream company's placement process with PlacementOS.",
  "Know where you stand. The Readiness Radar evaluates your performance across coding, technical concepts, aptitude, and communication with instant precision.",
  "Practice before the real interview. In our AI Mock Interview room, simulate adaptive technical rounds, test STAR responses, and receive real-time behavioral telemetry.",
  "Think. Code. Execute. Solve real programming problems inside our dedicated Monaco CodeLab sandbox with test case validation.",
  "Your goals. Your roadmap. Follow tailored company tracks for TCS, Infosys, Google, Goldman Sachs, and a structured seven-day learning roadmap.",
  "Stop guessing. Start preparing. Start your free diagnostic today with PlacementOS. Prepare with purpose. Start achieving."
];

export const PlacementOSInteractiveDemo: React.FC<{ onStartAssessment?: () => void }> = () => {
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hasStartedAudio, setHasStartedAudio] = useState(false);
  const [progressPct, setProgressPct] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const musicIntervalRef = useRef<number | null>(null);

  const sceneStartTimeRef = useRef<number>(Date.now());
  const elapsedBeforeSceneRef = useRef<number>(0);
  const pausedSceneElapsedRef = useRef<number>(0);

  // Initialize Web Audio API on first user interaction
  const initAudio = () => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.65;
      master.connect(ctx.destination);

      const music = ctx.createGain();
      music.gain.value = 0.035;
      music.connect(master);

      audioContextRef.current = ctx;
      masterGainRef.current = master;
      musicGainRef.current = music;
    }

    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const playWhoosh = () => {
    if (!soundEnabled || !audioContextRef.current || !masterGainRef.current) return;
    try {
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.45);

      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // Audio error catch
    }
  };

  const playChime = () => {
    if (!soundEnabled || !audioContextRef.current || !masterGainRef.current) return;
    try {
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;

      [660, 880].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        const start = now + index * 0.12;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

        osc.connect(gain);
        gain.connect(masterGainRef.current!);

        osc.start(start);
        osc.stop(start + 0.5);
      });
    } catch {
      // Audio error catch
    }
  };

  const startBackgroundMusic = () => {
    if (!audioContextRef.current || !musicGainRef.current || musicIntervalRef.current) return;
    const notes = [110, 164.81, 220, 164.81];
    let noteIdx = 0;

    musicIntervalRef.current = window.setInterval(() => {
      if (!soundEnabled || !audioContextRef.current || !musicGainRef.current) return;
      try {
        const ctx = audioContextRef.current;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = notes[noteIdx % notes.length];

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

        osc.connect(gain);
        gain.connect(musicGainRef.current);

        osc.start(now);
        osc.stop(now + 2.3);
        noteIdx++;
      } catch {
        // Audio error catch
      }
    }, 2200);
  };

  const speakScene = (index: number) => {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(VOICEOVERS[index]);
      const voices = window.speechSynthesis.getVoices();
      utterance.voice =
        voices.find((v) => /en-IN/i.test(v.lang)) ||
        voices.find((v) => /en-US/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech error catch
    }
  };

  // Scene transition handler
  const jumpToScene = (idx: number) => {
    let elapsed = 0;
    for (let i = 0; i < idx; i++) elapsed += SCENE_DURATIONS[i];
    elapsedBeforeSceneRef.current = elapsed;
    pausedSceneElapsedRef.current = 0;
    sceneStartTimeRef.current = Date.now();
    setCurrentScene(idx);
    setHasStarted(true);
    setIsEnded(false);
    setIsPlaying(true);

    playWhoosh();
    playChime();
    speakScene(idx);
  };

  const toggleSound = () => {
    initAudio();
    const next = !soundEnabled;
    setSoundEnabled(next);
    setHasStartedAudio(true);

    if (next) {
      startBackgroundMusic();
      playChime();
      speakScene(currentScene);
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      // Pause walkthrough
      const now = Date.now();
      const sceneElapsed = now - sceneStartTimeRef.current;
      pausedSceneElapsedRef.current = sceneElapsed;
      setIsPlaying(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
    } else {
      // If walkthrough finished to the end, replay from beginning
      if (isEnded) {
        restartDemo();
        return;
      }

      // Start / Resume walkthrough
      initAudio();
      const isFirstPlay = !hasStarted;
      setHasStarted(true);
      sceneStartTimeRef.current = Date.now() - pausedSceneElapsedRef.current;
      setIsPlaying(true);

      if (isFirstPlay && !soundEnabled) {
        // Automatically activate sound & voiceover on user's first play click
        setSoundEnabled(true);
        setHasStartedAudio(true);
        startBackgroundMusic();
        playChime();
        speakScene(currentScene);
      } else if (soundEnabled && 'speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        } else if (!window.speechSynthesis.speaking) {
          speakScene(currentScene);
        }
      }
    }
  };

  const restartDemo = () => {
    initAudio();
    if (!hasStartedAudio) {
      setSoundEnabled(true);
      setHasStartedAudio(true);
      startBackgroundMusic();
    }
    setHasStarted(true);
    setIsEnded(false);
    pausedSceneElapsedRef.current = 0;
    elapsedBeforeSceneRef.current = 0;
    sceneStartTimeRef.current = Date.now();
    jumpToScene(0);
    setIsPlaying(true);
  };

  // Automatic slideshow loop
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;

    const tick = () => {
      const now = Date.now();
      const sceneDur = SCENE_DURATIONS[currentScene];
      const sceneElapsed = now - sceneStartTimeRef.current;
      const totalElapsed = elapsedBeforeSceneRef.current + sceneElapsed;

      const pct = Math.min((totalElapsed / TOTAL_DURATION) * 100, 100);
      setProgressPct(pct);

      if (sceneElapsed >= sceneDur) {
        if (currentScene < SCENE_DURATIONS.length - 1) {
          const next = currentScene + 1;
          elapsedBeforeSceneRef.current += sceneDur;
          sceneStartTimeRef.current = Date.now();
          pausedSceneElapsedRef.current = 0;
          setCurrentScene(next);
          playWhoosh();
          playChime();
          speakScene(next);
        } else {
          // Reached end of walkthrough: Pause and stay on the final scene
          setProgressPct(100);
          setIsPlaying(false);
          setIsEnded(true);
          pausedSceneElapsedRef.current = sceneDur;
          return;
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    const handleVisibility = () => {
      if (document.hidden) {
        setIsPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) {
          setIsPlaying(false);
        }
      }, { threshold: 0.05 });
      observer.observe(containerRef.current);
    }

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (observer) observer.disconnect();
    };
  }, [isPlaying, currentScene, soundEnabled]);

  // Cleanup speech and audio interval on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#050816] border border-[#1E293B] shadow-2xl flex flex-col justify-between text-white select-none"
    >
      <style>{`
        @keyframes demoFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
        @keyframes demoWave {
          from { height: 10px; }
          to { height: 38px; }
        }
        .demo-card-1 { animation: demoFloat 3s ease-in-out infinite; }
        .demo-card-2 { animation: demoFloat 3s ease-in-out infinite 0.3s; }
        .demo-card-3 { animation: demoFloat 3s ease-in-out infinite 0.6s; }
        .demo-card-4 { animation: demoFloat 3s ease-in-out infinite 0.9s; }
        .demo-wave-bar { animation: demoWave 0.8s ease-in-out infinite alternate; }
      `}</style>

      {/* ── TOP FLOATING BAR: Logo & Sound Controls ── */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1 font-mono">
            Placement<span className="text-[#60a5fa]">OS</span>
          </span>
          <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full font-mono uppercase">
            Product Walkthrough
          </span>
        </div>

        {/* Audio & Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            type="button"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md transition-all cursor-pointer border ${
              soundEnabled
                ? 'bg-blue-600/90 border-blue-400 text-white shadow-md shadow-blue-500/30'
                : 'bg-black/60 border-white/20 text-gray-300 hover:text-white'
            }`}
            title="Toggle AI Sound & Voiceover"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Audio ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Audio OFF</span>
              </>
            )}
          </button>

          <button
            onClick={togglePlayPause}
            type="button"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md transition-all cursor-pointer border ${
              !isPlaying
                ? 'bg-[#0070AD] border-[#00C2FF] text-white shadow-md shadow-[#0070AD]/40'
                : 'bg-black/60 border-white/20 text-gray-300 hover:text-white hover:bg-black/80'
            }`}
            title={
              isPlaying
                ? 'Pause Walkthrough'
                : isEnded
                ? 'Replay Walkthrough from start'
                : hasStarted
                ? 'Resume Walkthrough'
                : 'Play Interactive Walkthrough'
            }
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : isEnded ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 text-white" />
                <span>Replay</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current text-[#00C2FF]" />
                <span>{hasStarted ? 'Resume' : 'Play'}</span>
              </>
            )}
          </button>

          <button
            onClick={restartDemo}
            type="button"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 border border-white/20 text-gray-300 hover:text-white hover:bg-black/80 transition-all cursor-pointer"
            title="Restart Video Demo"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* ── SCENE 1: ARE YOU REALLY PLACEMENT READY? ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center text-center p-6 sm:p-10 transition-opacity duration-700 ${
          currentScene === 0 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 80% 20%, #172554 0, transparent 40%), radial-gradient(circle at 10% 80%, #312e81 0, transparent 40%), #050816',
        }}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/60 border border-blue-500/40 text-[#93c5fd] text-[11px] font-semibold mb-3 tracking-wider uppercase font-mono">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>AI-Powered Placement Preparation</span>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight max-w-xl">
          Are You Really <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60a5fa] via-[#93c5fd] to-[#a78bfa]">
            Placement Ready?
          </span>
        </h1>

        <p className="mt-3 text-xs sm:text-sm text-gray-300 max-w-md leading-relaxed font-light">
          Prepare smarter. Identify skill gaps. Build the confidence to take on your dream company's placement process.
        </p>

        <div className="mt-4 px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-blue-500/30">
          Introducing PlacementOS →
        </div>

        <div className="absolute bottom-5 text-[10px] text-gray-400 font-mono tracking-widest uppercase">
          YOUR CAREER • YOUR PREPARATION • YOUR FUTURE
        </div>
      </div>

      {/* ── SCENE 2: READINESS RADAR (82%) ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center p-6 sm:p-8 transition-opacity duration-700 ${
          currentScene === 1 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 30%, #1e3a8a 0, transparent 55%), #050816',
        }}
      >
        <div className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase mb-1">
          01 / READINESS RADAR
        </div>
        <h2 className="text-xl sm:text-3xl font-black tracking-tight">
          Know Where You <span className="text-[#60a5fa]">Stand.</span>
        </h2>

        {/* Circular Radar Gauge */}
        <div className="relative my-3 flex items-center justify-center">
          <div
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-[0_0_35px_rgba(59,130,246,0.35)]"
            style={{
              background: 'conic-gradient(#60a5fa 0% 82%, #1e293b 82% 100%)',
            }}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#0b1020] flex flex-col items-center justify-center">
              <span className="text-2xl sm:text-3xl font-black text-white">82%</span>
              <span className="text-[8px] text-gray-400 font-mono uppercase tracking-wider">Score</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-300 font-light mb-3">
          Your Placement Readiness Telemetry Index
        </p>

        {/* 4 Cards Grid with float animations */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-xl text-center">
          {[
            { label: 'CODING', score: '85%', sub: 'Problem Solving', cls: 'demo-card-1' },
            { label: 'TECHNICAL', score: '78%', sub: 'Core Concepts', cls: 'demo-card-2' },
            { label: 'APTITUDE', score: '88%', sub: 'Logical Reasoning', cls: 'demo-card-3' },
            { label: 'COMMUNICATION', score: '76%', sub: 'Interview Delivery', cls: 'demo-card-4' },
          ].map((c) => (
            <div key={c.label} className={`p-2 sm:p-2.5 rounded-xl bg-[#0f172a]/80 border border-slate-700/80 ${c.cls}`}>
              <div className="text-[9px] sm:text-[10px] font-bold text-blue-300">{c.label}</div>
              <div className="text-base sm:text-xl font-black text-white">{c.score}</div>
              <div className="text-[8px] sm:text-[9px] text-gray-400 truncate">{c.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SCENE 3: AI MOCK INTERVIEW ROOM ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center p-6 sm:p-8 transition-opacity duration-700 ${
          currentScene === 2 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 80% 80%, #312e81 0, transparent 45%), #050816',
        }}
      >
        <div className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase mb-1">
          02 / AI MOCK INTERVIEW
        </div>
        <h2 className="text-xl sm:text-3xl font-black tracking-tight text-center">
          Practice Before the <span className="text-[#a78bfa]">Real Interview.</span>
        </h2>

        {/* Mock Interview Container */}
        <div className="w-full max-w-lg mt-3 bg-[#0b1020] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
          <div className="px-3 py-1.5 bg-[#1e293b] text-blue-300 font-mono text-[11px] flex items-center justify-between">
            <span>● AI Interview Room</span>
            <span className="text-emerald-400 font-bold">ACTIVE SIMULATION</span>
          </div>
          <div className="p-3 sm:p-4 text-center space-y-2">
            <div className="text-3xl">🤖</div>
            <h3 className="text-xs font-bold text-gray-200">AI Interviewer</h3>
            <p className="text-xs text-gray-300 italic max-w-sm mx-auto leading-relaxed">
              "Tell me about a challenging project you worked on and how you solved the problem."
            </p>

            {/* Audio Waveform simulation with 15 animated wave bars */}
            <div className="flex items-center justify-center gap-1.5 h-10 py-1">
              {[0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2].map((delayIdx, i) => (
                <span
                  key={i}
                  className="w-1.5 bg-[#60a5fa] rounded-full demo-wave-bar"
                  style={{
                    animationDelay: `${delayIdx * 0.2}s`,
                    height: '20px',
                  }}
                />
              ))}
            </div>
            <p className="text-[10px] text-[#60a5fa] font-mono tracking-wider font-semibold">
              AI INTERVIEW SIMULATION
            </p>
          </div>
        </div>

        <p className="text-xs text-gray-300 mt-3 font-light text-center">
          Practice questions. Improve communication. Review your performance.
        </p>
      </div>

      {/* ── SCENE 4: MONACO CODELAB ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center p-6 sm:p-8 transition-opacity duration-700 ${
          currentScene === 3 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 20% 20%, #1e3a8a 0, transparent 40%), #050816',
        }}
      >
        <div className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase mb-1">
          03 / MONACO CODELAB
        </div>
        <h2 className="text-xl sm:text-3xl font-black tracking-tight text-center">
          Think. Code. <span className="text-[#4ade80]">Execute.</span>
        </h2>

        {/* Monaco Editor Mock */}
        <div className="w-full max-w-lg mt-3 bg-[#0b1020] border border-slate-700 rounded-xl overflow-hidden shadow-2xl font-mono text-left">
          <div className="px-3 py-1.5 bg-[#1e293b] text-blue-300 text-[11px] flex justify-between">
            <span>● main.java &nbsp;|&nbsp; Java &nbsp;|&nbsp; CodeLab</span>
            <span className="text-emerald-400 font-bold">Passed</span>
          </div>

          <pre className="p-3 sm:p-4 text-xs text-gray-200 leading-relaxed font-mono overflow-hidden">
            <span className="text-purple-400">public class</span> <span className="text-yellow-300">Main</span> {'{\n'}
            {'    '}<span className="text-purple-400">public static void</span> <span className="text-blue-400">main</span>(String[] args) {'{\n\n'}
            {'        '}<span className="text-blue-400">int</span> a = 10;{'\n'}
            {'        '}<span className="text-blue-400">int</span> b = 20;{'\n\n'}
            {'        '}<span className="text-purple-400">int</span> sum = a + b;{'\n\n'}
            {'        '}System.out.println(sum);{'\n'}
            {'    }}\n}'}
          </pre>

          <div className="px-3 py-2 bg-[#0b1020] border-t border-slate-800 text-[11px] text-[#4ade80] flex items-center justify-between font-mono">
            <span>✓ Sample Output: 30</span>
            <span>✓ Demo Test Case: Passed</span>
          </div>
        </div>

        <p className="text-xs text-gray-300 mt-3 font-light text-center">
          Solve coding problems in a dedicated programming environment.
        </p>
      </div>

      {/* ── SCENE 5: COMPANY PREPARATION & ROADMAP ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center p-6 sm:p-8 transition-opacity duration-700 ${
          currentScene === 4 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 70% 30%, #312e81 0, transparent 40%), #050816',
        }}
      >
        <div className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase mb-1">
          04 / PERSONALIZED PREPARATION
        </div>
        <h2 className="text-xl sm:text-3xl font-black tracking-tight text-center">
          Your Goals. Your <span className="text-[#60a5fa]">Roadmap.</span>
        </h2>

        {/* Company Cards with float animations */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-xl my-2 text-center">
          {[
            { name: 'TCS', code: '01', sub: 'Company Track', cls: 'demo-card-1' },
            { name: 'INFOSYS', code: '02', sub: 'Company Track', cls: 'demo-card-2' },
            { name: 'GOOGLE', code: '03', sub: 'Company Track', cls: 'demo-card-3' },
            { name: 'GOLDMAN SACHS', code: '04', sub: 'Company Track', cls: 'demo-card-4' },
          ].map((c) => (
            <div key={c.name} className={`p-2 rounded-xl bg-[#0f172a]/80 border border-slate-700 ${c.cls}`}>
              <div className="text-[10px] font-bold text-blue-300 truncate">{c.name}</div>
              <div className="text-base sm:text-lg font-black text-white">{c.code}</div>
              <div className="text-[8px] text-gray-400 truncate">{c.sub}</div>
            </div>
          ))}
        </div>

        {/* 7-Day Sprint Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-xl text-[10px] my-1">
          {[
            { day: 'DAY 01', topic: 'Aptitude' },
            { day: 'DAY 02', topic: 'Coding' },
            { day: 'DAY 03', topic: 'DSA' },
            { day: 'DAY 04', topic: 'Technical' },
            { day: 'DAY 05', topic: 'Projects' },
            { day: 'DAY 06', topic: 'Mock Interview' },
            { day: 'DAY 07', topic: 'Final Review' },
          ].map((d, i) => (
            <div
              key={d.day}
              className={`px-2 py-1 rounded-md border text-center ${
                i === 0
                  ? 'bg-blue-900/40 border-blue-400 text-white'
                  : 'bg-[#111c33] border-slate-700 text-gray-200'
              }`}
            >
              <strong className="block text-[8px] text-[#93c5fd] font-mono">{d.day}</strong>
              <span className="text-[9px]">{d.topic}</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-300 mt-2 font-light text-center">
          Follow structured company preparation tracks and a focused seven-day learning roadmap.
        </p>
      </div>

      {/* ── SCENE 6: CLOSING ── */}
      <div
        className={`absolute inset-0 flex flex-col justify-center items-center text-center p-6 sm:p-10 transition-opacity duration-700 ${
          currentScene === 5 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 50%, #1e3a8a 0, transparent 60%), #050816',
        }}
      >
        <div className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase mb-2">
          YOUR PLACEMENT JOURNEY STARTS HERE
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight max-w-md">
          Stop Guessing.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60a5fa] to-[#a78bfa]">
            Start Preparing.
          </span>
        </h1>

        <p className="mt-3 text-xs sm:text-sm text-gray-300 max-w-md leading-relaxed font-light">
          Identify your gaps. Practice with purpose. Build your confidence. Move closer to your dream offer.
        </p>

        <Link
          to="/login"
          className="mt-4 px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-xl shadow-blue-500/30 hover:scale-105 transition-transform"
        >
          Start Free Diagnostic →
        </Link>

        <div className="mt-4 font-mono font-bold text-lg text-white">
          Placement<span className="text-[#60a5fa]">OS</span>
        </div>

        <div className="absolute bottom-5 text-[10px] text-gray-400 font-mono tracking-widest uppercase">
          PREPARE WITH PURPOSE • START ACHIEVING
        </div>
      </div>

      {/* ── PAUSE / PLAY / REPLAY OVERLAY BADGE ── */}
      {!isPlaying && (
        <div
          onClick={togglePlayPause}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[2px] cursor-pointer transition-all group"
        >
          <div className="flex items-center gap-3.5 px-6 py-3.5 rounded-full bg-[#0070AD]/95 hover:bg-[#0070AD] text-white border border-[#00C2FF]/70 shadow-2xl shadow-[#0070AD]/60 transition-transform transform group-hover:scale-105 select-none">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              {isEnded ? (
                <RotateCcw className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 fill-white text-white ml-0.5" />
              )}
            </div>
            <div className="text-left">
              <div className="text-xs font-black uppercase tracking-wider text-white">
                {isEnded
                  ? 'Walkthrough Complete'
                  : !hasStarted
                  ? 'Play Platform Walkthrough'
                  : 'Walkthrough Paused'}
              </div>
              <div className="text-[11px] text-blue-100 font-medium">
                {isEnded
                  ? 'Click to replay walkthrough from start'
                  : !hasStarted
                  ? 'Click to start video tour & narration'
                  : 'Click to resume walkthrough'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── BOTTOM PROGRESS BAR & SCENE INDICATORS ── */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        {/* Scene jump dots */}
        <div className="flex items-center justify-center gap-1.5 pb-1">
          {SCENE_DURATIONS.map((_, i) => (
            <button
              key={i}
              onClick={() => jumpToScene(i)}
              type="button"
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                currentScene === i ? 'w-6 bg-blue-400' : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              title={`Jump to Scene ${i + 1}`}
            />
          ))}
        </div>

        {/* Continuous progress track */}
        <div className="w-full h-1 bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#3b82f6] to-[#a78bfa] transition-all duration-100"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
