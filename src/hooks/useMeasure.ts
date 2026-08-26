import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

interface Size {
  width: number
  height: number
}

/** Observes an element's size — attach `ref` to the container you want measured. */
export function useMeasure<T extends HTMLElement>(): [RefObject<T | null>, Size] {
  const ref = useRef<T | null>(null)
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    ro.observe(node)
    setSize({ width: node.clientWidth, height: node.clientHeight })
    return () => ro.disconnect()
  }, [])

  return [ref, size]
}
