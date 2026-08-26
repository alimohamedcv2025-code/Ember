import { NavLink, Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Flame,
  Server,
  TrendingUp,
  CalendarDays,
  Settings,
  PanelLeft,
  ChevronsUpDown,
  Building2,
  X,
  LifeBuoy,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/ui/Logo'
import { Tooltip } from '@/components/ui/Tooltip'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import type { ShellChrome } from '@/components/layout/AppShellFrame'

interface NavItemDef {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const MONITOR_NAV: NavItemDef[] = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/incidents', label: 'Incidents', icon: Flame },
  { to: '/app/services', label: 'Services', icon: Server },
  { to: '/app/analytics', label: 'Analytics', icon: TrendingUp },
]

const RESPOND_NAV: NavItemDef[] = [
  { to: '/app/on-call', label: 'On-call', icon: CalendarDays },
]

const WORKSPACES = ['Northbeam Systems', 'Acme Robotics']

function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const { workspaceName, setWorkspaceName } = useData()
  const { toast } = useToast()

  const trigger = (
    <span
      className={cn(
        'flex w-full items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1.5 text-left shadow-card transition-colors hover:border-border-strong',
        collapsed && 'justify-center px-0',
      )}
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-500/12 text-brand-600 dark:text-brand-400">
        <Building2 className="size-3.5" aria-hidden />
      </span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-fg">{workspaceName}</span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-fg-faint" aria-hidden />
        </>
      )}
    </span>
  )

  return (
    <DropdownMenu
      align="start"
      ariaLabel="Switch workspace"
      trigger={trigger}
      triggerClassName={cn('w-full', collapsed ? 'px-0' : 'px-0')}
      items={[
        ...WORKSPACES.map((w) => ({
          id: w,
          label: w === workspaceName ? `${w} · current` : w,
          onSelect: () => {
            setWorkspaceName(w)
            toast({ title: `Switched to ${w}`, variant: 'info' })
          },
        })),
        { id: 'sep', label: '' },
        {
          id: 'invite',
          label: 'Invite teammates',
          onSelect: () => toast({ title: 'Invite link copied to clipboard', variant: 'success' }),
        },
      ]}
    />
  )
}

export function Sidebar({
  chrome,
  onCloseMobile,
}: {
  chrome?: Pick<ShellChrome, 'collapsed' | 'setCollapsed'>
  onCloseMobile?: () => void
}) {
  const { activeIncidents } = useData()
  const collapsed = chrome?.collapsed ?? false

  const content = (isCollapsed: boolean) => (
    <>
      <div className={cn('flex items-center gap-1 px-3 pt-4 pb-2', isCollapsed && 'flex-col px-0')}>
        <Link to="/app" className={cn('rounded-md', isCollapsed && 'mx-auto')} aria-label="Ember home">
          <Logo />
        </Link>
        {chrome && (
          <button
            onClick={() => chrome.setCollapsed((c) => !c)}
            className="ml-auto hidden rounded-md p-1.5 text-fg-faint transition-colors hover:bg-surface-2 hover:text-fg lg:block"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <PanelLeft className="size-4" aria-hidden />
          </button>
        )}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="ml-auto rounded-md p-1.5 text-fg-faint transition-colors hover:bg-surface-2 hover:text-fg lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className={cn('px-3 pt-2 pb-3', isCollapsed && 'px-2')}>
        {isCollapsed ? (
          <Tooltip label="Switch workspace" side="right">
            <WorkspaceSwitcher collapsed />
          </Tooltip>
        ) : (
          <WorkspaceSwitcher collapsed={false} />
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Primary">
        <NavSection
          label="Monitor"
          items={MONITOR_NAV}
          collapsed={isCollapsed}
          badgeFor={(item) =>
            item.to === '/app/incidents' && activeIncidents.length > 0 ? activeIncidents.length : undefined
          }
        />
        <NavSection label="Respond" items={RESPOND_NAV} collapsed={isCollapsed} />
      </nav>

      {!isCollapsed && (
        <div className="mx-3 mb-3 rounded-xl border border-border bg-surface-2/60 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-fg">
            <LifeBuoy className="size-3.5 text-brand-500" aria-hidden />
            Trial · 9 days left
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
            Unlimited monitors, SSO and audit logs.
          </p>
          <NavLink
            to="/app/settings/account"
            className="mt-2.5 flex h-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Upgrade plan
          </NavLink>
        </div>
      )}

      <div className={cn('border-t border-border p-3', isCollapsed && 'px-2')}>
        {isCollapsed ? (
          <Tooltip label="Settings" side="right">
            <NavItem to="/app/settings/profile" label="Settings" icon={Settings} collapsed />
          </Tooltip>
        ) : (
          <NavItem to="/app/settings/profile" label="Settings" icon={Settings} collapsed={false} />
        )}
      </div>
    </>
  )

  if (!chrome) {
    // Mobile drawer instance
    return (
      <aside className="flex h-full w-64 flex-col border-r border-border bg-surface">{content(false)}</aside>
    )
  }
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-surface transition-[width] duration-200 ease-out lg:flex',
        collapsed ? 'w-[68px]' : 'w-60',
      )}
    >
      {content(collapsed)}
    </aside>
  )
}

function NavSection({
  label,
  items,
  collapsed,
  badgeFor,
}: {
  label: string
  items: NavItemDef[]
  collapsed: boolean
  badgeFor?: (item: NavItemDef) => number | undefined
}) {
  return (
    <div>
      {!collapsed && (
        <p className="mb-1 px-2 text-[10px] font-semibold tracking-widest text-fg-faint uppercase">
          {label}
        </p>
      )}
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.to}>
            {collapsed ? (
              <Tooltip label={item.label} side="right">
                <NavItem {...item} collapsed badge={badgeFor?.(item)} />
              </Tooltip>
            ) : (
              <NavItem {...item} collapsed={false} badge={badgeFor?.(item)} />
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function NavItem({
  to,
  label,
  icon: Icon,
  end,
  collapsed,
  badge,
}: NavItemDef & { collapsed: boolean; badge?: number }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
          collapsed && 'justify-center px-0 py-2',
          isActive
            ? 'bg-surface-2 font-medium text-fg'
            : 'text-fg-muted hover:bg-surface-2/60 hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'size-4 shrink-0 transition-colors',
              isActive ? 'text-brand-500' : 'text-fg-faint group-hover:text-fg-muted',
            )}
            aria-hidden
          />
          {!collapsed && <span className="truncate">{label}</span>}
          {!collapsed && typeof badge === 'number' && (
            <span className="tnum ml-auto rounded-md bg-brand-500/12 px-1.5 py-px text-[11px] font-semibold text-brand-700 dark:text-brand-400">
              {badge}
            </span>
          )}
          {collapsed && typeof badge === 'number' && (
            <span className="absolute top-1 right-1.5 size-1.5 rounded-full bg-brand-500" aria-hidden />
          )}
        </>
      )}
    </NavLink>
  )
}
