import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Side = 'top' | 'bottom' | 'left' | 'right'

interface TooltipProps {
  label: string
  side?: Side
  children: ReactNode
  className?: string
}

const SIDE_CLASSES: Record<Side, string> = {
  top: 'bottom-full mb-1.5 left-1/2 -translate-x-1/2',
  bottom: 'top-full mt-1.5 left-1/2 -translate-x-1/2',
  right: 'left-full top-1/2 ml-1.5 -translate-y-1/2',
  left: 'right-full top-1/2 mr-1.5 -translate-y-1/2',
}

/** CSS-only tooltip — zero JS, works on hover and keyboard focus. */
export function Tooltip({ label, side = 'top', children, className }: TooltipProps) {
  return (
    <span className={cn('group/tt relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-[90] whitespace-nowrap rounded-md bg-stone-900 px-2 py-1 text-[11px] font-medium text-stone-50 opacity-0 shadow-pop transition-opacity delay-200 duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100 dark:bg-stone-800 dark:text-stone-100',
          SIDE_CLASSES[side],
        )}
      >
        {label}
      </span>
    </span>
  )
}
