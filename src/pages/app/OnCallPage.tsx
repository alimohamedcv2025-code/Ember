import { useMemo } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarClock, GripVertical, PhoneForwarded, ShieldAlert, Timer } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import { memberById, TEAM } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const TIER_LABELS = [
  'Page immediately',
  'After 5 minutes unacknowledged',
  'After 15 minutes · page secondary',
  'After 30 minutes · notify engineering manager',
]

export default function OnCallPage() {
  const { rotations, reorderEscalation } = useData()
  const { toast } = useToast()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const primary = memberById(rotations.primary[0]!)
  const secondary = memberById(rotations.secondary[0]!)

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const ids = [...rotations.escalation]
    const from = ids.indexOf(String(active.id))
    const to = ids.indexOf(String(over.id))
    reorderEscalation(arrayMove(ids, from, to))
    toast({ title: 'Escalation policy updated', variant: 'success' })
  }

  return (
    <div>
      <PageHeader
        title="On-call"
        description="Who is carrying the pager, and how pages escalate when nobody responds."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {/* Current shift */}
          <Card>
            <CardHeader
              title="This week's shift"
              description="Monday 09:00 → Friday 17:00 · Europe/Berlin"
              actions={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    toast({
                      title: `Handoff requested`,
                      description: `${secondary.name} will be asked to take the remainder of this shift.`,
                      variant: 'info',
                    })
                  }
                >
                  <PhoneForwarded className="size-3.5" aria-hidden />
                  Request handoff
                </Button>
              }
            />
            <CardContent className="grid gap-3 pt-4 sm:grid-cols-2">
              <ShiftTile role="Primary" member={primary} accent />
              <ShiftTile role="Secondary" member={secondary} />
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card>
            <CardHeader title="Next two weeks" description="Rotations cycle weekly in the order shown below" />
            <CardContent className="overflow-x-auto pt-4">
              <ScheduleGrid />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Escalation policy — drag to reorder */}
          <Card>
            <CardHeader title="Escalation policy" description="Drag to change the escalation chain" />
            <CardContent className="pt-4">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={rotations.escalation} strategy={verticalListSortingStrategy}>
                  <ul className="-mx-2 space-y-1">
                    {rotations.escalation.map((memberId, i) => (
                      <EscalationRow key={memberId} id={memberId} tier={TIER_LABELS[i] ?? `Tier ${i + 1}`} />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            </CardContent>
          </Card>

          {/* Coverage */}
          <Card>
            <CardHeader title="Coverage this quarter" description="Shifts per engineer" />
            <CardContent className="space-y-2.5 pt-4">
              {coverageRows().map(([name, pct]) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-xs font-medium text-fg">{name}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-brand-500/80" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tnum w-8 text-right text-[11px] text-fg-muted">{pct}%</span>
                </div>
              ))}
              <p className="flex items-center gap-1.5 pt-1 text-[11px] text-fg-faint">
                <ShieldAlert className="size-3.5 text-warning-500" aria-hidden />
                Nobody exceeds 30% coverage — healthy balance.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function ShiftTile({ role, member, accent }: { role: string; member: ReturnType<typeof memberById>; accent?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border p-3.5',
        accent ? 'border-brand-500/35 bg-brand-500/[0.05]' : 'border-border bg-surface-2/40',
      )}
    >
      <Avatar name={member.name} hue={member.hue} size="lg" />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Badge variant={accent ? 'brand' : 'neutral'}>{role}</Badge>
          <span className="flex items-center gap-1 text-[11px] text-fg-faint">
            <CalendarClock className="size-3" aria-hidden />
            until Fri 17:00
          </span>
        </div>
        <p className="mt-1 truncate text-sm font-semibold text-fg">{member.name}</p>
        <p className="truncate text-xs text-fg-muted">{member.role}</p>
      </div>
    </div>
  )
}

function EscalationRow({ id, tier }: { id: string; tier: string }) {
  const member = memberById(id)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'flex items-center gap-3 rounded-xl border border-border bg-surface px-2.5 py-2 shadow-card',
        isDragging && 'z-20 opacity-50 ring-2 ring-brand-500/40',
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded-md p-1 text-fg-faint hover:bg-surface-2 hover:text-fg focus-visible:text-fg active:cursor-grabbing"
        aria-label={`Reorder escalation tier for ${member.name}`}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <Avatar name={member.name} hue={member.hue} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-fg">{member.name}</p>
        <p className="flex items-center gap-1 truncate text-[11px] text-fg-muted">
          <Timer className="size-3" aria-hidden />
          {tier}
        </p>
      </div>
    </li>
  )
}

function ScheduleGrid() {
  const { rotations } = useData()

  const days = useMemo(() => {
    const out: Array<{ label: string; date: string; primaryId: string; secondaryId: string; today: boolean }> = []
    const now = new Date()
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getTime() + i * 86_400_000)
      const weekIdx = Math.floor(i / 7)
      out.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        date: String(d.getDate()),
        primaryId: rotations.primary[weekIdx % rotations.primary.length]!,
        secondaryId: rotations.secondary[(weekIdx + 1) % rotations.secondary.length]!,
        today: i === 0,
      })
    }
    return out
  }, [rotations])

  return (
    <table className="w-full min-w-[560px] border-separate border-spacing-1 text-center">
      <caption className="sr-only">On-call schedule for the next two weeks</caption>
      <thead>
        <tr>
          <th scope="col" className="w-16 text-left text-[10px] font-semibold tracking-widest text-fg-faint uppercase">
            Role
          </th>
          {days.map((d) => (
            <th
              key={d.label + d.date}
              scope="col"
              className={cn(
                'rounded-md py-1 text-center',
                d.today ? 'bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'text-fg-faint',
              )}
            >
              <span className="block text-[10px] font-semibold">{d.label}</span>
              <span className="tnum block text-xs font-semibold">{d.date}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {(['primary', 'secondary'] as const).map((role) => (
          <tr key={role}>
            <td className="text-left align-middle text-[10px] font-semibold tracking-widest text-fg-faint uppercase">
              {role}
            </td>
            {days.map((d) => {
              const m = memberById(role === 'primary' ? d.primaryId : d.secondaryId)
              return (
                <td key={`${role}-${d.label}-${d.date}`}>
                  <span
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-lg border px-1 py-1.5',
                      d.today ? 'border-brand-500/40 bg-surface' : 'border-border bg-surface-2/50',
                    )}
                    title={`${m.name} · ${role}`}
                  >
                    <Avatar name={m.name} hue={m.hue} size="xs" />
                    <span className="w-full truncate text-[9px] leading-tight text-fg-muted">
                      {m.name.split(' ')[0]}
                    </span>
                  </span>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function coverageRows(): Array<[string, number]> {
  return TEAM.slice(0, 6).map((m, i) => [
    m.name,
    [26, 22, 18, 14, 11, 9][i] ?? 10,
  ])
}
