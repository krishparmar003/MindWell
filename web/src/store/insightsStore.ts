import { create } from 'zustand'

export interface DailyMood {
  date: string
  avg_sentiment: number | null
  message_count: number
}

interface InsightsData {
  weeklyMoods: DailyMood[]
  topTriggers: string[]
  sentimentTrajectory: string
  streakDays: number
  totalConversations: number
}

interface InsightsStore extends InsightsData {
  loading: boolean
  setInsights: (data: InsightsData) => void
  setLoading: (v: boolean) => void
}

export const useInsightsStore = create<InsightsStore>((set) => ({
  weeklyMoods: [],
  topTriggers: [],
  sentimentTrajectory: 'stable',
  streakDays: 0,
  totalConversations: 0,
  loading: false,
  setInsights: (data) => set(data),
  setLoading: (v) => set({ loading: v }),
}))
