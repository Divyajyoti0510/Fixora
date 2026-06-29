'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import Pusher from 'pusher-js'
import { motion, AnimatePresence } from 'framer-motion'

interface Message {
  id: number
  booking_id: number
  sender_id: number
  sender_name: string
  message: string
  created_at: string
}

interface ChatWidgetProps {
  bookingId: number
  otherPartyName: string
  isOpen: boolean
  onClose: () => void
}

export default function ChatWidget({ bookingId, otherPartyName, isOpen, onClose }: ChatWidgetProps) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const myId = (session?.user as any)?.id

 useEffect(() => {
  if (!isOpen) return

  fetchMessages()
  fetch('/api/messages/mark-read', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ booking_id: bookingId }),
  }).catch((err) => console.error(err))

  const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  })
  

    const channel = pusher.subscribe(`booking-${bookingId}`)
    channel.bind('new-message', (data: Message) => {
  setMessages((prev) => {
    const withoutOptimistic = prev.filter(
      (m) => !(m.id < 0 && String(m.sender_id) === String(data.sender_id) && m.message === data.message)
    )
    const merged = withoutOptimistic.some((m) => m.id === data.id)
      ? withoutOptimistic
      : [...withoutOptimistic, data]

    return merged.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  })
})

    return () => {
      channel.unbind_all()
      channel.unsubscribe()
      pusher.disconnect()
    }
  }, [isOpen, bookingId])

  useEffect(() => {
  const timeout = setTimeout(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' })
  }, 50)
  return () => clearTimeout(timeout)
}, [messages, isOpen])

  

  async function fetchMessages() {
    setLoading(true)
    try {
      const res = await fetch(`/api/messages?booking_id=${bookingId}`)
      const data = await res.json()
      setMessages(data.messages || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSend(e: React.FormEvent) {
  e.preventDefault()
  if (!input.trim() || sending) return

  setSending(true)
  const text = input
  setInput('')

  // Optimistic message — shows instantly, gets replaced once the real one arrives via Pusher
  const tempId = Date.now() * -1 // negative so it never collides with real DB ids
  const optimisticMessage: Message = {
    id: tempId,
    booking_id: bookingId,
    sender_id: Number(myId),
    sender_name: session?.user?.name || 'You',
    message: text,
    created_at: new Date().toISOString(),
  }
  setMessages((prev) =>
  [...prev, optimisticMessage].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )
)

  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId, message: text }),
    })

    if (!res.ok) {
      // Remove the optimistic message if sending actually failed
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
    }
  } catch (err) {
    console.error(err)
    setMessages((prev) => prev.filter((m) => m.id !== tempId))
  } finally {
    setSending(false)
  }
}

  function formatTime(dateString: string) {
    return new Date(dateString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md h-[600px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                  {otherPartyName.charAt(0).toUpperCase()}
                </span>
                <span className="font-semibold text-ink text-sm">{otherPartyName}</span>
              </div>
              <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none">
                ×
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3 bg-background">
              {loading ? (
                <p className="text-sm text-muted text-center mt-10">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="text-sm text-muted text-center mt-10">
                  No messages yet. Say hello 👋
                </p>
              ) : (
                messages.map((m) => {
                  const isMine = String(m.sender_id) === String(myId)
                  return (
                    <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                          isMine
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-white border border-slate-200 text-ink rounded-bl-sm'
                        }`}
                      >
                        <p>{m.message}</p>
                        <p className={`text-[10px] mt-1 ${isMine ? 'text-white/70' : 'text-muted'}`}>
                          {formatTime(m.created_at)}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-slate-200 shrink-0">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50 shrink-0"
              >
                ➤
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}