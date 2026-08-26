import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Plus, VolumeX, Wrench, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { ServiceStatusBadge, Badge } from '@/components/ui/Badge'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { Tooltip } from '@/components/ui/Tooltip'
import { UptimeBars } from '@/components/charts/UptimeBars'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'
import type { MonitorType, Service } from '@/types'

const TEAMS = ['Platform', 'Web', 'Payments', 'Data Platform', 'Search', 'Infrastructure', 'Growth']

export default function ServicesPage() {
  const { services, reorderServices, addService, toggleMaintenance } = useData()
  const { toast } = useToast()

  const [addOpen, setAddOpen] = useState(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [muted, setMuted] = useState<Set<string>>(new Set())

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const ordered = useMemo(() => [...services].sort((a, b) => a.order - b.order), [services])
  const dragging = draggingId ? ordered.find((s) => s.id === draggingId) : undefined

  const counts = useMemo(() => {
    const c = { operational: 0, degraded: 0, outage: 0, maintenance: 0 }
    services.forEach((s) => c[s.status]++)
    return c
  }, [services])

  const onDragStart = (e: DragStartEvent) => setDraggingId(String(e.active.id))

  const onDragEnd = (e: DragEndEvent) => {
    setDraggingId(null)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const ids = ordered.map((s) => s.id)
    const from = ids.indexOf(String(active.id))
    const to = ids.indexOf(String(over.id))
    reorderServices(arrayMove(ids, from, to))
  }

  return (
    <div>
      <PageHeader
        title="Services"
        description="Monitors across your production surface. Drag cards to change triage priority."
        actions={
          <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="size-4" aria-hidden />
            Add monitor
          </Button>
        }
      />

      {/* Status summary */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ['operational', 'text-success-700 dark:text-success-400 bg-success-50 dark:bg-success-500/10'],
            ['degraded', 'text-warning-700 dark:text-warning-400 bg-warning-50 dark:bg-warning-500/10'],
            ['outage', 'text-danger-700 dark:text-danger-400 bg-danger-50 dark:bg-danger-500/10'],
            ['maintenance', 'text-info-700 dark:text-info-400 bg-info-50 dark:bg-info-500/10'],
          ] as const
        ).map(([status, cls]) => (
          <span key={status} className={cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium capitalize', cls)}>
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            {counts[status]} {status}
          </span>
        ))}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <SortableContext items={ordered.map((s) => s.id)} strategy={rectSortingStrategy}>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {ordered.map((svc) => (
              <SortableServiceCard
                key={svc.id}
                svc={svc}
                muted={muted.has(svc.id)}
                onToggleMute={() =>
                  setMuted((prev) => {
                    const next = new Set(prev)
                    if (next.has(svc.id)) next.delete(svc.id)
                    else next.add(svc.id)
                    return next
                  })
                }
                onRunCheck={() =>
                  toast({
                    title: `Check passed · ${Math.round(svc.responseTimeMs * (0.9 + Math.random() * 0.3))}ms`,
                    description: `${svc.name} responded normally from 3 regions.`,
                    variant: 'success',
                  })
                }
                onToggleMaintenance={() => {
                  toggleMaintenance(svc.id)
                  toast({
                    title:
                      svc.status === 'maintenance'
                        ? `${svc.name} is back in service`
                        : `${svc.name} entered maintenance`,
                    variant: 'info',
                  })
                }}
              />
            ))}
          </ul>
        </SortableContext>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
          {dragging ? (
            <div className="rotate-[1.5deg] scale-[1.02]">
              <ServiceCardBody svc={dragging} overlay />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-fg-faint">
        <GripVertical className="size-3.5" aria-hidden />
        Tip: grab the handle on a card to reorder. Order is saved automatically.
      </p>

      <AddMonitorModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={(input) => {
          addService(input)
          setAddOpen(false)
          toast({ title: `${input.name} monitor created`, description: 'First checks are running now.', variant: 'success' })
        }}
      />
    </div>
  )
}

/* ------------------------------- card bits -------------------------------- */

function SortableServiceCard({
  svc,
  muted,
  onToggleMute,
  onRunCheck,
  onToggleMaintenance,
}: {
  svc: Service
  muted: boolean
  onToggleMute: () => void
  onRunCheck: () => void
  onToggleMaintenance: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: svc.id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('relative', isDragging && 'z-20 opacity-40')}
    >
      <ServiceCardBody
        svc={svc}
        muted={muted}
        dragHandle={
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded-md p-1 text-fg-faint opacity-0 transition-opacity hover:bg-surface-3 hover:text-fg group-hover/card:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
            aria-label={`Reorder ${svc.name}`}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        }
        menu={
          <DropdownMenu
            ariaLabel={`${svc.name} actions`}
            align="end"
            triggerClassName="rounded-md p-1 text-fg-faint transition-colors hover:bg-surface-3 hover:text-fg"
            trigger={<Zap className="size-4" aria-hidden />}
            items={[
              { id: 'check', label: 'Run check now', icon: Zap, onSelect: onRunCheck },
              {
                id: 'maint',
                label: svc.status === 'maintenance' ? 'Exit maintenance' : 'Enter maintenance',
                icon: Wrench,
                onSelect: onToggleMaintenance,
              },
              { id: 'sep', label: '' },
              { id: 'mute', label: muted ? 'Unmute alerts' : 'Mute alerts', icon: VolumeX, onSelect: onToggleMute },
            ]}
          />
        }
      />
    </li>
  )
}

function ServiceCardBody({
  svc,
  dragHandle,
  menu,
  muted,
  overlay,
}: {
  svc: Service
  dragHandle?: React.ReactNode
  menu?: React.ReactNode
  muted?: boolean
  overlay?: boolean
}) {
  return (
    <div
      className={cn(
        'group/card h-full rounded-xl border border-border bg-surface p-4 shadow-card',
        !overlay && 'transition-shadow hover:shadow-lift',
        svc.status === 'maintenance' && 'border-dashed border-info-500/40',
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <StatusDot status={svc.status} />
            <h3 className="truncate text-sm font-semibold text-fg">{svc.name}</h3>
            {muted && (
              <Tooltip label="Alerts muted">
                <VolumeX className="size-3.5 text-fg-faint" aria-hidden />
              </Tooltip>
            )}
          </div>
          <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-relaxed text-fg-muted">{svc.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {dragHandle}
          {menu}
        </div>
      </div>

      <div className="mt-3">
        <UptimeBars days={svc.history.slice(-60)} height={24} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Badge variant="neutral" className="font-mono text-[10px] tracking-wide uppercase">
            {svc.monitorType}
          </Badge>
          <span className="truncate text-[11px] text-fg-faint">{svc.ownerTeam}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="tnum text-[11px] text-fg-muted">
            <span className="font-semibold text-fg">{Math.round(svc.responseTimeMs)}</span>ms
          </span>
          <span className="tnum text-xs font-semibold text-fg">{svc.uptime90d.toFixed(2)}%</span>
        </div>
      </div>

      <div className="mt-2.5">
        <ServiceStatusBadge status={svc.status} />
      </div>
    </div>
  )
}

function StatusDot({ status }: { status: string }) {
  const cls =
    status === 'operational'
      ? 'bg-success-500'
      : status === 'degraded'
        ? 'bg-warning-500 animate-pulse-dot'
        : status === 'outage'
          ? 'bg-danger-500 animate-pulse-dot'
          : 'bg-info-500'
  return <span className={cn('size-2 shrink-0 rounded-full', cls)} aria-hidden />
}

/* ------------------------------ create modal ------------------------------ */

function AddMonitorModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (input: { name: string; description: string; monitorType: MonitorType; ownerTeam: string }) => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [monitorType, setMonitorType] = useState<MonitorType>('http')
  const [ownerTeam, setOwnerTeam] = useState(TEAMS[0]!)
  const [error, setError] = useState<string | undefined>()

  const reset = () => {
    setName('')
    setDescription('')
    setMonitorType('http')
    setError(undefined)
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Add a monitor"
      description="Ember will probe this service every 30 seconds from three regions."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              reset()
              onClose()
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (name.trim().length < 3) {
                setError('Use at least 3 characters.')
                return
              }
              onCreate({ name: name.trim(), description: description.trim(), monitorType, ownerTeam })
              reset()
            }}
          >
            Create monitor
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input
          label="Name"
          placeholder='e.g. "Billing API"'
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError(undefined)
          }}
          error={error}
          autoFocus
        />
        <Input
          label="Description"
          placeholder="What does this service own?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Check type"
            value={monitorType}
            onChange={(e) => setMonitorType(e.target.value as MonitorType)}
            options={[
              { value: 'http', label: 'HTTP endpoint' },
              { value: 'tcp', label: 'TCP port' },
              { value: 'heartbeat', label: 'Heartbeat' },
            ]}
          />
          <Select
            label="Owner team"
            value={ownerTeam}
            onChange={(e) => setOwnerTeam(e.target.value)}
            options={TEAMS.map((t) => ({ value: t, label: t }))}
          />
        </div>
      </form>
    </Modal>
  )
}
