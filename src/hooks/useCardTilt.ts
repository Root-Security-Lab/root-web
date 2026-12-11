import { useGSAP } from '@gsap/react'
import type { RefObject } from 'react'
import {
  canHoverFinePointer,
  ensureGsap,
  gsap,
  prefersReducedMotion,
} from '../lib/gsap'

type CardTiltOptions = {
  maxTilt?: number
  selector?: string
}

/**
 * Mild 3D tilt on pointer move for cards inside a scope.
 * Desktop fine-pointer only.
 */
export function useCardTilt(
  scopeRef: RefObject<HTMLElement | null>,
  options: CardTiltOptions = {},
) {
  const { maxTilt = 6, selector = '[data-tilt]' } = options

  useGSAP(
    () => {
      ensureGsap()
      const scope = scopeRef.current
      if (!scope) return
      if (prefersReducedMotion() || !canHoverFinePointer()) return

      const cards = Array.from(scope.querySelectorAll<HTMLElement>(selector))
      const cleanups: Array<() => void> = []

      for (const card of cards) {
        gsap.set(card, { transformPerspective: 800 })

        const onMove = (e: PointerEvent) => {
          const r = card.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width - 0.5
          const py = (e.clientY - r.top) / r.height - 0.5
          gsap.to(card, {
            rotateY: px * maxTilt * 2,
            rotateX: -py * maxTilt * 2,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }

        const onLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.45,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        }

        card.addEventListener('pointermove', onMove)
        card.addEventListener('pointerleave', onLeave)
        cleanups.push(() => {
          card.removeEventListener('pointermove', onMove)
          card.removeEventListener('pointerleave', onLeave)
          gsap.set(card, { clearProps: 'transform' })
        })
      }

      return () => {
        for (const fn of cleanups) fn()
      }
    },
    { scope: scopeRef, dependencies: [maxTilt, selector] },
  )
}
