import api from './api'

export interface ChatPayload {
  // user is identified by the login token (sent automatically by api.ts), not by an id here
  message: string
  mode?: string
  voice?: boolean
}

export interface ChatResult {
  conversation_id: string
  response: string
  active_mode: string
  sentiment_score: number | null
  mood_shift_detected: boolean
  emergency_detected: boolean
  switch_recommendation: string | null
}

export async function sendMessage(payload: ChatPayload): Promise<ChatResult> {
  const { data } = await api.post('/chat/message', payload)
  return data
}
