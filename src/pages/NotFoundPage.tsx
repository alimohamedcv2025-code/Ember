import { Link, useLocation } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { buttonClasses } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'

export default function NotFoundPage() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface shadow-card">
        <Compass className="size-6 text-brand-500" aria-hidden />
      </div>
      <p className="tnum mt-6 font-mono text-sm text-fg-faint">404 · PAGE NOT FOUND</p>
      <h1 className="mt-2 max-w-md text-xl font-semibold tracking-tight text-fg">
        Nothing is burning at{' '}
        <span className="font-mono text-base text-fg-muted">{location.pathname}</span>
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
        The page you're looking for doesn't exist or was moved during a deploy.
      </p>
      <div className="mt-6 flex gap-2">
        <Link to="/" className={buttonClasses('secondary', 'md')}>
          Back to home
        </Link>
        <Link to="/app" className={buttonClasses('primary', 'md')}>
          {user ? 'Go to console' : 'Try the live demo'}
        </Link>
      </div>
    </div>
  )
}
