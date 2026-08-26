import type {
  ActivityItem,
  Integration,
  Incident,
  Notification,
  Service,
  TeamMember,
} from '@/types'
import { mulberry32 } from '@/lib/utils'

/* ------------------------------------------------------------------------ */
/* Team                                                                      */
/* ------------------------------------------------------------------------ */

export const TEAM: TeamMember[] = [
  { id: 'm1', name: 'Maya Chen', role: 'Staff Engineer · IC', hue: 24 },
  { id: 'm2', name: 'Jonas Weber', role: 'SRE Lead', hue: 168 },
  { id: 'm3', name: 'Priya Nair', role: 'Backend Engineer', hue: 262 },
  { id: 'm4', name: 'Tom Okafor', role: 'Platform Engineer', hue: 204 },
  { id: 'm5', name: 'Sofía Reyes', role: 'Frontend Engineer', hue: 330 },
  { id: 'm6', name: 'Daniel Kim', role: 'Data Engineer', hue: 96 },
  { id: 'm7', name: 'Amara Diallo', role: 'Engineering Manager', hue: 42 },
  { id: 'm8', name: 'Lukas Berg', role: 'Security Engineer', hue: 350 },
]

export const memberById = (id: string): TeamMember =>
  TEAM.find((m) => m.id === id) ?? TEAM[0]!

/* ------------------------------------------------------------------------ */
/* Services                                                                  */
/* ------------------------------------------------------------------------ */

const now = new Date()
const iso = (offsetMinutes: number) =>
  new Date(now.getTime() - offsetMinutes * 60_000).toISOString()

function buildHistory(seed: number, badDays: Array<[number, 0 | 1 | 2]>): import('@/types').ServiceDay[] {
  const rng = mulberry32(seed)
  const days: import('@/types').ServiceDay[] = []
  const badMap = new Map(badDays)
  for (let i = 89; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000)
    const level = badMap.get(i) ?? 0
    const pct =
      level === 0
        ? Number((99.95 + rng() * 0.05).toFixed(3))
        : level === 1
          ? Number((97.5 + rng() * 2).toFixed(3))
          : Number((91 + rng() * 5).toFixed(3))
    days.push({ date: d.toISOString(), level, pct })
  }
  return days
}

type ServiceSeed = Omit<Service, 'history' | 'order'> & { badDays: Array<[number, 0 | 1 | 2]> }

const seeds: ServiceSeed[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    description: 'Public REST + GraphQL edge. Rate limiting, auth enforcement and request routing.',
    status: 'degraded',
    monitorType: 'http',
    ownerTeam: 'Platform',
    responseTimeMs: 214,
    uptime90d: 99.94,
    badDays: [[1, 1], [23, 1], [57, 2]],
  },
  {
    id: 'web-app',
    name: 'Web App',
    description: 'Customer-facing React application served from the CDN with SSR fallback.',
    status: 'operational',
    monitorType: 'http',
    ownerTeam: 'Web',
    responseTimeMs: 96,
    uptime90d: 100,
    badDays: [],
  },
  {
    id: 'checkout',
    name: 'Checkout',
    description: 'Cart, payment authorization and order placement pipeline.',
    status: 'operational',
    monitorType: 'http',
    ownerTeam: 'Payments',
    responseTimeMs: 188,
    uptime90d: 99.98,
    badDays: [[41, 1]],
  },
  {
    id: 'auth',
    name: 'Auth',
    description: 'Identity provider — SSO, SAML, sessions and token issuance.',
    status: 'operational',
    monitorType: 'http',
    ownerTeam: 'Platform',
    responseTimeMs: 74,
    uptime90d: 99.99,
    badDays: [[66, 1]],
  },
  {
    id: 'postgres',
    name: 'Postgres Cluster',
    description: 'Primary multi-AZ cluster with two streaming replicas.',
    status: 'degraded',
    monitorType: 'tcp',
    ownerTeam: 'Data Platform',
    responseTimeMs: 12,
    uptime90d: 99.91,
    badDays: [[1, 1], [2, 1]],
  },
  {
    id: 'redis',
    name: 'Redis Cache',
    description: 'ElastiCache fleet for session state and hot lookups.',
    status: 'operational',
    monitorType: 'tcp',
    ownerTeam: 'Data Platform',
    responseTimeMs: 3,
    uptime90d: 99.97,
    badDays: [[30, 1]],
  },
  {
    id: 'search',
    name: 'Search',
    description: 'OpenSearch-backed product and document search with typo tolerance.',
    status: 'maintenance',
    monitorType: 'http',
    ownerTeam: 'Search',
    responseTimeMs: 143,
    uptime90d: 99.85,
    badDays: [[12, 1], [13, 1], [44, 2]],
  },
  {
    id: 'media-cdn',
    name: 'Media CDN',
    description: 'Image and video delivery through signed URLs at 42 PoPs.',
    status: 'operational',
    monitorType: 'heartbeat',
    ownerTeam: 'Infrastructure',
    responseTimeMs: 38,
    uptime90d: 100,
    badDays: [],
  },
  {
    id: 'email',
    name: 'Email Delivery',
    description: 'Transactional email via provider failover — notifications and receipts.',
    status: 'operational',
    monitorType: 'http',
    ownerTeam: 'Growth',
    responseTimeMs: 240,
    uptime90d: 99.9,
    badDays: [[71, 1]],
  },
  {
    id: 'workers',
    name: 'Background Workers',
    description: 'Queue consumers for exports, webhooks and scheduled jobs.',
    status: 'operational',
    monitorType: 'heartbeat',
    ownerTeam: 'Platform',
    responseTimeMs: 860,
    uptime90d: 99.96,
    badDays: [[18, 1]],
  },
]

