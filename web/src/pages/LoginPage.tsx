import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/authService'
import { useAuthStore } from '../store/authStore'

export default function LoginPage() {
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
      const user = await login(email, password)
      setUser(user)
      navigate('/')
    } catch (err: any) {
      setError(err?.response?.data?.detail || (err?.response ? 'Something went wrong. Please try again.' : "Can't reach the server. Please try again in a minute."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(160deg, #FAF7F2 0%, #EEF6F4 50%, #F5F0EB 100%)' }}>

      {/* Animated background blobs */}
      <div className="auth-blob-1" style={{ top: '-80px', left: '-120px' }} />
      <div className="auth-blob-2" style={{ bottom: '60px', right: '-80px' }} />
      <div className="auth-blob-3" style={{ top: '40%', left: '60%' }} />

      {/* Floating decorative elements */}
      <div className="absolute top-16 right-16 animate-float opacity-30 pointer-events-none">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <ellipse cx="24" cy="14" rx="8" ry="13" fill="#2D7066" transform="rotate(-20 24 24)" />
          <ellipse cx="24" cy="14" rx="8" ry="13" fill="#4A9089" transform="rotate(20 24 24)" />
        </svg>
      </div>
      <div className="absolute bottom-24 left-12 animate-float-d1 opacity-25 pointer-events-none">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="16" fill="#E8A030" />
          <circle cx="18" cy="18" r="10" fill="#F5C870" />
          <circle cx="18" cy="18" r="5" fill="#E8A030" />
        </svg>
      </div>
      <div className="absolute top-1/3 left-8 animate-float-d2 opacity-20 pointer-events-none">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M14 2 C14 2 22 10 22 18 C22 22.4 18.4 26 14 26 C9.6 26 6 22.4 6 18 C6 10 14 2 14 2Z" fill="#8B73C0" />
        </svg>
      </div>

      {/* Main card */}
      <div className="w-full max-w-sm animate-slide-up relative z-10">
        {/* Logo mark */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 mx-auto"
            style={{ background: 'linear-gradient(135deg, #2D7066 0%, #8B73C0 100%)', boxShadow: '0 8px 24px rgba(45,112,102,0.3)' }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <ellipse cx="16" cy="9" rx="5" ry="8" fill="rgba(255,255,255,0.9)" transform="rotate(-15 16 16)" />
              <ellipse cx="16" cy="9" rx="5" ry="8" fill="rgba(255,255,255,0.7)" transform="rotate(15 16 16)" />
              <ellipse cx="16" cy="9" rx="5" ry="8" fill="rgba(255,255,255,0.5)" transform="rotate(45 16 16)" />
              <circle cx="16" cy="20" r="3" fill="rgba(255,255,255,0.8)" />
            </svg>
          </div>
          <h1 className="text-2xl font-display font-semibold text-warmtext">Welcome back</h1>
          <p className="text-muted text-sm mt-1.5">Your safe space is waiting for you</p>
        </div>

        <div className="glass rounded-3xl p-7 shadow-card">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-light border border-rose/20 text-danger text-sm text-center animate-scale-in">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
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
                className="input-field"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-muted mt-5">
          New here?{' '}
          <Link to="/register" className="text-sage font-semibold hover:text-sage-dark transition-colors">
            Create an account →
          </Link>
        </p>
      </div>
    </div>
  )
}
