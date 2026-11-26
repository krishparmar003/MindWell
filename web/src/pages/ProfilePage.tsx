import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useInsightsStore } from '../store/insightsStore'

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { streakDays, totalConversations } = useInsightsStore()
  const navigate = useNavigate()

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  function handleLogout() { logout(); navigate('/login') }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 max-w-sm mx-auto w-full">
      {/* Avatar */}
      <div className="flex flex-col items-center mb-7 animate-slide-up">
        <div className="relative mb-4">
          {/* Animated gradient ring */}
          <div className="absolute inset-0 rounded-full"
            style={{ background: 'linear-gradient(135deg, #2D7066, #8B73C0, #E8A030, #2D7066)', backgroundSize: '300% 300%', padding: '3px', borderRadius: '50%' }}>
            <div className="w-full h-full rounded-full" style={{ background: '#FAF7F2' }} />
          </div>
          <div className="relative w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold"
            style={{ background: 'linear-gradient(135deg, #2D7066 0%, #8B73C0 100%)', boxShadow: '0 8px 24px rgba(45,112,102,0.28)', margin: '3px' }}>
            {initials}
          </div>
        </div>
        <h2 className="font-display text-xl font-semibold text-warmtext">{user?.full_name ?? 'Anonymous'}</h2>
        <p className="text-muted text-sm mt-0.5">{user?.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4 animate-slide-up-d1">
        <div className="rounded-3xl p-5 text-center stat-card"
          style={{ background: 'linear-gradient(135deg, #2D7066 0%, #4A9089 100%)', boxShadow: '0 6px 20px rgba(45,112,102,0.28)' }}>
          <div className="text-3xl font-bold text-white">{streakDays}</div>
          <div className="text-xs text-white/75 mt-0.5 font-medium">day streak 🔥</div>
        </div>
        <div className="rounded-3xl p-5 text-center stat-card glass shadow-card">
          <div className="text-3xl font-bold text-lavender">{totalConversations}</div>
          <div className="text-xs text-muted mt-0.5 font-medium">conversations</div>
        </div>
      </div>

      {/* Affirmation card */}
      <div className="rounded-3xl px-5 py-4 mb-4 animate-slide-up-d2"
        style={{ background: 'linear-gradient(135deg, rgba(45,112,102,0.08) 0%, rgba(139,115,192,0.06) 100%)', border: '1px solid rgba(45,112,102,0.12)' }}>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ background: 'linear-gradient(135deg, #2D7066, #8B73C0)' }}>
            <svg width="14" height="14" viewBox="0 0 32 32" fill="none">
              <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.9)" transform="rotate(-12 16 16)" />
              <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.7)" transform="rotate(12 16 16)" />
              <circle cx="16" cy="22" r="3" fill="rgba(255,255,255,0.8)" />
            </svg>
          </div>
          <p className="text-sage-dark text-sm leading-relaxed font-medium">
            You showed up today. That takes courage — and it matters.
          </p>
        </div>
      </div>

      {/* Mode info */}
      <div className="glass rounded-3xl px-5 py-4 mb-4 shadow-card animate-slide-up-d2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-0.5">About MindCare</p>
            <p className="text-sm text-warmtext">Built for India, by someone who cares</p>
          </div>
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-muted" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full rounded-2xl py-3.5 text-sm font-semibold transition-all duration-200 animate-slide-up-d3"
        style={{ background: 'rgba(196,116,107,0.08)', color: '#C4746B', border: '1.5px solid rgba(196,116,107,0.2)' }}>
        Sign Out
      </button>
    </div>
  )
}