export const SERVICES: Service[] = seeds.map((s, i) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  status: s.status,
  monitorType: s.monitorType,
  ownerTeam: s.ownerTeam,
  responseTimeMs: s.responseTimeMs,
  uptime90d: s.uptime90d,
  history: buildHistory(i * 977 + 13, s.badDays),
  order: i,
}))

/* ------------------------------------------------------------------------ */
/* Incidents                                                                 */
/* ------------------------------------------------------------------------ */

let evCounter = 0
const ev = (
  minutesAgo: number,
  kind: import('@/types').TimelineKind,
  message: string,
  authorId?: string,
): import('@/types').TimelineEvent => ({
  id: `ev-${++evCounter}`,
  at: iso(minutesAgo),
  kind,
  message,
  authorId,
})

/** Anchor point N days ago, shifted forward by `minutesAfterStart`. */
const daysAgoAt = (days: number, minutesAfterStart = 0): string =>
  new Date(now.getTime() - (days * 1440 - minutesAfterStart) * 60_000).toISOString()

/** Timeline event anchored to an incident that started `days` days ago. */
const tEv = (
  days: number,
  minutesAfterStart: number,
  kind: import('@/types').TimelineKind,
  message: string,
  authorId?: string,
): import('@/types').TimelineEvent => ({
  id: `ev-${++evCounter}`,
  at: daysAgoAt(days, minutesAfterStart),
  kind,
  message,
  authorId,
})

