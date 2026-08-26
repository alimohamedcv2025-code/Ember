import type { IncidentStatus, ServiceStatus, Severity } from '@/types'
import { cn } from '@/lib/utils'

interface Meta {
  label: string
  badge: string
  dot: string
  pulse?: boolean
}

export const SERVICE_STATUS_META: Record<ServiceStatus, Meta> = {
  operational: {
    label: 'Operational',
    badge:
      'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    dot: 'bg-success-500',
  },
  degraded: {
    label: 'Degraded',
    badge:
      'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
    dot: 'bg-warning-500 animate-pulse-dot',
  },
  outage: {
    label: 'Outage',
    badge:
      'bg-danger-50 text-danger-700 dark:bg-danger-500/10 dark:text-danger-400',
    dot: 'bg-danger-500 animate-pulse-dot',
  },
  maintenance: {
    label: 'Maintenance',
    badge:
      'bg-info-50 text-info-700 dark:bg-info-500/10 dark:text-info-400',
    dot: 'bg-info-500',
  },
}

export const INCIDENT_STATUS_META: Record<IncidentStatus, Meta> = {
  investigating: {
    label: 'Investigating',
    badge:
      'bg-danger-50 text-danger-700 dark:bg-danger-500/10 dark:text-danger-400',
    dot: 'bg-danger-500 animate-pulse-dot',
  },
  identified: {
    label: 'Identified',
    badge:
      'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
    dot: 'bg-warning-500',
  },
  monitoring: {
    label: 'Monitoring',
    badge:
      'bg-info-50 text-info-700 dark:bg-info-500/10 dark:text-info-400',
    dot: 'bg-info-500 animate-pulse-dot',
  },
  resolved: {
    label: 'Resolved',
    badge:
      'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    dot: 'bg-success-500',
  },
}

export const SEVERITY_META: Record<Severity, Meta> = {
  sev1: {
    label: 'SEV1 · Critical',
    badge:
      'bg-danger-600 text-white dark:bg-danger-500 dark:text-white font-semibold',
    dot: 'bg-white',
  },
  sev2: {
    label: 'SEV2 · Major',
    badge:
      'bg-danger-50 text-danger-700 ring-1 ring-inset ring-danger-600/20 dark:bg-danger-500/15 dark:text-danger-400 dark:ring-danger-400/25',
    dot: 'bg-danger-500 animate-pulse-dot',
  },
  sev3: {
    label: 'SEV3 · Minor',
    badge:
      'bg-warning-50 text-warning-700 dark:bg-warning-500/12 dark:text-warning-400',
    dot: 'bg-warning-500',
  },
  sev4: {
    label: 'SEV4 · Low',
    badge:
      'bg-surface-2 text-fg-muted ring-1 ring-inset ring-border',
    dot: 'bg-fg-faint',
  },
}

export const SEVERITY_ORDER: Record<Severity, number> = {
  sev1: 0,
  sev2: 1,
  sev3: 2,
  sev4: 3,
}

export const INCIDENT_STATUSES: IncidentStatus[] = [
  'investigating',
  'identified',
  'monitoring',
  'resolved',
]

export const NEXT_STATUS_LABEL: Record<IncidentStatus, string> = {
  investigating: 'Mark as identified',
  identified: 'Begin monitoring',
  monitoring: 'Resolve incident',
  resolved: 'Reopen investigation',
}

export function severityChartColor(s: Severity): string {
  return (
    {
      sev1: 'var(--color-danger-500)',
      sev2: 'var(--brand-500)',
      sev3: 'var(--color-warning-500)',
      sev4: 'var(--fg-faint)',
    } satisfies Record<Severity, string>
  )[s]
}

export function statusBadgeCls(meta: Meta): string {
  return cn(
    'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap',
    meta.badge,
  )
}
