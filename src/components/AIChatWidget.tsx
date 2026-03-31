import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X, Send, Square, Bot } from 'lucide-react'
import { Streamdown } from 'streamdown'
import { useAIChat } from '@/lib/ai-hook'
import type { ChatContext, ChatMessages } from '@/lib/ai-hook'

const contextLabels: Record<ChatContext, string> = {
  home: 'Tamanga Assistant',
  'new-order': 'Order Helper',
  track: 'Delivery Assistant',
  shops: 'Shopping Guide',
  admin: 'Admin Assistant',
}

const contextPlaceholders: Record<ChatContext, string> = {
  home: 'Ask me anything about Tamanga...',
  'new-order': 'Need help writing your order description?',
  track: 'Ask about your order status...',
  shops: 'Find shops and products in Lusaka...',
  admin: 'Ask for help managing orders...',
}

function ChatMessages({ messages }: { messages: ChatMessages }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [messages])

  return (
    <div ref={ref} className="flex-1 overflow-y-auto p-3 space-y-3 chat-scroll min-h-0">
      {messages.length === 0 && (
        <div className="text-center text-gray-400 text-sm mt-4 px-2">
          <Bot className="w-8 h-8 mx-auto mb-2 text-brand-red opacity-50" />
          <p>Hi! I'm your AI assistant. How can I help?</p>
        </div>
      )}
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {msg.role === 'assistant' && (
            <div className="w-7 h-7 rounded-full bg-brand-red flex items-center justify-center flex-shrink-0 mt-0.5">
              <Bot className="w-4 h-4 text-white" />
            </div>
          )}
          <div
            className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-red text-white rounded-br-sm'
                : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-sm'
            }`}
          >
            {msg.parts.map((part, i) =>
              part.type === 'text' && part.content ? (
                <div key={i} className={msg.role === 'assistant' ? 'prose prose-xs max-w-none' : ''}>
                  {msg.role === 'assistant' ? (
                    <Streamdown>{part.content}</Streamdown>
                  ) : (
                    part.content
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

interface AIChatWidgetProps {
  context?: ChatContext
}

export function AIChatWidget({ context = 'home' }: AIChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const { messages, sendMessage, isLoading, stop } = useAIChat(context)
  const label = contextLabels[context]
  const placeholder = contextPlaceholders[context]

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-[78px] right-4 z-40 w-12 h-12 rounded-full bg-brand-red text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 ${
          isOpen ? 'hidden' : 'flex'
        }`}
        aria-label="Open AI chat"
      >
        <MessageCircle className="w-5 h-5" />
        {messages.length > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-yellow rounded-full text-[10px] text-gray-800 font-bold flex items-center justify-center">
            {messages.filter(m => m.role === 'assistant').length}
          </span>
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-[70px] right-3 z-40 w-[320px] max-w-[calc(100vw-24px)] h-[420px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-brand-red px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-white" />
              <span className="text-white font-semibold text-sm font-syne">{label}</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <ChatMessages messages={messages} />

          {/* Input */}
          <div className="border-t border-gray-100 p-2 flex-shrink-0">
            {isLoading && (
              <button
                onClick={stop}
                className="w-full mb-2 py-1.5 text-xs text-brand-red border border-brand-red rounded-lg flex items-center justify-center gap-1 hover:bg-brand-red-light"
              >
                <Square className="w-3 h-3 fill-brand-red" />
                Stop generating
              </button>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (input.trim()) {
                  sendMessage(input)
                  setInput('')
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder}
                className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-brand-red min-w-0"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2 bg-brand-red text-white rounded-xl disabled:opacity-40 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
