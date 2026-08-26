import { useEffect, useRef } from 'react'

interface HotkeyOptions {
  meta?: boolean
  shift?: boolean
  enabled?: boolean
}

/** Registers a global keyboard shortcut (Cmd on macOS, Ctrl elsewhere). */
export function useHotkey(key: string, handler: () => void, options: HotkeyOptions = {}): void {
  const { meta = false, shift = false, enabled = true } = options
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (meta && !mod) return
      if (!meta && mod) return
      if (shift && !e.shiftKey) return
      if (e.key.toLowerCase() !== key.toLowerCase()) return
      e.preventDefault()
      handlerRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [key, meta, shift, enabled])
}
