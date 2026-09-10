import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  User,
  Bot,
  RefreshCw,
  Zap,
  ArrowRight,
  Code2,
  Video,
  FileText,
  Building2,
  CheckCircle2,
  Mic,
  Smile,
  Copy,
  Check,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { MentorChatMessage, MentorQuickAction } from '../../types/mentor';
import { MOCK_MENTOR_INITIAL_MESSAGE, MOCK_MENTOR_QUICK_ACTIONS } from '../../data/mentor';
import { MOCK_USER } from '../../data/user';

const QUICK_ACTION_ICONS: Record<string, React.ElementType> = {
  'qa-interview': Video,
  'qa-google': Building2,
  'qa-coding': Code2,
  'qa-resume': FileText,
};

export const MentorPage: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<MentorChatMessage[]>([MOCK_MENTOR_INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickActions = MOCK_MENTOR_QUICK_ACTIONS;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (textToSend?: string) => {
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

    // Generate simulated smart response
    setTimeout(() => {
      let replyText =
        "Great question! Focusing on high-signal interview preparation is key. I've analyzed your placement metrics: maintain a daily rhythm of 2 DSA problems, 1 timed behavioral question, and review system trade-offs. What specific topic would you like to drill next?";
      let suggestedAction: { label: string; route: string } | undefined = undefined;

      const lower = text.toLowerCase();
      if (lower.includes('interview') || lower.includes('communication') || lower.includes('hr')) {
        replyText =
          "In technical interviews, clarity beats speed. Practice writing out test cases *before* implementing solutions, and use the STAR method for behavioral queries. Let's run a quick mock simulation!";
        suggestedAction = { label: 'Start Interview Practice', route: '/app/practice/interview' };
      } else if (lower.includes('google') || lower.includes('amazon') || lower.includes('microsoft')) {
        replyText =
          "For top product companies, interviewers want to see how you think out loud. Break down the problem into brute-force, identify bottlenecks (time/space), then optimize incrementally. Check your company readiness card to target weak areas.";
        suggestedAction = { label: 'View Company Analyzer', route: '/app/companies' };
      } else if (lower.includes('code') || lower.includes('algorithm') || lower.includes('dsa')) {
        replyText =
          "Consistent problem solving builds algorithmic intuition. Focus on pattern recognition (two pointers, monotonic stack, divide & conquer) rather than memorizing solutions.";
        suggestedAction = { label: 'Open Coding Workbench', route: '/app/practice/coding' };
      } else if (lower.includes('resume') || lower.includes('ats')) {
        replyText =
          "Your resume is your gatekeeper. Every bullet should follow: 'Accomplished [X] measured by [Y] by doing [Z]'. Review the live suggestions in your ATS dashboard.";
        suggestedAction = { label: 'View Resume Breakdown', route: '/app/resume' };
      }

      const aiMsg: MentorChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 700);
  };

  const handleQuickAction = (qa: MentorQuickAction) => {
    const userMsg: MentorChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: qa.query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const aiMsg: MentorChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: qa.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: qa.action,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([MOCK_MENTOR_INITIAL_MESSAGE]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-5xl mx-auto rounded-2xl bg-[#0B0B0F] border border-[#20202A] overflow-hidden shadow-2xl">
      {/* Mentor Chat Header */}
      <div className="p-4 bg-[#0F0F16] border-b border-[#20202A] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white shadow-glow-primary">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">Placement OS AI Mentor</h2>
              <Badge variant="ai" size="sm" dot pulse>
                Online
              </Badge>
            </div>
            <p className="text-[11px] text-[#8E8EA0]">
              Powered by Tier-1 Placement Intelligence • Tailored for Akilan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetChat}
            className="p-2 rounded-lg text-[#8E8EA0] hover:text-white hover:bg-[#161622] transition-colors text-xs flex items-center gap-1.5"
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
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isAi
                    ? 'bg-gradient-to-br from-primary-600 to-purple-600 text-white shadow-sm'
                    : 'bg-[#1C1C28] text-primary-300 border border-[#2D2D3E]'
                }`}
              >
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Bubble */}
              <div className="flex flex-col gap-1 max-w-[85%]">
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isAi
                      ? 'bg-[#13131C] text-[#E0E0EC] border border-[#222230] shadow-sm whitespace-pre-line'
                      : 'bg-gradient-to-br from-primary-600 to-primary-violet text-white font-medium shadow-glow-primary'
                  }`}
                >
                  {msg.text}

                  {/* Suggested Action CTA */}
                  {msg.suggestedAction && (
                    <div className="mt-3 pt-3 border-t border-[#242436] flex items-center justify-between">
                      <span className="text-[11px] text-primary-300">Recommended Next Step</span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(msg.suggestedAction!.route)}
                        leftIcon={<ArrowRight className="w-3 h-3 text-primary-400" />}
                      >
                        {msg.suggestedAction.label}
                      </Button>
                    </div>
                  )}
                </div>

                <div className={`flex items-center gap-2 px-1 text-[10px] text-[#636375] ${!isAi ? 'justify-end' : ''}`}>
                  <span>{msg.timestamp}</span>
                  {isAi && (
                    <button
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="hover:text-white transition-colors"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Simulator */}
        {isTyping && (
          <div className="flex gap-3 max-w-3xl mr-auto animate-fade-in">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-purple-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 rounded-2xl bg-[#13131C] border border-[#222230] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Pills Bar */}
      <div className="px-4 py-2 bg-[#0E0E14] border-t border-[#1C1C26] flex items-center gap-2 overflow-x-auto select-none">
        <span className="text-[10px] uppercase font-mono text-[#636375] shrink-0">Quick Actions:</span>
        {quickActions.map((qa) => {
          const Icon = QUICK_ACTION_ICONS[qa.id] || Sparkles;
          return (
            <button
              key={qa.id}
              onClick={() => handleQuickAction(qa)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141E] hover:bg-[#1C1C2C] border border-[#262638] text-xs text-[#C0C0D4] hover:text-white font-medium whitespace-nowrap transition-all"
            >
              <Icon className="w-3.5 h-3.5 text-primary-400" />
              <span>{qa.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-[#0F0F16] border-t border-[#20202A] flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder={`Ask ${MOCK_USER.name}'s placement mentor (e.g., 'How do I tackle Amazon behavioral rounds?')...`}
          className="flex-1 bg-[#14141C] border border-[#262636] rounded-xl px-4 py-2.5 text-xs text-white placeholder-[#636375] focus:outline-none focus:border-primary-500 transition-colors"
        />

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
