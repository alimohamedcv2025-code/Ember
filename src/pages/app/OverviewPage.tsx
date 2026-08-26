import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Flame,
  MessageSquare,
  Server,
  UserPlus,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/Misc'
import { Skeleton } from '@/components/ui/Skeleton'
import { SegmentedControl } from '@/components/ui/Tabs'
import { IncidentStatusBadge, SeverityBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Sparkline } from '@/components/charts/Sparkline'
import { AreaChart } from '@/components/charts/AreaChart'
import { DonutChart } from '@/components/charts/DonutChart'
import { useData } from '@/context/DataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useMockFetch } from '@/hooks/useMockFetch'
import { useNow } from '@/hooks/useNow'
import { ACTIVITY, memberById } from '@/lib/mock-data'
import { latencySeries, mttrSeries, severityDistribution } from '@/lib/metrics'
import { greeting, timeAgo } from '@/lib/utils'
import { severityChartColor } from '@/lib/status'
import type { Range } from '@/types'

const ACTIVITY_ICON: Record<string, { icon: LucideIcon; cls: string }> = {
  incident: { icon: Flame, cls: 'bg-danger-50 text-danger-600 dark:bg-danger-500/12 dark:text-danger-400' },
  update: { icon: MessageSquare, cls: 'bg-info-50 text-info-600 dark:bg-info-500/12 dark:text-info-400' },
  resolution: { icon: CheckCircle2, cls: 'bg-success-50 text-success-600 dark:bg-success-500/12 dark:text-success-400' },
  service: { icon: Server, cls: 'bg-violet-50 text-violet-600 dark:bg-violet-500/12 dark:text-violet-400' },
  team: { icon: UserPlus, cls: 'bg-warning-50 text-warning-700 dark:bg-warning-500/12 dark:text-warning-400' },
}

const CHART_SERIES = [
  { key: 'p50', label: 'p50', color: 'var(--chart-1)' },
  { key: 'p95', label: 'p95', color: 'var(--chart-3)' },
  { key: 'p99', label: 'p99', color: 'var(--chart-4)' },
]

interface OverviewData {
  openCount: number
  mttrLabel: string
  uptimeLabel: string
  budget: number
  openSpark: number[]
  mttrSpark: number[]
  uptimeSpark: number[]
}

function buildOverview(): OverviewData {
  const mttrValues = mttrSeries('30d', 'mttr').map((p) => p.values.value!)
  const ttdValues = mttrSeries('30d', 'ttd').map((p) => p.values.value!)

  return {
    openCount: 2,
    mttrLabel: '34m',
    uptimeLabel: '99.98%',
    budget: 87,
    openSpark: ttdValues.slice(-12),
    mttrSpark: mttrValues.slice(-12),
    uptimeSpark: [99.97, 99.98, 99.96, 99.98, 100, 99.99, 99.98],
  }
}

