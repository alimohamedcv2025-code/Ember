import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { SEVERITY_META } from '@/lib/status'
import { useData } from '@/context/DataContext'
import { useToast } from '@/context/ToastContext'
import type { Severity } from '@/types'
import { cn } from '@/lib/utils'

export function CreateIncidentModal() {
  const { createOpen, setCreateOpen, services, createIncident } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [severity, setSeverity] = useState<Severity>('sev2')
  const [serviceIds, setServiceIds] = useState<string[]>([])
  const [impact, setImpact] = useState('')
  const [errors, setErrors] = useState<{ title?: string; services?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  const close = () => {
    setCreateOpen(false)
    setTitle('')
    setSeverity('sev2')
    setServiceIds([])
    setImpact('')
    setErrors({})
    setSubmitting(false)
  }

  const toggleService = (id: string) => {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
    setErrors((e) => ({ ...e, services: undefined }))
  }

  const submit = async () => {
    const next: typeof errors = {}
    if (title.trim().length < 6) next.title = 'Give it a short, searchable title (min. 6 characters).'
    if (serviceIds.length === 0) next.services = 'Select at least one affected service.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const incident = await createIncident({
        title: title.trim(),
        severity,
        serviceIds,
        impact: impact.trim() || undefined,
      })
      toast({
        title: `${incident.ref} opened`,
        description: 'The on-call rotation has been paged and an incident channel created.',
        variant: 'success',
      })
      close()
      navigate(`/app/incidents/${incident.id}`)
    } catch {
      toast({ title: 'Could not open the incident', description: 'Please try again.', variant: 'error' })
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={createOpen}
      onClose={close}
      title="Open an incident"
      description="Opening an incident immediately pages the on-call rotation and creates #incident channel."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => void submit()} loading={submitting}>
            Open incident
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input
          label="Title"
          placeholder="Elevated 5xx on checkout API in eu-west-1"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setErrors((er) => ({ ...er, title: undefined }))
          }}
          error={errors.title}
          autoFocus
        />

        <Select
          label="Severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value as Severity)}
          options={(Object.keys(SEVERITY_META) as Severity[]).map((s) => ({
            value: s,
            label: SEVERITY_META[s].label,
          }))}
        />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-fg-muted">Affected services</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Affected services">
            {services.map((s) => {
              const active = serviceIds.includes(s.id)
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleService(s.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all',
                    active
                      ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-400'
                      : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
                  )}
                >
                  {s.name}
                </button>
              )
            })}
          </div>
          {errors.services && (
            <p className="text-xs text-danger-600 dark:text-danger-400" role="alert">
              {errors.services}
            </p>
          )}
        </div>

        <Textarea
          label="Customer impact"
          hint="Optional — posted to the status page and stakeholder thread."
          placeholder="Checkout attempts are failing for ~12% of EU customers…"
          value={impact}
          onChange={(e) => setImpact(e.target.value)}
        />
      </form>
    </Modal>
  )
}
