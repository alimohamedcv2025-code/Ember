import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type AccentId = 'ember' | 'crimson' | 'amber' | 'teal' | 'violet'

interface AccentDef {
  id: AccentId
  name: string
  swatch: string
  steps: [string, string, string] // 500, 600, 700
}

export const ACCENTS: AccentDef[] = [
  { id: 'ember', name: 'Ember', swatch: '#FF6B3D', steps: ['#ff6b3d', '#ee4d14', '#c93d0e'] },
  { id: 'crimson', name: 'Crimson', swatch: '#E5484D', steps: ['#e5484d', '#cd2b31', '#ab2328'] },
  { id: 'amber', name: 'Amber', swatch: '#F5A623', steps: ['#f5a623', '#db8c00', '#b36f00'] },
  { id: 'teal', name: 'Teal', swatch: '#2AB3A6', steps: ['#2ab3a6', '#128a7f', '#0c6b63'] },
  { id: 'violet', name: 'Violet', swatch: '#7A5AF8', steps: ['#7a5af8', '#6544e8', '#5234c4'] },
]

interface ThemeContextValue {
  mode: ThemeMode
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  accent: AccentId
  setAccent: (a: AccentId) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem('ember-theme')
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
  })
  const [accent, setAccentState] = useState<AccentId>(() => {
    const stored = localStorage.getItem('ember-accent')
    return ACCENTS.some((a) => a.id === stored) ? (stored as AccentId) : 'ember'
  })

  const resolved: 'light' | 'dark' =
    mode === 'system' ? (systemDark() ? 'dark' : 'light') : mode

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolved === 'dark')
  }, [resolved])

  useEffect(() => {
    if (mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      document.documentElement.classList.toggle('dark', mq.matches)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mode])

  useEffect(() => {
    const def = ACCENTS.find((a) => a.id === accent) ?? ACCENTS[0]!
    const root = document.documentElement.style
    root.setProperty('--brand-500', def.steps[0])
    root.setProperty('--brand-600', def.steps[1])
    root.setProperty('--brand-700', def.steps[2])
  }, [accent])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem('ember-theme', m)
  }, [])

  const setAccent = useCallback((a: AccentId) => {
    setAccentState(a)
    localStorage.setItem('ember-accent', a)
  }, [])

  const value = useMemo(
    () => ({ mode, resolved, setMode, accent, setAccent }),
    [mode, resolved, setMode, accent, setAccent],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
