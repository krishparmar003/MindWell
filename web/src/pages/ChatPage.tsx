import { useState, useRef, useEffect, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import axios from 'axios'
import { sendMessage } from '../services/chatService'
import { useSpeech } from '../hooks/useSpeech'
import MessageBubble from '../components/chat/MessageBubble'
import TypingIndicator from '../components/chat/TypingIndicator'
import VoiceButton from '../components/chat/VoiceButton'

function getGreeting(name: string): string {
  const hour = new Date().getHours()
  if (hour < 6)  return `Still up, ${name}?`
  if (hour < 12) return `Good morning, ${name}`
  if (hour < 17) return `Hey ${name}`
  if (hour < 21) return `How was your day, ${name}?`
  return `Hey ${name}, what's on your mind?`
}

function ModeChip({ mode, setMode }: { mode: 'friend' | 'therapy'; setMode: (m: 'friend' | 'therapy') => void }) {
  return (
    <div className="flex gap-1 p-0.5 rounded-full" style={{ background: 'rgba(229,225,217,0.5)' }}>
      {(['friend', 'therapy'] as const).map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          className="px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200"
          style={mode === m
            ? { background: 'linear-gradient(135deg, #2D7066, #4A9089)', color: 'white', boxShadow: '0 2px 8px rgba(45,112,102,0.3)' }
            : { color: '#7A7470' }}
        >
          {m === 'friend' ? 'Friend' : 'Therapy'}
        </button>
      ))}
    </div>
  )
}