export const INCIDENTS: Incident[] = [
  {
    id: 'inc-2041',
    ref: 'INC-2041',
    title: 'API latency spikes in eu-west-1',
    severity: 'sev2',
    status: 'monitoring',
    serviceIds: ['api-gateway', 'postgres'],
    impact:
      'P99 latency elevated to ~2.1s for EU customers. Checkout conversion unaffected; read traffic served from replicas.',
    startedAt: iso(184),
    commanderId: 'm1',
    subscriberIds: ['m1', 'm2', 'm7', 'm3'],
    updatesCount: 6,
    timeline: [
      ev(184, 'detection', 'Monitor `api-edge-p99` breached the 800ms threshold for 5 consecutive intervals.', undefined),
      ev(181, 'acknowledgement', 'Maya acknowledged the page and opened the incident channel #inc-2041.', 'm1'),
      ev(176, 'update', 'Correlated with replica lag on postgres-eu-2 — lag climbing past 40s. Failing reads over to eu-1.', 'm2'),
      ev(158, 'update', 'Traffic shifted. P99 recovering on the gateway but still above SLO for write-heavy routes.', 'm3'),
      ev(121, 'note', 'Root cause hypothesis: vacuum storm on orders table starving I/O during nightly rollup.', 'm1'),
      ev(64, 'update', 'Rolled out connection-pool tuning to eu-west-1. Lag trending to zero over the last 10 minutes.', 'm2'),
      ev(22, 'update', 'Error rate back to baseline for 20 minutes. Moving to monitoring; keeping the channel open overnight.', 'm1'),
    ],
  },
  {
    id: 'inc-2040',
    ref: 'INC-2040',
    title: 'Search indexer falling behind on document sync',
    severity: 'sev3',
    status: 'investigating',
    serviceIds: ['search'],
    impact: 'New documents may take up to 15 minutes to appear in search results.',
    startedAt: iso(52),
    commanderId: 'm6',
    subscriberIds: ['m6', 'm7'],
    updatesCount: 2,
    timeline: [
      ev(52, 'detection', 'Heartbeat monitor flagged stale index watermark (>10min).', undefined),
      ev(47, 'acknowledgement', 'Daniel picked up the page, checking consumer group offsets.', 'm6'),
      ev(31, 'update', 'Bulk queue depth at 48k — appears tied to this morning’s reindex deploy.', 'm6'),
    ],
  },
  {
    id: 'inc-2039',
    ref: 'INC-2039',
    title: 'Elevated 5xx on checkout API during payment provider incident',
    severity: 'sev2',
    status: 'resolved',
    serviceIds: ['checkout', 'api-gateway'],
    impact: '~4% of checkout attempts failed for 38 minutes. Retries succeeded once the provider recovered.',
    startedAt: iso(60 * 26),
    resolvedAt: iso(60 * 25.4),
    commanderId: 'm4',
    subscriberIds: ['m4', 'm1', 'm7', 'm5'],
    updatesCount: 7,
    timeline: [
      ev(60 * 26, 'detection', 'Synthetic checkout check failing across all regions.', undefined),
      ev(60 * 25.9, 'acknowledgement', 'Tom acknowledged; tracing errors to upstream 502s from payment provider.', 'm4'),
      ev(60 * 25.6, 'update', 'Provider status page confirms an outage in their EU region. Enabled retry queue.', 'm4'),
      ev(60 * 25.4, 'resolution', 'Provider recovered. Confirmed 100 clean synthetic checkouts and closed the incident.', 'm4'),
    ],
  },
  {
    id: 'inc-2038',
    ref: 'INC-2038',
    title: 'Postgres replication lag caused stale dashboard reads',
    severity: 'sev3',
    status: 'resolved',
    serviceIds: ['postgres'],
    impact: 'Analytics dashboards showed data up to 6 minutes old.',
    startedAt: iso(60 * 49),
    resolvedAt: iso(60 * 46.5),
    commanderId: 'm3',
    subscriberIds: ['m3', 'm6'],
    updatesCount: 4,
    timeline: [
      ev(60 * 49, 'detection', 'Lag alert crossed 300s threshold.', undefined),
      ev(60 * 48.5, 'acknowledgement', 'Priya acknowledged and restarted the lagging logical replication slot.', 'm3'),
      ev(60 * 47.2, 'update', 'Slot caught up after dropping a bloated temp table.', 'm3'),
      ev(60 * 46.5, 'resolution', 'Lag under 5s for 30 minutes. Resolved.', 'm3'),
    ],
  },
  {
    id: 'inc-2037',
    ref: 'INC-2037',
    title: 'Search cluster node replacement triggered partial outage',
    severity: 'sev2',
    status: 'resolved',
    serviceIds: ['search'],
    impact: 'Search unavailable for ~11% of requests for 22 minutes.',
    startedAt: iso(60 * 24 * 12),
    resolvedAt: daysAgoAt(12, 22),
    commanderId: 'm2',
    subscriberIds: ['m2', 'm6', 'm7'],
    updatesCount: 5,
    timeline: [
      tEv(12, 0, 'detection', 'OpenSearch node os-3 left the cluster unexpectedly.'),
      tEv(12, 3, 'acknowledgement', 'Jonas acknowledged and began shard reallocation.', 'm2'),
      tEv(12, 14, 'update', 'Cluster green after rebalancing; added rack-awareness rule to prevent repeat.', 'm2'),
      tEv(12, 22, 'resolution', 'Monitoring clean. Resolved and postmortem scheduled.', 'm2'),
    ],
  },
  {
    id: 'inc-2036',
    ref: 'INC-2036',
    title: 'Redis failover flapped session storage in us-east-2',
    severity: 'sev3',
    status: 'resolved',
    serviceIds: ['redis', 'auth'],
    impact: 'Some users were logged out once during the failover window.',
    startedAt: iso(60 * 24 * 19),
    resolvedAt: daysAgoAt(19, 41),
    commanderId: 'm4',
    subscriberIds: ['m4', 'm8'],
    updatesCount: 4,
    timeline: [
      tEv(19, 0, 'detection', 'Sentinel reported master switch three times in five minutes.'),
      tEv(19, 4, 'acknowledgement', 'Tom acknowledged; pinned clients to a stable endpoint.', 'm4'),
      tEv(19, 17, 'update', 'Network microburst identified between AZ pairs.', 'm4'),
      tEv(19, 41, 'resolution', 'Failover stable since pinning. Resolved.', 'm4'),
    ],
  },
  {
    id: 'inc-2035',
    ref: 'INC-2035',
    title: 'Email provider throttling delayed notification fan-out',
    severity: 'sev4',
    status: 'resolved',
    serviceIds: ['email'],
    impact: 'Notification emails delayed up to 25 minutes.',
    startedAt: iso(60 * 24 * 26),
    resolvedAt: daysAgoAt(26, 55),
    commanderId: 'm5',
    subscriberIds: ['m5', 'm7'],
    updatesCount: 3,
    timeline: [
      tEv(26, 0, 'detection', 'Queue depth alarm on outbound email topic.'),
      tEv(26, 15, 'acknowledgement', 'Sofía acknowledged; provider confirmed a throttle window.', 'm5'),
      tEv(26, 55, 'resolution', 'Queue drained. Resolved.', 'm5'),
    ],
  },
  {
    id: 'inc-2034',
    ref: 'INC-2034',
    title: 'Worker pool exhausted during quarterly export surge',
    severity: 'sev3',
    status: 'resolved',
    serviceIds: ['workers'],
    impact: 'CSV exports queued behind schedule for ~35 minutes.',
    startedAt: iso(60 * 24 * 33),
    resolvedAt: daysAgoAt(33, 35),
    commanderId: 'm6',
    subscriberIds: ['m6', 'm2'],
    updatesCount: 4,
    timeline: [
      tEv(33, 0, 'detection', 'Export latency SLO burn alert fired.'),
      tEv(33, 7, 'acknowledgement', 'Daniel acknowledged and scaled consumers 3x.', 'm6'),
      tEv(33, 23, 'update', 'Backlog cleared; autoscale rule updated to react faster.', 'm6'),
      tEv(33, 35, 'resolution', 'Resolved.', 'm6'),
    ],
  },
  {
    id: 'inc-2033',
    ref: 'INC-2033',
    title: 'CDN cache purge misconfiguration served stale media',
    severity: 'sev4',
    status: 'resolved',
    serviceIds: ['media-cdn'],
    impact: 'Product images up to 24h stale for 0.3% of sessions.',
    startedAt: iso(60 * 24 * 41),
    resolvedAt: daysAgoAt(41, 18),
    commanderId: 'm5',
    subscriberIds: ['m5'],
    updatesCount: 2,
    timeline: [
      tEv(41, 0, 'detection', 'Support flagged mismatched thumbnails.'),
      tEv(41, 18, 'resolution', 'Purge key fixed globally. Resolved.', 'm5'),
    ],
  },
  {
    id: 'inc-2032',
    ref: 'INC-2032',
    title: 'Auth token refresh failures for SAML customers',
    severity: 'sev2',
    status: 'resolved',
    serviceIds: ['auth'],
    impact: 'Two enterprise tenants could not refresh tokens for 17 minutes.',
    startedAt: iso(60 * 24 * 52),
    resolvedAt: daysAgoAt(52, 17),
    commanderId: 'm8',
    subscriberIds: ['m8', 'm1', 'm7'],
    updatesCount: 5,
    timeline: [
      tEv(52, 0, 'detection', 'Error-rate anomaly on /token endpoint for two org IDs.'),
      tEv(52, 3, 'acknowledgement', 'Lukas acknowledged; found an expired metadata cache entry.', 'm8'),
      tEv(52, 9, 'update', 'Cache invalidation deployed; refresh success back to 100%.', 'm8'),
      tEv(52, 17, 'resolution', 'Resolved. Added regression test for metadata rollover.', 'm8'),
    ],
  },
  {
    id: 'inc-2031',
    ref: 'INC-2031',
    title: 'Nightly rollup job overlapped peak traffic window',
    severity: 'sev4',
    status: 'resolved',
    serviceIds: ['workers', 'postgres'],
    impact: 'Minor write latency increase, no customer reports.',
    startedAt: iso(60 * 24 * 58),
    resolvedAt: daysAgoAt(58, 65),
    commanderId: 'm3',
    subscriberIds: ['m3', 'm6'],
    updatesCount: 2,
    timeline: [
      tEv(58, 0, 'detection', 'Latency correlation alert on rollup overlap.'),
      tEv(58, 40, 'note', 'Rollup rescheduled to 02:00 UTC to avoid peak traffic.', 'm3'),
      tEv(58, 65, 'resolution', 'No recurrence overnight. Resolved.', 'm3'),
    ],
  },
  {
    id: 'inc-2030',
    ref: 'INC-2030',
    title: 'Gateway config push dropped 1% of routes',
    severity: 'sev3',
    status: 'resolved',
    serviceIds: ['api-gateway'],
    impact: 'Intermittent 404s on two beta endpoints.',
    startedAt: iso(60 * 24 * 63),
    resolvedAt: daysAgoAt(63, 29),
    commanderId: 'm2',
    subscriberIds: ['m2', 'm4', 'm1'],
    updatesCount: 4,
    timeline: [
      tEv(63, 0, 'detection', 'Route conformance check failed post-deploy.'),
      tEv(63, 8, 'acknowledgement', 'Jonas acknowledged; rolled back the push.', 'm2'),
      tEv(63, 29, 'resolution', 'Template merge bug fixed. Resolved.', 'm2'),
    ],
  },
  {
    id: 'inc-2029',
    ref: 'INC-2029',
    title: 'Certificate rotation briefly broke webhook deliveries',
    severity: 'sev4',
    status: 'resolved',
    serviceIds: ['workers'],
    impact: 'Outbound webhooks retried for up to 9 minutes.',
    startedAt: iso(60 * 24 * 70),
    resolvedAt: daysAgoAt(70, 9),
    commanderId: 'm4',
    subscriberIds: ['m4'],
    updatesCount: 2,
    timeline: [
      tEv(70, 0, 'detection', 'TLS handshake error spike on egress.'),
      tEv(70, 9, 'resolution', 'Rotation completed normally. Resolved.', 'm4'),
    ],
  },
  {
    id: 'inc-2028',
    ref: 'INC-2028',
    title: 'Region failover drill exposed missing health checks',
    severity: 'sev4',
    status: 'resolved',
    serviceIds: ['api-gateway', 'auth'],
    impact: 'No customer impact — planned exercise.',
    startedAt: iso(60 * 24 * 78),
    resolvedAt: daysAgoAt(78, 45),
    commanderId: 'm7',
    subscriberIds: ['m7', 'm2', 'm8', 'm1'],
    updatesCount: 3,
    timeline: [
      tEv(78, 0, 'detection', 'Drill kicked off per change ticket CHG-884.'),
      tEv(78, 25, 'note', 'Two services lacked deep health endpoints — follow-ups filed.', 'm7'),
      tEv(78, 45, 'resolution', 'Drill complete. Resolved.', 'm7'),
    ],
  },
]

