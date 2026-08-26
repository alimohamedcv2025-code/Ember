import { NavLink, Outlet } from 'react-router-dom'
import { BellRing, Building2, Palette, Plug, Shield, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { to: '/app/settings/profile', label: 'Profile', icon: UserRound },
  { to: '/app/settings/account', label: 'Workspace', icon: Building2 },
  { to: '/app/settings/notifications', label: 'Notifications', icon: BellRing },
  { to: '/app/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/app/settings/security', label: 'Security', icon: Shield },
  { to: '/app/settings/integrations', label: 'Integrations', icon: Plug },
]

export default function SettingsLayout() {
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-fg">Settings</h1>
        <p className="mt-1 text-sm text-fg-muted">Manage your profile, workspace and how Ember behaves.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Mobile pill nav */}
        <nav aria-label="Settings sections" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:hidden">
          {SECTIONS.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-400'
                    : 'border-border bg-surface text-fg-muted hover:text-fg',
                )
              }
            >
              <s.icon className="size-3.5" aria-hidden />
              {s.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop rail */}
        <nav aria-label="Settings sections" className="hidden lg:block">
          <ul className="sticky top-20 space-y-0.5 border-r border-border pr-4">
            {SECTIONS.map((s) => (
              <li key={s.to}>
                <NavLink
                  to={s.to}
                  className={({ isActive }) =>
                    cn(
                      '-mr-5 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-surface-2 font-medium text-fg'
                        : 'text-fg-muted hover:bg-surface-2/60 hover:text-fg',
                    )
                  }
                >
                  <s.icon className="size-4 text-fg-faint" aria-hidden />
                  {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-xl pb-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
