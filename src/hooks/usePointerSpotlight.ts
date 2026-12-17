import { useEffect, useRef, type RefObject } from 'react'
import { canHoverFinePointer, prefersReducedMotion } from '../lib/gsap'

type SpotlightOptions = {
  enabled?: boolean
}

/**
 * Writes --spot-x / --spot-y (px relative to the element) for CSS radial spotlights.
 */
export function usePointerSpotlight(
  scopeRef: RefObject<HTMLElement | null>,
  options: SpotlightOptions = {},
) {
  const { enabled = true } = options
  const frameRef = useRef(0)

  useEffect(() => {
    const el = scopeRef.current
    if (!el || !enabled) return
    if (prefersReducedMotion() || !canHoverFinePointer()) return

    el.style.setProperty('--spot-x', '50%')
    el.style.setProperty('--spot-y', '40%')

    const onMove = (e: PointerEvent) => {
      if (frameRef.current) return
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0
        const r = el.getBoundingClientRect()
        const x = e.clientX - r.left
        const y = e.clientY - r.top
        el.style.setProperty('--spot-x', `${x}px`)
        el.style.setProperty('--spot-y', `${y}px`)
      })
    }

    const onLeave = () => {
      el.style.setProperty('--spot-x', '50%')
      el.style.setProperty('--spot-y', '40%')
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [scopeRef, enabled])
}