/* ------------------------------------------------------------------------ */
/* Activity feed                                                             */
/* ------------------------------------------------------------------------ */

export const ACTIVITY: ActivityItem[] = [
  { id: 'a1', type: 'incident', actorId: 'm1', message: 'opened incident', targetRef: 'INC-2041', at: iso(184) },
  { id: 'a2', type: 'service', message: 'API Gateway entered degraded state', targetRef: undefined, at: iso(186) },
  { id: 'a3', type: 'update', actorId: 'm2', message: 'posted an update on', targetRef: 'INC-2041', at: iso(64) },
  { id: 'a4', type: 'team', actorId: 'm7', message: 'added Lukas Berg to the on-call rotation', targetRef: undefined, at: iso(60 * 9) },
  { id: 'a5', type: 'incident', actorId: 'm6', message: 'opened incident', targetRef: 'INC-2040', at: iso(52) },
  { id: 'a6', type: 'resolution', actorId: 'm4', message: 'resolved', targetRef: 'INC-2039', at: iso(60 * 25.4) },
  { id: 'a7', type: 'service', message: 'Search entered scheduled maintenance', targetRef: undefined, at: iso(60 * 27) },
  { id: 'a8', type: 'update', actorId: 'm3', message: 'posted an update on', targetRef: 'INC-2038', at: iso(60 * 47.2) },
  { id: 'a9', type: 'team', actorId: 'm8', message: 'enabled Slack alert routing for SEV1 pages', targetRef: undefined, at: iso(60 * 52) },
  { id: 'a10', type: 'resolution', actorId: 'm2', message: 'resolved', targetRef: 'INC-2037', at: daysAgoAt(12, 22) },
]

