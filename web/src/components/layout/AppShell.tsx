import { NavLink } from 'react-router-dom'

const navItems = [
  {
    to: '/', label: 'Talk',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
        <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/insights', label: 'Insights',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/techniques', label: 'Calm',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
        <circle cx="12" cy="12" r="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/profile', label: 'You',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'linear-gradient(160deg, #FAF7F2 0%, #EEF6F4 100%)' }}>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0"
        style={{ background: 'rgba(255,254,249,0.88)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRight: '1px solid rgba(229,225,217,0.7)' }}>
        {/* Brand */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #2D7066 0%, #8B73C0 100%)', boxShadow: '0 4px 12px rgba(45,112,102,0.28)' }}>
              <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                <ellipse cx="16" cy="10" rx="5" ry="9" fill="rgba(255,255,255,0.9)" transform="rotate(-15 16 16)" />
                <ellipse cx="16" cy="10" rx="5" ry="9" fill="rgba(255,255,255,0.7)" transform="rotate(15 16 16)" />
                <circle cx="16" cy="22" r="3" fill="rgba(255,255,255,0.8)" />
              </svg>
            </div>
            <div>
              <span className="font-display font-semibold text-warmtext text-base">MindCare</span>
              <p style={{ fontSize: '10px', lineHeight: '1.3' }} className="text-muted">your companion</p>
            </div>
          </div>

          <nav className="space-y-0.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                    isActive ? 'nav-active' : 'text-muted hover:bg-sand/70 hover:text-warmtext'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.icon(isActive)}
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom tagline */}
        <div className="mt-auto px-5 py-5">
          <div className="rounded-2xl px-4 py-3"
            style={{ background: 'linear-gradient(135deg, rgba(45,112,102,0.09) 0%, rgba(139,115,192,0.06) 100%)' }}>
            <p className="text-xs text-sage-dark font-medium leading-relaxed">
              You showed up today. That matters.
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden flex flex-col pb-16 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 flex z-50"
        style={{ background: 'rgba(255,254,249,0.94)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderTop: '1px solid rgba(229,225,217,0.6)' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center pt-2.5 pb-3 gap-0.5 text-xs font-medium transition-all duration-200 ${
                isActive ? 'mobile-nav-active' : 'text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.icon(isActive)}
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
