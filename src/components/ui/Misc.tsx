import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/** Section entrance used across pages — subtle rise + fade. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StatCard({
  label,
  value,
  delta,
  deltaGood = true,
  caption,
  spark,
  className,
}: {
  label: string
  value: ReactNode
  delta?: string
  deltaGood?: boolean
  caption?: string
  spark?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-4 shadow-card transition-shadow hover:shadow-lift',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-fg-muted">{label}</p>
        {delta && (
          <span
            className={cn(
              'tnum rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
              deltaGood
                ? 'bg-success-50 text-success-700 dark:bg-success-500/12 dark:text-success-400'
                : 'bg-danger-50 text-danger-700 dark:bg-danger-500/12 dark:text-danger-400',
            )}
          >
            {delta}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div>
          <p className="tnum text-2xl font-semibold tracking-tight text-fg">{value}</p>
          {caption && <p className="mt-0.5 text-[11px] text-fg-faint">{caption}</p>}
        </div>
        {spark && <div className="pb-0.5 text-brand-500">{spark}</div>}
      </div>
    </div>
  )
}
