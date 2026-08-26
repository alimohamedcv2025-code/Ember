import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  Check,
  FileText,
  Flame,
  Menu,
  MessageSquare,
  PlugZap,
  Radio,
  Search,
  Server,
  ShieldCheck,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { buttonClasses } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Sparkline } from '@/components/charts/Sparkline'
import { AreaChart } from '@/components/charts/AreaChart'
import { BrandTile } from '@/components/ui/BrandIcons'
import { latencySeries } from '@/lib/metrics'
import { cn } from '@/lib/utils'

const COMPANIES = ['Northwind Labs', 'Helios Energy', 'Craftwork', 'Vantage Systems', 'Bluefin', 'Arclight']

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-bg">
      <MarketingNav />
      <main>
        <Hero />
        <LogoBand />
        <Features />
        <HowItWorks />
        <SocialProof />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}

/* ---------------------------------- nav ----------------------------------- */

function MarketingNav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    ['#features', 'Features'],
    ['#product', 'Product'],
    ['#customers', 'Customers'],
    ['#pricing', 'Pricing'],
  ]

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b backdrop-blur-md transition-colors',
        scrolled ? 'border-border bg-bg/85' : 'border-transparent bg-bg/60',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-6">
        <Link to="/" aria-label="Ember home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          <Link to="/login" className={buttonClasses('ghost', 'md')}>
            Sign in
          </Link>
          <Link to="/signup" className={buttonClasses('primary', 'md')}>
            Get started
          </Link>
        </div>

        <button
          className="ml-auto rounded-lg p-2 text-fg-muted hover:bg-surface-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <nav className="space-y-1 px-4 py-4" aria-label="Mobile">
              {links.map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
                >
                  {label}
                </a>
              ))}
              <div className="flex gap-2 pt-3">
                <Link to="/login" className={cn(buttonClasses('secondary', 'md'), 'flex-1 justify-center')}>
                  Sign in
                </Link>
                <Link to="/signup" className={cn(buttonClasses('primary', 'md'), 'flex-1 justify-center')}>
                  Get started
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ---------------------------------- hero ---------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[480px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-16 text-center sm:pt-24">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-fg-muted shadow-card">
            <Radio className="size-3.5 animate-pulse-dot text-brand-500" aria-hidden />
            Trusted during 12,400 production incidents this year
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="mx-auto mt-6 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]"
        >
          When production breaks, respond in{' '}
          <span className="text-brand-600 dark:text-brand-400">minutes</span>, not hours.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty text-fg-muted sm:text-lg"
        >
          Ember unifies paging, incident timelines, stakeholder updates and postmortems into one calm
          command center — so your team fixes the fire instead of fighting the tools.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link to="/signup" className={cn(buttonClasses('primary', 'lg'), 'w-full justify-center sm:w-auto')}>
            Start free trial
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link to="/login" className={cn(buttonClasses('secondary', 'lg'), 'w-full justify-center sm:w-auto')}>
            Try the live demo
          </Link>
        </motion.div>
        <p className="mt-3 text-xs text-fg-faint">Free 14-day trial · No credit card · SOC 2 Type II</p>

        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14"
        >
          <ProductPreview />
        </motion.div>
      </div>
    </section>
  )
}

