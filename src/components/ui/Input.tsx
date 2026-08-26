import { forwardRef, useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const FIELD_BASE =
  'w-full rounded-lg border bg-surface px-3 text-sm text-fg placeholder:text-fg-faint transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 disabled:cursor-not-allowed disabled:opacity-60'

const FIELD_BORDER = 'border-border hover:border-border-strong'

function FieldShell({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label?: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-fg-muted">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-xs text-danger-600 dark:text-danger-400" role="alert">
          <AlertCircle className="size-3 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-fg-faint">{hint}</p>
      ) : null}
    </div>
  )
}

/* ---------------------------------- Input --------------------------------- */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  leftIcon?: LucideIcon
  rightSlot?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leftIcon: LeftIcon, rightSlot, className, id, ...rest },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? `in-${autoId}`
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-faint"
            aria-hidden
          />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            FIELD_BASE,
            FIELD_BORDER,
            'h-9',
            LeftIcon && 'pl-9',
            Boolean(rightSlot) && 'pr-9',
            error && 'border-danger-500 focus:ring-danger-500/30 focus:border-danger-500',
            className,
          )}
          {...rest}
        />
        {rightSlot && <div className="absolute top-1/2 right-2 -translate-y-1/2">{rightSlot}</div>}
      </div>
    </FieldShell>
  )
})

/* -------------------------------- Textarea -------------------------------- */

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, rows = 3, ...rest },
  ref,
) {
  const autoId = useId()
  const areaId = id ?? `ta-${autoId}`
  return (
    <FieldShell id={areaId} label={label} hint={hint} error={error}>
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(FIELD_BASE, FIELD_BORDER, 'py-2 leading-relaxed resize-y', className)}
        {...rest}
      />
    </FieldShell>
  )
})

/* --------------------------------- Select --------------------------------- */

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  options: SelectOption[]
}

/** Native select styled to match the design system — reliable & accessible. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, options, className, id, ...rest },
  ref,
) {
  const autoId = useId()
  const selectId = id ?? `sel-${autoId}`
  return (
    <FieldShell id={selectId} label={label} hint={hint}>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={cn(
            FIELD_BASE,
            FIELD_BORDER,
            'h-9 cursor-pointer appearance-none pr-8',
            className,
          )}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-fg-faint"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </FieldShell>
  )
})
