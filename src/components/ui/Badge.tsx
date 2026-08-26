import type { ReactNode } from 'react'
import {
  INCIDENT_STATUS_META,
  SEVERITY_META,
  SERVICE_STATUS_META,
  statusBadgeCls,
} from '@/lib/status'
import type { IncidentStatus, Severity, ServiceStatus } from '@/types'

export function ServiceStatusBadge({ status }: { status: ServiceStatus }) {
  const meta = SERVICE_STATUS_META[status]
  return (
    <span className={statusBadgeCls(meta)}>
      <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden />
      {meta.label}
    </span>
  )
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  const meta = INCIDENT_STATUS_META[status]
  return (
    <span className={statusBadgeCls(meta)}>
      <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden />
      {meta.label}
    </span>
  )
}

export function SeverityBadge({ severity, compact = false }: { severity: Severity; compact?: boolean }) {
  const meta = SEVERITY_META[severity]
  return (
    <span className={statusBadgeCls(meta)} title={meta.label}>
      {compact ? meta.label.split('·')[0]!.trim() : meta.label}
    </span>
  )
}

export function Badge({
  children,
  variant = 'neutral',
  className,
}: {
  children: ReactNode
  variant?: 'neutral' | 'brand' | 'info' | 'warning' | 'danger' | 'success'
  className?: string
}) {
  const variants: Record<string, string> = {
    neutral: 'bg-surface-2 text-fg-muted ring-1 ring-inset ring-border',
    brand: 'bg-brand-500/10 text-brand-700 dark:text-brand-400 ring-1 ring-inset ring-brand-500/20',
    info: 'bg-info-50 text-info-700 dark:bg-info-500/10 dark:text-info-400 ring-1 ring-inset ring-info-500/20',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400 ring-1 ring-inset ring-warning-500/20',
    danger: 'bg-danger-50 text-danger-700 dark:bg-danger-500/10 dark:text-danger-400 ring-1 ring-inset ring-danger-500/20',
    success: 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400 ring-1 ring-inset ring-success-500/20',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${variants[variant]} ${className ?? ''}`}
    >
      {children}
    </span>
  )
}
