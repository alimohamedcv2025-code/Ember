import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface State {
  error: Error | null
}

/** Last-resort error boundary so a render crash never white-screens the app. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Ember crashed:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface shadow-card">
            <AlertTriangle className="size-6 text-warning-500" aria-hidden />
          </div>
          <h1 className="mt-6 text-xl font-semibold tracking-tight text-fg">Something caught fire</h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
            An unexpected error occurred while rendering. Your data is safe — reloading usually fixes it.
          </p>
          <pre className="mt-4 max-w-md overflow-x-auto rounded-lg border border-border bg-surface p-3 font-mono text-left text-[11px] text-fg-muted">
            {this.state.error.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex h-9 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            Reload Ember
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