export default function OverviewPage() {
  const { user } = useAuth()
  const { activeIncidents, services, setCreateOpen } = useData()
  const { toast } = useToast()
  const now = useNow(30_000)

  const [range, setRange] = useState<Range>('24h')
  const kpis = useMockFetch(buildOverview, [], 500)
  const latency = useMemo(() => latencySeries(range), [range])

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">
            {greeting(now)}, {user?.name.split(' ')[0]}
          </h1>
          <p className="mt-0.5 text-sm text-fg-muted">
            {activeIncidents.length > 0
              ? `${activeIncidents.length} active incident${activeIncidents.length > 1 ? 's' : ''} need attention.`
              : 'All systems are calm. Good time to clear postmortem actions.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toast({
                title: 'status.northbeam.dev',
                description: 'Your public status page is live — link copied.',
                variant: 'info',
              })
            }
          >
            View status page
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            New incident
          </Button>
        </div>
      </header>

      {/* Active incidents */}
      {activeIncidents.length > 0 && (
        <section aria-label="Active incidents" className="space-y-2">
          {activeIncidents.slice(0, 2).map((inc) => (
            <Link
              key={inc.id}
              to={`/app/incidents/${inc.id}`}
              className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-card transition-all hover:border-brand-500/40 hover:shadow-lift"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-danger-50 dark:bg-danger-500/12">
                <Flame className="size-4 animate-pulse-dot text-danger-500" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <SeverityBadge severity={inc.severity} compact />
                  <span className="tnum font-mono text-xs text-fg-muted">{inc.ref}</span>
                  <span className="truncate text-sm font-medium text-fg">{inc.title}</span>
                </span>
                <span className="mt-0.5 block text-xs text-fg-muted">
                  Started {timeAgo(inc.startedAt, now.getTime())} · commanded by{' '}
                  {memberById(inc.commanderId).name}
                </span>
              </span>
              <IncidentStatusBadge status={inc.status} />
              <ChevronRight
                className="size-4 shrink-0 text-fg-faint transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                aria-hidden
              />
            </Link>
          ))}
        </section>
      )}

      {/* KPIs */}
      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {!kpis ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />)
        ) : (
          <>
            <StatCard
              label="Open incidents"
              value={kpis.openCount}
              delta="+2 this week"
              deltaGood={false}
              caption="vs 5 last week"
              spark={<Sparkline values={kpis.openSpark} width={84} height={26} />}
            />
            <StatCard
              label="MTTR · 30d"
              value={kpis.mttrLabel}
              delta="-18%"
              caption="median, all severities"
              spark={<Sparkline values={kpis.mttrSpark} width={84} height={26} />}
            />
            <StatCard
              label="Uptime · tier-1"
              value={kpis.uptimeLabel}
              caption="last 30 days"
              spark={<Sparkline values={kpis.uptimeSpark} width={84} height={26} />}
            />
            <StatCard
              label="Error budget"
              value={`${kpis.budget}%`}
              caption="of monthly budget remaining"
              spark={
                <div className="mb-2 h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-success-500" style={{ width: `${kpis.budget}%` }} />
                </div>
              }
            />
          </>
        )}
      </section>

      {/* Charts */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Response time"
            description="API gateway edge, percentiles across all routes"
            actions={
              <SegmentedControl
                size="sm"
                ariaLabel="Time range"
                options={[
                  { value: '24h', label: '24H' },
                  { value: '7d', label: '7D' },
                  { value: '30d', label: '30D' },
                ]}
                value={range}
                onChange={(r) => setRange(r)}
              />
            }
          />
          <CardContent>
            <AreaChart
              key={range}
              data={latency}
              series={CHART_SERIES}
              height={240}
              formatY={(n) => `${Math.round(n)}ms`}
              formatValue={(n) => `${Math.round(n)} ms`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Incidents by severity" description="Last 30 days" />
          <CardContent>
            {!kpis ? (
              <Skeleton className="mx-auto h-[168px] w-[168px] rounded-full" />
            ) : (
              <DonutChart
                size={168}
                data={severityDistribution().map((d) => ({
                  key: d.key,
                  label: d.label.replace(/ · .*/, ''),
                  value: d.value,
                  color: severityChartColor(d.key),
                }))}
                centerLabel="incidents"
              />
            )}
          </CardContent>
        </Card>
      </section>

      {/* Activity + services */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent activity"
            actions={
              <Link
                to="/app/incidents"
                className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                All incidents <ArrowRight className="size-3" aria-hidden />
              </Link>
            }
          />
          <CardContent className="pt-4">
            <ul className="-my-1 divide-y divide-border">
              {ACTIVITY.slice(0, 6).map((a) => {
                const meta = ACTIVITY_ICON[a.type]
                const Icon = meta.icon
                return (
                  <li key={a.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    {a.actorId ? (
                      <Avatar name={memberById(a.actorId).name} hue={memberById(a.actorId).hue} size="sm" />
                    ) : (
                      <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${meta.cls}`}>
                        <Icon className="size-3.5" aria-hidden />
                      </span>
                    )}
                    <p className="min-w-0 flex-1 text-[13px] leading-snug text-fg-muted">
                      {a.actorId && <span className="font-semibold text-fg">{memberById(a.actorId).name} </span>}
                      {a.message}
                      {a.targetRef && (
                        <>
                          {' '}
                          <Link
                            to={`/app/incidents/${a.targetRef.toLowerCase()}`}
                            className="tnum font-medium text-brand-600 hover:underline dark:text-brand-400"
                          >
                            {a.targetRef}
                          </Link>
                        </>
                      )}
                    </p>
                    <span className="shrink-0 pt-0.5 text-[11px] whitespace-nowrap text-fg-faint">
                      {timeAgo(a.at, now.getTime())}
                    </span>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Service health"
            description="Active degradation first, then lowest uptime"
            actions={
              <Link
                to="/app/services"
                className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                All services <ArrowRight className="size-3" aria-hidden />
              </Link>
            }
          />
          <CardContent className="pt-2">
            <ul className="-mx-2 divide-y divide-border">
              {[...services]
                .sort((a, b) => sevWeight(b.status) - sevWeight(a.status) || a.uptime90d - b.uptime90d)
                .slice(0, 5)
                .map((s) => (
                  <li key={s.id}>
                    <Link
                      to="/app/services"
                      className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-2/60"
                    >
                      <HealthDot status={s.status} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-fg">{s.name}</span>
                        <span className="text-[11px] text-fg-muted">{s.ownerTeam}</span>
                      </span>
                      <span className="tnum hidden w-16 text-right text-xs text-fg-muted sm:block">
                        {Math.round(s.responseTimeMs)}ms
                      </span>
                      <span className="tnum w-14 text-right text-xs font-semibold text-fg">
                        {s.uptime90d.toFixed(2)}%
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function HealthDot({ status }: { status: string }) {
  const cls =
    status === 'operational'
      ? 'bg-success-500'
      : status === 'degraded'
        ? 'bg-warning-500 animate-pulse-dot'
        : status === 'outage'
          ? 'bg-danger-500 animate-pulse-dot'
          : 'bg-info-500'
  return <span className={`size-2 shrink-0 rounded-full ${cls}`} aria-hidden />
}

function sevWeight(status: string): number {
  return ({ outage: 3, degraded: 2, maintenance: 1, operational: 0 })[status] ?? 0
}
