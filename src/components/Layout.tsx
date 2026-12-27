import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  CheckSquare,
  Heart,
  Timer,
  Users,
  Target,
  FolderKanban,
  Wallet,
  Settings,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '../lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/habits', label: 'Habits', icon: CheckSquare },
  { to: '/health', label: 'Health', icon: Heart },
  { to: '/focus', label: 'Focus', icon: Timer },
  { to: '/family', label: 'Family', icon: Users },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/finances', label: 'Finances', icon: Wallet },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-dvh flex bg-[var(--color-bg)]">
      <aside className="hidden md:flex md:w-56 lg:w-60 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
        <div className="px-5 py-5 border-b border-[var(--color-border)]">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--color-accent)]">
            Life OS
          </h1>
          <p className="text-xs text-[var(--color-text-subtle)] mt-0.5">Command center</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]'
                )
              }
            >
              <item.icon size={18} strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <h1 className="text-base font-semibold text-[var(--color-accent)]">Life OS</h1>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
            <div className="absolute top-14 left-0 right-0 bg-[var(--color-surface)] border-b border-[var(--color-border)] shadow-lg max-h-[70vh] overflow-y-auto">
              <nav className="px-3 py-3 space-y-0.5">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                        isActive
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'text-[var(--color-text-muted)]'
                      )
                    }
                  >
                    <item.icon size={18} strokeWidth={1.75} />
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 py-5 md:px-6 md:py-6 pb-24 md:pb-6">
            <Outlet />
          </div>
        </main>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around h-16 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
          {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[5]].map((item) => {
            const active = item.end
              ? location.pathname === '/' || location.pathname === ''
              : location.pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium',
                  active ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-subtle)]'
                )}
              >
                <item.icon size={20} strokeWidth={active ? 2 : 1.5} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
