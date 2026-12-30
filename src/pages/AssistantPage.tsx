import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils';

const STARTERS = [
  'How do fact-checkers verify a viral headline?',
  'What is the difference between misinformation and disinformation?',
  'Why can statistics in news charts be misleading?',
  'How should I check an image sent on WhatsApp?',
];

export function AssistantPage() {
  const { chatMessages, setChatMessages, settings, toast } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setError(null);

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user' as const,
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          language: settings.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'TruthBot could not respond right now.');
        return;
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      setError('Network error while contacting TruthBot.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const clearHistory = () => {
    setChatMessages([
      {
        id: `bot_reset_${Date.now()}`,
        role: 'assistant',
        text: "Conversation cleared. Ask me anything about media literacy, headline analysis, or verifying evidence.",
        createdAt: new Date().toISOString(),
      },
    ]);
    toast('Chat history cleared.', 'info');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white flex items-center gap-3">
            <Bot className="w-7 h-7 text-red-600" />
            TruthBot
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Interactive AI media-literacy assistant. Guidance is educational and does not replace checking primary sources.
          </p>
        </div>
        <button
          type="button"
          onClick={clearHistory}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STARTERS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-red-500 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-900 dark:text-neutral-100'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[10px] font-mono text-neutral-500 mt-1">
                {msg.role === 'user' ? 'You' : 'TruthBot'} · {formatDateTime(msg.createdAt)}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="px-4 py-3 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 text-xs text-neutral-500 flex items-center gap-2">
                <span>TruthBot is thinking</span>
                <span className="inline-flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="px-5 py-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border-t border-red-200 dark:border-red-900">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 bg-neutral-50 dark:bg-neutral-950"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2500}
            placeholder="Ask TruthBot about fact-checking, headlines, or evidence..."
            className="flex-1 px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white focus:border-red-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-md transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
