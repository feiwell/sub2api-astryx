import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Thin progress bar at the top of the viewport. Driven by `activePath` (which updates
 * optimistically at 0ms on sidebar click) so visual feedback begins on the click frame
 * rather than after a lazy chunk finishes arriving.
 */
export function RouteProgress({ activePath }: { activePath?: string } = {}) {
  const location = useLocation()
  const tracked = activePath ?? location.pathname
  const first = useRef(true)
  const [runKey, setRunKey] = useState(0)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setRunKey((k) => k + 1)
  }, [tracked])

  useEffect(() => {
    if (runKey === 0) return
    const timer = window.setTimeout(() => setRunKey(0), 360)
    return () => window.clearTimeout(timer)
  }, [runKey])

  return <div key={runKey} className="route-progress" data-active={runKey > 0 || undefined} aria-hidden="true" />
}
