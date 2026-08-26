import { useNavigate } from 'react-router-dom'
import { LogOut, Moon, Settings, Sun, UserRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import type { ReactNode } from 'react'

export function UserMenu() {
  const { user, logout } = useAuth()
  const { resolved, setMode } = useTheme()
  const navigate = useNavigate()

  if (!user) return null

  const header: ReactNode = (
    <div className="flex items-center gap-2.5 border-b border-border px-2.5 py-2.5">
      <Avatar name={user.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-fg">{user.name}</p>
        <p className="truncate text-[11px] text-fg-muted">{user.email}</p>
      </div>
    </div>
  )

  return (
    <DropdownMenu
      ariaLabel="Account menu"
      align="end"
      header={header}
      triggerClassName="rounded-full outline-offset-2"
      trigger={<Avatar name={user.name} size="sm" className="cursor-pointer transition-transform hover:scale-[1.04]" />}
      items={[
        {
          id: 'profile',
          label: 'Profile',
          icon: UserRound,
          onSelect: () => navigate('/app/settings/profile'),
        },
        {
          id: 'settings',
          label: 'Workspace settings',
          icon: Settings,
          onSelect: () => navigate('/app/settings/account'),
        },
        { id: 'sep1', label: '' },
        {
          id: 'theme',
          label: resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
          icon: resolved === 'dark' ? Sun : Moon,
          onSelect: () => setMode(resolved === 'dark' ? 'light' : 'dark'),
        },
        { id: 'sep2', label: '' },
        {
          id: 'logout',
          label: 'Sign out',
          icon: LogOut,
          danger: true,
          onSelect: logout,
        },
      ]}
    />
  )
}
