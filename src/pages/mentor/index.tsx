import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  User,
  Bot,
  RefreshCw,
  ArrowRight,
  Code2,
  Video,
  FileText,
  Building2,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Mic,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { MentorChatMessage, MentorQuickAction } from '../../types/mentor';
import { MOCK_MENTOR_INITIAL_MESSAGE, MOCK_MENTOR_QUICK_ACTIONS } from '../../data/mentor';
import { useUserStore } from '../../store/userStore';
import { useAuthStore } from '../../store/authStore';
import { useBrowserSpeech } from '../../hooks/useBrowserSpeech';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { queryPlacementCopilot } from '../../services/placementCopilotService';
import robotWavingVideo from '../../assets/Robot_waving_hello_20261010182326.gif';
import robotMascotImg from '../../assets/robot-mascot.png';

const QUICK_ACTION_ICONS: Record<string, React.ElementType> = {
  'qa-interview': Video,
  'qa-google': Building2,
  'qa-coding': Code2,
  'qa-resume': FileText,
};

export const MentorPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile } = useUserStore();
  const studentName = user?.name || profile?.name || 'Candidate';

  const [messages, setMessages] = useState<MentorChatMessage[]>([MOCK_MENTOR_INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voice = useBrowserSpeech();

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const userMsg: MentorChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    try {
      const response = await queryPlacementCopilot(text.trim());
      const aiMsg: MentorChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: response.suggestedAction,
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (voice.enabled) {
        const plainText = response.text.replace(/###|\*\*|•|\*|#/g, '');
        voice.speak(plainText);
      }
    } catch {
      const fallbackMsg: MentorChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: "I am ready to assist you. Ask any question about algorithms, companies, or placement rounds!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Voice speech input
  const { isListening, transcript, isSupported: isVoiceInputSupported, startListening, stopListening, resetTranscript } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        handleSend(finalText.trim());
        resetTranscript();
      }
    });

  useEffect(() => {
    if (isListening && transcript) {
      setInputValue(transcript);
    }
  }, [isListening, transcript]);

  const quickActions = MOCK_MENTOR_QUICK_ACTIONS;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleQuickAction = (qa: MentorQuickAction) => handleSend(qa.query);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([MOCK_MENTOR_INITIAL_MESSAGE]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] max-w-5xl mx-auto rounded-2xl bg-white/95 dark:bg-[#0B1528]/85 border border-slate-200 dark:border-white/10 overflow-hidden cg-card-shadow">
      {/* Mentor Chat Header */}
      <div className="p-4 bg-slate-50/90 dark:bg-[#070D18]/90 border-b border-slate-200 dark:border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-950 border-2 border-[#00C2FF]/60 shrink-0 shadow-md relative flex items-center justify-center">
            <img src={robotWavingVideo} alt="PlacementOS Waving Robot Video" className="w-full h-full object-cover" />
            <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">PlacementOS AI Mentor</h1>
              <Badge variant="ai" size="sm" dot pulse>
                Online
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
              Personalized Placement Coach for {studentName} • Voice &amp; Chat Enabled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {voice.available && (
            <button
              type="button"
              onClick={() => voice.setEnabled(!voice.enabled)}
              aria-pressed={voice.enabled}
              className={`p-2 rounded-lg transition-colors text-xs flex items-center gap-1.5 ${
                voice.enabled
                  ? 'bg-[#0070AD]/10 dark:bg-[#00C2FF]/15 text-[#0070AD] dark:text-[#00C2FF] border border-[#0070AD]/30'
                  : 'text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#161622]'
              }`}
              title={voice.enabled ? 'Turn off AI voice' : 'Turn on AI voice'}
            >
              {voice.enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Voice {voice.enabled ? 'on' : 'off'}</span>
            </button>
          )}
          <button
            onClick={handleResetChat}
            className="p-2 rounded-lg text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#161622] transition-colors text-xs flex items-center gap-1.5"
            title="Reset conversation"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Session</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';

          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 overflow-hidden ${
                  isAi
                    ? 'p-0.5'
                    : 'bg-slate-100 dark:bg-[#070D18] text-[#0070AD] dark:text-[#00C2FF] border border-slate-200 dark:border-white/10'
                }`}
              >
                {isAi ? (
                  <img src={robotMascotImg} alt="Bot" className="w-full h-full object-contain" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>

              {/* Bubble */}
              <div className="flex flex-col gap-1 max-w-[85%]">
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isAi
                      ? 'bg-slate-100 dark:bg-[#070D18] text-slate-900 dark:text-[#F3F4F6] border border-slate-200 dark:border-white/10 shadow-sm whitespace-pre-line font-normal'
                      : 'bg-[#0070AD] text-white font-medium shadow-md'
                  }`}
                >
                  {msg.text}

                  {/* Suggested Action CTA */}
                  {msg.suggestedAction && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                      <span className="text-[11px] text-[#0070AD] dark:text-[#00C2FF] font-medium">Recommended Next Step</span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(msg.suggestedAction!.route)}
                        leftIcon={<ArrowRight className="w-3 h-3 text-[#0070AD] dark:text-[#00C2FF]" />}
                      >
                        {msg.suggestedAction.label}
                      </Button>
                    </div>
                  )}
                </div>

                <div className={`flex items-center gap-2 px-1 text-[10px] text-slate-400 dark:text-[#94A3B8] ${!isAi ? 'justify-end' : ''}`}>
                  <span>{msg.timestamp}</span>
                  {isAi && (
                    <>
                      {voice.available && (
                        <button
                          onClick={() => (voice.speaking ? voice.stop() : voice.speak(msg.text.replace(/###|\*\*|•|\*|#/g, '')))}
                          className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors"
                          title={voice.speaking ? 'Stop AI voice' : 'Play AI voice'}
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="hover:text-[#0070AD] dark:hover:text-[#00C2FF] transition-colors"
                        title="Copy response"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Simulator */}
        {isTyping && (
          <div className="flex gap-3 max-w-3xl mr-auto animate-fade-in">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-[#00C2FF]/30 overflow-hidden flex items-center justify-center shrink-0 p-0.5">
              <img src="/robot-mascot.png" alt="Bot" className="w-full h-full object-contain" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-[#070D18] border border-slate-200 dark:border-white/10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-[#0070AD] dark:bg-[#00C2FF] animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Pills Bar */}
      <div className="px-4 py-2 bg-slate-50 dark:bg-[#070D18] border-t border-slate-200 dark:border-white/10 flex items-center gap-2 overflow-x-auto select-none">
        <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-[#94A3B8] shrink-0">Quick Actions:</span>
        {quickActions.map((qa) => {
          const Icon = QUICK_ACTION_ICONS[qa.id] || Sparkles;
          return (
            <button
              key={qa.id}
              onClick={() => handleQuickAction(qa)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B1528] hover:bg-slate-100 dark:hover:bg-[#101E38] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-[#CBD5E1] hover:text-[#0070AD] dark:hover:text-white font-medium whitespace-nowrap transition-all"
            >
              <Icon className="w-3.5 h-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
              <span>{qa.label}</span>
            </button>
          );
        })}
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
      <div className="p-3 bg-slate-50/90 dark:bg-[#070D18]/90 border-t border-slate-200 dark:border-white/10 flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder={`Ask your PlacementOS placement mentor (e.g., 'How do I tackle Amazon behavioral rounds?')...`}
          className="flex-1 bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0070AD] dark:focus:border-[#00C2FF] transition-colors"
        />

        {/* Voice Input Microphone */}
        {isVoiceInputSupported && (
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`p-2.5 rounded-xl transition-all ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse shadow-md'
                : 'bg-white dark:bg-[#0B1528] text-slate-600 dark:text-[#94A3B8] hover:text-[#0070AD] dark:hover:text-[#00C2FF] border border-slate-200 dark:border-white/10'
            }`}
            title={isListening ? 'Stop voice recording' : 'Speak your question (Voice input)'}
            aria-label="Voice input"
          >
            <Mic className="w-4 h-4" />
          </button>
        )}

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleSend()}
          disabled={!inputValue.trim() || isTyping}
          leftIcon={<Send className="w-4 h-4" />}
        >
          Send
        </Button>
      </div>
    </div>
  );
};

export default MentorPage;
