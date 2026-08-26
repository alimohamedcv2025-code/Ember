import { useMemo, useState } from 'react'
import { ArrowUpDown } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/Tabs'
import { Skeleton } from '@/components/ui/Skeleton'
import { StackedBarChart } from '@/components/charts/StackedBarChart'
import { AreaChart } from '@/components/charts/AreaChart'
import { DonutChart } from '@/components/charts/DonutChart'
import { Heatmap } from '@/components/charts/Heatmap'
import { UptimeBars } from '@/components/charts/UptimeBars'
import { useMockFetch } from '@/hooks/useMockFetch'
import { useData } from '@/context/DataContext'
import { incidentBuckets, incidentHeatmap, mttrSeries, severityDistribution } from '@/lib/metrics'
import { SEVERITY_META, severityChartColor } from '@/lib/status'
import { clamp, hashCode, mulberry32 } from '@/lib/utils'
import { SERVICES } from '@/lib/mock-data'
import type { Range, Severity } from '@/types'

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const SEV_SERIES = (Object.keys(SEVERITY_META) as Severity[]).map((s) => ({
  key: s,
  label: s.toUpperCase(),
  color: severityChartColor(s),
}))

type TopSortKey = 'incidents' | 'mttrMin' | 'uptime' | 'budget'

export default function AnalyticsPage() {
  const { services } = useData()
  const [range, setRange] = useState<Exclude<Range, '24h'>>('30d')
  const [serviceFilter, setServiceFilter] = useState('all')

  const ready = useMockFetch(() => true, [range, serviceFilter], 450)

  const buckets = useMemo(() => incidentBuckets(range), [range])
  const mttr = useMemo(() => mttrSeries(range, 'mttr'), [range])
  const heatmap = useMemo(
    () => incidentHeatmap(serviceFilter === 'all' ? undefined : serviceFilter),
    [serviceFilter],
  )
  const topServices = useMemo(() => buildTopServices(range), [range])

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Reliability trends across incidents, response and error budgets."
      />

      {/* Controls */}
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          ariaLabel="Date range"
          options={[
            { value: '7d', label: '7 days' },
            { value: '30d', label: '30 days' },
            { value: '90d', label: '90 days' },
          ]}
          value={range}
          onChange={(r) => setRange(r)}
        />
        <div className="flex items-center gap-3">
          <p className="hidden text-xs text-fg-faint sm:block">Updated 2 min ago</p>
          <Select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All services' },
              ...services.map((s) => ({ value: s.id, label: s.name })),
            ]}
            className="sm:w-44"
          />
        </div>
      </div>

      {!ready ? (
        <AnalyticsSkeleton />
      ) : (
        <>
          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Incident volume"
                description={`Stacked by severity · ${range === '7d' ? 'daily' : range === '30d' ? 'two-day' : 'weekly'} buckets`}
              />
              <CardContent>
                <StackedBarChart
                  data={buckets}
                  series={SEV_SERIES}
                  height={230}
                  formatY={(n) => String(Math.round(n))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="Severity mix" description={`${buckets.reduce((a, b) => a + Object.values(b.values).reduce((x, y) => x + y!, 0), 0)} incidents`} />
              <CardContent>
                <DonutChart
                  size={160}
                  thickness={16}
                  data={severityDistribution().map((d) => ({
                    key: d.key,
                    label: d.key.toUpperCase(),
                    value: Math.round(d.value * (range === '90d' ? 3 : range === '30d' ? 1 : 0.25)),
                    color: severityChartColor(d.key),
                  }))}
                  centerLabel="incidents"
                />
              </CardContent>
            </Card>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Mean time to resolve" description="Solid: MTTR per bucket · dashed: 30m target" />
              <CardContent>
                <AreaChart
                  data={mttr}
                  series={[
                    { key: 'value', label: 'MTTR', color: 'var(--chart-1)' },
                    { key: 'target', label: 'Target', color: 'var(--chart-grid)', dashed: true },
                  ]}
                  height={210}
                  formatY={(n) => `${Math.round(n)}m`}
                  formatValue={(n) => `${Math.round(n)} min`}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="When incidents start" description="Local hour × weekday density" />
              <CardContent>
                <Heatmap matrix={heatmap} rowLabels={DAY_LABELS} />
              </CardContent>
            </Card>
          </section>

          <section className="mt-4">
            <TopServicesTable rows={topServices} />
          </section>
        </>
      )}
    </div>
  )
}

/* ------------------------------ top services ------------------------------ */

interface TopRow {
  id: string
  name: string
  status: string
  incidents: number
  mttrMin: number
  uptime: number
  budget: number
}

