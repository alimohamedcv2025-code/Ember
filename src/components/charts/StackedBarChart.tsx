import { useState } from 'react'
import type { MouseEvent } from 'react'
import { useMeasure } from '@/hooks/useMeasure'
import { clamp, cn, niceMax } from '@/lib/utils'

export interface BarSeries {
  key: string
  label: string
  color: string
}

export interface BarDatum {
  label: string
  values: Record<string, number>
}

interface StackedBarChartProps {
  data: BarDatum[]
  series: BarSeries[]
  height?: number
  formatY?: (n: number) => string
  className?: string
}

/** Stacked column chart with column hover highlight and tooltip. */
export function StackedBarChart({
  data,
  series,
  height = 220,
  formatY = (v) => String(v),
  className,
}: StackedBarChartProps) {
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const w = Math.max(width, 300)
  const pad = { l: 34, r: 8, t: 10, b: 24 }
  const iw = w - pad.l - pad.r
  const ih = height - pad.t - pad.b
  const n = data.length

  if (n === 0) return <div ref={ref} style={{ height }} className={className} />

  const totals = data.map((d) => series.reduce((acc, s) => acc + (d.values[s.key] ?? 0), 0))
  const max = niceMax(Math.max(...totals) * 1.1)
  const groupW = iw / n
  const barW = Math.min(groupW * 0.62, 30)
  const y = (v: number) => pad.t + ih - (v / max) * ih

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const idx = clamp(Math.floor((e.clientX - rect.left - pad.l) / groupW), 0, n - 1)
    setHover(idx)
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <svg width="100%" height={height} role="img" aria-label="Stacked bar chart" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(max * t)} y2={y(max * t)} stroke="var(--chart-grid)" />
            <text x={pad.l - 6} y={y(max * t)} dy="0.32em" textAnchor="end" className="fill-current text-[10px] text-fg-faint">
              {formatY(max * t)}
            </text>
          </g>
        ))}

      {hover !== null && hover < n && data[hover] && (
          <rect
            x={pad.l + hover * groupW}
            y={pad.t}
            width={groupW}
            height={ih}
            className="fill-current text-fg"
            opacity={0.04}
            rx={6}
          />
        )}

        {data.map((d, i) => {
          let acc = 0
          const cx = pad.l + i * groupW + groupW / 2
          return (
            <g key={d.label + i}>
              {series.map((s) => {
                const v = d.values[s.key] ?? 0
                if (v <= 0) return null
                const y1 = y(acc + v)
                const h = y(acc) - y1
                acc += v
                return (
                  <rect
                    key={s.key}
                    x={cx - barW / 2}
                    y={y1}
                    width={barW}
                    height={Math.max(h - 1, 1)}
                    fill={s.color}
                    rx={2}
                  />
                )
              })}
              {(n <= 14 || i % Math.ceil(n / 14) === 0) && (
                <text x={cx} y={height - 7} textAnchor="middle" className="fill-current text-[9px] text-fg-faint">
                  {d.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-20 w-44 rounded-lg border border-border bg-surface p-2.5 shadow-pop"
          style={{ left: clamp(pad.l + hover * groupW + 12, 8, w - 184) }}
        >
          <p className="mb-1.5 text-[11px] font-semibold text-fg">{data[hover]!.label}</p>
          <div className="space-y-1">
            {series.map((s) => (
              <div key={s.key} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-fg-muted">
                  <span className="size-2 rounded-sm" style={{ background: s.color }} aria-hidden />
                  {s.label}
                </span>
                <span className="tnum font-medium text-fg">{data[hover]!.values[s.key] ?? 0}</span>
              </div>
            ))}
            <hr className="my-1 border-border" />
            <div className="flex justify-between text-[11px] font-semibold text-fg">
              <span>Total</span>
              <span className="tnum">{totals[hover]}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
