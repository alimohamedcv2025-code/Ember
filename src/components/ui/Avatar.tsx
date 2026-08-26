import { cn, initials } from '@/lib/utils'
import { hashCode } from '@/lib/utils'

const PALETTES = [
  'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300',
  'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300',
  'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300',
  'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-300',
  'bg-lime-100 text-lime-800 dark:bg-lime-500/20 dark:text-lime-300',
]

const SIZES = {
  xs: 'size-5 text-[10px]',
  sm: 'size-7 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-12 text-base',
}

export function Avatar({
  name,
  hue,
  size = 'md',
  className,
}: {
  name: string
  hue?: number
  size?: keyof typeof SIZES
  className?: string
}) {
  const palette = PALETTES[(hue ?? hashCode(name)) % PALETTES.length]
  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ring-1 ring-black/5 dark:ring-white/10',
        SIZES[size],
        palette,
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}

export function AvatarStack({
  names,
  hues,
  max = 4,
  size = 'sm',
}: {
  names: string[]
  hues?: number[]
  max?: number
  size?: keyof typeof SIZES
}) {
  const shown = names.slice(0, max)
  const overflow = names.length - shown.length
  return (
    <span className="inline-flex items-center">
      {shown.map((n, i) => (
        <Avatar
          key={n}
          name={n}
          hue={hues?.[i]}
          size={size}
          className={cn(i > 0 && '-ml-2', 'ring-2 ring-surface')}
        />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            '-ml-2 inline-flex items-center justify-center rounded-full bg-surface-2 font-semibold text-fg-muted ring-2 ring-surface',
            SIZES[size],
          )}
        >
          +{overflow}
        </span>
      )}
    </span>
  )
}
