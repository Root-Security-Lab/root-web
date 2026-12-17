import { useEffect, useRef } from 'react'
import { canHoverFinePointer, prefersReducedMotion } from '../lib/gsap'

export type PointerPoint = { x: number; y: number }

type UsePointerPositionOptions = {
  /** When false, skips listeners (e.g. feature gated by parent). Default true. */
  enabled?: boolean
}

/**
 * rAF-throttled client pointer position for desktop fine-pointer only.
 * Shared by cursor companion and section spotlights.
 */
export function usePointerPosition(
  onMove: (point: PointerPoint) => void,
  options: UsePointerPositionOptions = {},
) {
  const { enabled = true } = options
  const onMoveRef = useRef(onMove)
  onMoveRef.current = onMove

  useEffect(() => {
    if (!enabled) return
    if (prefersReducedMotion() || !canHoverFinePointer()) return

    let frame = 0
    let latest: PointerPoint | null = null

    const flush = () => {
      frame = 0
      if (!latest) return
      onMoveRef.current(latest)
    }

    const onPointerMove = (e: PointerEvent) => {
      latest = { x: e.clientX, y: e.clientY }
      if (!frame) frame = requestAnimationFrame(flush)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [enabled])
}
