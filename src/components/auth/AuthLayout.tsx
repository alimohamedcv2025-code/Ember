import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Flame } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

/** Split-screen shell shared by /login and /signup. */
export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[46%_1fr]">
      {/* Visual panel */}
      <aside className="relative hidden overflow-hidden bg-stone-900 lg:block" aria-hidden>
        <div className="bg-grid absolute inset-0 opacity-25" />
        <div
          className="absolute -bottom-40 -left-24 size-96 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--brand-500), transparent 70%)' }}
        />
        <Flame className="absolute top-10 left-8 size-8 text-brand-500" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <blockquote className="max-w-md">
            <p className="text-lg leading-relaxed font-medium text-stone-100">
              “The 3 a.m. page still happens. But with Ember it's a five-minute event instead of a career-defining
              ordeal.”
            </p>
            <footer className="mt-5 text-sm text-stone-400">
              Jonas Weber · SRE Lead, Northbeam Systems
            </footer>
          </blockquote>
          <div className="mt-10 flex items-center gap-2 text-xs text-stone-500">
            <ShieldCheck className="size-4" aria-hidden />
            SOC 2 Type II · GDPR ready · 99.99% uptime SLA
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link to="/" aria-label="Back to Ember home">
          <Logo />
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-xl font-semibold tracking-tight text-fg">{title}</h1>
          <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <div className="mx-auto w-full max-w-sm">{footer}</div>
      </main>
    </div>
  )
}
