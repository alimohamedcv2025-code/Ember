import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { SessionUser } from '@/types'
import { DEMO_CREDENTIALS, TAKEN_EMAILS } from '@/lib/mock-data'
import { EMAIL_RE, initials, sleep } from '@/lib/utils'

interface AuthContextValue {
  user: SessionUser | null
  login: (email: string, password: string) => Promise<void>
  loginDemo: () => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem('ember-session')
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(loadSession)
  const navigate = useNavigate()

  const persist = useCallback((u: SessionUser | null) => {
    setUser(u)
    if (u) localStorage.setItem('ember-session', JSON.stringify(u))
    else localStorage.removeItem('ember-session')
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      if (!EMAIL_RE.test(email)) throw new FieldError('email', 'Enter a valid email address.')
      if (password.length < 8) throw new FieldError('password', 'Password must be at least 8 characters.')
      await sleep(900)
      if (email.trim().toLowerCase() === 'locked@ember.dev') {
        throw new ServerError('This account has been locked by your administrator. Contact your workspace owner to restore access.')
      }
      persist({
        name: 'Maya Chen',
        email: email.trim(),
        role: 'Staff Engineer',
        initials: initials('Maya Chen'),
      })
      navigate('/app', { replace: true })
    },
    [persist, navigate],
  )

  const loginDemo = useCallback(async () => {
    await sleep(600)
    persist({
      name: 'Maya Chen',
      email: DEMO_CREDENTIALS.email,
      role: 'Staff Engineer · Incident Commander',
      initials: 'MC',
    })
    navigate('/app', { replace: true })
  }, [persist, navigate])

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      if (name.trim().length < 2) throw new FieldError('name', 'Enter your full name.')
      if (!EMAIL_RE.test(email)) throw new FieldError('email', 'Enter a valid work email.')
      if (password.length < 8) throw new FieldError('password', 'Use at least 8 characters.')
      await sleep(1100)
      if (TAKEN_EMAILS.includes(email.trim().toLowerCase())) {
        throw new FieldError('email', 'An account with this email already exists.')
      }
      persist({
        name: name.trim(),
        email: email.trim(),
        role: 'Incident Commander',
        initials: initials(name.trim()),
      })
      navigate('/app', { replace: true })
    },
    [persist, navigate],
  )

  const logout = useCallback(() => {
    persist(null)
    navigate('/', { replace: true })
  }, [persist, navigate])

  const value = useMemo(() => ({ user, login, loginDemo, signup, logout }), [user, login, loginDemo, signup, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export class FieldError extends Error {
  constructor(public field: 'name' | 'email' | 'password' | 'terms', message: string) {
    super(message)
    this.name = 'FieldError'
  }
}

export class ServerError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ServerError'
  }
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
