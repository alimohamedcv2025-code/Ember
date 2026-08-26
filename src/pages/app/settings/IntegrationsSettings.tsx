import { useMemo, useState } from 'react'
import { Check, Search, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { BrandTile } from '@/components/ui/BrandIcons'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'

export default function IntegrationsSettings() {
  const { integrations, toggleIntegration } = useData()
  const { toast } = useToast()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const categories = useMemo(
    () => Array.from(new Set(integrations.map((i) => i.category))).sort(),
    [integrations],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return integrations.filter((i) => {
      if (category !== 'all' && i.category !== category) return false
      if (q && !i.name.toLowerCase().includes(q) && !i.description.toLowerCase().includes(q)) return false
      return true
    })
  }, [integrations, query, category])

  const connect = async (id: string) => {
    setBusyId(id)
    const ok = await toggleIntegration(id)
    setBusyId(null)
    const integration = integrations.find((i) => i.id === id)
    if (ok) {
      toast({
        title: `${integration?.name} connected`,
        description: 'Events will start flowing within a minute.',
        variant: 'success',
      })
    } else {
      await toggleIntegration(id) // revert failed connect
      toast({
        title: `${integration?.name} refused the connection`,
        description: 'The API key was rejected — check scopes and try again.',
        variant: 'error',
      })
    }
  }

  const disconnect = async (id: string) => {
    setBusyId(id)
    await toggleIntegration(id)
    setBusyId(null)
    toast({ title: 'Integration disconnected', variant: 'info' })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Search integrations…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={Search}
          className="flex-1"
        />
        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c, label: c }))]}
          className="sm:w-44"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No integrations match"
          description="Try another search term or clear the category filter."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery('')
                setCategory('all')
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((i) => {
            const busy = busyId === i.id
            return (
              <li key={i.id}>
                <Card className={i.connected ? '' : 'bg-surface/80'}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                      <BrandTile name={i.name} hue={i.hue} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                          <span className="truncate">{i.name}</span>
                          {i.connected && (
                            <Badge variant="success" className="shrink-0">
                              <Check className="size-3" aria-hidden />
                              Connected
                            </Badge>
                          )}
                        </p>
                        <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-relaxed text-fg-muted">
                          {i.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-[11px] font-medium tracking-wide text-fg-faint uppercase">{i.category}</span>
                      <div className="flex gap-1.5">
                        {i.connected ? (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => toast({ title: `${i.name} settings opened`, variant: 'info' })}>
                              <Settings2 className="size-3.5" aria-hidden />
                              Configure
                            </Button>
                            <Button variant="secondary" size="sm" loading={busy} disabled={busy} onClick={() => void disconnect(i.id)}>
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button variant="primary" size="sm" loading={busy} disabled={busy} onClick={() => void connect(i.id)}>
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
