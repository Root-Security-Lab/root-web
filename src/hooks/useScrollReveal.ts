import { useGSAP } from '@gsap/react'
import type { RefObject } from 'react'
import { ensureGsap, gsap } from '../lib/gsap'

export type ScrollRevealOptions = {
  /** Child selector inside the scope. Defaults to `[data-reveal-item]`. */
  itemSelector?: string
  stagger?: number
  y?: number
  duration?: number
  start?: string
  /** When true, animate the scope element itself instead of children. */
  self?: boolean
}

/**
 * Standard scroll reveal: fade + slight rise with optional stagger.
 * Skips when prefers-reduced-motion is on (leaves elements visible).
 */
export function useScrollReveal(
  scopeRef: RefObject<HTMLElement | null>,
  options: ScrollRevealOptions = {},
) {
  const {
    itemSelector = '[data-reveal-item]',
    stagger = 0.08,
    y = 24,
    duration = 0.5,
    start = 'top 85%',
    self = false,
  } = options

  useGSAP(
    () => {
      ensureGsap()
      const scope = scopeRef.current
      if (!scope) return

      const targets = self
        ? [scope]
        : scope.querySelectorAll<HTMLElement>(itemSelector)

      if (!targets.length) return

      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(targets, {
          opacity: 0,
          y,
          duration,
          stagger: self ? 0 : stagger,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: scope,
            start,
            toggleActions: 'play none none none',
          },
        })
      })
      return () => media.revert()
    },
    {
      revertOnUpdate: true,
      scope: scopeRef,
      dependencies: [itemSelector, stagger, y, duration, start, self],
    },
  )
}
