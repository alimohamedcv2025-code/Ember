import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Flame,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Server,
  Settings,
  Sun,
  TrendingUp,
  CalendarDays,
  CornerDownLeft,
  Copy,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useData } from '@/context/DataContext'
import { useTheme } from '@/context/ThemeContext'
import { useToast } from '@/context/ToastContext'
import { Kbd } from '@/components/ui/Kbd'

interface Command {
  id: string
  group: string
  label: string
  hint?: string
  icon: LucideIcon
  run: () => void
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { incidents, setCreateOpen } = useData()
  const { resolved, setMode } = useTheme()
  const { toast } = useToast()

  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setIndex(0)
    }
  }, [open])

  const commands = useMemo<Command[]>(() => {
    const nav = [
      { id: 'nav-overview', label: 'Overview', icon: LayoutDashboard, to: '/app' },
      { id: 'nav-incidents', label: 'Incidents', icon: Flame, to: '/app/incidents' },
      { id: 'nav-services', label: 'Services', icon: Server, to: '/app/services' },
      { id: 'nav-analytics', label: 'Analytics', icon: TrendingUp, to: '/app/analytics' },
      { id: 'nav-oncall', label: 'On-call schedule', icon: CalendarDays, to: '/app/on-call' },
      { id: 'nav-settings', label: 'Settings', icon: Settings, to: '/app/settings/profile' },
    ].map((n) => ({
      id: n.id,
      group: 'Navigate',
      label: n.label,
      icon: n.icon,
      run: () => navigate(n.to),
    }))

    const actions: Command[] = [
      {
        id: 'act-new',
        group: 'Actions',
        label: 'Open new incident',
        icon: Plus,
        run: () => setCreateOpen(true),
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        icon: resolved === 'dark' ? Sun : Moon,
        run: () => setMode(resolved === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'act-copy-status',
        group: 'Actions',
        label: 'Copy public status page URL',
        icon: Copy,
        run: () => {
          void navigator.clipboard?.writeText('https://status.northbeam.dev').catch(() => {})
          toast({ title: 'Status page URL copied', variant: 'success' })
        },
      },
    ]

    const incidentCmds: Command[] = incidents.slice(0, 24).map((i) => ({
      id: `inc-${i.id}`,
      group: 'Incidents',
      label: i.title,
      hint: i.ref,
      icon: Flame,
      run: () => navigate(`/app/incidents/${i.id}`),
    }))

    return [...actions, ...nav, ...incidentCmds]
  }, [incidents, navigate, resolved, setCreateOpen, setMode, toast])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.hint ?? '').toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    )
  }, [commands, query])

  useEffect(() => setIndex(0), [query])

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [index])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      filtered[index]?.run()
      onClose()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  let lastGroup = ''

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Command palette">
          <motion.div
            className="absolute inset-0 bg-stone-950/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            className="relative mx-auto w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-lift"
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="size-4 shrink-0 text-fg-faint" aria-hidden />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search incidents, jump to a page, run an action…"
                aria-label="Search commands"
                className="h-12 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-faint"
              />
              <Kbd>esc</Kbd>
            </div>

            <div ref={listRef} className="max-h-[46vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-10 text-center text-sm text-fg-muted">
                  No matches for “{query}”
                </p>
              ) : (
                filtered.map((cmd, i) => {
                  const showGroup = cmd.group !== lastGroup
                  lastGroup = cmd.group
                  return (
                    <div key={cmd.id}>
                      {showGroup && (
                        <p className="px-2 pt-2.5 pb-1 text-[10px] font-semibold tracking-widest text-fg-faint uppercase">
                          {cmd.group}
                        </p>
                      )}
                      <button
                        data-index={i}
                        onClick={() => {
                          cmd.run()
                          onClose()
                        }}
                        onMouseEnter={() => setIndex(i)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors',
                          i === index ? 'bg-surface-2 text-fg' : 'text-fg-muted',
                        )}
                      >
                        <cmd.icon
                          className={cn('size-4 shrink-0', i === index ? 'text-brand-500' : 'text-fg-faint')}
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1 truncate font-medium">{cmd.label}</span>
                        {cmd.hint && (
                          <span className="tnum shrink-0 rounded-md bg-surface-2 px-1.5 py-px text-[11px] font-medium text-fg-muted">
                            {cmd.hint}
                          </span>
                        )}
                        {i === index && <CornerDownLeft className="size-3.5 shrink-0 text-fg-faint" aria-hidden />}
                      </button>
                    </div>
                  )
                })
              )}
            </div>

            <footer className="hidden items-center gap-4 border-t border-border px-4 py-2 text-[11px] text-fg-faint sm:flex">
              <Hint keys={['↑', '↓']} label="navigate" />
              <Hint keys={['↵']} label="select" />
              <Hint keys={['esc']} label="close" />
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function Hint({ keys, label }: { keys: string[]; label: string }): ReactNode {
  return (
    <span className="flex items-center gap-1">
      {keys.map((k) => (
        <Kbd key={k}>{k}</Kbd>
      ))}
      {label}
    </span>
  )
}
