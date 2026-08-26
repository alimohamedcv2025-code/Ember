import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GithubGlyph, GoogleGlyph } from '@/components/ui/BrandIcons'
import { FieldError, useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'

function score(pw: string): number {
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(4, s)
}

const LABELS = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent'] as const

export default function SignupPage() {
  const { signup } = useAuth()
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [terms, setTerms] = useState(false)

  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; terms?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const strength = useMemo(() => score(password), [password])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!terms) {
      setErrors({ terms: 'Please accept the terms to continue.' })
      return
    }
    setSubmitting(true)
    try {
      await signup(name, email, password)
      toast({ title: 'Welcome to Ember', description: 'Your workspace is ready — let’s add a monitor.', variant: 'success' })
    } catch (err) {
      setSubmitting(false)
      if (err instanceof FieldError) setErrors({ [err.field]: err.message })
      else setErrors({ email: 'Something went wrong. Please try again.' })
    }
  }

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Free for 14 days. No credit card required."
      footer={
        <p className="text-center text-xs text-fg-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4">
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          leftIcon={UserRound}
        />
        <Input
          label="Work email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={Mail}
        />

        <div>
          <Input
            label="Password"
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            leftIcon={Lock}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="rounded p-0.5 text-fg-faint transition-colors hover:text-fg"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />
          {password.length > 0 && (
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
              <span className="text-[11px] font-medium text-fg-muted">{LABELS[strength]}</span>
            </div>
          )}
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-fg-muted select-none">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => {
                setTerms(e.target.checked)
                setErrors((er) => ({ ...er, terms: undefined }))
              }}
              className="mt-0.5 size-3.5 rounded border-border-strong accent-[var(--brand-600)]"
            />
            I agree to the <span className="font-medium text-fg underline decoration-border underline-offset-2">Terms of Service</span>{' '}
            and <span className="font-medium text-fg underline decoration-border underline-offset-2">Privacy Policy</span>.
          </label>
          {errors.terms && (
            <p role="alert" className="mt-1 text-xs text-danger-600 dark:text-danger-400">
              {errors.terms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full justify-center"
          loading={submitting}
        >
          Create workspace
        </Button>

        <div className="flex items-center gap-3 pt-1" aria-hidden>
          <hr className="flex-1 border-border" />
          <span className="text-[11px] text-fg-faint">or</span>
          <hr className="flex-1 border-border" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => toast({ title: 'Google SSO is unavailable in this demo', variant: 'info' })}
          >
            <GoogleGlyph className="size-4" /> Google
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => toast({ title: 'GitHub SSO is unavailable in this demo', variant: 'info' })}
          >
            <GithubGlyph className="size-4" /> GitHub
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
