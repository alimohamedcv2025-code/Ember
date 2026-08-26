import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <EmberMark className="size-7 shrink-0" />
      <span className="text-[15px] font-semibold tracking-tight text-fg">
        Ember
      </span>
    </span>
  )
}

export function EmberMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable="false">
      <rect width="32" height="32" rx="7" className="fill-stone-900 dark:fill-brand-600" />
      <path
        d="M16 6c1.2 3.4-.4 5.2-2.1 6.9-1.9 1.9-3.9 3.8-3.9 7.1a7.5 7.5 0 0 0 15 0c0-2.1-.8-3.8-1.9-5.4-.5.9-1.2 1.6-2.1 2 .3-4-1.7-8.3-5-10.6Z"
        className="fill-brand-500"
      />
    </svg>
  )
}
