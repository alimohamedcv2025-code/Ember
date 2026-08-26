import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { Modal } from '@/components/ui/Modal'
import { SegmentedControl } from '@/components/ui/Tabs'
import { useToast } from '@/context/ToastContext'

const TIMEZONES = [
  { value: 'Europe/Berlin', label: 'Europe · Berlin (UTC+2)' },
  { value: 'Europe/London', label: 'Europe · London (UTC+1)' },
  { value: 'America/New_York', label: 'America · New York (UTC−4)' },
  { value: 'America/Los_Angeles', label: 'America · Los Angeles (UTC−7)' },
  { value: 'Asia/Singapore', label: 'Asia · Singapore (UTC+8)' },
]

export default function AccountSettings() {
  const { toast } = useToast()
  const [language, setLanguage] = useState('en-US')
  const [timezone, setTimezone] = useState('Europe/Berlin')
  const [clock, setClock] = useState<'12h' | '24h'>('24h')
  const [weekStart, setWeekStart] = useState<'mon' | 'sun'>('mon')
  const [autoDigest, setAutoDigest] = useState(true)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Workspace preferences" />
        <CardContent className="space-y-5 pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={[
                { value: 'en-US', label: 'English (US)' },
                { value: 'en-GB', label: 'English (UK)' },
                { value: 'de-DE', label: 'Deutsch' },
                { value: 'fr-FR', label: 'Français' },
              ]}
            />
            <Select
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              options={TIMEZONES}
            />
          </div>

          <div className="grid items-end gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-medium text-fg-muted">Time format</p>
              <SegmentedControl
                options={[
                  { value: '24h', label: '24-hour' },
                  { value: '12h', label: '12-hour' },
                ]}
                value={clock}
                onChange={(v) => setClock(v)}
              />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-fg-muted">Week starts on</p>
              <SegmentedControl
                options={[
                  { value: 'mon', label: 'Monday' },
                  { value: 'sun', label: 'Sunday' },
                ]}
                value={weekStart}
                onChange={(v) => setWeekStart(v)}
              />
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-2/40 p-3">
            <span>
              <span className="block text-[13px] font-medium text-fg">Weekly reliability digest</span>
              <span className="text-xs text-fg-muted">Monday morning summary of incidents, MTTR and budgets.</span>
            </span>
            <Switch checked={autoDigest} onCheckedChange={setAutoDigest} label="Weekly digest" />
          </label>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-danger-500/30 dark:border-danger-500/25">
        <CardHeader
          title={
            <span className="flex items-center gap-1.5 text-danger-600 dark:text-danger-400">
              <AlertTriangle className="size-3.5" aria-hidden /> Danger zone
            </span>
          }
        />
        <CardContent className="pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-fg">Delete this workspace</p>
              <p className="mt-0.5 max-w-md text-xs leading-relaxed text-fg-muted">
                All monitors, incident history and postmortems will be permanently erased after a 14-day grace period.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)} className="shrink-0 self-start sm:self-auto">
              Delete workspace…
            </Button>
          </div>
        </CardContent>
      </Card>

      <Modal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setConfirmText('')
        }}
        title="Delete workspace?"
        description="This action cannot be undone once the grace period ends."
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setDeleteOpen(false)
                setConfirmText('')
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirmText !== 'DELETE'}
              loading={deleting}
              onClick={() => void performDelete()}
            >
              Permanently delete
            </Button>
          </>
        }
      >
        <Input
          label={'Type "DELETE" to confirm'}
          placeholder="DELETE"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          error={undefined}
        />
      </Modal>
    </div>
  )

  async function performDelete() {
    setDeleting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setDeleting(false)
    setDeleteOpen(false)
    setConfirmText('')
    toast({
      title: 'Confirmation email sent',
      description: 'Workspace deletion requires final confirmation from maya@ember.dev within 24 hours.',
      variant: 'warning',
    })
  }
}
