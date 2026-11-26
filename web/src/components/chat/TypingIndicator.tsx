export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5 animate-fade-in mb-1">
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #2D7066 0%, #8B73C0 100%)', boxShadow: '0 2px 8px rgba(45,112,102,0.25)' }}>
        <svg width="14" height="14" viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.9)" transform="rotate(-12 16 16)" />
          <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.7)" transform="rotate(12 16 16)" />
          <circle cx="16" cy="22" r="3" fill="rgba(255,255,255,0.8)" />
        </svg>
      </div>
      <div className="rounded-3xl rounded-bl-lg px-5 py-3.5 bubble-ai">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full animate-bounce-dot"
              style={{ background: 'linear-gradient(135deg, #2D7066, #8B73C0)', animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
