'use client';

import { useEffect, useState } from 'react';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  time: string;
};

type Call = {
  id: string;
  caller: string;
  role: string;
  duration: string;
  summary: string;
  platform: string;
  time: string;
};

const platformIcon: Record<string, string> = {
  phone: '📞',
  web: '🌐',
  mobile: '📱',
};

const roleColor: Record<string, string> = {
  customer:      'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  engineer:      'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300',
  sales_team:    'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  support_agent: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
};

export default function TranscriptModal({
  call,
  onClose,
}: {
  call: Call;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchTranscript = async () => {
      try {
        const res = await fetch(`/api/transcript/${call.id}`);
        if (!res.ok) throw new Error('Not found');
        const data = await res.json();
        setMessages(data.messages || []);
      } catch (err) {
        setError('Transcript could not be loaded.');
      } finally {
        setLoading(false);
      }
    };
    fetchTranscript();
  }, [call.id]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const filtered = messages.filter((m) =>
    m.content.toLowerCase().includes(search.toLowerCase())
  );

  const copyTranscript = () => {
    const text = messages
      .map((m) => `[${m.role === 'user' ? call.caller : 'AI'}] ${m.content}`)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Modal */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">

        {/* ── Header ── */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{platformIcon[call.platform]}</span>
              <h2 className="font-semibold text-lg">{call.caller}</h2>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleColor[call.role] || ''}`}>
                {call.role}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {call.time} · {call.duration} · {messages.length} messages
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl leading-none font-bold"
          >
            ×
          </button>
        </div>

        {/* ── Summary bar ── */}
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide mb-1">
            AI Summary
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300">{call.summary}</p>
        </div>

        {/* ── Search + Copy ── */}
        <div className="px-6 py-3 border-b border-gray-100 dark:border-gray-800 flex gap-3">
          <input
            type="text"
            placeholder="Search transcript..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 text-sm px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            onClick={copyTranscript}
            className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition border border-gray-200 dark:border-gray-700 font-medium"
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>

        {/* ── Messages ── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {loading ? (
            Array(5).fill(0).map((_, i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}
              >
                <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-2xl h-12 w-64" />
              </div>
            ))
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-gray-400 text-sm">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-gray-400 text-sm">No messages match your search.</p>
            </div>
          ) : (
            filtered.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-start' : 'items-end'
                }`}
              >
                {/* Sender label */}
                <span className="text-xs text-gray-400 mb-1 px-1">
                  {msg.role === 'user' ? call.caller : 'AI Assistant'}
                </span>

                {/* Bubble */}
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                      : 'bg-purple-600 text-white rounded-tr-sm'
                  }`}
                >
                  {/* Highlight search term */}
                  {search
                    ? msg.content.split(new RegExp(`(${search})`, 'gi')).map((part, j) =>
                        part.toLowerCase() === search.toLowerCase()
                          ? <mark key={j} className="bg-yellow-300 text-gray-900 rounded px-0.5">{part}</mark>
                          : part
                      )
                    : msg.content}
                </div>

                {/* Timestamp */}
                <span className="text-xs text-gray-400 mt-1 px-1">{msg.time}</span>
              </div>
            ))
          )}
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <span className="text-xs text-gray-400">
            {filtered.length} of {messages.length} messages
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition font-medium"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
