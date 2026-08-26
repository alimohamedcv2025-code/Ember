import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, MessageSquare, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { IncidentStatusBadge, SeverityBadge, Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import { useMockFetch } from '@/hooks/useMockFetch'
import { useNow } from '@/hooks/useNow'
import { memberById } from '@/lib/mock-data'
import { INCIDENT_STATUSES, SEVERITY_META, SEVERITY_ORDER } from '@/lib/status'
import { formatDuration, timeAgo } from '@/lib/utils'
import type { Incident, IncidentStatus, Severity } from '@/types'

type SortKey = 'newest' | 'oldest' | 'severity'

const SORT_LABELS: Record<SortKey, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  severity: 'By severity',
}

export default function IncidentsPage() {
  const { incidents } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const now = useNow(30_000)

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | IncidentStatus>('all')
  const [severity, setSeverity] = useState<'all' | Severity>('all')
  const [sort, setSort] = useState<SortKey>('newest')

  const ready = useMockFetch(() => true, [], 450)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = incidents.filter((i) => {
      if (status !== 'all' && i.status !== status) return false
      if (severity !== 'all' && i.severity !== severity) return false
      if (
        q &&
        !i.title.toLowerCase().includes(q) &&
        !i.ref.toLowerCase().includes(q) &&
        !i.serviceIds.some((s) => s.includes(q))
      )
        return false
      return true
    })
    return list.sort((a, b) => {
      if (sort === 'severity') {
        return (
          SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
        )
      }
      const diff =
        new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()
      return sort === 'oldest' ? diff : -diff
    })
  }, [incidents, query, status, severity, sort])

  const hasFilters = Boolean(query) || status !== 'all' || severity !== 'all'
  const clearFilters = () => {
    setQuery('')
    setStatus('all')
    setSeverity('all')
  }

  const durationOf = (inc: Incident): number =>
    new Date(inc.resolvedAt ?? now.getTime()).getTime() - new Date(inc.startedAt).getTime()

  const activeCount = incidents.filter((i) => i.status !== 'resolved').length

  return (
    <div>
      <PageHeader
        title="Incidents"
        description={`${activeCount} active · ${incidents.length} total in the last 90 days`}
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast({ title: 'Report exported', description: 'incident-report-q3.csv is downloading.', variant: 'success' })}
          >
            <Download className="size-3.5" aria-hidden />
            Export
          </Button>
        }
      />

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <Input
            placeholder="Search by title, ref or service…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={Search}
            className="sm:max-w-xs"
            rightSlot={
              query ? (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded p-0.5 text-fg-faint hover:text-fg"
                >
                  <X className="size-3.5" />
                </button>
              ) : undefined
            }
          />
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              options={[
                { value: 'all', label: 'All statuses' },
                ...INCIDENT_STATUSES.map((s) => ({ value: s, label: cap(s) })),
              ]}
              className="w-full sm:w-36"
            />
            <Select
              aria-label="Filter by severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as typeof severity)}
              options={[
                { value: 'all', label: 'All severities' },
                ...(Object.keys(SEVERITY_META) as Severity[]).map((s) => ({
                  value: s,
                  label: SEVERITY_META[s].label,
                })),
              ]}
              className="w-full sm:w-40"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <span className="tnum text-xs text-fg-faint lg:mr-auto">
            Showing {filtered.length} of {incidents.length}
          </span>
          <DropdownMenu
            ariaLabel="Sort incidents"
            align="end"
            triggerClassName={buttonClasses('secondary', 'sm')}
            trigger={
              <>
                <SlidersHorizontal className="size-3.5" aria-hidden />
                <span className="hidden sm:inline">{SORT_LABELS[sort]}</span>
                <span className="sm:hidden">Sort</span>
              </>
            }
            items={(Object.keys(SORT_LABELS) as SortKey[]).map((k) => ({
              id: k,
              label: SORT_LABELS[k],
              onSelect: () => setSort(k),
            }))}
          />
        </div>
      </div>

      {/* Content */}
      {!ready ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-[52px]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No incidents match these filters"
          description="Try a different search term, or clear the filters to see everything from the last 90 days."
          action={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-surface shadow-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-2/50 text-left text-[11px] font-semibold tracking-wider text-fg-faint uppercase">
                  <th scope="col" className="px-4 py-2.5">Ref</th>
                  <th scope="col" className="px-4 py-2.5">Incident</th>
                  <th scope="col" className="px-4 py-2.5">Severity</th>
                  <th scope="col" className="px-4 py-2.5">Status</th>
                  <th scope="col" className="hidden px-4 py-2.5 xl:table-cell">Commander</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Started</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((inc) => {
                  const commander = memberById(inc.commanderId)
                  return (
                    <tr
                      key={inc.id}
                      onClick={() => navigate(`/app/incidents/${inc.id}`)}
                      className="cursor-pointer transition-colors hover:bg-surface-2/50"
                    >
                      <td className="tnum px-4 py-3 font-mono text-xs text-fg-muted">{inc.ref}</td>
                      <td className="max-w-[320px] px-4 py-3">
                        <p className="truncate font-medium text-fg">{inc.title}</p>
                        <div className="mt-1 flex gap-1">
                          {inc.serviceIds.slice(0, 2).map((sid) => (
                            <Badge key={sid} className="text-[10px]">
                              {sid.replace(/-/g, ' ')}
                            </Badge>
                          ))}
                          {inc.serviceIds.length > 2 && (
                            <Badge className="text-[10px]">+{inc.serviceIds.length - 2}</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3"><SeverityBadge severity={inc.severity} /></td>
                      <td className="px-4 py-3"><IncidentStatusBadge status={inc.status} /></td>
                      <td className="hidden px-4 py-3 xl:table-cell">
                        <span className="flex items-center gap-2">
                          <Avatar name={commander.name} hue={commander.hue} size="xs" />
                          <span className="whitespace-nowrap text-[13px] text-fg-muted">{commander.name}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap text-[13px] text-fg-muted">
                        {timeAgo(inc.startedAt, now.getTime())}
                      </td>
                      <td className="tnum px-4 py-3 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg">
                          {formatDuration(durationOf(inc))}
                          <span className="flex items-center gap-0.5 text-[11px] font-normal text-fg-faint">
                            <MessageSquare className="size-3" aria-hidden />
                            {inc.updatesCount}
                          </span>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-2 md:hidden">
            {filtered.map((inc) => {
              const commander = memberById(inc.commanderId)
              return (
                <li key={inc.id}>
                  <button
                    onClick={() => navigate(`/app/incidents/${inc.id}`)}
                    className="w-full rounded-xl border border-border bg-surface p-4 text-left shadow-card transition-all active:bg-surface-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="tnum font-mono text-xs text-fg-muted">{inc.ref}</span>
                      <IncidentStatusBadge status={inc.status} />
                    </div>
                    <p className="mt-1.5 text-sm leading-snug font-medium text-fg">{inc.title}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <SeverityBadge severity={inc.severity} compact />
                      <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                        <Avatar name={commander.name} hue={commander.hue} size="xs" />
                        {commander.name.split(' ')[0]}
                      </span>
                      <span className="ml-auto tnum text-xs text-fg-faint">
                        {formatDuration(durationOf(inc))} · {timeAgo(inc.startedAt, now.getTime())}
                      </span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
