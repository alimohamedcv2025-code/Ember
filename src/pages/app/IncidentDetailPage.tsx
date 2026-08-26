import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BellOff,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Link2,
  RefreshCw,
  StickyNote,
  TriangleAlert,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/Tabs'
import { IncidentStatusBadge, SeverityBadge } from '@/components/ui/Badge'
import { Avatar, AvatarStack } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import { useNow } from '@/hooks/useNow'
import { memberById } from '@/lib/mock-data'
import {
  INCIDENT_STATUSES,
  INCIDENT_STATUS_META,
  NEXT_STATUS_LABEL,
} from '@/lib/status'
import { cn, formatDateTime, formatDuration, timeAgo } from '@/lib/utils'
import type { ReactNode } from 'react'
import type { TimelineKind } from '@/types'

const KIND_META: Record<TimelineKind, { icon: LucideIcon; cls: string; label: string }> = {
  detection: { icon: Zap, cls: 'bg-danger-50 text-danger-600 dark:bg-danger-500/15 dark:text-danger-400', label: 'Detected' },
  acknowledgement: { icon: BellRing, cls: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400', label: 'Acknowledged' },
  update: { icon: RefreshCw, cls: 'bg-info-50 text-info-600 dark:bg-info-500/15 dark:text-info-400', label: 'Update' },
  note: { icon: StickyNote, cls: 'bg-surface-2 text-fg-muted', label: 'Note' },
  resolution: { icon: CheckCircle2, cls: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400', label: 'Resolved' },
}

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getIncident, getService, incidents, acknowledgeIncident, addIncidentUpdate, setIncidentStatus, resolveIncident } = useData()
  const { toast } = useToast()
  const now = useNow(15_000)

  const incident = id ? getIncident(id) : undefined

  const [subscribed, setSubscribed] = useState(true)
  const [resolveOpen, setResolveOpen] = useState(false)
  const [draftKind, setDraftKind] = useState<'update' | 'note'>('update')
  const [draft, setDraft] = useState('')

  const timeline = useMemo(
    () => (incident ? [...incident.timeline].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()) : []),
    [incident],
  )

  if (!incident) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title={id ? `No incident found for ${id.toUpperCase()}` : 'No incident specified'}
        description="This incident may have been deleted, or the link is incorrect."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('/app/incidents')}>
            Back to incidents
          </Button>
        }
        className="mt-10"
      />
    )
  }

  const commander = memberById(incident.commanderId)
  const isResolved = incident.status === 'resolved'
  const durationMs =
    new Date(incident.resolvedAt ?? now.getTime()).getTime() - new Date(incident.startedAt).getTime()

  const similar = useMemo(() => {
    const first = incident.serviceIds[0]
    if (!first) return []
    return incidents
      .filter((i) => i.id !== incident.id && i.status === 'resolved' && i.serviceIds.includes(first))
      .slice(0, 3)
  }, [incident, incidents])

  const post = () => {
    addIncidentUpdate(incident.id, draft.trim(), draftKind)
    setDraft('')
    toast({ title: draftKind === 'note' ? 'Internal note added' : 'Stakeholder update posted', variant: 'success' })
  }

  return (
    <div>
      {/* Header */}
      <header className="mb-6">
        <button
          onClick={() => navigate('/app/incidents')}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted transition-colors hover:text-fg"
        >
          ← All incidents
        </button>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tnum rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-xs font-medium text-fg-muted">
                {incident.ref}
              </span>
              <SeverityBadge severity={incident.severity} />
              <IncidentStatusBadge status={incident.status} />
            </div>
            <h1 className="mt-2 text-xl leading-snug font-semibold tracking-tight text-fg">{incident.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-muted">
              <span>Started {formatDateTime(incident.startedAt)}</span>
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {isResolved ? 'Resolved in' : 'Active for'}{' '}
                <span className="tnum font-semibold text-fg">{formatDuration(durationMs)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Avatar name={commander.name} hue={commander.hue} size="xs" />
                {commander.name}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={subscribed ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => {
                setSubscribed((s) => !s)
                toast({
                  title: subscribed ? 'Unsubscribed' : 'Subscribed',
                  description: subscribed
                    ? "You won't receive further updates for this incident."
                    : "You'll be notified of every stakeholder update.",
                  variant: 'info',
                })
              }}
            >
              {subscribed ? <BellRing className="size-3.5" aria-hidden /> : <BellOff className="size-3.5" aria-hidden />}
              {subscribed ? 'Subscribed' : 'Subscribe'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href).catch(() => {})
                toast({ title: 'Link copied to clipboard', variant: 'success' })
              }}
              aria-label="Copy incident link"
            >
              <Link2 className="size-3.5" aria-hidden />
            </Button>

            {!isResolved && (
              <>
                {incident.status === 'investigating' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      acknowledgeIncident(incident.id)
                      toast({ title: 'Acknowledged — you are commanding', description: 'Escalation timer stopped.', variant: 'success' })
                    }}
                  >
                    <BellRing className="size-3.5" aria-hidden />
                    Acknowledge
                  </Button>
                )}
                <DropdownMenu
                  ariaLabel="Change status"
                  align="end"
                  triggerClassName={buttonClasses('secondary', 'sm')}
                  trigger={
                    <>
                      <RefreshCw className="size-3.5" aria-hidden />
                      Update status
                    </>
                  }
                  items={INCIDENT_STATUSES.map((s) => ({
                    id: s,
                    label:
                      s === incident.status
                        ? `${INCIDENT_STATUS_META[s].label} · current`
                        : NEXT_STATUS_LABEL[s],
                    icon: s === incident.status ? Check : undefined,
                    onSelect: () => {
                      setIncidentStatus(incident.id, s)
                      toast({ title: `Status set to ${INCIDENT_STATUS_META[s].label}`, variant: 'info' })
                    },
                  }))}
                />
                <Button variant="success" size="sm" onClick={() => setResolveOpen(true)}>
                  <CheckCircle2 className="size-4" aria-hidden />
                  Resolve
                </Button>
              </>
            )}
            {isResolved && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIncidentStatus(incident.id, 'investigating')
                  toast({ title: 'Incident reopened', description: 'Status is back to investigating.', variant: 'warning' })
                }}
              >
                Reopen
              </Button>
            )}
          </div>
        </div>
      </header>

      {isResolved && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-success-500/25 bg-success-50 px-4 py-3 text-sm text-success-700 dark:bg-success-500/8 dark:text-success-400">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          Resolved {timeAgo(incident.resolvedAt!, now.getTime())} · postmortem due within 48 hours.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* Timeline */}
        <Card>
          <CardHeader title="Timeline" description={`${incident.updatesCount} stakeholder updates sent`} />
          <CardContent className="pt-4">
            <ol className="relative space-y-0 before:absolute before:top-1 before:bottom-1 before:left-[15px] before:w-px before:bg-border">
              {timeline.map((ev) => {
                const meta = KIND_META[ev.kind]
                const Icon = meta.icon
                const author = ev.authorId ? memberById(ev.authorId) : undefined
                return (
                  <li key={ev.id} className="relative flex gap-3.5 pb-6 last:pb-0">
                    <span className={cn('z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-surface', meta.cls)}>
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-fg-muted">
                        <span className="font-semibold text-fg">{author?.name ?? meta.label}</span>
                        {!author && <span>{meta.label}</span>}
                        <span title={formatDateTime(ev.at)}>{timeAgo(ev.at, now.getTime())}</span>
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-fg">{ev.message}</p>
                    </div>
                  </li>
                )
              })}
            </ol>

            {/* Composer */}
            <div className="mt-2 rounded-xl border border-border bg-surface-2/40 p-3">
              <SegmentedControl
                size="sm"
                ariaLabel="Update type"
                options={[
                  { value: 'update', label: 'Stakeholder update' },
                  { value: 'note', label: 'Internal note' },
                ]}
                value={draftKind}
                onChange={(k) => setDraftKind(k)}
              />
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                placeholder={
                  draftKind === 'update'
                    ? 'What should stakeholders know right now?'
                    : 'Working theories, next steps, who is doing what…'
                }
                className="mt-2 bg-surface"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] text-fg-faint">Posts to #inc-channel and email subscribers.</p>
                <Button size="sm" variant="primary" disabled={draft.trim().length < 4} onClick={post}>
                  Post {draftKind === 'update' ? 'update' : 'note'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Aside */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Details" />
            <CardContent className="pt-3">
              <dl className="space-y-3 text-xs">
                <DetailRow label="Impact" value={incident.impact || 'No impact statement yet.'} block />
                <DetailRow
                  label="Commander"
                  value={
                    <span className="flex items-center gap-1.5">
                      <Avatar name={commander.name} hue={commander.hue} size="xs" />
                      {commander.name}
                    </span>
                  }
                />
                <DetailRow label="Subscribers" value={
                  <span className="flex items-center gap-2">
                    <AvatarStack names={incident.subscriberIds.map((m) => memberById(m).name)} max={4} size="xs" />
                    <span className="tnum text-fg-muted">{incident.subscriberIds.length}</span>
                  </span>
                } />
                <DetailRow label="Channel" value="#inc-channel" mono />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Affected services" />
            <CardContent className="pt-3">
              <ul className="-mx-2 space-y-0.5">
                {incident.serviceIds.map((sid) => {
                  const svc = getService(sid)
                  return (
                    <li key={sid}>
                      <Link
                        to="/app/services"
                        className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-fg transition-colors hover:bg-surface-2"
                      >
                        <Flame className={cn('size-3.5', svc && svc.status !== 'operational' ? 'text-danger-500' : 'text-success-500')} aria-hidden />
                        <span className="truncate">{svc?.name ?? sid}</span>
                        <Eye className="ml-auto size-3.5 text-fg-faint" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>

          {similar.length > 0 && (
            <Card>
              <CardHeader title="Similar past incidents" description={`Also affected ${getService(incident.serviceIds[0]!)?.name}`} />
              <CardContent className="pt-3">
                <ul className="-mx-2 space-y-0.5">
                  {similar.slice(0, 3).map((sim) => (
                    <li key={sim.id}>
                      <button
                        onClick={() => navigate(`/app/incidents/${sim.id}`)}
                        className="w-full rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                      >
                        <span className="tnum mr-2 font-mono text-[11px] text-fg-faint">{sim.ref}</span>
                        <span className="text-[13px] leading-snug text-fg">{sim.title}</span>
                        <span className="mt-0.5 block text-[11px] text-fg-muted">
                          Resolved in {formatDuration(new Date(sim.resolvedAt!).getTime() - new Date(sim.startedAt).getTime())}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Resolve confirm */}
      <Modal
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        title={`Resolve ${incident.ref}?`}
        description="All subscribers will receive a final update and the status page will recover automatically."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setResolveOpen(false)}>
              Keep open
            </Button>
            <Button
              variant="success"
              onClick={() => {
                resolveIncident(incident.id)
                setResolveOpen(false)
                toast({ title: `${incident.ref} resolved`, description: 'Postmortem reminder scheduled for Friday.', variant: 'success' })
              }}
            >
              Resolve incident
            </Button>
          </>
        }
      >
        <p className="text-xs leading-relaxed text-fg-muted">
          Make sure monitoring is green and the last stakeholder update reflects the current state.
        </p>
      </Modal>
    </div>
  )
}

function DetailRow({
  label,
  value,
  block,
  mono,
}: {
  label: string
  value: ReactNode
  block?: boolean
  mono?: boolean
}) {
  return (
    <div className={cn(block ? '' : 'flex items-start justify-between gap-3')}>
      <dt className="shrink-0 font-medium text-fg-faint">{label}</dt>
      <dd className={cn('text-fg', mono && 'tnum font-mono text-[11px]', !block && 'min-w-0 text-right')}>
        {value}
      </dd>
    </div>
  )
}
