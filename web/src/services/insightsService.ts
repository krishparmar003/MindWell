import api from './api'
import type { DailyMood } from '../store/insightsStore'

export interface InsightsData {
  weekly_moods: DailyMood[]
  top_triggers: string[]
  sentiment_trajectory: string
  streak_days: number
  total_conversations: number
}

export async function getInsights(userId: string): Promise<InsightsData> {
  const { data } = await api.get(`/insights/${userId}`)
  return data
}
