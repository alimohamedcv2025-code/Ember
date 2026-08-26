import type { Range, Severity } from '@/types'
import { hashCode, mulberry32 } from '@/lib/utils'

export interface SeriesPoint {
  label: string
  values: Record<string, number>
}

const RANGE_POINTS: Record<Range, number> = { '24h': 24, '7d': 28, '30d': 30, '90d': 45 }

function rangeLabel(i: number, n: number, range: Range): string {
  const d = new Date()
  if (range === '24h') {
    const h = new Date(d.getTime() - (n - 1 - i) * 3_600_000)
    return `${String(h.getHours()).padStart(2, '0')}:00`
  }
  const days = range === '7d' ? Math.ceil(n / 4) : range === '30d' ? 1 : 2
  const day = new Date(d.getTime() - (n - 1 - i) * days * 86_400_000)
  return day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function seedFor(base: string, service?: string): number {
  return hashCode(`${base}:${service ?? 'all'}`)
}

/** Latency percentiles in ms. */
export function latencySeries(range: Range, service?: string): SeriesPoint[] {
  const rng = mulberry32(seedFor('latency', service))
  const n = RANGE_POINTS[range]
  const base = 120 + rng() * 60
  const out: SeriesPoint[] = []
  for (let i = 0; i < n; i++) {
    const wave = Math.sin((i / n) * Math.PI * (range === '24h' ? 2 : 6)) * base * 0.35
    const noise = () => (rng() - 0.5) * base * 0.18
    // One visible incident spike for realism
    const spikeIdx = Math.floor(n * 0.62)
    const spike = i >= spikeIdx && i < spikeIdx + Math.max(2, Math.round(n * 0.06)) ? base * 1.9 : 0
    const p50 = base + wave * 0.5 + noise() + spike * 0.35
    out.push({
      label: rangeLabel(i, n, range),
      values: {
        p50: Math.round(p50),
        p95: Math.round(p50 * 2.1 + wave + noise() + spike),
        p99: Math.round(p50 * 3.4 + wave * 1.4 + noise() + spike * 1.6),
      },
    })
  }
  return out
}

/** Request volume in thousands. */
export function volumeSeries(range: Range, service?: string): SeriesPoint[] {
  const rng = mulberry32(seedFor('volume', service))
  const n = RANGE_POINTS[range]
  const out: SeriesPoint[] = []
  for (let i = 0; i < n; i++) {
    const wave = Math.sin((i / n) * Math.PI * (range === '24h' ? 2 : 8)) * 0.3 + 0.85
    out.push({
      label: rangeLabel(i, n, range),
      values: { requests: Math.round((42 + rng() * 14) * wave * 10) / 10 },
    })
  }
  return out
}

export interface MttrPoint extends SeriesPoint {
  /** minutes */
}

/** MTTR / time-to-detect trend in minutes. */
export function mttrSeries(range: Range, metric: 'mttr' | 'ttd'): SeriesPoint[] {
  const rng = mulberry32(seedFor(`mttr-${metric}`))
  const n = RANGE_POINTS[range]
  const drift = metric === 'mttr' ? -0.22 : -0.08
  const out: SeriesPoint[] = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const v = (metric === 'mttr' ? 52 : 11) * (1 + drift * t * 4)
    out.push({
      label: rangeLabel(i, n, range),
      values: {
        value: Math.max(metric === 'mttr' ? 12 : 2, Math.round(v + (rng() - 0.5) * 14)),
        target: metric === 'mttr' ? 30 : 5,
      },
    })
  }
  return out
}

const SEV_KEYS: Record<Severity, string> = { sev1: 'sev1', sev2: 'sev2', sev3: 'sev3', sev4: 'sev4' }

/** Incident counts bucketed over time, stacked by severity. */
export function incidentBuckets(range: Range): SeriesPoint[] {
  const rng = mulberry32(seedFor('buckets'))
  const n = range === '90d' ? 13 : range === '30d' ? 15 : range === '7d' ? 7 : 12
  const weights: Record<Severity, number> = { sev1: 0.06, sev2: 0.22, sev3: 0.44, sev4: 0.28 }
  const out: SeriesPoint[] = []
  for (let i = 0; i < n; i++) {
    const total = Math.max(1, Math.round((range === '90d' ? 26 : 9) * (0.55 + rng())))
    const values: Record<string, number> = {}
    let left = total
    ;(Object.keys(SEV_KEYS) as Severity[]).forEach((sev, idx) => {
      const isLast = idx === 3
      const take = isLast ? left : Math.min(left, Math.round(total * weights[sev] * (0.6 + rng() * 0.9)))
      values[SEV_KEYS[sev]] = take
      left -= take
    })
    out.push({ label: bucketLabel(i, n, range), values })
  }
  return out
}

function bucketLabel(i: number, n: number, range: Range): string {
  const d = new Date()
  if (range === '24h') {
    const h = new Date(d.getTime() - (n - 1 - i) * 2 * 3_600_000)
    return `${String(h.getHours()).padStart(2, '0')}:00`
  }
  const spanDays = range === '90d' ? 7 : range === '30d' ? 2 : 1
  const day = new Date(d.getTime() - (n - 1 - i) * spanDays * 86_400_000)
  return day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Severity distribution counts. */
export function severityDistribution(): Array<{ label: string; key: Severity; value: number }> {
  return [
    { label: 'SEV1 · Critical', key: 'sev1', value: 2 },
    { label: 'SEV2 · Major', key: 'sev2', value: 7 },
    { label: 'SEV3 · Minor', key: 'sev3', value: 14 },
    { label: 'SEV4 · Low', key: 'sev4', value: 9 },
  ]
}

/** 7 × 24 heatmap of when incidents start (local hour). */
export function incidentHeatmap(service?: string): number[][] {
  const rng = mulberry32(seedFor('heatmap', service))
  const matrix: number[][] = []
  for (let r = 0; r < 7; r++) {
    const row: number[] = []
    for (let c = 0; c < 24; c++) {
      const workHours = c >= 9 && c <= 18 ? 1.9 : c >= 19 && c <= 23 ? 1 : 0.45
      const weekday = r < 5 ? 1.25 : 0.5
      const v = rng() * 3.2 * workHours * weekday
      row.push(Math.round(v))
    }
    matrix.push(row)
  }
  return matrix
}
