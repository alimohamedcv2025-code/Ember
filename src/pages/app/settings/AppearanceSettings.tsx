import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ACCENTS, useTheme } from '@/context/ThemeContext'
import type { ThemeMode } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'

const MODES: Array<{ value: ThemeMode; label: string; icon: typeof Sun; hint: string }> = [
  { value: 'light', label: 'Light', icon: Sun, hint: 'Warm paper, best in daylight' },
  { value: 'dark', label: 'Dark', icon: Moon, hint: 'Mission-control charcoal' },
  { value: 'system', label: 'System', icon: Monitor, hint: 'Follow your OS setting' },
]

export default function AppearanceSettings() {
  const { mode, setMode, accent, setAccent } = useTheme()

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Theme" description="Applies instantly and is remembered on this device." />
        <CardContent className="grid gap-3 pt-5 sm:grid-cols-3">
          {MODES.map((m) => {
            const selected = mode === m.value
            return (
              <button
                key={m.value}
                role="radio"
                aria-checked={selected}
                onClick={() => setMode(m.value)}
                className={cn(
                  'rounded-xl border p-3 text-left transition-all',
                  selected
                    ? 'border-brand-500 ring-2 ring-brand-500/25'
                    : 'border-border hover:border-border-strong',
                )}
              >
                {/* Mini preview */}
                <span className="block overflow-hidden rounded-lg border border-border" aria-hidden>
                  <span className={cn('flex h-14', m.value === 'dark' ? 'bg-[#1b1917]' : m.value === 'light' ? 'bg-[#f7f5f1]' : 'bg-gradient-to-r from-[#f7f5f1] from-50% to-[#1b1917] to-50%')}>
                    <span className="m-auto flex items-center gap-1.5 rounded-md border border-black/10 bg-white/80 px-2 py-1 dark:bg-stone-800">
                      <span className="size-2 rounded-full bg-brand-500" />
                      <span className="h-1 w-8 rounded bg-current opacity-20" />
                    </span>
                  </span>
                </span>
                <span className="mt-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-fg">
                    <m.icon className="size-3.5 text-fg-muted" aria-hidden />
                    {m.label}
                  </span>
                  {selected && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Check className="size-2.5" aria-hidden />
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[11px] text-fg-muted">{m.hint}</span>
              </button>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Accent color" description="Used for primary actions, active states and charts." />
        <CardContent className="pt-5">
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Accent color">
            {ACCENTS.map((a) => {
              const selected = accent === a.id
              return (
                <button
                  key={a.id}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAccent(a.id)}
                  title={a.name}
                  className={cn(
                    'group relative size-9 rounded-full transition-transform hover:scale-105',
                    selected && 'ring-2 ring-offset-2 ring-offset-surface',
                  )}
                  style={{ background: a.swatch, ['--tw-ring-color' as string]: a.swatch }}
                >
                  {selected && <Check className="absolute inset-0 m-auto size-4 text-white drop-shadow" aria-hidden />}
                </button>
              )
            })}
          </div>

          {/* Live preview strip */}
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface-2/40 p-4">
            <Button variant="primary" size="sm">Primary action</Button>
            <Badge variant="brand">brand badge</Badge>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-3">
              <div className="h-full w-2/3 rounded-full bg-brand-500" />
            </div>
            <span className="text-xs text-fg-muted">Live preview</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
