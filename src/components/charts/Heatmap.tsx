import { useState } from 'react'
import { useMeasure } from '@/hooks/useMeasure'
import { cn, clamp } from '@/lib/utils'

interface HeatmapProps {
  matrix: number[][]
  rowLabels: string[]
  colLabels?: string[]
  color?: string
  formatTip?: (row: number, col: number, value: number) => string
  className?: string
}

/** GitHub-style hour × day heatmap with per-cell tooltips. */
export function Heatmap({
  matrix,
  rowLabels,
  colLabels,
  color = 'var(--brand-500)',
  formatTip = (r, c, v) => `${rowLabels[r]} ${String(c).padStart(2, '0')}:00 — ${v} incidents`,
  className,
}: HeatmapProps) {
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  const [hover, setHover] = useState<{ r: number; c: number; x: number; y: number } | null>(null)

  const rows = matrix.length
  const cols = matrix[0]?.length ?? 24
  const labelW = 34
  const gap = 3
  const cellH = 17
  const height = rows * (cellH + gap) + 20
  const cellW =
    width > labelW ? Math.max(6, (width - labelW - 8 - gap * (cols - 1)) / cols) : 12

  const max = Math.max(...matrix.flat(), 1)
  const gridW = labelW + cols * (cellW + gap)

  return (
    <div ref={ref} className={cn('relative', className)}>
      <svg width="100%" height={height} role="img" aria-label="Incident frequency heatmap">
        {matrix.map((row, r) =>
          row.map((v, c) => {
            const t = v / max
            const x = labelW + c * (cellW + gap)
            const y = r * (cellH + gap)
            return (
              <rect
                key={`${r}-${c}`}
                x={x}
                y={y}
                width={cellW}
                height={cellH}
                rx={3}
                fill={color}
                fillOpacity={0.06 + t * 0.9}
                stroke={hover && hover.r === r && hover.c === c ? 'var(--fg-muted)' : 'transparent'}
                strokeWidth={1}
                onMouseEnter={() => setHover({ r, c, x: x + cellW / 2, y })}
                onMouseLeave={() => setHover(null)}
              />
            )
          }),
        )}
        {rowLabels.map((label, r) => (
          <text
            key={label}
            x={labelW - 8}
            y={r * (cellH + gap) + cellH / 2}
            dy="0.32em"
            textAnchor="end"
            className="fill-current text-[10px] text-fg-faint"
          >
            {label}
          </text>
        ))}
        {(colLabels ?? ['00', '06', '12', '18']).map((h, i) => {
          const hours = [0, 6, 12, 18]
          return (
            <text
              key={h}
              x={labelW + hours[i]! * (cellW + gap)}
              y={height - 4}
              className="fill-current text-[10px] text-fg-faint"
            >
              {h}h
            </text>
          )
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-fg shadow-pop"
          style={{ left: clamp(hover.x, 60, Math.max(gridW - 60, 120)), top: hover.y - 34 }}
        >
          {formatTip(hover.r, hover.c, matrix[hover.r]![hover.c]!)}
        </div>
      )}
    </div>
  )
}
