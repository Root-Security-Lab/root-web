import { useGSAP } from '@gsap/react'
import { useEffect, useRef, useState } from 'react'
import { usePointerPosition } from '../../hooks/usePointerPosition'
import {
  canHoverFinePointer,
  ensureGsap,
  gsap,
  prefersReducedMotion,
} from '../../lib/gsap'

const HOVER_SEL = 'a, button, [data-cursor="hover"], [role="button"]'

type QuickTo = ReturnType<typeof gsap.quickTo>

/**
 * Fluoro dot + lagging ring companion. Keeps the system cursor visible.
 * Desktop fine-pointer only; hidden under reduced motion.
 */
export function CursorCompanion() {
  const [active, setActive] = useState(false)
  const dotRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const moversRef = useRef<{
    ringX: QuickTo
    ringY: QuickTo
    dotX: QuickTo
    dotY: QuickTo
  } | null>(null)
  const visibleRef = useRef(false)

  useEffect(() => {
    const update = () => {
      setActive(canHoverFinePointer() && !prefersReducedMotion())
    }
    update()
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    fine.addEventListener('change', update)
    reduce.addEventListener('change', update)
    return () => {
      fine.removeEventListener('change', update)
      reduce.removeEventListener('change', update)
    }
  }, [])

  usePointerPosition(
    ({ x, y }) => {
      const movers = moversRef.current
      const dot = dotRef.current
      const ring = ringRef.current
      if (!movers || !dot || !ring) return
      if (!visibleRef.current) {
        visibleRef.current = true
        gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: 'auto' })
      }
      movers.dotX(x)
      movers.dotY(y)
      movers.ringX(x)
      movers.ringY(y)
    },
    { enabled: active },
  )

  useGSAP(
    () => {
      if (!active) return
      ensureGsap()

      const dot = dotRef.current
      const ring = ringRef.current
      if (!dot || !ring) return

      gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 })
      visibleRef.current = false

      moversRef.current = {
        ringX: gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' }),
        ringY: gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' }),
        dotX: gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' }),
        dotY: gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' }),
      }

      const setHover = (on: boolean) => {
        gsap.to(ring, {
          scale: on ? 2.2 : 1,
          borderColor: on
            ? 'rgba(91, 255, 197, 0.95)'
            : 'rgba(91, 255, 197, 0.45)',
          backgroundColor: on ? 'rgba(91, 255, 197, 0.08)' : 'transparent',
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        gsap.to(dot, {
          scale: on ? 0.55 : 1,
          backgroundColor: on
            ? 'rgba(91, 255, 197, 1)'
            : 'rgba(91, 255, 197, 0.9)',
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }

      const onOver = (e: PointerEvent) => {
        const t = e.target
        if (!(t instanceof Element)) return
        setHover(Boolean(t.closest(HOVER_SEL)))
      }

      window.addEventListener('pointerover', onOver, { passive: true })

      return () => {
        window.removeEventListener('pointerover', onOver)
        moversRef.current = null
      }
    },
    { dependencies: [active] },
  )

  if (!active) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] hidden lg:block"
      aria-hidden
    >
      <div
        ref={ringRef}
        className="cursor-companion-ring absolute top-0 left-0 size-9 rounded-full border border-fluoro/45"
      />
      <div
        ref={dotRef}
        className="cursor-companion-dot absolute top-0 left-0 size-1.5 rounded-full bg-fluoro"
      />
    </div>
  )
}
