import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface ShellChrome {
  collapsed: boolean
  setCollapsed: (v: boolean | ((p: boolean) => boolean)) => void
}

export function RouteLoader({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-6" role="status" aria-label="Loading page">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-7 w-56 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-80 rounded-lg" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-shimmer h-32 rounded-xl" />
      ))}
    </div>
  )
}

export function AppShellFrame({
  sidebar,
  topbar,
  children,
}: {
  sidebar: (chrome: ShellChrome) => ReactNode
  topbar: (chrome: ShellChrome) => ReactNode
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useState<boolean>(
    () => localStorage.getItem('ember-sidebar') === '1',
  )

  useEffect(() => {
    localStorage.setItem('ember-sidebar', collapsed ? '1' : '0')
  }, [collapsed])

  const chrome: ShellChrome = { collapsed, setCollapsed }

  return (
    <div className="min-h-dvh bg-bg">
      {sidebar(chrome)}
      <div
        className={cn(
          'flex min-h-dvh flex-col transition-[padding-left] duration-200 ease-out',
          collapsed ? 'lg:pl-[68px]' : 'lg:pl-60',
        )}
      >
        {topbar(chrome)}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[110] focus:rounded-lg focus:bg-brand-600 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <main id="main-content" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
