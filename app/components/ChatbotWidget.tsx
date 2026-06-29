'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getChatbotReply } from './chatbotLogic'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hi! I'm Fixora's support assistant. Ask me how booking works, or describe a problem and I'll help you find the right professional. 🛠️",
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timeout = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
    return () => clearTimeout(timeout)
  }, [messages, isOpen])

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || typing) return

    const userMessage: ChatMessage = { role: 'user', content: input.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setTyping(true)

    // Small delay so it feels like a real reply, not an instant lookup
    setTimeout(() => {
      const reply = getChatbotReply(userMessage.content)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
      setTyping(false)
    }, 500)
  }

  return (
    <>
      {/* Floating button */}
      <button
  onClick={() => setIsOpen(!isOpen)}
  className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-primary text-white shadow-lg flex items-center justify-center text-2xl hover:bg-blue-700 transition-colors"
  aria-label="Open support chat"
>
  {isOpen ? '×' : '🤖'}
</button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-5 z-40 w-[90vw] max-w-sm h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-primary to-secondary shrink-0">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg">
                🤖
              </span>
              <div>
                <p className="text-white font-semibold text-sm">Fixora Support</p>
                <p className="text-white/80 text-xs">Usually replies instantly</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 bg-background">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white border border-slate-200 text-ink rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 text-muted px-4 py-2.5 rounded-2xl rounded-bl-sm text-sm">
                    Typing...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="flex items-center gap-2 px-3 py-3 border-t border-slate-200 shrink-0">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50 shrink-0"
              >
                ➤
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}