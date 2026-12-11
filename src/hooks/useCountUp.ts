import { useGSAP } from '@gsap/react'
import type { RefObject } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'

type CountUpOptions = {
  to: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  start?: string
  /** Override default `${prefix}${n}${suffix}` formatting. */
  format?: (n: number) => string
}

/**
 * Animates textContent from 0 → `to` when the element enters the viewport.
 */
export function useCountUp(
  elRef: RefObject<HTMLElement | null>,
  options: CountUpOptions,
) {
  const {
    to,
    duration = 1.1,
    decimals = 0,
    prefix = '',
    suffix = '',
    start = 'top 90%',
    format: formatFn,
  } = options

  useGSAP(
    () => {
      ensureGsap()
      const el = elRef.current
      if (!el) return

      const format =
        formatFn ?? ((n: number) => `${prefix}${n.toFixed(decimals)}${suffix}`)

      if (prefersReducedMotion()) {
        el.textContent = format(to)
        return
      }

      const state = { value: 0 }
      el.textContent = format(0)

      gsap.to(state, {
        value: to,
        duration,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: 'play none none none',
        },
        onUpdate: () => {
          el.textContent = format(state.value)
        },
      })
    },
    { dependencies: [to, duration, decimals, prefix, suffix, start, formatFn] },
  )
}
