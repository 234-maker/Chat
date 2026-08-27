'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, UIMessage } from 'ai';
import { useState } from 'react';

export default function Chat() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const [input, setInput] = useState('');
  const isLoading = status === 'submitted' || status === 'streaming';
  const hasError = status === 'error';

  return (
    <main className="flex flex-col items-center min-h-screen p-4 bg-gray-50 text-gray-900">
      <div className="w-full max-w-2xl flex flex-col h-[90vh] bg-white rounded-lg shadow-md overflow-hidden">

        {/* Header */}
        <header className="bg-blue-600 text-white p-4 text-center font-bold">
          Resilient AI Chat
        </header>

        {/* Error Boundary Banner */}
        {hasError && (
          <div className="bg-red-100 text-red-700 p-3 text-sm text-center border-b border-red-200">
            ⚠️ Could not reach the AI. Check your OpenAI API key quota/billing, then try again.
          </div>
        )}

        {/* Chat Feed */}
        <ul className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m: UIMessage) => (
            <li key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`px-4 py-2 rounded-lg max-w-[80%] ${
                m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 border border-gray-200'
              }`}>
                {m.parts.map((part, index) =>
                  part.type === 'text' ? <span key={index}>{part.text}</span> : null
                )}
              </div>
            </li>
          ))}
          {isLoading && (
            <li className="flex justify-start">
              <div className="px-4 py-2 rounded-lg bg-gray-100 border border-gray-200 text-gray-500 animate-pulse">
                AI is typing...
              </div>
            </li>
          )}
        </ul>

        {/* Accessible Form */}
        <form
          onSubmit={e => {
            e.preventDefault();
            if (input.trim()) {
              sendMessage({ text: input });
              setInput('');
            }
          }}
          className="p-4 border-t border-gray-200 flex gap-2"
        >
          <input
            className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={input}
            placeholder="Type your message..."
            onChange={e => setInput(e.target.value)}
            aria-label="Chat input"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
            aria-label="Send message"
          >
            Send
          </button>
        </form>

      </div>
    </main>
  );
}