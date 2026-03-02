import React, { useEffect, useRef, useState } from 'react'
import DashboardLayout from '@/layouts/dashboard-layout'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { router } from '@inertiajs/react'
import axios from 'axios'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

Chat.layout = (page: React.ReactNode) => (
  <DashboardLayout title="Chat" breadcrumbs={[{ title: 'Chat' }]}>
    {page}
  </DashboardLayout>
)

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const newMessage: Message = {
      role: 'user',
      content: input,
    }

    setMessages((prev) => [...prev, newMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('/chats', { message: input })
      // console.log(res.data.answer)
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.answer }])
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Có lỗi xảy ra 😢' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col p-4">
      {/* Chat messages */}
      <div className="flex-1 space-y-4 overflow-y-auto">
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{ whiteSpace: 'pre-line' }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xl rounded-2xl px-3 py-2 text-sm shadow ${
                msg.role === 'user'
                  ? 'rounded-br-none bg-blue-600 text-white'
                  : 'rounded-bl-none bg-gray-200 text-gray-900'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-gray-200 px-4 py-2 text-sm">AI đang trả lời...</div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex gap-2 border-t py-3">
        <Input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tin nhắn..."
        />

        <Button onClick={handleSend} disabled={loading}>
          Gửi
        </Button>
      </div>
    </div>
  )
}
