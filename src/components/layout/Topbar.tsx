import { Plus, Search, Menu } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { NotificationsPopover } from './NotificationsPopover'
import { UserMenu } from './UserMenu'
import { useData } from '@/context/DataContext'

interface TopbarProps {
  onOpenMobileNav: () => void
  onOpenPalette: () => void
}

export function Topbar({ onOpenMobileNav, onOpenPalette }: TopbarProps) {
  const { setCreateOpen } = useData()

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-bg/85 px-4 backdrop-blur-md sm:px-6">
      <Button
        variant="ghost"
        size="iconSm"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className="lg:hidden"
      >
        <Menu className="size-4.5" aria-hidden />
      </Button>

      <button
        onClick={onOpenPalette}
        className="hidden h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-fg-faint shadow-card transition-colors hover:border-border-strong hover:text-fg-muted md:flex lg:w-72"
        aria-label="Search (Command palette)"
      >
        <Search className="size-3.5 shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">Search incidents, services…</span>
        <Kbd>⌘K</Kbd>
      </button>

      <Button
        variant="ghost"
        size="iconSm"
        onClick={onOpenPalette}
        aria-label="Search"
        className="ml-auto md:hidden"
      >
        <Search className="size-4.5" aria-hidden />
      </Button>

      <div className="flex items-center gap-1.5 md:ml-auto">
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" aria-hidden />
          <span className="hidden min-[420px]:inline">New incident</span>
        </Button>
        <NotificationsPopover />
        <UserMenu />
      </div>
    </header>
  )
}
