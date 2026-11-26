import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { useInsightsStore } from '../store/insightsStore'
import { getInsights } from '../services/insightsService'

const TRIGGER_LABELS: Record<string, string> = {
  work_stress: 'Work pressure',
  family: 'Family',
  loneliness: 'Loneliness',
  anxiety: 'Anxiety',
  sleep: 'Sleep',
  money: 'Finances',
  relationship: 'Relationships',
  health: 'Health',
}

const TRIGGER_COLORS: Record<string, string> = {
  work_stress: 'rgba(232,160,48,0.12)',
  loneliness: 'rgba(139,115,192,0.12)',
  family: 'rgba(45,112,102,0.10)',
  anxiety: 'rgba(196,116,107,0.12)',
  default: 'rgba(74,144,137,0.10)',
}

function sentimentToPercent(s: number | null): number {
  if (s === null) return 0
  return Math.round(((s + 1) / 2) * 100)
}

function dayLabel(dateStr: string): string {
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  return days[new Date(dateStr + 'T00:00:00').getDay()]
}

function BarSegment({ score, index }: { score: number | null; index: number }) {
  const pct = sentimentToPercent(score)
  const isHigh = score !== null && score > 0.2
  const isMid  = score !== null && score >= -0.2 && score <= 0.2
  const isLow  = score !== null && score < -0.2
  const bg = isHigh
    ? 'linear-gradient(to top, #2D7066, #5AADA0)'
    : isMid
    ? 'linear-gradient(to top, #E8A030, #F5C870)'
    : isLow
    ? 'linear-gradient(to top, #C4746B, #E0988E)'
    : 'rgba(229,225,217,0.5)'

  return (
    <div className="flex-1 flex flex-col items-center gap-1.5">
      <div className="w-full rounded-full overflow-hidden flex flex-col justify-end" style={{ height: 72, background: 'rgba(229,225,217,0.3)' }}>
        {score !== null && (
          <div
            className="w-full rounded-full animate-bar-rise"
            style={{ height: `${Math.max(pct, 8)}%`, background: bg, animationDelay: `${index * 70}ms`, boxShadow: isHigh ? '0 -4px 8px rgba(45,112,102,0.2)' : undefined }}
          />
        )}
      </div>
    </div>
  )
}

export default function InsightsPage() {
  const user = useAuthStore((s) => s.user)
  const { weeklyMoods, topTriggers, sentimentTrajectory, streakDays, totalConversations, loading, setInsights, setLoading } =
    useInsightsStore()

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getInsights(user.user_id)
      .then((data) => setInsights({
        weeklyMoods: data.weekly_moods,
        topTriggers: data.top_triggers,
        sentimentTrajectory: data.sentiment_trajectory,
        streakDays: data.streak_days,
        totalConversations: data.total_conversations,
      }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const traj = {
    improving: { icon: '↗', label: 'Improving', color: '#2D7066', bg: 'rgba(45,112,102,0.1)' },
    declining:  { icon: '↘', label: 'Needs care', color: '#C4746B', bg: 'rgba(196,116,107,0.1)' },
    stable:     { icon: '→', label: 'Steady',     color: '#E8A030', bg: 'rgba(232,160,48,0.1)'  },
  }[sentimentTrajectory ?? 'stable'] ?? { icon: '→', label: 'Steady', color: '#E8A030', bg: 'rgba(232,160,48,0.1)' }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 max-w-xl mx-auto w-full">
      <h2 className="font-display text-xl font-semibold text-warmtext mb-1 animate-slide-up">Your Patterns</h2>
      <p className="text-sm text-muted mb-5 animate-slide-up-d1">How you've been feeling this week</p>

      {loading && (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="shimmer-bg h-24 rounded-3xl" />)}
        </div>
      )}

      {!loading && totalConversations === 0 && (
        <div className="text-center py-16 animate-scale-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
            style={{ background: 'linear-gradient(135deg, rgba(45,112,102,0.1), rgba(139,115,192,0.08))' }}>
            <svg width="36" height="36" viewBox="0 0 80 80" fill="none">
              <path d="M40 55 Q40 42 40 34" stroke="#3A6B42" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M40 44 Q28 36 24 26 Q36 28 40 40" fill="#2D7066" opacity="0.8" />
              <path d="M40 38 Q52 30 56 20 Q44 24 40 36" fill="#4A9089" opacity="0.75" />
              <path d="M40 34 Q40 22 36 14 Q46 18 44 30 Z" fill="#2D7066" opacity="0.7" />
              <circle cx="40" cy="13" r="5" fill="#E8A030" opacity="0.9" />
            </svg>
          </div>
          <p className="font-semibold text-warmtext mb-1">Nothing here yet</p>
          <p className="text-muted text-sm">Start a few conversations to see your patterns</p>
        </div>
      )}

      {!loading && totalConversations > 0 && (
        <div className="space-y-3 animate-slide-up">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-3xl p-4 text-center stat-card col-span-1"
              style={{ background: 'linear-gradient(135deg, #2D7066 0%, #4A9089 100%)', boxShadow: '0 6px 20px rgba(45,112,102,0.28)' }}>
              <div className="text-3xl font-bold text-white">{streakDays}</div>
              <div className="text-xs text-white/75 mt-0.5 font-medium">day streak 🔥</div>
            </div>
            <div className="rounded-3xl p-4 text-center stat-card col-span-1"
              style={{ background: traj.bg, border: `1px solid ${traj.color}22` }}>
              <div className="text-2xl font-bold" style={{ color: traj.color }}>{traj.icon}</div>
              <div className="text-xs text-muted mt-0.5 font-medium leading-tight">{traj.label}</div>
            </div>
            <div className="rounded-3xl p-4 text-center stat-card col-span-1 glass"
              style={{ boxShadow: '0 2px 12px rgba(30,27,22,0.06)' }}>
              <div className="text-2xl font-bold text-lavender">{totalConversations}</div>
              <div className="text-xs text-muted mt-0.5 font-medium">chats</div>
            </div>
          </div>

          {/* 7-day mood chart */}
          <div className="glass rounded-3xl p-5 shadow-card">
            <h3 className="text-sm font-semibold text-warmtext mb-4">7-day mood</h3>
            <div className="flex items-end gap-2">
              {weeklyMoods.map((day, i) => (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5">
                  <BarSegment score={day.message_count > 0 ? day.avg_sentiment : null} index={i} />
                  <span className="text-xs text-muted font-medium">{dayLabel(day.date)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-3 px-1">
              <span className="text-xs" style={{ color: '#C4746B' }}>Low</span>
              <span className="text-xs text-muted">Mood</span>
              <span className="text-xs" style={{ color: '#2D7066' }}>High</span>
            </div>
          </div>

          {/* Top stressors */}
          {topTriggers.length > 0 && (
            <div className="glass rounded-3xl p-5 shadow-card">
              <h3 className="text-sm font-semibold text-warmtext mb-3">Common stressors</h3>
              <div className="flex flex-wrap gap-2">
                {topTriggers.map((t) => (
                  <span key={t}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-warmtext"
                    style={{ background: TRIGGER_COLORS[t] ?? TRIGGER_COLORS.default, border: '1px solid rgba(30,27,22,0.06)' }}>
                    {TRIGGER_LABELS[t] ?? t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
