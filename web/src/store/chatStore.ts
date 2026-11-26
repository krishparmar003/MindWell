import { create } from 'zustand'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  emergency?: boolean
}

interface ChatStore {
  messages: Message[]
  loading: boolean
  voiceMode: boolean
  mode: 'friend' | 'therapy'
  addMessage: (msg: Message) => void
  setLoading: (v: boolean) => void
  setVoiceMode: (v: boolean) => void
  setMode: (mode: 'friend' | 'therapy') => void
  clearMessages: () => void
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  loading: false,
  voiceMode: false,
  mode: 'friend',
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setLoading: (v) => set({ loading: v }),
  setVoiceMode: (v) => set({ voiceMode: v }),
  setMode: (mode) => set({ mode }),
  clearMessages: () => set({ messages: [] }),
}))