function buildTopServices(range: Range): TopRow[] {
  return SERVICES.map((s) => {
    const rng = mulberry32(hashCode(`${s.id}:${range}`))
    const incidents = Math.max(0, Math.round((1 - s.uptime90d / 100) * 420 * (0.7 + rng() * 0.6)))
    const mttrMin = Math.round(18 + rng() * 40)
    const budget = clamp(Math.round(100 - incidents * 2.4), 5, 99)
    return { id: s.id, name: s.name, status: s.status, incidents, mttrMin, uptime: s.uptime90d, budget }
  })
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-[300px] lg:col-span-2" />
        <Skeleton className="h-[300px]" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[280px]" />
        <Skeleton className="h-[280px]" />
      </div>
      <Skeleton className="h-[260px]" />
    </div>
  )
}

/* --------------------------- sortable data table -------------------------- */

const COLUMNS: Array<{ key: TopSortKey; label: string; width?: string }> = [
  { key: 'incidents', label: 'Incidents', width: 'w-24' },
  { key: 'mttrMin', label: 'Avg MTTR', width: 'w-24' },
  { key: 'uptime', label: 'Uptime 90d', width: 'w-28' },
  { key: 'budget', label: 'Error budget left', width: 'w-36' },
]

function TopServicesTable({ rows }: { rows: TopRow[] }) {
  const [sortKey, setSortKey] = useState<TopSortKey>('incidents')
  const [dir, setDir] = useState<'asc' | 'desc'>('desc')

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      if ((a[sortKey] as number) !== (b[sortKey] as number)) {
        const diff = (a[sortKey] as number) - (b[sortKey] as number)
        return dir === 'desc' ? -diff : diff
      }
      return a.name.localeCompare(b.name)
    })
  }, [rows, sortKey, dir])

  const toggle = (key: TopSortKey) => {
    if (key === sortKey) setDir((d) => (d === 'desc' ? 'asc' : 'desc'))
    else {
      setSortKey(key)
      setDir(key === 'uptime' || key === 'budget' ? 'asc' : 'desc')
    }
  }

  return (
    <Card>
      <CardHeader title="Service scorecard" description="Click a column to sort" />
      <CardContent className="overflow-x-auto pt-1">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="py-2.5 pr-4 text-[11px] font-semibold tracking-wider text-fg-faint uppercase">
                Service
              </th>
              {COLUMNS.map((col) => (
                <th key={col.key} scope="col" className={col.width + ' py-2.5 pr-4'}>
                  <button
                    onClick={() => toggle(col.key)}
                    className={
                      'flex items-center gap-1 text-[11px] font-semibold tracking-wider uppercase transition-colors hover:text-fg ' +
                      (sortKey === col.key ? 'text-brand-600 dark:text-brand-400' : 'text-fg-faint')
                    }
                    aria-label={`Sort by ${col.label}`}
                  >
                    {col.label}
                    <ArrowUpDown className="size-3" aria-hidden />
                  </button>
                </th>
              ))}
              <th scope="col" className="py-2.5 text-right text-[11px] font-semibold tracking-wider text-fg-faint uppercase">
                Last 60d
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((row) => {
              const svc = SERVICES.find((s) => s.id === row.id)
              return (
                <tr key={row.id} className="transition-colors hover:bg-surface-2/40">
                  <td className="py-3 pr-4">
                    <span className="flex items-center gap-2.5">
                      <StatusPill status={row.status} />
                      <span className="font-medium text-fg">{row.name}</span>
                    </span>
                  </td>
                  <td className="tnum py-3 pr-4 font-medium text-fg">{row.incidents}</td>
                  <td className="tnum py-3 pr-4 text-fg-muted">{row.mttrMin}m</td>
                  <td className="tnum py-3 pr-4 font-medium text-fg">{row.uptime.toFixed(2)}%</td>
                  <td className="py-3 pr-4">
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
                        <span
                          className={
                            'block h-full rounded-full ' +
                            (row.budget > 50 ? 'bg-success-500' : row.budget > 20 ? 'bg-warning-500' : 'bg-danger-500')
                          }
                          style={{ width: `${row.budget}%` }}
                        />
                      </span>
                      <span className="tnum text-xs text-fg-muted">{row.budget}%</span>
                    </span>
                  </td>
                  <td className="w-40 py-3 pl-2">
                    {svc && <UptimeBars days={svc.history.slice(-60)} height={18} />}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function StatusPill({ status }: { status: string }) {
  const cls =
    status === 'operational'
      ? 'bg-success-500'
      : status === 'degraded'
        ? 'bg-warning-500'
        : status === 'outage'
          ? 'bg-danger-500'
          : 'bg-info-500'
  return <span className={'size-2 shrink-0 rounded-full ' + cls} aria-hidden />
}
