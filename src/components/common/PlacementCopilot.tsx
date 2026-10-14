import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  Bot,
  User,
  ArrowRight,
  RefreshCw,
  Video,
  KeyRound,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Check,
  Zap,
  Loader2,
} from 'lucide-react';
import {
  queryPlacementCopilot,
  getCustomApiKey,
  setCustomApiKey,
  getApiKeyStatus,
  testCustomApiKey,
  getKeyProvider,
} from '../../services/placementCopilotService';
import { useBrowserSpeech } from '../../hooks/useBrowserSpeech';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import robotWavingVideo from '../../assets/Robot_waving_hello_20261010182326.gif';
import robotMascotImg from '../../assets/robot-mascot.png';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestedAction?: {
    label: string;
    route: string;
  };
}

export const PlacementCopilot: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Show bot ONLY on public landing page ('/') and after-login workspace ('/app/*').
  // Hide during 6-step calibration ('/onboarding') and auth routes.
  const isAllowedPage = location.pathname === '/' || location.pathname.startsWith('/app');

  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // AI Key configuration modal state
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getCustomApiKey());
  const [apiKeyStatus, setApiKeyStatus] = useState(() => getApiKeyStatus());
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleOpenKeyModal = () => {
    setApiKeyInput(getCustomApiKey());
    setApiKeyStatus(getApiKeyStatus());
    setTestResult(null);
    setSaveSuccess(false);
    setIsKeyModalOpen(true);
  };

  const handleTestKey = async () => {
    if (!apiKeyInput.trim()) {
      setTestResult({ success: false, message: 'Please paste an API key first.' });
      return;
    }
    setIsTestingKey(true);
    setTestResult(null);
    try {
      const res = await testCustomApiKey(apiKeyInput.trim());
      setTestResult(res);
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleSaveKey = () => {
    setCustomApiKey(apiKeyInput.trim());
    const updated = getApiKeyStatus();
    setApiKeyStatus(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetToDefault = () => {
    setCustomApiKey('');
    setApiKeyInput('');
    const updated = getApiKeyStatus();
    setApiKeyStatus(updated);
    setTestResult(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  // Draggable mascot position & interaction state
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean }>({
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });
  const mascotButtonRef = useRef<HTMLDivElement>(null);

  // 3D Eye & Body Gaze Tracking towards Mouse Cursor
  const [cursorOffset, setCursorOffset] = useState<{ tiltX: number; tiltY: number; shiftX: number; shiftY: number }>({
    tiltX: 0,
    tiltY: 0,
    shiftX: 0,
    shiftY: 0,
  });

  useEffect(() => {
    let animId: number;
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging || isOpen) return;
      animId = requestAnimationFrame(() => {
        const rect = mascotButtonRef.current?.getBoundingClientRect();
        if (!rect) return;
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;

        // Dynamic 3D tilt angles based on cursor position relative to mascot
        const tiltX = Math.max(-20, Math.min(20, -(dy / window.innerHeight) * 35));
        const tiltY = Math.max(-20, Math.min(20, (dx / window.innerWidth) * 35));

        // Subtle physical lean / gaze translation towards cursor
        const shiftX = Math.max(-12, Math.min(12, (dx / window.innerWidth) * 24));
        const shiftY = Math.max(-12, Math.min(12, (dy / window.innerHeight) * 24));

        setCursorOffset({ tiltX, tiltY, shiftX, shiftY });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [isDragging, isOpen]);

  // Draggable Chat Dialog Position (Touch & Pointer)
  const [panelCoords, setPanelCoords] = useState<{ x: number; y: number } | null>(null);
  const panelDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number }>({
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const handlePanelPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType !== 'touch' && e.button !== 0) return;

    const panel = (e.currentTarget as HTMLElement).closest('[role="dialog"]') as HTMLElement | null;
    const rect = panel?.getBoundingClientRect();
    const curX = panelCoords ? panelCoords.x : (rect ? rect.left : window.innerWidth - 460);
    const curY = panelCoords ? panelCoords.y : (rect ? rect.top : window.innerHeight - 660);

    panelDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: curX,
      origY: curY,
    };

    const onPointerMove = (evt: PointerEvent) => {
      const deltaX = evt.clientX - panelDragRef.current.startX;
      const deltaY = evt.clientY - panelDragRef.current.startY;
      const newX = Math.max(10, Math.min(window.innerWidth - 300, panelDragRef.current.origX + deltaX));
      const newY = Math.max(10, Math.min(window.innerHeight - 200, panelDragRef.current.origY + deltaY));
      setPanelCoords({ x: newX, y: newY });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  // Drag-to-scroll & Touch-to-scroll for Messages Area
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const scrollDragRef = useRef<{ isDown: boolean; startY: number; scrollTop: number; moved: boolean }>({
    isDown: false,
    startY: 0,
    scrollTop: 0,
    moved: false,
  });

  const handleMessagesMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const container = messagesContainerRef.current;
    if (!container) return;
    scrollDragRef.current = {
      isDown: true,
      startY: e.clientY,
      scrollTop: container.scrollTop,
      moved: false,
    };
  };

  const handleMessagesMouseMove = (e: React.MouseEvent) => {
    if (!scrollDragRef.current.isDown) return;
    const container = messagesContainerRef.current;
    if (!container) return;
    const deltaY = e.clientY - scrollDragRef.current.startY;
    if (Math.abs(deltaY) > 3) {
      scrollDragRef.current.moved = true;
    }
    container.scrollTop = scrollDragRef.current.scrollTop - deltaY;
  };

  const handleMessagesMouseUp = () => {
    scrollDragRef.current.isDown = false;
  };

  // Robot Mascot Drag Handlers (Supports Mouse and Touch)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch' && e.button !== 0) return;
    const rect = mascotButtonRef.current?.getBoundingClientRect();
    const currentX = coords ? coords.x : (rect ? rect.left : window.innerWidth - 130);
    const currentY = coords ? coords.y : (rect ? rect.top : window.innerHeight - 130);

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: currentX,
      origY: currentY,
      moved: false,
    };
    setIsDragging(true);

    const onPointerMove = (moveEvt: PointerEvent) => {
      const deltaX = moveEvt.clientX - dragRef.current.startX;
      const deltaY = moveEvt.clientY - dragRef.current.startY;

      if (Math.hypot(deltaX, deltaY) > 5) {
        dragRef.current.moved = true;
        setShowTooltip(false);
      }

      if (dragRef.current.moved) {
        const newX = Math.max(12, Math.min(window.innerWidth - 130, dragRef.current.origX + deltaX));
        const newY = Math.max(12, Math.min(window.innerHeight - 130, dragRef.current.origY + deltaY));
        setCoords({ x: newX, y: newY });
      }
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      // If clicked without dragging, open copilot
      if (!dragRef.current.moved) {
        handleOpenCopilot();
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  // Direct Mobile / Touchscreen Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = mascotButtonRef.current?.getBoundingClientRect();
    const currentX = coords ? coords.x : (rect ? rect.left : window.innerWidth - 130);
    const currentY = coords ? coords.y : (rect ? rect.top : window.innerHeight - 130);

    dragRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      origX: currentX,
      origY: currentY,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    if (!touch) return;
    const deltaX = touch.clientX - dragRef.current.startX;
    const deltaY = touch.clientY - dragRef.current.startY;

    if (Math.hypot(deltaX, deltaY) > 5) {
      dragRef.current.moved = true;
      setShowTooltip(false);
    }

    if (dragRef.current.moved) {
      const newX = Math.max(12, Math.min(window.innerWidth - 130, dragRef.current.origX + deltaX));
      const newY = Math.max(12, Math.min(window.innerHeight - 130, dragRef.current.origY + deltaY));
      setCoords({ x: newX, y: newY });
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (!dragRef.current.moved) {
      handleOpenCopilot();
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `👋 **Hi there! I am your PlacementOS Copilot & Assistant.**\n\nI can guide you through every page on this platform, explain the difference between the public view and post-login features, help you solve placement questions, or answer your interview prep doubts.\n\nAsk me anything below or try one of the quick topics!`,
      timestamp: 'Just now',
      suggestedAction: {
        label: 'Explore Assessment Hub',
        route: '/app/assessment',
      },
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voice = useBrowserSpeech();

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: `👋 **Chat reset! How can I help you next?**\n\nI can guide you through any page, explain features, answer placement doubts, or help you prepare for technical and HR rounds.\n\nAsk me anything below or try one of the quick topics!`,
        timestamp: 'Just now',
        suggestedAction: {
          label: 'Explore Assessment Hub',
          route: '/app/assessment',
        },
      },
    ]);
    setInputMessage('');
  };

  const handleSendMessage = async (textToSend?: string, fromVoice = false) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    // Immediately stop any previous voice audio
    voice.stop();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsTyping(true);

    try {
      const response = await queryPlacementCopilot(text.trim());
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: response.suggestedAction,
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Only speak AFTER the user has spoken or asked!
      if (fromVoice || voice.enabled) {
        // Strip markdown headers and bullets for cleaner audio speech
        const plainText = response.text
          .replace(/###|\*\*|•|\*|#|`|_/g, '')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .trim();
        // Speak opening paragraph so voice is crisp, natural and fast
        const spokenPart = plainText.split('\n\n')[0] || plainText;
        voice.speak(spokenPart);
      }
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: "I am ready to assist you. You can explore the Diagnostic Assessment, Coding Drills, or ATS Resume analyzer in the navigation bar!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Voice Speech-to-Text Input Hook
  const { isListening, transcript, isSupported: isVoiceInputSupported, startListening, stopListening, resetTranscript } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        handleSendMessage(finalText.trim(), true);
        resetTranscript();
      }
    });

  const handleToggleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      voice.stop();
      startListening();
    }
  };

  // When speech transcript updates interim results
  useEffect(() => {
    if (isListening && transcript) {
      setInputMessage(transcript);
    }
  }, [isListening, transcript]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Open Copilot without speaking unprompted
  const handleOpenCopilot = () => {
    setIsOpen(true);
    setShowTooltip(false);
  };

  // Listen for global open requests
  useEffect(() => {
    const handleOpen = () => handleOpenCopilot();
    const handleToggle = () => setIsOpen((prev) => !prev);
    window.addEventListener('open-placement-copilot', handleOpen);
    window.addEventListener('toggle-placement-copilot', handleToggle);
    return () => {
      window.removeEventListener('open-placement-copilot', handleOpen);
      window.removeEventListener('toggle-placement-copilot', handleToggle);
    };
  }, []);

  const quickPrompts = [
    '🧭 What pages exist on this website?',
    '🔓 What is different after logging in?',
    '🎯 How does the Diagnostic Assessment work?',
    '📄 How do I improve my Resume ATS score?',
    '🏢 What are Google & Amazon hiring patterns?',
  ];

  return (
    <>
      {/* ── 1. DRAGGABLE & ANIMATED FLOATING ROBOT MASCOT ── */}
      <div
        ref={mascotButtonRef}
        style={
          coords
            ? { left: `${coords.x}px`, top: `${coords.y}px`, position: 'fixed' }
            : undefined
        }
        className={`z-50 select-none touch-none ${
          coords ? '' : 'fixed bottom-6 right-6'
        } flex items-end gap-3`}
      >
        {/* Interactive Speech Bubble Tooltip */}
        {!isOpen && showTooltip && (
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#0B1528]/95 border border-slate-200 dark:border-white/10 shadow-xl backdrop-blur-md animate-fade-in text-xs max-w-xs transition-transform duration-200 hover:scale-105">
            <span className="text-slate-800 dark:text-white font-medium">
              👋 <strong>PlacementOS Copilot</strong>: Drag me anywhere or click to chat!
            </span>
            <button
              onClick={() => setShowTooltip(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5 rounded cursor-pointer"
              aria-label="Dismiss tooltip"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Mascot Character with Idle Float, Cursor Gaze Tracking, Beat, and Draggable physics */}
        {!isOpen && (
          <div
            onPointerDown={handlePointerDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`group relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center select-none touch-none ${
              isDragging
                ? 'cursor-grabbing scale-110 rotate-6 drop-shadow-[0_20px_35px_rgba(0,194,255,0.7)]'
                : isHovered
                ? 'cursor-grab animate-robot-beat drop-shadow-[0_16px_30px_rgba(0,194,255,0.65)]'
                : 'cursor-grab animate-robot-float drop-shadow-[0_12px_24px_rgba(0,194,255,0.45)] dark:drop-shadow-[0_12px_28px_rgba(0,194,255,0.65)]'
            }`}
            style={{
              transform: !isDragging
                ? `perspective(600px) rotateX(${cursorOffset.tiltX}deg) rotateY(${cursorOffset.tiltY}deg) translate3d(${cursorOffset.shiftX}px, ${cursorOffset.shiftY}px, 0)`
                : undefined,
              transition: isDragging ? 'none' : 'transform 0.12s cubic-bezier(0.2, 0, 0, 1)',
              touchAction: 'none',
            }}
            title="PlacementOS AI Copilot: Touch and drag me anywhere, or tap to chat!"
          >
            {/* Standalone transparent robot image */}
            <img
              src={robotMascotImg}
              alt="PlacementOS AI Copilot Mascot"
              className="w-full h-full object-contain filter select-none pointer-events-none"
              draggable={false}
            />

            {/* Breathing shadow / glow ring under robot feet */}
            <span
              className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-16 h-2.5 rounded-full bg-[#00C2FF]/30 blur-sm pointer-events-none transition-all duration-300 ${
                isDragging
                  ? 'opacity-20 scale-75'
                  : isHovered
                  ? 'bg-[#00C2FF]/60 scale-110'
                  : 'animate-robot-shadow'
              }`}
            />

            {/* Online Pulse Indicator on antenna */}
            <span className="absolute top-1.5 right-3.5 flex h-4 w-4 pointer-events-none">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${
                  isHovered ? 'duration-500' : ''
                }`}
              />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-md" />
            </span>
          </div>
        )}
      </div>

      {/* ── 2. EXPANDED CHAT PANEL ── */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="PlacementOS AI Copilot Chat"
          style={panelCoords ? { left: `${panelCoords.x}px`, top: `${panelCoords.y}px`, right: 'auto', bottom: 'auto' } : undefined}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[640px] max-h-[85vh] rounded-2xl bg-white/98 dark:bg-[#0B1528]/98 border border-slate-200/90 dark:border-white/10 shadow-2xl backdrop-blur-2xl flex flex-col overflow-hidden animate-fade-in transition-all"
        >
          {/* Header (Draggable by Touch or Mouse) */}
          <div
            onPointerDown={handlePanelPointerDown}
            className="px-4 py-3.5 bg-slate-50/90 dark:bg-[#070D18]/90 border-b border-slate-200/90 dark:border-white/10 flex items-center justify-between shrink-0 cursor-move select-none touch-none"
            title="Touch or drag header to move chat panel anywhere on screen"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-950 border-2 border-[#00C2FF]/60 shrink-0 shadow-md relative flex items-center justify-center">
                <img
                  src={robotWavingVideo}
                  alt="Waving Robot Video"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">PlacementOS Copilot</h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                  Website Guide • Placement Doubts • 24/7 AI
                </p>
              </div>
            </div>

            {/* Header Action Icons */}
            <div className="flex items-center gap-1">
              {/* Bot API Key / Settings Button */}
              <button
                type="button"
                onClick={handleOpenKeyModal}
                className={`p-1.5 rounded-lg relative transition-colors cursor-pointer ${
                  apiKeyStatus.hasCustomKey
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
                    : 'text-slate-500 dark:text-[#94A3B8] hover:text-[#0070AD] dark:hover:text-[#00C2FF] hover:bg-slate-100 dark:hover:bg-[#070D18]'
                }`}
                title={apiKeyStatus.hasCustomKey ? `Custom ${apiKeyStatus.provider.toUpperCase()} Key Active` : 'Configure Bot API Key (Groq / Gemini / OpenAI)'}
                aria-label="Configure Bot API Key"
              >
                <KeyRound className="w-4 h-4" />
                {apiKeyStatus.hasCustomKey && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
                )}
              </button>

              {/* Video Demo Button */}
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(true)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-[#94A3B8] hover:text-[#0070AD] dark:hover:text-[#00C2FF] hover:bg-slate-100 dark:hover:bg-[#070D18] transition-colors"
                title="Watch Platform Video Tour"
                aria-label="Watch Platform Video Tour"
              >
                <Video className="w-4 h-4" />
              </button>

              {/* Voice On/Off */}
              {voice.available && (
                <button
                  type="button"
                  onClick={() => voice.setEnabled(!voice.enabled)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    voice.enabled
                      ? 'text-[#0070AD] dark:text-[#00C2FF] bg-[#0070AD]/10 dark:bg-[#00C2FF]/15'
                      : 'text-slate-500 dark:text-[#94A3B8] hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#070D18]'
                  }`}
                  title={voice.enabled ? 'Mute AI voice output' : 'Enable AI voice output'}
                  aria-label="Toggle AI voice output"
                >
                  {voice.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              )}

              {/* Reset Conversation Button */}
              <button
                type="button"
                onClick={handleResetChat}
                className="p-1.5 rounded-lg text-slate-500 dark:text-[#94A3B8] hover:text-[#0070AD] dark:hover:text-[#00C2FF] hover:bg-slate-100 dark:hover:bg-[#070D18] transition-colors"
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#070D18] transition-colors"
                title="Close chat"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Container (Direct Touch & Drag-to-Scroll) */}
          <div
            ref={messagesContainerRef}
            onMouseDown={handleMessagesMouseDown}
            onMouseMove={handleMessagesMouseMove}
            onMouseUp={handleMessagesMouseUp}
            onMouseLeave={handleMessagesMouseUp}
            className="flex-1 overflow-y-auto copilot-scroll p-4 space-y-3.5 text-xs select-text cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'pan-y' }}
          >
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 max-w-[90%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                >
                  {/* Sender Avatar */}
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 overflow-hidden ${
                      isAi
                        ? 'p-0.5'
                        : 'bg-slate-200 dark:bg-[#070D18] text-slate-800 dark:text-[#00C2FF] border border-slate-300 dark:border-white/10'
                    }`}
                  >
                    {isAi ? <img src={robotMascotImg} alt="Bot" className="w-full h-full object-contain" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  {/* Bubble */}
                  <div className="space-y-1.5">
                    <div
                      className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-line shadow-sm ${
                        isAi
                          ? 'bg-slate-100 dark:bg-[#070D18] text-slate-900 dark:text-[#F3F4F6] border border-slate-200 dark:border-white/10'
                          : 'bg-[#0070AD] text-white font-medium'
                      }`}
                    >
                      {msg.text}

                      {/* Navigation CTA Button */}
                      {msg.suggestedAction && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                          <span className="text-[11px] text-[#0070AD] dark:text-[#00C2FF] font-medium">
                            Suggested destination:
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsOpen(false);
                              navigate(msg.suggestedAction!.route);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0070AD] dark:bg-[#00C2FF]/20 text-white dark:text-[#00C2FF] hover:bg-[#005a8c] dark:hover:bg-[#00C2FF]/30 text-[11px] font-semibold transition-colors"
                          >
                            <span>{msg.suggestedAction.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div
                      className={`flex items-center gap-2 px-1 text-[10px] text-slate-400 dark:text-[#94A3B8] ${
                        !isAi ? 'justify-end' : ''
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isAi && voice.available && (
                        <button
                          onClick={() => voice.speak(msg.text.replace(/###|\*\*|•|\*|#/g, ''))}
                          className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors"
                          title="Listen to response"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-2.5 mr-auto animate-fade-in">
                <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-[#00C2FF]/30 overflow-hidden flex items-center justify-center shrink-0 p-0.5">
                  <img src="/robot-mascot.png" alt="Bot" className="w-full h-full object-contain" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="px-3 py-2 bg-slate-50/80 dark:bg-[#070D18]/80 border-t border-slate-200 dark:border-white/10 overflow-x-auto flex gap-1.5 no-scrollbar select-none">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 hover:border-[#0070AD] dark:hover:border-[#00C2FF] text-[11px] text-slate-700 dark:text-slate-300 hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-all font-medium shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Voice Listening Notice */}
          {isListening && (
            <div className="px-4 py-1.5 bg-[#0070AD]/15 text-[#0070AD] dark:text-[#00C2FF] text-xs font-mono flex items-center justify-between border-t border-[#0070AD]/20 animate-pulse">
              <span className="flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 animate-bounce" />
                Listening to speech... Speak clearly
              </span>
              <button onClick={stopListening} className="underline text-[11px]">
                Stop
              </button>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-3 bg-white dark:bg-[#070D18] border-t border-slate-200 dark:border-white/10 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => {
                voice.stop();
                setInputMessage(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
              placeholder="Ask about pages, questions, interviews, or ATS..."
              className="flex-1 bg-slate-100 dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF] transition-colors"
            />

            {/* Microphone Voice Input */}
            {isVoiceInputSupported && (
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                className={`p-2 rounded-xl transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md'
                    : 'bg-slate-100 dark:bg-[#0B1528] text-slate-600 dark:text-[#94A3B8] hover:text-[#0070AD] dark:hover:text-[#00C2FF] border border-slate-200 dark:border-white/10'
                }`}
                title={isListening ? 'Stop voice recording' : 'Speak your question (Voice input)'}
                aria-label="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}

            {/* Send Button */}
            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isTyping}
              className="p-2 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] disabled:opacity-40 text-white shadow-md transition-all"
              title="Send message"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── 3. PLATFORM VIDEO MODAL (promo.mp4) ── */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-white/15 overflow-hidden shadow-2xl relative">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-[#00C2FF]" />
                <h4 className="text-sm font-bold text-white">PlacementOS Platform Video Tour</h4>
              </div>
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
                aria-label="Close video player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              <video
                src="/promo.mp4"
                controls
                autoPlay
                className="w-full h-full object-contain"
              >
                Your browser does not support HTML5 video.
              </video>
            </div>
            <div className="p-3 bg-slate-950/80 text-xs text-slate-400 flex items-center justify-between">
              <span>Interactive diagnostic workflow, mock interviews, and company roadmaps.</span>
              <button
                onClick={() => {
                  setIsVideoModalOpen(false);
                  navigate('/app/dashboard');
                }}
                className="text-[#00C2FF] font-semibold hover:underline"
              >
                Launch Workbench &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 4. BOT API KEY & CLOUD ENGINE MODAL ── */}
      {isKeyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 overflow-hidden shadow-2xl relative">
            {/* Modal Header */}
            <div className="p-4 bg-slate-50 dark:bg-[#070D18] border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 text-[#0070AD] dark:text-[#00C2FF] flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Bot API Key & Engine</h4>
                  <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Cloud High-Speed AI • Zero Local Ollama</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKeyModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                aria-label="Close API Key Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              {/* Current Status Banner */}
              <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                apiKeyStatus.hasCustomKey
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : 'bg-blue-500/10 border-blue-500/30 text-blue-800 dark:text-blue-300'
              }`}>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 shrink-0 text-current" />
                  <div>
                    <p className="font-semibold text-xs">
                      {apiKeyStatus.hasCustomKey
                        ? `Custom ${apiKeyStatus.provider.toUpperCase()} Key Active`
                        : 'System Cloud AI Active (Default)'}
                    </p>
                    <p className="text-[11px] opacity-80 font-mono mt-0.5">
                      {apiKeyStatus.hasCustomKey ? apiKeyStatus.maskedKey : 'Groq Llama-3.1 + Gemini Cloud'}
                    </p>
                  </div>
                </div>

                {apiKeyStatus.hasCustomKey && (
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Remove custom key and use server default"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Key Input Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700 dark:text-slate-200">
                    Your Personal API Key
                  </label>
                  {apiKeyInput.trim() && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {getKeyProvider(apiKeyInput).toUpperCase()} Detected
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={apiKeyInput}
                  onChange={(e) => {
                    setApiKeyInput(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="Paste gsk_... (Groq) or AIza... (Gemini) or sk-... (OpenAI)"
                  className="w-full px-3 py-2.5 font-mono text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF] focus:ring-1 focus:ring-[#0070AD]/30"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTestKey}
                  disabled={isTestingKey || !apiKeyInput.trim()}
                  className="flex-1 py-2 px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isTestingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-500" />}
                  <span>Test Connection</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveKey}
                  disabled={isTestingKey}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#0070AD] hover:bg-[#005a8c] dark:bg-[#00C2FF] dark:hover:bg-[#00a8dd] text-white dark:text-slate-950 font-semibold flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Save Key</span>
                </button>
              </div>

              {/* Test / Save Feedback */}
              {saveSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Key saved! Copilot will now use your key for ultra-fast responses.</span>
                </div>
              )}

              {testResult && (
                <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                  testResult.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                }`}>
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              {/* Get Free Key Help Links */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2">
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Where to get free API keys:
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 flex items-center justify-between text-slate-700 dark:text-slate-300 group transition-colors"
                  >
                    <span>⚡ Groq Cloud (Free)</span>
                    <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  </a>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 hover:border-blue-500/50 flex items-center justify-between text-slate-700 dark:text-slate-300 group transition-colors"
                  >
                    <span>✨ Google Gemini (Free)</span>
                    <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  </a>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-[#94A3B8] leading-tight pt-1">
                  💡 No local Ollama required. Adding your personal key ensures you never hit shared quota limits.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default PlacementCopilot;
