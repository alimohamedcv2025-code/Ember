import { useId } from 'react'
import { cn } from '@/lib/utils'

interface SparklineProps {
  values: number[]
  width?: number
  height?: number
  color?: string
  area?: boolean
  className?: string
}

export function Sparkline({
  values,
  width = 110,
  height = 30,
  color = 'var(--brand-500)',
  area = true,
  className,
}: SparklineProps) {
  const uid = useId()
  if (values.length < 2) return null

  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pad = 2

  const pts = values.map((v, i) => [
    pad + (i / (values.length - 1)) * (width - pad * 2),
    height - pad - ((v - min) / span) * (height - pad * 2),
  ])
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x!.toFixed(1)},${y!.toFixed(1)}`).join(' ')
  const fillPath = `${line} L${pts[pts.length - 1]![0]!.toFixed(1)},${height - 1} L${pts[0]![0]!.toFixed(1)},${height - 1} Z`
  const last = pts[pts.length - 1]!

  return (
    <svg width={width} height={height} className={cn('overflow-visible', className)} aria-hidden>
      <defs>
        <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      {area && <path d={fillPath} fill={`url(#spark-${uid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.4} fill={color} />
    </svg>
  )
}
