export type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'maintenance'
export type MonitorType = 'http' | 'tcp' | 'heartbeat'

export interface ServiceDay {
  date: string
  /** 0 operational · 1 degraded · 2 outage */
  level: 0 | 1 | 2
  pct: number
}

export interface Service {
  id: string
  name: string
  description: string
  status: ServiceStatus
  monitorType: MonitorType
  ownerTeam: string
  responseTimeMs: number
  uptime90d: number
  history: ServiceDay[]
  order: number
}

export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved'
export type Severity = 'sev1' | 'sev2' | 'sev3' | 'sev4'
export type TimelineKind = 'detection' | 'acknowledgement' | 'update' | 'note' | 'resolution'

export interface TimelineEvent {
  id: string
  at: string
  authorId?: string
  kind: TimelineKind
  message: string
}

export interface Incident {
  id: string
  ref: string
  title: string
  severity: Severity
  status: IncidentStatus
  serviceIds: string[]
  impact: string
  startedAt: string
  resolvedAt?: string
  commanderId: string
  subscriberIds: string[]
  updatesCount: number
  timeline: TimelineEvent[]
}

export interface TeamMember {
  id: string
  name: string
  role: string
  hue: number
}

export type ActivityType = 'incident' | 'update' | 'resolution' | 'service' | 'team'

export interface ActivityItem {
  id: string
  type: ActivityType
  actorId?: string
  message: string
  targetRef?: string
  at: string
}

export interface Notification {
  id: string
  kind: 'assigned' | 'mention' | 'status' | 'digest'
  title: string
  body: string
  at: string
  read: boolean
}

export interface Integration {
  id: string
  name: string
  description: string
  category: string
  connected: boolean
  hue: number
}

export interface SessionUser {
  name: string
  email: string
  role: string
  initials: string
}

export interface RotationMap {
  primary: string[]
  secondary: string[]
  escalation: string[]
}

export type Range = '24h' | '7d' | '30d' | '90d'
