import { useState } from 'react'
import { Info } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Switch } from '@/components/ui/Switch'
import { Tooltip } from '@/components/ui/Tooltip'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'

type Channel = 'email' | 'sms' | 'push'
type Matrix = Record<string, Record<Channel, boolean>>

const EVENTS = [
  { id: 'assigned', label: 'Incident assigned to me', sms: true, sevOnly: false },
  { id: 'sev1', label: 'SEV1 declared anywhere', sms: true, sevOnly: false },
  { id: 'status', label: 'Status changes on my incidents', sms: true, sevOnly: false },
  { id: 'mention', label: 'Someone @mentions me', sms: false, sevOnly: false },
  { id: 'digest', label: 'Weekly digest', sms: false, sevOnly: false },
]

const CHANNELS: Array<{ key: Channel; label: string }> = [
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS' },
  { key: 'push', label: 'Push' },
]

function defaultMatrix(): Matrix {
  const m: Matrix = {}
  for (const ev of EVENTS) {
    m[ev.id!] = {
      email: true,
      push: ev.id !== 'digest',
      sms: ev.sevOnly ? ev.id === 'sev1' : ev.sms && ev.id === 'assigned',
    }
  }
  return m
}

export default function NotificationSettings() {
  const { toast } = useToast()
  const [matrix, setMatrix] = useState<Matrix>(defaultMatrix)

  const setCell = (eventId: string, ch: Channel, val: boolean) =>
    setMatrix((prev) => ({ ...prev, [eventId]: { ...prev[eventId]!, [ch]: val } }))

  const toggleChannelAll = (ch: Channel) => {
    const anyOn = EVENTS.some((ev) => matrix[ev.id]?.[ch])
    setMatrix((prev) => {
      const next: Matrix = {}
      for (const ev of EVENTS) next[ev.id!] = { ...prev[ev.id]!, [ch]: !anyOn && (ch !== 'sms' || ev.sevOnly || prev[ev.id!].sms) }
      return next
    })
  }

  return (
    <Card>
      <CardHeader
        title="Delivery channels"
        description="Choose how each event reaches you. SMS is reserved for pages that can't wait."
      />
      <CardContent className="pt-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px]">
            <thead>
              <tr>
                <th scope="col" className="pb-3 text-left text-[11px] font-semibold tracking-wider text-fg-faint uppercase">
                  Event
                </th>
                {CHANNELS.map((c) => (
                  <th key={c.key} scope="col" className="w-20 pb-3 text-center">
                    <button
                      onClick={() => toggleChannelAll(c.key)}
                      className="mx-auto flex flex-col items-center gap-1.5 text-[11px] font-semibold tracking-wider text-fg-faint uppercase transition-colors hover:text-fg"
                      aria-label={`Toggle all ${c.label} notifications`}
                    >
                      {c.label}
                      <span className="rounded bg-surface-2 px-1 py-px text-[9px] font-medium normal-case">all</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {EVENTS.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-3 pr-4">
                    <span className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
                      {ev.label}
                      {!ev.sms && (
                        <Tooltip label="Not available over SMS">
                          <Info className="size-3 text-fg-faint" aria-hidden />
                        </Tooltip>
                      )}
                    </span>
                  </td>
                  {CHANNELS.map((c) => {
                    const disabled = c.key === 'sms' && !ev.sms
                    return (
                      <td key={c.key} className="py-3 text-center">
                        <Switch
                          checked={matrix[ev.id]?.[c.key] ?? false}
                          disabled={disabled}
                          onCheckedChange={(v) => setCell(ev.id!, c.key, v)}
                          label={`${c.label} for ${ev.label}`}
                          className={cn(disabled && 'opacity-30')}
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <Button variant="primary" onClick={() => toast({ title: 'Notification settings saved', variant: 'success' })}>
            Save preferences
          </Button>
          <p className="mt-2 text-[11px] text-fg-faint">
            Critical SEV1 pages always ring the on-call phone regardless of these settings.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
