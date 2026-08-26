import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface DonutSlice {
  key: string
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  data: DonutSlice[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string
  legend?: boolean
  className?: string
}

/** Animated donut with interactive segments and inline legend. */
export function DonutChart({
  data,
  size = 176,
  thickness = 18,
  centerLabel = 'Total',
  centerValue,
  legend = true,
  className,
}: DonutChartProps) {
  const [hover, setHover] = useState<string | null>(null)
  const total = data.reduce((a, d) => a + d.value, 0)
  const r = (size - thickness - 8) / 2
  const c = 2 * Math.PI * r

  const active = data.find((d) => d.key === hover)
  let acc = 0

  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-6', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label="Distribution donut chart" className="-rotate-90">
          {total > 0 &&
            data.map((d) => {
              const frac = d.value / total
              const len = Math.max(frac * c - 3, 0.5)
              const offset = -acc * c
              acc += frac
              return (
                <motion.circle
                  key={d.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={d.color}
                  strokeWidth={hover === d.key ? thickness + 5 : thickness}
                  strokeDasharray={`${len} ${c - len}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  onMouseEnter={() => setHover(d.key)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer transition-[stroke-width] duration-150"
                />
              )
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tnum text-xl font-semibold tracking-tight text-fg">
            {active ? active.value : centerValue ?? total}
          </span>
          <span className="mt-0.5 max-w-[90px] truncate text-[11px] text-fg-muted">
            {active ? active.label : centerLabel}
          </span>
        </div>
      </div>

      {legend && (
        <ul className="space-y-1.5">
          {data.map((d) => (
            <li
              key={d.key}
              onMouseEnter={() => setHover(d.key)}
              onMouseLeave={() => setHover(null)}
              className={cn(
                'flex cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs transition-colors',
                hover === d.key ? 'bg-surface-2' : '',
              )}
            >
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
              <span className="mr-3 text-fg-muted">{d.label}</span>
              <span className="tnum ml-auto font-semibold text-fg">{d.value}</span>
              <span className="tnum w-9 text-right text-fg-faint">
                {total > 0 ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