function ProductPreview() {
  const [tab, setTab] = useState<'overview' | 'timeline'>('overview')

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface text-left shadow-lift">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-border bg-surface-2/60 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-2.5 rounded-full bg-danger-400/70" />
          <i className="size-2.5 rounded-full bg-warning-400/70" />
          <i className="size-2.5 rounded-full bg-success-500/70" />
        </span>
        <span className="tnum mx-auto flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-fg-muted">
          <ShieldCheck className="size-3 text-success-500" aria-hidden />
          app.ember.dev/northbeam
        </span>
        <Badge variant="danger" className="gap-1.5">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-current" aria-hidden />
          LIVE
        </Badge>
      </div>

      <div className="grid grid-cols-[52px_1fr] max-sm:grid-cols-[44px_1fr]">
        {/* Icon rail */}
        <div className="flex flex-col items-center gap-1 border-r border-border py-3" aria-hidden>
          {[Search, Flame, Server, TrendingUp, CalendarDays].map((Icon, i) => (
            <span
              key={i}
              className={cn(
                'flex size-8 items-center justify-center rounded-lg',
                i === 1 ? 'bg-danger-50 text-danger-500 dark:bg-danger-500/15' : 'text-fg-faint',
              )}
            >
              <Icon className="size-4" />
            </span>
          ))}
        </div>

        <div className="p-4 sm:p-5">
          {/* Active incident strip */}
          <div className="flex items-center gap-3 rounded-xl border border-danger-500/25 bg-danger-50/70 p-3 dark:bg-danger-500/[0.07]">
            <Flame className="size-4 shrink-0 animate-pulse-dot text-danger-500" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-fg">API latency spikes in eu-west-1</p>
              <p className="text-[11px] text-fg-muted">INC-2041 · commanded by Maya Chen</p>
            </div>
            <Badge variant="danger" className="hidden sm:inline-flex">SEV2 · Major</Badge>
            <span className="tnum shrink-0 font-mono text-xs font-semibold text-danger-600 dark:text-danger-400">
              3h 04m
            </span>
          </div>

          {/* Mini stats */}
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { label: 'MTTR · 30d', value: '34m', delta: '-18%', spark: [52, 47, 49, 41, 38, 36, 34] },
              { label: 'Uptime', value: '99.98%', delta: '+0.02%', spark: [99.96, 99.97, 99.95, 99.98, 99.98, 100, 99.98] },
              { label: 'Open incidents', value: '2', delta: '-1', spark: [4, 5, 3, 4, 2, 3, 2] },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-surface-2/40 p-3">
                <p className="truncate text-[10px] font-medium tracking-wide text-fg-muted uppercase">{s.label}</p>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <p className="tnum text-lg font-semibold tracking-tight text-fg">{s.value}</p>
                  <Sparkline values={s.spark} width={54} height={20} color={s.delta.startsWith('-') ? 'var(--color-success-500)' : 'var(--brand-500)'} />
                </div>
              </div>
            ))}
          </div>

          {/* Interactive tab area */}
          <div className="mt-3 rounded-xl border border-border">
            <div role="tablist" aria-label="Preview sections" className="flex items-center gap-1 border-b border-border px-3 pt-2">
              {(['overview', 'timeline'] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    'rounded-t-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    tab === t ? 'border border-border border-b-surface bg-surface text-fg' : 'text-fg-muted hover:text-fg',
                    t === 'overview' ? '' : '',
                  )}
                >
                  {t === 'overview' ? 'Response time' : 'Incident timeline'}
                </button>
              ))}
            </div>
            <div className="h-[190px] p-3">
              <AnimatePresence mode="wait">
                {tab === 'overview' ? (
                  <motion.div
                    key="ov"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AreaChart
                      data={latencySeries('24h')}
                      series={[
                        { key: 'p50', label: 'p50', color: 'var(--chart-1)' },
                        { key: 'p95', label: 'p95', color: 'var(--chart-3)' },
                      ]}
                      height={158}
                      formatY={(n) => `${Math.round(n)}ms`}
                    />
                  </motion.div>
                ) : (
                  <motion.ol
                    key="tl"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3 pt-1"
                  >
                    {[
                      { t: '22m ago', who: 'Jonas Weber', msg: 'Connection-pool tuning rolled out to eu-west-1. Lag trending to zero.', cls: 'bg-info-50 text-info-600 dark:bg-info-500/15 dark:text-info-400' },
                      { t: '1h ago', who: 'Maya Chen', msg: 'Root cause hypothesis: vacuum storm starving I/O on orders table.', cls: 'bg-surface-2 text-fg-muted' },
                      { t: '2h ago', who: 'Monitor', msg: 'api-edge-p99 breached the 800ms threshold for 5 consecutive intervals.', cls: 'bg-danger-50 text-danger-500 dark:bg-danger-500/15' },
                    ].map((e, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ring-4 ring-surface', e.cls)}>
                          {i === 0 ? <Zap className="size-3" /> : i === 1 ? <MessageSquare className="size-3" /> : <Radio className="size-3 animate-pulse-dot" />}
                        </span>
                        <p className="text-xs leading-relaxed text-fg-muted">
                          <span className="font-semibold text-fg">{e.who}</span> · {e.msg}
                          <span className="ml-1 whitespace-nowrap text-fg-faint">{e.t}</span>
                        </p>
                      </li>
                    ))}
                  </motion.ol>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- logos ----------------------------------- */

function LogoBand() {
  return (
    <section className="border-y border-border bg-surface/50 py-10">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-center text-xs font-medium tracking-widest text-fg-faint uppercase">
          Reliability teams at
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {COMPANIES.map((c, i) => (
            <li
              key={c}
              className={cn(
                'text-sm font-bold tracking-tight text-fg-faint/70 select-none',
                i % 2 ? 'font-mono uppercase tracking-normal text-[13px]' : '',
                'transition-colors hover:text-fg-muted',
              )}
            >
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* -------------------------------- features -------------------------------- */

const FEATURES = [
  {
    icon: Flame,
    title: 'Alert triage that thinks in incidents',
    body: 'Related alerts collapse into a single incident automatically, pre-filled with the services, dashboards and runbooks responders actually need.',
  },
  {
    icon: CalendarDays,
    title: 'On-call without the spreadsheet',
    body: 'Rotations, overrides and escalation chains with fair coverage balancing baked in.',
  },
  {
    icon: MessageSquare,
    title: 'Stakeholders stay warm',
    body: 'One composer posts to Slack, email and your status page at once. No more copy-paste updates.',
  },
]

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
      <SectionHeading
        eyebrow="Platform"
        title="Everything between the first alert and the final postmortem"
        sub="Purpose-built for the messy middle of incident response — not another dashboard nobody opens."
      />

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {/* Large triage card */}
        <BentoCard className="md:col-span-2">
          <FeatureIcon icon={Flame} />
          <h3 className="mt-4 text-base font-semibold text-fg">{FEATURES[0].title}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-muted">{FEATURES[0].body}</p>
          <TriageMock />
        </BentoCard>

        <div className="grid gap-4">
          <BentoCard>
            <FeatureIcon icon={CalendarDays} />
            <h3 className="mt-3 text-sm font-semibold text-fg">{FEATURES[1].title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{FEATURES[1].body}</p>
            <div className="mt-4 flex items-center gap-2">
              {['Maya C.', 'Jonas W.', 'Tom O.', 'Amara D.'].map((n, i) => (
                <Avatar key={n} name={n} hue={(i * 67) % 360} size="sm" className="-mr-2 ring-2 ring-surface" />
              ))}
              <span className="ml-3 text-[11px] text-fg-faint">This week's rotation</span>
            </div>
          </BentoCard>

          <BentoCard>
            <FeatureIcon icon={MessageSquare} />
            <h3 className="mt-3 text-sm font-semibold text-fg">{FEATURES[2].title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{FEATURES[2].body}</p>
            <div className="mt-4 space-y-1.5">
              {['Posted to #inc-2041', 'Emailed 14 subscribers', 'Status page updated'].map((row, i) => (
                <p key={row} className="flex items-center gap-2 text-xs text-fg-muted">
                  <Check className={cn('size-3.5', i === 0 ? 'text-brand-500' : 'text-success-500')} aria-hidden />
                  {row}
                </p>
              ))}
            </div>
          </BentoCard>
        </div>

        {/* Wide analytics card */}
        <BentoCard className="md:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <FeatureIcon icon={TrendingUp} />
              <h3 className="mt-4 text-base font-semibold text-fg">Reliability analytics you'll act on</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-muted">
                MTTR trends, error budgets and incident heatmaps — sliced by service, severity and time of day.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <AreaChart
              data={latencySeries('30d')}
              series={[
                { key: 'p50', label: 'p50', color: 'var(--chart-1)' },
                { key: 'p99', label: 'p99', color: 'var(--chart-4)' },
              ]}
              height={170}
              formatY={(n) => `${Math.round(n)}ms`}
            />
          </div>
        </BentoCard>

        <div className="grid gap-4">
          <BentoCard>
            <FeatureIcon icon={FileText} />
            <h3 className="mt-3 text-sm font-semibold text-fg">Postmortems that write themselves</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">
              The timeline becomes the draft. Assign action items before memory fades.
            </p>
            <div className="mt-4 space-y-1.5" aria-hidden>
              <span className="block h-2 w-11/12 rounded bg-surface-3" />
              <span className="block h-2 w-9/12 rounded bg-surface-3" />
              <span className="block h-2 w-10/12 rounded bg-surface-3" />
            </div>
          </BentoCard>

          <BentoCard>
            <FeatureIcon icon={PlugZap} />
            <h3 className="mt-3 text-sm font-semibold text-fg">Plays well with your stack</h3>
            <div className="mt-4 flex gap-2">
              {['S', 'G', 'D', 'J', 'L'].map((letter, i) => (
                <BrandTile key={letter} name={letter} hue={[160, 260, 220, 200, 280][i]!} />
              ))}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  )
}

function TriageMock() {
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-border">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-border bg-surface-2/50 text-[10px] tracking-wider text-fg-faint uppercase">
            <th className="px-3 py-2 font-semibold">Severity</th>
            <th className="px-3 py-2 font-semibold">Incident</th>
            <th className="hidden px-3 py-2 text-right font-semibold sm:table-cell">Age</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {[
            { sev: 'SEV2', tone: 'bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-400', title: 'API latency spikes in eu-west-1', age: '3h', pulse: true },
            { sev: 'SEV3', tone: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400', title: 'Search indexer falling behind', age: '52m' },
            { sev: 'SEV4', tone: 'bg-surface-2 text-fg-muted', title: 'Nightly rollup overlapped peak traffic', age: '1d' },
          ].map((r) => (
            <tr key={r.title} className="transition-colors last:border-0 hover:bg-surface-2/40">
              <td className="px-3 py-2.5">
                <span className={cn('inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-semibold', r.tone)}>
                  {r.pulse && <span className="size-1.5 animate-pulse-dot rounded-full bg-current" aria-hidden />}
                  {r.sev}
                </span>
              </td>
              <td className="px-3 py-2.5 font-medium text-fg">{r.title}</td>
              <td className="tnum hidden px-3 py-2.5 text-right text-fg-muted sm:table-cell">{r.age}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------- how it works ------------------------------ */

const STEPS = [
  { n: '01', title: 'Detect', body: 'Monitors, webhooks or chat ops open an incident with full context attached.' },
  { n: '02', title: 'Triage', body: 'The right responder is paged in seconds; related alerts merge automatically.' },
  { n: '03', title: 'Communicate', body: 'Stakeholder updates fan out to Slack, email and the status page from one box.' },
  { n: '04', title: 'Learn', body: 'Timelines become postmortems; action items sync back to your tracker.' },
]

function HowItWorks() {
  return (
    <section id="product" className="scroll-mt-20 border-y border-border bg-surface/50 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Workflow"
          title="A response loop your team can memorize"
          sub="Four steps, zero ceremony. Ember handles the coordination so engineers keep coding."
        />
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative">
              {i < STEPS.length - 1 && (
                <span className="absolute top-5 left-[42px] hidden h-px w-[calc(100%-24px)] bg-border lg:block" aria-hidden />
              )}
              <span className="tnum relative z-10 flex size-10 items-center justify-center rounded-xl border border-border bg-surface font-mono text-xs font-semibold text-brand-600 shadow-card dark:text-brand-400">
                {s.n}
              </span>
              <h3 className="mt-4 text-sm font-semibold text-fg">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------- social proof ----------------------------- */

function SocialProof() {
  return (
    <section id="customers" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
      <SectionHeading
        eyebrow="Customers"
        title="Teams stop dreading the pager"
        sub=""
      />
      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <Quote
          quote="Our MTTR dropped 38% in the first quarter. But the bigger change is cultural — people stopped avoiding on-call because Ember makes it feel fair and calm."
          name="Priya Raghavan"
          role="VP Engineering, Northwind Labs"
        />
        <Quote
          quote="We replaced four tools with Ember. Status updates that took twenty minutes of copy-paste now take one click, and executives actually read them."
          name="Daniel Osei"
          role="Head of Platform, Helios Energy"
        />
      </div>

      <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        {[
          ['38%', 'faster median MTTR'],
          ['12,400', 'engineers on-call'],
          ['99.99%', 'platform uptime'],
          ['SOC 2', 'Type II certified'],
        ].map(([v, l]) => (
          <div key={l} className="bg-surface p-6 text-center">
            <dt className="order-2 mt-1 block text-xs text-fg-muted">{l}</dt>
            <dd className="tnum order-1 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Quote({ quote, name, role }: { quote: string; name: string; role: string }) {
  return (
    <figure className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-card">
      <blockquote className="flex-1 text-sm leading-relaxed text-fg">“{quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        <Avatar name={name} size="sm" />
        <div>
          <p className="text-[13px] font-semibold text-fg">{name}</p>
          <p className="text-xs text-fg-muted">{role}</p>
        </div>
      </figcaption>
    </figure>
  )
}

/* --------------------------------- pricing -------------------------------- */

const TIERS = [
  {
    name: 'Starter',
    price: '$0',
    unit: 'forever',
    blurb: 'For side projects and small teams getting serious about uptime.',
    features: ['5 monitors', '3 seats included', '7-day incident history', 'Community support'],
    cta: 'Start free',
  },
  {
    name: 'Team',
    price: '$12',
    unit: 'per engineer / month',
    blurb: 'Full command center for teams shipping to production daily.',
    features: [
      'Unlimited monitors & incidents',
      'On-call rotations & escalations',
      'Analytics, error budgets & heatmaps',
      'Slack, GitHub, Datadog & more',
      'Public status page',
    ],
    cta: 'Start 14-day trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    unit: 'annual',
    blurb: 'Compliance-heavy orgs with complex escalation needs.',
    features: ['SAML SSO & SCIM', 'Audit log export', '99.99% SLA', 'Dedicated success engineer'],
    cta: 'Talk to sales',
  },
]

function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 border-t border-border py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Pricing"
          title="Priced per responder, not per alert"
          sub="Every plan includes unlimited stakeholders on your status page."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={cn(
                'relative flex flex-col rounded-2xl border bg-surface p-6',
                t.featured ? 'border-brand-500/50 shadow-lift ring-1 ring-brand-500/20' : 'border-border shadow-card',
              )}
            >
              {t.featured && (
                <Badge variant="brand" className="absolute -top-2.5 left-6">
                  Most popular
                </Badge>
              )}
              <h3 className="text-sm font-semibold text-fg">{t.name}</h3>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="tnum text-3xl font-semibold tracking-tight text-fg">{t.price}</span>
                <span className="text-xs text-fg-muted">{t.unit}</span>
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{t.blurb}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-fg-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success-500" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className={cn(
                  buttonClasses(t.featured ? 'primary' : 'secondary', 'md'),
                  'mt-6 w-full justify-center',
                )}
              >
                {t.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------- CTA/footer ------------------------------ */

function FinalCta() {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div ref={ref} className="relative overflow-hidden rounded-3xl bg-stone-900 px-8 py-16 text-center sm:py-20 dark:bg-surface">
        {/* ember glow */}
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--brand-500), transparent 70%)' }}
          aria-hidden
        />
        <h2 className="relative text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
          Stop firefighting.
          <br />
          Start commanding.
        </h2>
        <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone-300">
          Set up your first monitor in under two minutes. Your future on-call self will thank you.
        </p>
        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/signup"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-lift transition-all hover:-translate-y-0.5 hover:bg-brand-400"
          >
            Get started free
            <ArrowRight className="ml-1.5 size-4" aria-hidden />
          </Link>
          <Link
            to="/login"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-white/20 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Explore the demo
          </Link>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const cols: Array<{ title: string; links: string[] }> = [
    { title: 'Product', links: ['Incident command', 'On-call schedules', 'Status pages', 'Analytics', 'Integrations'] },
    { title: 'Company', links: ['About', 'Careers', 'Blog', 'Press kit'] },
    { title: 'Resources', links: ['Documentation', 'API reference', 'Changelog', 'Incident review library'] },
    { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'DPA'] },
  ]
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-fg-muted">
              The incident command center for engineering teams who'd rather prevent chaos than perform it.
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-fg-muted">
              <span className="size-1.5 rounded-full bg-success-500" aria-hidden />
              All systems operational
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h3 className="text-xs font-semibold tracking-wider text-fg uppercase">{c.title}</h3>
              <ul className="mt-3.5 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" onClick={(e) => e.preventDefault()} className="text-[13px] text-fg-muted transition-colors hover:text-fg">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row">
          <p className="text-xs text-fg-faint">© 2026 Ember Systems, Inc. Made for calm 3 a.m.</p>
          <p className="flex items-center gap-1.5 text-xs text-fg-faint">
            <BellRing className="size-3.5" aria-hidden />
            hello@ember.dev
          </p>
        </div>
      </div>
    </footer>
  )
}

/* --------------------------------- helpers -------------------------------- */

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold tracking-widest text-brand-600 uppercase dark:text-brand-400">{eyebrow}</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance text-fg sm:text-3xl">{title}</h2>
      {sub && <p className="mt-3 text-sm leading-relaxed text-pretty text-fg-muted sm:text-base">{sub}</p>}
    </div>
  )
}

function BentoCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-2xl border border-border bg-surface p-6 shadow-card transition-shadow hover:shadow-lift', className)}>
      {children}
    </div>
  )
}

function FeatureIcon({ icon: Icon }: { icon: typeof Flame }) {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
      <Icon className="size-4.5" aria-hidden />
    </span>
  )
}
