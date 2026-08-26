import { useEffect, useRef, useState } from 'react'

/** Simulates async data loading so skeleton states are exercised. */
export function useMockFetch<T>(loader: () => T, deps: ReadonlyArray<unknown>, delay = 550): T | null {
  const [data, setData] = useState<T | null>(null)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let alive = true
    setData(null)
    const t = window.setTimeout(() => {
      if (alive) setData(loaderRef.current())
    }, delay)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return data
}
