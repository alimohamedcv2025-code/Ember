import { useState } from 'react'
import type { MouseEvent } from 'react'
import { useMeasure } from '@/hooks/useMeasure'
import { clamp, cn } from '@/lib/utils'
import type { ServiceDay } from '@/types'

const LEVEL_COLOR: Record<0 | 1 | 2, string> = {
  0: 'var(--color-success-500)',
  1: 'var(--color-warning-500)',
  2: 'var(--color-danger-500)',
}

interface UptimeBarsProps {
  days: ServiceDay[]
  height?: number
  className?: string
}

/** One slim bar per day, colored by that day's worst status, with hover detail. */
export function UptimeBars({ days, height = 26, className }: UptimeBarsProps) {
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null)

  // Fall back to a synthetic calm strip for freshly added services.
  const data: ServiceDay[] =
    days.length > 0
      ? days
      : Array.from({ length: 45 }, (_, i) => ({
          date: new Date(Date.now() - (44 - i) * 86_400_000).toISOString(),
          level: 0 as const,
          pct: 100,
        }))

  const w = Math.max(width, 80)
  const n = data.length
  const gap = w > 300 ? 2 : 1
  const barW = Math.max(1.5, (w - gap * (n - 1)) / n)

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const i = clamp(Math.floor((e.clientX - rect.left) / (barW + gap)), 0, n - 1)
    setHover({ i, x: e.clientX - rect.left })
  }

  return (
    <div ref={ref} className={cn('relative', className)} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <div className="flex items-end" style={{ height, gap }}>
        {data.map((d) => (
          <span
            key={d.date}
            className="min-w-0 flex-1 rounded-[2px]"
            style={{
              height: `${Math.max(35, ((d.pct - 88) / 12) * 100)}%`,
              background: LEVEL_COLOR[d.level],
              opacity: hover?.i !== undefined && data[hover.i] === d ? 1 : 0.85,
            }}
          />
        ))}
      </div>

      {hover && (
        <div
          className="pointer-events-none absolute bottom-full z-20 mb-1.5 -translate-x-1/2 rounded-md border border-border bg-surface px-2 py-1 text-[10px] font-medium whitespace-nowrap text-fg shadow-pop"
          style={{ left: clamp(hover.x, 46, w - 46) }}
        >
          {new Date(data[hover.i]!.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ·{' '}
          {data[hover.i]!.pct.toFixed(2)}%
        </div>
      )}
    </div>
  )
}
