import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  MessageSquare,
  Send,
  X,
  PhoneCall,
  CalendarCheck,
  UserPlus,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function TaqvionAssistant() {
  const { data, trackEvent } = useSite();
  const botInfo = data?.chatbot;
  const contact = data?.siteConfig?.contactConfig;

  const [open, setOpen] = useState(false);
  const [sessionId] = useState(() => `tq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSaving, setLeadSaving] = useState(false);
  const [leadForm, setLeadForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    requirement: '',
    consent: true,
    escalate: false,
  });

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (botInfo?.welcomeMessage && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: botInfo.welcomeMessage,
        },
      ]);
    }
  }, [botInfo?.welcomeMessage, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, showLeadForm]);

  if (botInfo && !botInfo.enabled) {
    return null;
  }

  const whatsappDigits = (botInfo?.whatsappFallback || contact?.whatsapp || '+91 74878 61240').replace(
    /[^0-9]/g,
    '',
  );

  const handleOpen = () => {
    setOpen(true);
    trackEvent('chatbot_open', window.location.pathname, 'assistant_open');
  };

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || sending) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/public/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: prompt,
          pageUrl: window.location.pathname,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Assistant is currently unavailable.');
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: json.reply,
          },
        ]);
      }
    } catch {
      setErrorMsg('Network error reaching TAQVION AI Assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.consent) return;
    setLeadSaving(true);
    try {
      const res = await fetch('/api/public/chat/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          fullName: leadForm.fullName,
          email: leadForm.email,
          phone: leadForm.phone,
          requirement: leadForm.requirement,
          escalate: leadForm.escalate,
          pageUrl: window.location.pathname,
        }),
      });
      if (res.ok) {
        setLeadSubmitted(true);
        setShowLeadForm(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            role: 'assistant',
            content: `Thank you, ${leadForm.fullName}. Our team has received your contact details and will follow up shortly.`,
          },
        ]);
      }
    } finally {
      setLeadSaving(false);
    }
  };

  const quickPrompts = [
    'Tell me about TAQVION ERP',
    'How does TAQVION HMS work?',
    'AI & WhatsApp automation services',
    'I want a product demo',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={handleOpen}
          className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#100c20] text-white border border-[#a9a5f3]/55 shadow-xl hover:border-[#f8ec9e] transition-all cursor-pointer"
          aria-label="Open TAQVION AI Assistant"
        >
          <span className="w-8 h-8 rounded-full bg-[#a9a5f3]/20 text-[#a9a5f3] flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </span>
          <span className="text-sm font-medium whitespace-nowrap hidden sm:inline">
            {botInfo?.name || 'TAQVION AI Assistant'}
          </span>
          <MessageSquare className="w-4 h-4 text-[#a9a5f3] sm:hidden" />
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-[400px] max-h-[82vh] flex flex-col rounded-3xl bg-[#fcfcfc] border border-black/10 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-[#100c20] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#a9a5f3]/20 border border-[#a9a5f3]/40 flex items-center justify-center text-[#a9a5f3] shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {botInfo?.name || 'TAQVION AI Assistant'}
                </p>
                <p className="text-xs text-[#b7b5c6] truncate">
                  Services, Products &amp; Consultation Advisor
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#b7b5c6] hover:text-white hover:bg-white/10"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="px-3 py-2 bg-[#e8e8e8] border-b border-black/10 flex items-center gap-2 overflow-x-auto">
            <Link
              to="/book-consultation"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-full bg-white border border-black/10 text-[#141123] hover:border-[#141123] whitespace-nowrap shrink-0"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-[#141123]" />
              Book Consultation
            </Link>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', window.location.pathname, 'chatbot_whatsapp')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-full bg-white border border-black/10 text-[#141123] hover:border-[#141123] whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-700" />
              WhatsApp Team
            </a>
            <button
              type="button"
              onClick={() => setShowLeadForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-full bg-white border border-black/10 text-[#141123] hover:border-[#141123] whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#141123]" />
              {leadSubmitted ? 'Details Shared' : 'Talk to Human'}
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fcfcfc] min-h-[260px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#100c20] text-white'
                      : 'bg-[#e8e8e8] text-[#141123]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs text-slate-600 bg-[#F5F7FA] border border-slate-200">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0284C7]" />
                  Thinking...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                {errorMsg}
              </div>
            )}

            {messages.length <= 1 && !sending && (
              <div className="pt-2 space-y-1.5">
                <p className="text-xs font-medium text-slate-500">Suggested questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left text-xs px-2.5 py-1.5 rounded-md bg-[#E8FCFF] text-[#020B2D] hover:bg-[#12D9FF]/25 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showLeadForm && (
              <form
                onSubmit={handleLeadSubmit}
                className="mt-2 p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#020B2D]">
                    Share Contact Details for Follow-Up
                  </p>
                  {leadSubmitted && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={leadForm.fullName}
                  onChange={(e) => setLeadForm({ ...leadForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="email"
                  required
                  placeholder="Work email"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp number"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white text-slate-900"
                />
                <input
                  type="text"
                  placeholder="Project or product interest (optional)"
                  value={leadForm.requirement}
                  onChange={(e) => setLeadForm({ ...leadForm, requirement: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white text-slate-900"
                />
                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leadForm.consent}
                    onChange={(e) => setLeadForm({ ...leadForm, consent: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>I consent to TAQVION contacting me regarding this inquiry.</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leadForm.escalate}
                    onChange={(e) => setLeadForm({ ...leadForm, escalate: e.target.checked })}
                  />
                  <span>Request immediate escalation to a human specialist</span>
                </label>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowLeadForm(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={leadSaving || !leadForm.consent}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#020B2D] text-white hover:bg-[#0b1f63] disabled:opacity-50"
                  >
                    {leadSaving ? 'Sending...' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, ERP, HMS, Billing..."
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#12D9FF]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-10 h-10 rounded-lg bg-[#020B2D] text-[#00E5FF] flex items-center justify-center hover:bg-[#091c5c] disabled:opacity-40 transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
