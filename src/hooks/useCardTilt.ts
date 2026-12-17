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
}

/**
 * Mild 3D tilt on pointer move for a single card.
 * Desktop fine-pointer only.
 */
export function useCardTilt(
  cardRef: RefObject<HTMLElement | null>,
  options: CardTiltOptions = {},
) {
  const { maxTilt = 6 } = options

  useGSAP(
    () => {
      ensureGsap()
      const card = cardRef.current
      if (!card || prefersReducedMotion() || !canHoverFinePointer()) return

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
      return () => {
        card.removeEventListener('pointermove', onMove)
        card.removeEventListener('pointerleave', onLeave)
        gsap.killTweensOf(card, 'rotateX,rotateY')
      }
    },
    { scope: cardRef, dependencies: [maxTilt], revertOnUpdate: true },
  )
}
