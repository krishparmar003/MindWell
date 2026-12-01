import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/authService'
import { useAuthStore } from '../store/authStore'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setUser = useAuthStore((s) => s.setUser)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await register(email, password, name)
      setUser(user)
      navigate('/')
    } catch (err: any) {
      setError(err?.response?.data?.detail || (err?.response ? 'Something went wrong. Please try again.' : "Can't reach the server. Please try again in a minute."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-8"
      style={{ background: 'linear-gradient(160deg, #f0f3f7 0%, #FAF7F2 50%, #F3EEF8 100%)' }}>

      {/* Animated background blobs */}
      <div className="auth-blob-1" style={{ top: '-60px', right: '-100px' }} />
      <div className="auth-blob-2" style={{ bottom: '80px', left: '-60px' }} />
      <div className="auth-blob-3" style={{ top: '20%', right: '15%' }} />

      {/* Floating decorative */}
      <div className="absolute top-20 left-16 animate-float opacity-25 pointer-events-none">
        <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
          <circle cx="26" cy="26" r="22" fill="#E8A030" opacity="0.4" />
          <circle cx="26" cy="26" r="14" fill="#E8A030" opacity="0.5" />
          <circle cx="26" cy="26" r="7"  fill="#E8A030" opacity="0.7" />
        </svg>
      </div>
      <div className="absolute bottom-20 right-16 animate-float-d1 opacity-20 pointer-events-none">
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
          <ellipse cx="22" cy="12" rx="7" ry="11" fill="#56748f" transform="rotate(-20 22 22)" />
          <ellipse cx="22" cy="12" rx="7" ry="11" fill="#6b86a3" transform="rotate(20 22 22)" />
          <ellipse cx="22" cy="12" rx="7" ry="11" fill="#56748f" transform="rotate(60 22 22)" />
        </svg>
      </div>

      <div className="w-full max-w-sm animate-slide-up relative z-10">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 mx-auto"
            style={{ background: 'linear-gradient(135deg, #8B73C0 0%, #56748f 100%)', boxShadow: '0 8px 24px rgba(139,115,192,0.3)' }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M16 4 C16 4 24 10 24 18 C24 22.4 20.4 26 16 26 C11.6 26 8 22.4 8 18 C8 10 16 4 16 4Z"
                fill="rgba(255,255,255,0.9)" />
              <circle cx="16" cy="18" r="4" fill="rgba(255,255,255,0.6)" />
            </svg>
          </div>
          <h1 className="text-2xl font-display font-semibold text-warmtext">Begin your journey</h1>
          <p className="text-muted text-sm mt-1.5">A private space, just for you</p>
        </div>

        <div className="glass rounded-3xl p-7 shadow-card">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-light border border-rose/20 text-danger text-sm text-center animate-scale-in">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Your name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="input-field"
                placeholder="What should we call you?"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="input-field"
                placeholder="Min. 6 characters"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating your space...
                </span>
              ) : 'Get Started'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-muted mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-sage font-semibold hover:text-sage-dark transition-colors">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  )
}
