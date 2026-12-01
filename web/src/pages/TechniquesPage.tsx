import { useState, useEffect, useRef } from 'react'

// ── Breathing Exercise ──────────────────────────────────────────────────────
type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest'

function BreathingExercise() {
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState<BreathPhase>('rest')
  const [count, setCount] = useState(0)
  const [cycle, setCycle] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const phaseConfig: Record<BreathPhase, { label: string; duration: number; next: BreathPhase; color: string }> = {
    inhale: { label: 'Breathe in...', duration: 4, next: 'hold', color: '#56748f' },
    hold:   { label: 'Hold...', duration: 7, next: 'exhale', color: '#8B73C0' },
    exhale: { label: 'Breathe out...', duration: 8, next: 'inhale', color: '#6b86a3' },
    rest:   { label: 'Ready when you are', duration: 0, next: 'inhale', color: '#7A7470' },
  }

  useEffect(() => {
    if (!running) { if (timerRef.current) clearInterval(timerRef.current); return }
    if (phase === 'rest') { setPhase('inhale'); setCount(4); return }
    const cfg = phaseConfig[phase]
    setCount(cfg.duration)
    timerRef.current = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current!)
          if (phase === 'exhale') setCycle((cy) => cy + 1)
          setPhase(cfg.next)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [running, phase])

  const scale = phase === 'inhale' ? 'scale-[1.6]' : phase === 'hold' ? 'scale-[1.6]' : 'scale-100'
  const cfg = phaseConfig[phase]

  return (
    <div className="text-center">
      <div className="flex justify-center my-8">
        <div className="relative flex items-center justify-center">
          {/* Outer glow ring */}
          <div className={`absolute rounded-full transition-all duration-[4000ms] ease-in-out ${scale}`}
            style={{ width: 140, height: 140, background: `radial-gradient(circle, ${cfg.color}22 0%, transparent 70%)` }} />
          {/* Main circle */}
          <div
            className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-[4000ms] ease-in-out ${scale} breathe-ring`}
            style={{ background: `linear-gradient(135deg, ${cfg.color}22 0%, ${cfg.color}11 100%)`, border: `2.5px solid ${cfg.color}55` }}>
            {running && count > 0
              ? <span className="text-3xl font-light tabular-nums" style={{ color: cfg.color }}>{count}</span>
              : <svg width="36" height="36" viewBox="0 0 80 80" fill="none">
                  <path d="M40 55 Q40 42 40 34" stroke="#3A6B42" strokeWidth="3" strokeLinecap="round" />
                  <path d="M40 44 Q28 36 24 26 Q36 28 40 40" fill="#56748f" opacity="0.85" />
                  <path d="M40 38 Q52 30 56 20 Q44 24 40 36" fill="#6b86a3" opacity="0.8" />
                  <path d="M40 34 Q40 22 36 14 Q46 18 44 30 Z" fill="#56748f" opacity="0.75" />
                  <circle cx="40" cy="13" r="5" fill="#E8A030" opacity="0.9" />
                </svg>
            }
          </div>
        </div>
      </div>
      <p className="font-semibold text-warmtext text-lg mb-1" style={{ color: cfg.color }}>{cfg.label}</p>
      {cycle > 0 && <p className="text-muted text-sm mb-2">{cycle} round{cycle > 1 ? 's' : ''} complete ✓</p>}
      <p className="text-muted text-xs mb-7">4-7-8 breathing · Calms the nervous system in minutes</p>
      <button
        onClick={() => { setRunning((r) => !r); if (running) { setPhase('rest'); setCycle(0); setCount(0) } }}
        className="px-10 py-3.5 rounded-full font-semibold text-sm transition-all duration-200"
        style={running
          ? { background: 'rgba(196,116,107,0.1)', color: '#C4746B', border: '1.5px solid rgba(196,116,107,0.25)' }
          : { background: 'linear-gradient(135deg, #56748f, #6b86a3)', color: 'white', boxShadow: '0 6px 18px rgba(86,116,143,0.3)' }}>
        {running ? 'Stop' : 'Start breathing'}
      </button>
    </div>
  )
}

// ── CBT Thought Record ──────────────────────────────────────────────────────
const CBT_STEPS = [
  { q: 'What happened?',             hint: 'Describe the situation briefly', key: 'situation' },
  { q: 'How did you feel?',          hint: 'Name the emotion and intensity (1–10)', key: 'emotion' },
  { q: 'What did your mind say?',    hint: 'The automatic thought that came up', key: 'thought' },
  { q: 'Another way to see it?',     hint: 'A more balanced, kinder perspective', key: 'reframe' },
]

function CBTRecord() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <div className="text-center py-6 animate-scale-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
          style={{ background: 'linear-gradient(135deg, rgba(86,116,143,0.12), rgba(139,115,192,0.1))' }}>
          <span className="text-2xl">✨</span>
        </div>
        <p className="font-semibold text-warmtext text-lg mb-1">Well done</p>
        <p className="text-muted text-sm mb-6 leading-relaxed">Looking at your thoughts clearly<br/>takes real courage.</p>
        <button onClick={() => { setStep(0); setAnswers({}); setDone(false) }}
          className="text-sage text-sm font-semibold hover:text-sage-dark transition-colors">
          Start again →
        </button>
      </div>
    )
  }

  const current = CBT_STEPS[step]
  return (
    <div className="animate-scale-in">
      {/* Progress */}
      <div className="flex gap-1.5 mb-7">
        {CBT_STEPS.map((_, i) => (
          <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={i <= step
              ? { background: 'linear-gradient(90deg, #56748f, #6b86a3)' }
              : { background: 'rgba(229,225,217,0.6)' }} />
        ))}
      </div>
      <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">Step {step + 1} of {CBT_STEPS.length}</p>
      <p className="font-semibold text-warmtext text-lg mb-1">{current.q}</p>
      <p className="text-muted text-sm mb-4">{current.hint}</p>
      <textarea
        value={answers[current.key] ?? ''}
        onChange={(e) => setAnswers({ ...answers, [current.key]: e.target.value })}
        rows={3}
        placeholder="Write here..."
        className="w-full rounded-2xl px-4 py-3 text-sm text-warmtext outline-none resize-none placeholder:text-muted/50"
        style={{ background: 'rgba(239,235,226,0.5)', border: '1.5px solid rgba(229,225,217,0.8)', transition: 'all 0.2s' }}
        onFocus={(e) => { e.target.style.borderColor = 'rgba(86,116,143,0.35)'; e.target.style.boxShadow = '0 0 0 4px rgba(86,116,143,0.07)' }}
        onBlur={(e) => { e.target.style.borderColor = 'rgba(229,225,217,0.8)'; e.target.style.boxShadow = 'none' }}
      />
      <button
        onClick={() => { if (step < CBT_STEPS.length - 1) setStep(step + 1); else setDone(true) }}
        disabled={!answers[current.key]?.trim()}
        className="mt-4 w-full rounded-2xl py-3.5 text-sm font-semibold disabled:opacity-40 transition-all duration-200"
        style={{ background: 'linear-gradient(135deg, #56748f, #6b86a3)', color: 'white', boxShadow: '0 4px 14px rgba(86,116,143,0.28)' }}>
        {step < CBT_STEPS.length - 1 ? 'Continue →' : 'Complete ✓'}
      </button>
    </div>
  )
}

// ── Mindfulness Timer ───────────────────────────────────────────────────────
const PHRASES = [
  'Notice 5 things around you',
  'Just be here. Right now.',
  'Breathe. You\'re okay.',
  'One second at a time.',
  'Your thoughts don\'t have to run the show.',
  'Whatever you\'re feeling — it will pass.',
]

function MindfulnessTimer() {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(5 * 60)
  const [phraseIdx, setPhraseIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const total = 5 * 60

  useEffect(() => {
    if (!running) { clearInterval(timerRef.current!); return }
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) { clearInterval(timerRef.current!); setRunning(false); return 0 }
        if ((total - s) % 30 === 0) setPhraseIdx((p) => (p + 1) % PHRASES.length)
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [running])

  const min = Math.floor(seconds / 60).toString().padStart(2, '0')
  const sec = (seconds % 60).toString().padStart(2, '0')
  const progress = ((total - seconds) / total) * 100
  const r = 54; const circ = 2 * Math.PI * r
  const dash = circ * (1 - progress / 100)

  function reset() { setRunning(false); setSeconds(total); setPhraseIdx(0) }

  return (
    <div className="text-center">
      {/* SVG circular progress */}
      <div className="flex justify-center my-6">
        <div className="relative">
          <svg width="140" height="140" className="-rotate-90">
            <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(229,225,217,0.5)" strokeWidth="6" />
            <circle cx="70" cy="70" r={r} fill="none"
              stroke="url(#timerGrad)" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dash}
              style={{ transition: 'stroke-dashoffset 1s linear' }} />
            <defs>
              <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#56748f" />
                <stop offset="100%" stopColor="#8B73C0" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-3xl font-light text-warmtext tabular-nums">{min}:{sec}</span>
          </div>
        </div>
      </div>
      <p className="text-warmtext text-base font-medium mb-7 animate-fade-phrase min-h-8 px-4">
        {PHRASES[phraseIdx]}
      </p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={() => setRunning((r) => !r)}
          className="px-8 py-3.5 rounded-full text-sm font-semibold transition-all duration-200"
          style={{ background: 'linear-gradient(135deg, #56748f, #6b86a3)', color: 'white', boxShadow: '0 4px 14px rgba(86,116,143,0.28)' }}>
          {running ? 'Pause' : seconds === total ? 'Begin' : 'Resume'}
        </button>
        {seconds !== total && (
          <button onClick={reset}
            className="px-6 py-3.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-warmtext"
            style={{ background: 'rgba(229,225,217,0.5)' }}>
            Reset
          </button>
        )}
      </div>
    </div>
  )
}

// ── Gratitude Journal ─────────────────────────────────────────────────────────
interface GratitudeEntry { date: string; items: string[] }

function GratitudeJournal() {
  const [items, setItems] = useState(['', '', ''])
  const [saved, setSaved] = useState(false)
  const [entries, setEntries] = useState<GratitudeEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem('mindwell-gratitude') ?? localStorage.getItem('mindcare-gratitude') ?? '[]') } catch { return [] }
  })

  function handleSave() {
    const filled = items.filter((i) => i.trim())
    if (!filled.length) return
    const entry: GratitudeEntry = { date: new Date().toLocaleDateString('en-IN'), items: filled }
    const updated = [entry, ...entries].slice(0, 5)
    setEntries(updated)
    localStorage.setItem('mindwell-gratitude', JSON.stringify(updated))
    setSaved(true)
    setTimeout(() => { setSaved(false); setItems(['', '', '']) }, 1800)
  }

  const placeholders = ['Morning chai', 'A message from a friend', 'A quiet moment']

  return (
    <div>
      <p className="text-muted text-sm mb-5 leading-relaxed">Three things you're grateful for today — small ones count most 🙏</p>
      <div className="space-y-3 mb-5">
        {items.map((val, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #56748f, #8B73C0)' }}>{i + 1}</div>
            <input
              value={val}
              onChange={(e) => { const n = [...items]; n[i] = e.target.value; setItems(n) }}
              placeholder={placeholders[i]}
              className="input-field flex-1"
            />
          </div>
        ))}
      </div>
      <button
        onClick={handleSave}
        disabled={saved || items.every((i) => !i.trim())}
        className="w-full rounded-2xl py-3.5 text-sm font-semibold transition-all duration-300 disabled:opacity-40"
        style={saved
          ? { background: 'rgba(86,116,143,0.1)', color: '#56748f', border: '1.5px solid rgba(86,116,143,0.2)' }
          : { background: 'linear-gradient(135deg, #56748f, #6b86a3)', color: 'white', boxShadow: '0 4px 14px rgba(86,116,143,0.28)' }}>
        {saved ? '✓ Saved — beautiful' : 'Save today\'s gratitude'}
      </button>
      {entries.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Previous entries</p>
          <div className="space-y-2.5">
            {entries.map((e, i) => (
              <div key={i} className="rounded-2xl px-4 py-3.5"
                style={{ background: 'rgba(239,235,226,0.5)', border: '1px solid rgba(229,225,217,0.6)' }}>
                <p className="text-xs text-muted mb-2 font-medium">{e.date}</p>
                {e.items.map((item, j) => (
                  <p key={j} className="text-sm text-warmtext flex items-start gap-2">
                    <span className="text-sage mt-0.5">✦</span>{item}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const CARDS = [
  {
    id: 'breathing', title: 'Breathing', subtitle: '4-7-8 technique',
    grad: 'linear-gradient(135deg, #56748f 0%, #8aa3bd 100%)',
    glow: 'rgba(86,116,143,0.25)',
    component: BreathingExercise,
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" fill="rgba(255,255,255,0.2)" />
        <circle cx="16" cy="16" r="7"  fill="rgba(255,255,255,0.3)" />
        <circle cx="16" cy="16" r="3"  fill="rgba(255,255,255,0.6)" />
        <path d="M16 4 v3 M16 25 v3 M4 16 h3 M25 16 h3" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'cbt', title: 'Thought Record', subtitle: 'CBT exercise',
    grad: 'linear-gradient(135deg, #8B73C0 0%, #B99FD8 100%)',
    glow: 'rgba(139,115,192,0.25)',
    component: CBTRecord,
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M8 10 h16 M8 15 h12 M8 20 h8" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
        <circle cx="24" cy="22" r="5" fill="rgba(255,255,255,0.3)" />
        <path d="M22 22 l1.5 1.5 L26 20" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'mindfulness', title: 'Grounding Timer', subtitle: '5-min mindfulness',
    grad: 'linear-gradient(135deg, #E8A030 0%, #F5C870 100%)',
    glow: 'rgba(232,160,48,0.25)',
    component: MindfulnessTimer,
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" stroke="white" strokeWidth="2.5" strokeOpacity="0.9" fill="none" />
        <path d="M16 8 v8 l5 3" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'gratitude', title: 'Gratitude', subtitle: 'Daily journal',
    grad: 'linear-gradient(135deg, #C4746B 0%, #E0988E 100%)',
    glow: 'rgba(196,116,107,0.25)',
    component: GratitudeJournal,
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M16 26 C16 26 5 19 5 12 C5 8.13 8.13 5 12 5 C13.94 5 15.69 5.8 17 7.1 C18.31 5.8 20.06 5 22 5 C25.87 5 29 8.13 29 12 C29 19 16 26 16 26Z" fill="rgba(255,255,255,0.4)" stroke="white" strokeWidth="1.5" />
      </svg>
    ),
  },
]

export default function TechniquesPage() {
  const [active, setActive] = useState<string | null>(null)
  const activeCard = CARDS.find((c) => c.id === active)

  if (active && activeCard) {
    const Component = activeCard.component
    return (
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-md mx-auto w-full animate-scale-in">
        <button onClick={() => setActive(null)}
          className="flex items-center gap-1.5 text-muted text-sm mb-6 hover:text-warmtext transition-colors font-medium">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <div className="flex items-center gap-4 mb-7">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: activeCard.grad, boxShadow: `0 6px 20px ${activeCard.glow}` }}>
            {activeCard.icon}
          </div>
          <div>
            <h2 className="font-display font-semibold text-warmtext text-lg">{activeCard.title}</h2>
            <p className="text-sm text-muted">{activeCard.subtitle}</p>
          </div>
        </div>
        <div className="glass rounded-3xl p-6 shadow-card">
          <Component />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 max-w-xl mx-auto w-full">
      <h2 className="font-display text-xl font-semibold text-warmtext mb-1 animate-slide-up">Calm Toolkit</h2>
      <p className="text-muted text-sm mb-5 animate-slide-up-d1">Science-backed tools for difficult moments</p>
      <div className="grid grid-cols-2 gap-3">
        {CARDS.map((card, i) => (
          <button
            key={card.id}
            onClick={() => setActive(card.id)}
            className="technique-card rounded-3xl p-5 text-left shadow-card"
            style={{
              background: card.grad,
              boxShadow: `0 8px 24px ${card.glow}`,
              animationDelay: `${i * 60}ms`,
            }}>
            <div className="mb-4">{card.icon}</div>
            <p className="font-semibold text-white text-sm">{card.title}</p>
            <p className="text-white/70 text-xs mt-0.5">{card.subtitle}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
