import { useGSAP } from '@gsap/react'
import type { RefObject } from 'react'
import {
  canHoverFinePointer,
  ensureGsap,
  gsap,
  prefersReducedMotion,
} from '../lib/gsap'

type MagneticOptions = {
  /** Pull strength relative to element center. Keep ≤ 0.35. */
  strength?: number
}

/**
 * Magnetic CTA: element follows pointer within its hit box.
 * Desktop fine-pointer only; no-op under reduced motion.
 */
export function useMagnetic(
  elRef: RefObject<HTMLElement | null>,
  options: MagneticOptions = {},
) {
  const { strength = 0.3 } = options

  useGSAP(
    () => {
      ensureGsap()
      const el = elRef.current
      if (!el) return
      if (prefersReducedMotion() || !canHoverFinePointer()) return

      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })

      const onPointerMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        const dx = (e.clientX - r.left - r.width / 2) * strength
        const dy = (e.clientY - r.top - r.height / 2) * strength
        xTo(dx)
        yTo(dy)
      }

      const onPointerLeave = () => {
        xTo(0)
        yTo(0)
      }

      el.addEventListener('pointermove', onPointerMove)
      el.addEventListener('pointerleave', onPointerLeave)

      return () => {
        el.removeEventListener('pointermove', onPointerMove)
        el.removeEventListener('pointerleave', onPointerLeave)
        gsap.set(el, { x: 0, y: 0 })
      }
    },
    { dependencies: [strength] },
  )
}