export default function ChatPage() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { messages, loading, voiceMode, mode, addMessage, setLoading, setVoiceMode, setMode } = useChatStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const firstName = user?.full_name?.split(' ')[0] ?? ''

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || !user) return

    addMessage({ id: Date.now().toString(), role: 'user', content: trimmed, timestamp: new Date() })
    setInput('')
    setLoading(true)

    try {
      const result = await sendMessage({ user_id: user.user_id, message: trimmed, mode, voice: voiceMode })
      if (result.switch_recommendation === 'switch_to_therapy') setMode('therapy')
      else if (result.switch_recommendation === 'switch_to_friend') setMode('friend')
      addMessage({ id: (Date.now() + 1).toString(), role: 'assistant', content: result.response, timestamp: new Date(), emergency: result.emergency_detected })
      if (voiceMode) speak(result.response)
    } catch (err) {
      let content = 'Something went wrong. Please try again.'
      if (axios.isAxiosError(err)) {
        const status = err.response?.status
        if (!err.response) {
          content = "Can't reach the server right now. Please check your internet and try again in a minute."
        } else if (status === 401 || (status === 404 && err.response.data?.detail === 'User not found')) {
          // Saved login no longer exists on the server (DB reset / new backend) -> force re-login
          content = 'Your session has expired. Please log in again.'
          setTimeout(() => logout(), 1500)
        }
      }
      addMessage({ id: (Date.now() + 1).toString(), role: 'assistant', content, timestamp: new Date() })
    } finally {
      setLoading(false)
    }
  }, [user, voiceMode, mode, addMessage, setLoading, logout])

  const { voiceState, transcript, isSupported, startListening, stopListening, speak, cancelSpeaking } = useSpeech(
    (text) => handleSend(text)
  )

  useEffect(() => { setInput(transcript) }, [transcript])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  function handleVoicePress() {
    if (voiceState === 'idle') startListening()
    else if (voiceState === 'listening') stopListening()
    else if (voiceState === 'speaking') cancelSpeaking()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(input) }
  }

  const showWelcome = messages.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ background: 'rgba(255,254,249,0.88)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(229,225,217,0.6)' }}>
        <div>
          <h1 className="font-semibold text-warmtext text-base">
            {firstName ? getGreeting(firstName) : 'Your safe space'}
          </h1>
          <p className="text-xs text-muted mt-0.5">Talk freely, no judgment</p>
        </div>
        <div className="flex items-center gap-2">
          <ModeChip mode={mode} setMode={setMode} />
          {isSupported && (
            <button
              onClick={() => { setVoiceMode(!voiceMode); if (voiceMode) cancelSpeaking() }}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
              style={voiceMode
                ? { background: 'linear-gradient(135deg, #2D7066, #4A9089)', boxShadow: '0 2px 8px rgba(45,112,102,0.3)', color: 'white' }
                : { background: 'rgba(229,225,217,0.6)', color: '#7A7470' }}
              title={voiceMode ? 'Voice on' : 'Voice off'}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {showWelcome && (
          <div className="flex flex-col items-center justify-center h-full min-h-64 text-center animate-slide-up">
            {/* Floating plant illustration */}
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full blur-2xl opacity-20"
                style={{ background: 'radial-gradient(circle, #2D7066 0%, transparent 70%)', width: '120px', height: '120px', top: '-10px', left: '-10px' }} />
              <div className="relative animate-float">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  {/* Pot */}
                  <ellipse cx="40" cy="68" rx="18" ry="6" fill="#C4A882" opacity="0.5" />
                  <path d="M28 56 L32 72 L48 72 L52 56 Z" fill="#C4A882" />
                  <ellipse cx="40" cy="56" rx="12" ry="4" fill="#B8976E" />
                  {/* Stem */}
                  <path d="M40 55 Q40 42 40 34" stroke="#3A6B42" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Left leaf */}
                  <path d="M40 44 Q28 36 24 26 Q36 28 40 40" fill="#2D7066" opacity="0.9" />
                  {/* Right leaf */}
                  <path d="M40 38 Q52 30 56 20 Q44 24 40 36" fill="#4A9089" opacity="0.85" />
                  {/* Top leaf */}
                  <path d="M40 34 Q40 22 36 14 Q46 18 44 30 Z" fill="#2D7066" opacity="0.8" />
                  {/* Small flower */}
                  <circle cx="40" cy="13" r="5" fill="#E8A030" opacity="0.9" />
                  <circle cx="40" cy="13" r="2.5" fill="#F5C870" />
                </svg>
              </div>
            </div>
            <h2 className="font-display text-xl font-semibold text-warmtext mb-2 animate-slide-up-d1">
              {firstName ? `Hey ${firstName}` : 'Welcome'}
            </h2>
            <p className="text-muted text-sm max-w-xs leading-relaxed animate-slide-up-d2">
              Share whatever's on your mind — no judgment, no pressure. I'm here.
            </p>
            {/* Floating prompt chips */}
            <div className="flex flex-wrap gap-2 justify-center mt-5 animate-slide-up-d3">
              {['I\'m feeling stressed', 'Had a tough day', 'Just want to talk'].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-sage-dark transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{ background: 'rgba(45,112,102,0.08)', border: '1px solid rgba(45,112,102,0.15)' }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} role={msg.role} content={msg.content} emergency={msg.emergency} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="flex-shrink-0 px-4 py-3"
        style={{ background: 'rgba(255,254,249,0.88)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderTop: '1px solid rgba(229,225,217,0.6)' }}>
        <div className="flex items-end gap-2 max-w-2xl mx-auto">
          {isSupported && (
            <VoiceButton state={voiceState} onPress={handleVoicePress} disabled={loading} />
          )}
          <div className="flex-1 flex items-end rounded-3xl px-4 py-2.5 transition-all duration-200"
            style={{ background: 'rgba(239,235,226,0.7)', border: '1.5px solid transparent' }}
            onFocus={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,254,249,0.95)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(45,112,102,0.3)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 4px rgba(45,112,102,0.07)' }}
            onBlur={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,235,226,0.7)'; (e.currentTarget as HTMLElement).style.borderColor = 'transparent'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type something..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-warmtext placeholder:text-muted/50 outline-none resize-none max-h-28"
              style={{ lineHeight: '1.55', fontFamily: 'Inter, sans-serif' }}
            />
          </div>
          <button
            onClick={() => handleSend(input)}
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #2D7066 0%, #4A9089 100%)', boxShadow: '0 4px 12px rgba(45,112,102,0.3)' }}
          >
            <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4" style={{ marginLeft: '1px' }}>
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
