import type { VoiceState } from '../../hooks/useSpeech'

interface Props {
  state: VoiceState
  onPress: () => void
  disabled?: boolean
}

export default function VoiceButton({ state, onPress, disabled }: Props) {
  const base = 'relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0'

  if (state === 'listening') {
    return (
      <button onClick={onPress} className={`${base} animate-pulse-ring`}
        style={{ background: 'linear-gradient(135deg, #C4746B, #E0988E)', boxShadow: '0 4px 12px rgba(196,116,107,0.35)' }}
        title="Stop listening">
        <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path stroke="white" strokeWidth="2" fill="none" d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" strokeLinecap="round" />
        </svg>
      </button>
    )
  }
  if (state === 'processing') {
    return (
      <button disabled className={base} style={{ background: 'rgba(232,160,48,0.15)', color: '#E8A030' }}>
        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </button>
    )
  }
  if (state === 'speaking') {
    return (
      <button onClick={onPress} className={base}
        style={{ background: 'linear-gradient(135deg, #56748f, #6b86a3)', boxShadow: '0 4px 12px rgba(86,116,143,0.3)' }}
        title="Stop speaking">
        <div className="waveform">
          {[1, 2, 3, 4, 5].map((i) => <span key={i} />)}
        </div>
      </button>
    )
  }
  return (
    <button onClick={onPress} disabled={disabled} className={`${base} disabled:opacity-40`}
      style={{ background: 'rgba(239,235,226,0.7)', color: '#7A7470' }}
      title="Voice input">
      <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="2">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
