interface Props {
  role: 'user' | 'assistant'
  content: string
  emergency?: boolean
}

export default function MessageBubble({ role, content, emergency }: Props) {
  if (emergency) {
    return (
      <div className="flex justify-start animate-fade-in mb-1">
        <div className="max-w-xs md:max-w-md rounded-3xl rounded-bl-lg px-5 py-4 text-sm leading-relaxed"
          style={{ background: 'linear-gradient(135deg, #FFF0EF 0%, #FEE8E8 100%)', border: '1.5px solid rgba(196,116,107,0.3)', boxShadow: '0 4px 16px rgba(196,116,107,0.15)' }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">🆘</span>
            <span className="text-xs font-semibold text-danger uppercase tracking-wide">Support Resources</span>
          </div>
          <p className="text-warmtext whitespace-pre-line">{content}</p>
        </div>
      </div>
    )
  }

  if (role === 'user') {
    return (
      <div className="flex justify-end animate-fade-in mb-1">
        <div className="max-w-xs md:max-w-md rounded-3xl rounded-br-lg px-5 py-3.5 text-sm leading-relaxed text-white bubble-user">
          {content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-start items-end gap-2.5 animate-fade-in mb-1">
      {/* AI avatar */}
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center relative"
        style={{ background: 'linear-gradient(135deg, #56748f 0%, #8B73C0 100%)', boxShadow: '0 2px 8px rgba(86,116,143,0.25)' }}>
        <svg width="14" height="14" viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.9)" transform="rotate(-12 16 16)" />
          <ellipse cx="16" cy="10" rx="5" ry="8" fill="rgba(255,255,255,0.7)" transform="rotate(12 16 16)" />
          <circle cx="16" cy="22" r="3" fill="rgba(255,255,255,0.8)" />
        </svg>
      </div>
      <div className="max-w-xs md:max-w-md rounded-3xl rounded-bl-lg px-5 py-3.5 text-sm leading-relaxed text-warmtext bubble-ai">
        {content}
      </div>
    </div>
  )
}
