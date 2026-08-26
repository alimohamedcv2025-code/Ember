import { useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { useMeasure } from '@/hooks/useMeasure'
import { clamp, cn, niceMax } from '@/lib/utils'

export interface AreaSeries {
  key: string
  label: string
  color: string
  dashed?: boolean
}

export interface AreaDatum {
  label: string
  values: Record<string, number>
}

interface AreaChartProps {
  data: AreaDatum[]
  series: AreaSeries[]
  height?: number
  formatY?: (n: number) => string
  formatValue?: (n: number) => string
  className?: string
}

/** Interactive area/line chart: hover crosshair, tooltips, togglable series. */
export function AreaChart({
  data,
  series,
  height = 240,
  formatY = (n) => String(Math.round(n)),
  formatValue,
  className,
}: AreaChartProps) {
  const uid = useId()
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  const [hidden, setHidden] = useState<Record<string, boolean>>({})
  const [hover, setHover] = useState<number | null>(null)

  const visible = series.filter((s) => !hidden[s.key])
  const w = Math.max(width, 320)
  const pad = { l: 46, r: 12, t: 12, b: 26 }
  const iw = w - pad.l - pad.r
  const ih = height - pad.t - pad.b
  const n = data.length

  if (n < 2 || visible.length === 0) {
    return (
      <div ref={ref} className={cn('relative', className)} style={{ height }}>
        <div className="flex h-full items-center justify-center text-xs text-fg-faint">
          No data for this range
        </div>
      </div>
    )
  }

  const rawMax = Math.max(
    ...data.flatMap((d) => visible.map((s) => d.values[s.key] ?? 0)),
  )
  const max = niceMax(rawMax * 1.08)
  const x = (i: number) => pad.l + (i * iw) / (n - 1)
  const y = (v: number) => pad.t + ih - (v / max) * ih

  const linePath = (key: string): string =>
    data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.values[key] ?? 0).toFixed(1)}`).join(' ')

  const areaPath = (key: string): string =>
    `${linePath(key)} L${x(n - 1).toFixed(1)},${(pad.t + ih).toFixed(1)} L${x(0).toFixed(1)},${(pad.t + ih).toFixed(1)} Z`

  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const labelStep = Math.max(1, Math.ceil(n / 6))

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const idx = clamp(Math.round(((mx - pad.l) / iw) * (n - 1)), 0, n - 1)
    setHover(idx)
  }

  const tipLeft = hover !== null ? clamp(x(hover) + 14, 8, w - 168) : 0

  return (
    <div ref={ref} className={cn('relative', className)}>
      {/* Legend */}
      <div className="absolute top-0 right-0 z-10 flex gap-1">
        {series.map((s) => (
          <button
            key={s.key}
            onClick={() => setHidden((h) => ({ ...h, [s.key]: !h[s.key] }))}
            aria-pressed={!hidden[s.key]}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-opacity',
              hidden[s.key] ? 'opacity-35' : 'opacity-100',
              'text-fg-muted hover:bg-surface-2',
            )}
          >
            <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </button>
        ))}
      </div>

      <svg
        width="100%"
        height={height}
        role="img"
        aria-label="Time series chart"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          {visible.map((s) => (
            <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>

        {/* Grid */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={pad.l}
              x2={w - pad.r}
              y1={y(max * t)}
              y2={y(max * t)}
              stroke="var(--chart-grid)"
              strokeWidth={1}
            />
            <text
              x={pad.l - 8}
              y={y(max * t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-current text-[10px] text-fg-faint"
            >
              {formatY(max * t)}
            </text>
          </g>
        ))}

        {/* X labels */}
        {data.map((d, i) =>
          i % labelStep === 0 || i === n - 1 ? (
            <text
              key={d.label + i}
              x={x(i)}
              y={height - 8}
              textAnchor="middle"
              className="fill-current text-[10px] text-fg-faint"
            >
              {d.label}
            </text>
          ) : null,
        )}

        {/* Areas + lines */}
        {visible.map((s) => (
          <g key={s.key}>
            {!s.dashed && (
              <motion.path
                d={areaPath(s.key)}
                fill={`url(#${uid}-${s.key})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              />
            )}
            <motion.path
              d={linePath(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth={1.8}
              strokeDasharray={s.dashed ? '5 5' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </g>
        ))}

      {/* Hover crosshair + dots */}
      {hover !== null && hover < n && (
          <g pointerEvents="none">
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={pad.t}
              y2={pad.t + ih}
              stroke="var(--border-strong)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {visible.map((s) => (
              <circle
                key={s.key}
                cx={x(hover)}
                cy={y(data[hover]!.values[s.key] ?? 0)}
                r={3.5}
                fill="var(--surface)"
                stroke={s.color}
                strokeWidth={2}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Tooltip */}
      {hover !== null && hover < n && data[hover] && (
        <div
          className="pointer-events-none absolute top-3 z-20 w-40 rounded-lg border border-border bg-surface p-2.5 shadow-pop"
          style={{ left: tipLeft }}
        >
          <p className="mb-1.5 text-[11px] font-semibold text-fg">{data[hover]!.label}</p>
          <div className="space-y-1">
            {visible.map((s) => (
              <div key={s.key} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-fg-muted">
                  <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                  {s.label}
                </span>
                <span className="tnum font-medium text-fg">
                  {(formatValue ?? formatY)(data[hover]?.values[s.key] ?? 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
