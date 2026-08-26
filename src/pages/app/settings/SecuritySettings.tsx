import { useMemo, useState } from 'react'
import { Copy, KeyRound, Laptop, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'

interface SessionRow {
  id: string
  device: string
  browser: string
  location: string
  lastActive: string
  current?: boolean
}

const INITIAL_SESSIONS: SessionRow[] = [
  { id: 's1', device: 'MacBook Pro 16"', browser: 'Chrome 141', location: 'Berlin, DE', lastActive: 'Active now', current: true },
  { id: 's2', device: 'iPhone 16 Pro', browser: 'Safari Mobile', location: 'Berlin, DE', lastActive: '2 hours ago' },
  { id: 's3', device: 'Windows 11 Desktop', browser: 'Firefox 148', location: 'Amsterdam, NL', lastActive: '6 days ago' },
]

function scorePassword(pw: string): number {
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(4, s)
}

const STRENGTH = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent'] as const

export default function SecuritySettings() {
  const { toast } = useToast()

  // Password form
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({})
  const [savingPw, setSavingPw] = useState(false)
  const strength = useMemo(() => scorePassword(next), [next])

  const submitPassword = async () => {
    const errs: Record<string, string> = {}
    if (current.length < 8) errs.current = 'Enter your current password.'
    if (strength < 2) errs.next = 'Choose a stronger password (12+ chars, mixed case, number).'
    if (confirm !== next) errs.confirm = "Passwords don't match."
    setPwErrors(errs)
    if (Object.keys(errs).length) return

    setSavingPw(true)
    await new Promise((r) => setTimeout(r, 1000))
    setSavingPw(false)
    setCurrent('')
    setNext('')
    setConfirm('')
    toast({ title: 'Password changed', description: 'All other sessions were signed out.', variant: 'success' })
  }

  // 2FA
  const [twoFA, setTwoFA] = useState(false)
  const [setupStep, setSetupStep] = useState<'idle' | 'scan' | 'verify'>('idle')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState(false)

  const startTwoFa = (on: boolean) => {
    setTwoFA(false)
    if (!on) {
      toast({ title: 'Two-factor authentication disabled', variant: 'warning' })
      setSetupStep('idle')
    } else {
      setSetupStep('scan')
    }
  }

  const verifyCode = () => {
    if (!/^\d{6}$/.test(code)) {
      setCodeError(true)
      return
    }
    setCodeError(false)
    setTwoFA(true)
    setSetupStep('idle')
    setCode('')
    toast({ title: 'Two-factor authentication enabled', description: 'Backup codes were emailed to you.', variant: 'success' })
  }

  // Sessions
  const [sessions, setSessions] = useState(INITIAL_SESSIONS)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Change password" description="Minimum 8 characters. Longer is better." />
        <CardContent className="space-y-4 pt-5">
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            error={pwErrors.current}
          />
          <div>
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              error={pwErrors.next}
            />
            {next.length > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1 flex-1 rounded-full transition-colors',
                        i < strength
                          ? strength <= 1
                            ? 'bg-danger-500'
                            : strength === 2
                              ? 'bg-warning-500'
                              : 'bg-success-500'
                          : 'bg-surface-3',
                      )}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-fg-muted">{STRENGTH[strength]}</span>
              </div>
            )}
          </div>
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={pwErrors.confirm}
          />
          <div className="border-t border-border pt-4">
            <Button variant="primary" loading={savingPw} onClick={() => void submitPassword()}>
              Update password
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Two-factor authentication" description="Require a rotating code from your authenticator app at sign-in." />
        <CardContent className="space-y-4 pt-5">
          <label className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2.5">
              <Lock className="size-4 text-fg-faint" aria-hidden />
              <span>
                <span className="block text-[13px] font-medium text-fg">Authenticator app</span>
                <span className="text-xs text-fg-muted">TOTP · works with 1Password, Authy, Google Authenticator</span>
              </span>
            </span>
            <Switch checked={twoFA} onCheckedChange={startTwoFa} label="Two-factor authentication" />
          </label>

          {setupStep === 'scan' && (
            <div className="rounded-xl border border-dashed border-border p-4">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                {/* Decorative QR stand-in */}
                <svg viewBox="0 0 84 84" className="size-24 shrink-0 rounded-lg border border-border bg-white p-1.5 dark:bg-white" aria-label="QR code placeholder">
                  {Array.from({ length: 49 }).map((_, i) => {
                    const x = (i % 7) * 10 + 7
                    const y = Math.floor(i / 7) * 10 + 7
                    return (i * 13) % 5 < 3 ? <rect key={i} x={x} y={y} width={8} height={8} rx={1.5} fill="#1e1b16" /> : null
                  })}
                </svg>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-[13px] font-medium text-fg">Scan with your authenticator app</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                    Can't scan? Enter this secret manually:
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2 sm:justify-start">
                    <code className="tnum truncate rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] text-fg">
                      JBSW Y3DP EHPK 3PXP
                    </code>
                    <Button
                      variant="ghost"
                      size="iconSm"
                      aria-label="Copy setup key"
                      onClick={() => toast({ title: 'Setup key copied', variant: 'success' })}
                    >
                      <Copy className="size-3.5" aria-hidden />
                    </Button>
                  </div>
                  <div className="mt-3 flex items-end gap-2">
                    <Input
                      label="6-digit code"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value.replace(/\D/g, ''))
                        setCodeError(false)
                      }}
                      error={codeError ? 'Enter the 6 digits from your app.' : undefined}
                      className="w-32 text-center tracking-[0.35em]"
                    />
                    <Button variant="primary" onClick={verifyCode}>
                      Verify
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {twoFA && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-success-500/30 bg-success-50 px-3.5 py-3 dark:bg-success-500/10">
              <span className="flex items-center gap-2 text-[13px] font-medium text-success-700 dark:text-success-400">
                <ShieldCheck className="size-4" aria-hidden />
                Two-factor authentication is active
              </span>
              <Badge variant="success">Enabled</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Active sessions"
          actions={
            sessions.length > 1 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSessions((prev) => prev.filter((s) => s.current))
                  toast({ title: 'Signed out everywhere else', variant: 'success' })
                }}
              >
                Revoke others
              </Button>
            ) : undefined
          }
        />
        <CardContent className="pt-2">
          <ul className="-mx-2 divide-y divide-border">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-2 py-3">
                {s.device.toLowerCase().includes('iphone') ? (
                  <Smartphone className="size-4 shrink-0 text-fg-faint" aria-hidden />
                ) : (
                  <Laptop className="size-4 shrink-0 text-fg-faint" aria-hidden />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-fg">
                    {s.device}{' '}
                    <span className="font-normal text-fg-muted">· {s.browser}</span>
                    {s.current && (
                      <Badge variant="brand" className="ml-2 align-middle text-[10px]">
                        This device
                      </Badge>
                    )}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {s.location} · {s.lastActive}
                  </p>
                </div>
                {!s.current && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger-600 hover:text-danger-700 dark:text-danger-400"
                    onClick={() => {
                      setSessions((prev) => prev.filter((x) => x.id !== s.id))
                      toast({ title: `Revoked ${s.device}`, variant: 'info' })
                    }}
                  >
                    Revoke
                  </Button>
                )}
              </li>
            ))}
            {sessions.length === 1 && (
              <li className="px-2 py-3 text-xs text-fg-faint">
                Only this device remains — you're fully signed out elsewhere.
              </li>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="SSO & SAML" />
        <CardContent className="flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="size-4 text-fg-faint" aria-hidden />
            <p className="text-[13px] text-fg-muted">
              SAML single sign-on is configured by your workspace owner.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => toast({ title: 'Request sent to your workspace owner', variant: 'info' })}>
            Request access
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
