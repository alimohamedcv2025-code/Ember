import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BellOff, Mail, MessageSquare, RefreshCw, UserPlus, X } from 'lucide-react'
import { cn, timeAgo } from '@/lib/utils'
import { useData } from '@/context/DataContext'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useNow } from '@/hooks/useNow'

const KIND_ICON = {
  assigned: { icon: UserPlus, cls: 'bg-warning-50 text-warning-700 dark:bg-warning-500/12 dark:text-warning-400' },
  mention: { icon: MessageSquare, cls: 'bg-info-50 text-info-700 dark:bg-info-500/12 dark:text-info-400' },
  status: { icon: RefreshCw, cls: 'bg-violet-50 text-violet-600 dark:bg-violet-500/12 dark:text-violet-400' },
  digest: { icon: Mail, cls: 'bg-surface-2 text-fg-muted' },
} as const

export function NotificationsPopover() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useData()
  const [open, setOpen] = useState<boolean>(false)
  const ref = useRef<HTMLDivElement>(null)
  const now = useNow(30_000)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="iconSm"
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className="relative"
      >
        <BellIcon unread={unreadCount > 0} />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full z-50 mt-2 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-surface shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-semibold text-fg">Notifications</p>
              <button
                onClick={markAllNotificationsRead}
                disabled={unreadCount === 0}
                className="text-xs font-medium text-brand-600 transition-colors hover:text-brand-700 disabled:pointer-events-none disabled:text-fg-faint dark:text-brand-400"
              >
                Mark all read
              </button>
            </div>

            {notifications.length === 0 ? (
              <EmptyState
                icon={BellOff}
                title="You're all caught up"
                description="New assignments, mentions and status changes will land here."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <ul className="max-h-[380px] divide-y divide-border overflow-y-auto">
                {notifications.map((n) => {
                  const meta = KIND_ICON[n.kind]
                  const Icon = meta.icon
                  return (
                    <li key={n.id}>
                      <button
                        onClick={() => markNotificationRead(n.id)}
                        className={cn(
                          'flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-surface-2/70',
                          !n.read && 'bg-brand-500/[0.04]',
                        )}
                        title={n.read ? undefined : 'Mark as read'}
                      >
                        <span className={cn('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg', meta.cls)}>
                          <Icon className="size-3.5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className={cn('truncate text-[13px]', n.read ? 'font-medium text-fg-muted' : 'font-semibold text-fg')}>
                              {n.title}
                            </span>
                            {!n.read && <span className="size-1.5 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-fg-muted">
                            {n.body}
                          </span>
                          <span className="mt-1 block text-[10px] text-fg-faint">{timeAgo(n.at, now.getTime())}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function BellIcon({ unread }: { unread: boolean }): ReactNode {
  return (
    <span className="relative inline-flex">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unread && (
        <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full border-2 border-surface bg-brand-500" />
        </span>
      )}
    </span>
  )
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-md p-1 text-fg-faint transition-colors hover:bg-surface-2 hover:text-fg"
      aria-label="Close"
    >
      <X className="size-4" />
    </button>
  )
}
