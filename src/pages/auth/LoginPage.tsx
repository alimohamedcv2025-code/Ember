import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GithubGlyph, GoogleGlyph } from '@/components/ui/BrandIcons'
import { useAuth, FieldError, ServerError } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { DEMO_CREDENTIALS } from '@/lib/mock-data'

export default function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setServerError(null)
    setErrors({})
    setSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      setSubmitting(false)
      if (err instanceof FieldError) setErrors({ [err.field]: err.message })
      else if (err instanceof ServerError) setServerError(err.message)
      else setServerError('Something went wrong. Please try again.')
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your incident command center."
      footer={
        <p className="text-center text-xs text-fg-muted">
          New to Ember?{' '}
          <Link to="/signup" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-lg border border-danger-500/30 bg-danger-50 px-3.5 py-3 dark:bg-danger-500/10">
            <p className="text-xs leading-relaxed font-medium text-danger-700 dark:text-danger-400">{serverError}</p>
          </div>
        )}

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

        <Input
          label="Password"
          type={showPw ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="••••••••"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-fg-muted select-none">
            <input
              type="checkbox"
              defaultChecked
              className="size-3.5 rounded border-border-strong accent-[var(--brand-600)]"
            />
            Keep me signed in
          </label>
          <button
            type="button"
            onClick={() => toast({ title: 'Reset link sent', description: 'Check your inbox for next steps.', variant: 'info' })}
            className="font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" variant="primary" className="w-full justify-center" loading={submitting}>
          Sign in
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

        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setEmail(DEMO_CREDENTIALS.email)
            setPassword(DEMO_CREDENTIALS.password)
            toast({
              title: 'Demo credentials filled',
              description: `${DEMO_CREDENTIALS.email} — press “Sign in”.`,
              variant: 'info',
            })
          }}
          className="w-full rounded-lg border border-dashed border-border px-3 py-2 text-xs text-fg-muted transition-colors hover:border-brand-500/50 hover:text-fg"
        >
          Just looking around? Fill demo credentials ({DEMO_CREDENTIALS.email})
        </button>
      </form>
    </AuthLayout>
  )
}
