import { useId, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface TabItem {
  id: string
  label: string
  count?: number
}

interface TabsProps {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  className?: string
}

export function Tabs({ tabs, value, onChange, className }: TabsProps) {
  const groupId = useId()
  return (
    <div role="tablist" className={cn('flex items-center gap-1 border-b border-border', className)}>
      {tabs.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative -mb-px px-3 py-2 text-sm font-medium transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
              selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            <span className="flex items-center gap-1.5">
              {tab.label}
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'tnum rounded-md px-1.5 py-px text-[11px] font-medium',
                    selected ? 'bg-brand-500/12 text-brand-700 dark:text-brand-400' : 'bg-surface-2 text-fg-faint',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
            {selected && (
              <motion.span
                layoutId={`tab-underline-${groupId}`}
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

/* --------------------------- Segmented control ---------------------------- */

interface SegmentedControlProps<T extends string> {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (v: T) => void
  size?: 'sm' | 'md'
  className?: string
  ariaLabel?: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  className,
  ariaLabel,
}: SegmentedControlProps<T>) {
  const groupId = useId()
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center rounded-lg border border-border bg-surface-2 p-0.5',
        className,
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative rounded-md font-medium transition-colors',
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs',
              selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {selected && (
              <motion.span
                layoutId={`seg-${groupId}`}
                className="absolute inset-0 rounded-md border border-border bg-surface shadow-card"
                transition={{ type: 'spring', stiffness: 550, damping: 40 }}
              />
            )}
            <span className={cn('relative z-10', selected && 'text-fg')}>{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------- Simple tabs ------------------------------ */
// `useState` wrapper for when the parent doesn't need to own tab state.

export function LocalTabs(props: Omit<TabsProps, 'value' | 'onChange'> & { defaultValue: string }) {
  const [value, setValue] = useState(props.defaultValue)
  return <Tabs {...props} value={value} onChange={setValue} />
}