/* ------------------------------------------------------------------------ */
/* Notifications                                                             */
/* ------------------------------------------------------------------------ */

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', kind: 'assigned', title: 'You are commanding INC-2041', body: 'API latency spikes in eu-west-1 was escalated to you as incident commander.', at: iso(180), read: false },
  { id: 'n2', kind: 'status', title: 'INC-2041 moved to monitoring', body: 'Error rate has been at baseline for 20 minutes.', at: iso(21), read: false },
  { id: 'n3', kind: 'mention', title: 'Jonas mentioned you', body: '“@maya can you sanity-check the pool numbers before we scale?”', at: iso(58), read: false },
  { id: 'n4', kind: 'assigned', title: 'INC-2040 needs an update', body: 'Search indexer incident has had no stakeholder update in 45 minutes.', at: iso(12), read: true },
  { id: 'n5', kind: 'digest', title: 'Weekly reliability digest', body: 'MTTR down 18% QoQ. Uptime held at 99.98% across tier-1 services.', at: iso(60 * 30), read: true },
]

/* ------------------------------------------------------------------------ */
/* Integrations                                                              */
/* ------------------------------------------------------------------------ */

export const INTEGRATIONS: Integration[] = [
  { id: 'slack', name: 'Slack', description: 'Incident channels, stakeholder threads and slash-command triage.', category: 'Chat', connected: true, hue: 160 },
  { id: 'github', name: 'GitHub', description: 'Link incidents to repos, auto-attach fix PRs to timelines.', category: 'Source control', connected: true, hue: 260 },
  { id: 'datadog', name: 'Datadog', description: 'Pull monitors and metrics directly into Ember detections.', category: 'Monitoring', connected: false, hue: 220 },
  { id: 'grafana', name: 'Grafana', description: 'Embed dashboards on incident timelines and postmortems.', category: 'Monitoring', connected: false, hue: 24 },
  { id: 'jira', name: 'Jira', description: 'Create follow-up tickets from action items in one click.', category: 'Issue tracking', connected: true, hue: 200 },
  { id: 'linear', name: 'Linear', description: 'Sync postmortem action items to your engineering cycle.', category: 'Issue tracking', connected: false, hue: 280 },
  { id: 'opsgenie', name: 'Opsgenie', description: 'Two-way paging sync while migrating from legacy tooling.', category: 'Paging', connected: false, hue: 40 },
  { id: 'zendesk', name: 'Zendesk', description: 'Give support real-time status without pinging engineering.', category: 'Support', connected: false, hue: 120 },
]

/* ------------------------------------------------------------------------ */
/* On-call rotations                                                         */
/* ------------------------------------------------------------------------ */

export const ROTATIONS = {
  primary: ['m2', 'm4', 'm1', 'm7'] as string[],
  secondary: ['m4', 'm6', 'm5'] as string[],
  escalation: ['m2', 'm1', 'm7', 'm8'] as string[],
}

export const WORKSPACE_NAME = 'Northbeam Systems'

export const DEMO_CREDENTIALS = {
  email: 'maya@ember.dev',
  password: 'buildfaster42',
}

export const TAKEN_EMAILS = ['maya@ember.dev', 'jonas@ember.dev', 'priya@ember.dev']
