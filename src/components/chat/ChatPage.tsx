import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getChatHistory, addChatMessage, clearChatHistory } from '../../db/database';
import { sendChatMessage } from '../../services/aiService';
import type { ChatMessage } from '../../types';
import ConfirmDialog from '../common/ConfirmDialog';
import LoadingSpinner from '../common/LoadingSpinner';

const QUICK_ACTIONS = [
  'Grounding techniques',
  "I'm feeling triggered",
  'Explain trauma responses',
  'Help with an exercise',
];

function WelcomeMessage() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-calm-100 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-calm-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </div>
      <h2 className="text-xl font-serif text-warmGray-800 mb-2">You're not alone</h2>
      <p className="text-warmGray-500 max-w-sm text-sm leading-relaxed">
        This is a safe space to explore what you're experiencing. Ask anything about trauma
        responses, coping strategies, or just to feel heard.
      </p>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-7 h-7 rounded-full bg-calm-100 flex items-center justify-center flex-shrink-0">
        <span className="text-xs text-calm-600 font-bold">AI</span>
      </div>
      <div className="bg-white border border-warmGray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-calm-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex items-end gap-2 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-calm-100 flex items-center justify-center flex-shrink-0">
          <span className="text-xs text-calm-600 font-bold">AI</span>
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words ${
          isUser
            ? 'bg-calm-500 text-white rounded-br-sm'
            : 'bg-white border border-warmGray-200 text-warmGray-800 rounded-bl-sm'
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const history = await getChatHistory();
        setMessages(history);
      } catch {
        setError('Failed to load chat history.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loading) scrollToBottom();
  }, [messages, sending, loading, scrollToBottom]);

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    setError(null);

    try {
      await addChatMessage(userMsg);

      const history = await getChatHistory();
      const aiMessages = history.slice(0, -1).map(({ role, content }) => ({
        role: role as 'user' | 'assistant' | 'system',
        content,
      }));

      const reply = await sendChatMessage(trimmed, aiMessages);

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
        model: 'gpt-4o-mini',
      };

      await addChatMessage(assistantMsg);
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [sending]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const handleClearConfirm = async () => {
    try {
      await clearChatHistory();
      setMessages([]);
    } catch {
      setError('Failed to clear chat history.');
    }
  };

  if (loading) {
    return (
      <div className="safe-container flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner message="Loading chat..." />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 160px)' }}>
      {/* Safety note */}
      <div className="bg-status-warning/10 border-b border-status-warning/20 px-4 py-2 flex items-center gap-2 text-xs text-warmGray-600 flex-shrink-0">
        <svg className="w-4 h-4 flex-shrink-0 text-status-warning" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <span>This AI is not a therapist. If you're in crisis, please call <strong>988</strong> or text <strong>HOME</strong> to 741741.</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-warmGray-100 flex-shrink-0">
        <h1 className="font-serif font-semibold text-warmGray-800">Support Chat</h1>
        {messages.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-xs text-warmGray-400 hover:text-status-danger transition-colors px-2 py-1 rounded"
          >
            Clear Chat
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 pt-4">
        {messages.length === 0 ? (
          <WelcomeMessage />
        ) : (
          <>
            {messages.map((msg, i) => (
              <MessageBubble key={msg.id || i} message={msg} />
            ))}
            {sending && <TypingIndicator />}
          </>
        )}
        {error && (
          <p className="text-center text-xs text-status-danger mb-3">{error}</p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick actions */}
      {messages.length === 0 && (
        <div className="px-4 pt-2 pb-1 flex gap-2 overflow-x-auto flex-shrink-0">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action}
              onClick={() => handleSend(action)}
              disabled={sending}
              className="whitespace-nowrap text-xs bg-white border border-calm-200 text-calm-600 rounded-full px-3 py-1.5 hover:bg-calm-50 transition-colors disabled:opacity-50 flex-shrink-0"
            >
              {action}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="px-4 pb-4 pt-2 bg-white border-t border-warmGray-100 flex-shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            disabled={sending}
            className="flex-1 resize-none rounded-2xl border border-warmGray-200 px-4 py-2.5 text-sm text-warmGray-800 placeholder:text-warmGray-400 focus:outline-none focus:ring-2 focus:ring-calm-300 focus:border-transparent disabled:opacity-60 max-h-32 overflow-y-auto"
            style={{ minHeight: '42px' }}
          />
          <button
            onClick={() => handleSend(input)}
            disabled={sending || !input.trim()}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-calm-500 text-white flex items-center justify-center hover:bg-calm-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearConfirm}
        title="Clear Chat History"
        message="This will permanently delete all messages. Are you sure?"
        confirmText="Clear All"
        variant="danger"
      />
    </div>
  );
}
