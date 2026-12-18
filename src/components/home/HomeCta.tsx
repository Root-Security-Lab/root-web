import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { trackJoinCta } from '../../lib/analytics'
import { MagneticButton } from '../motion/MagneticButton'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useWebGL } from '../../hooks/useWebGL'

const LinkHalo = lazy(() =>
  import('../three/LinkHalo').then(({ LinkHalo }) => ({ default: LinkHalo })),
)

export function HomeCta() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reduced = usePrefersReducedMotion()
  const webgl = useWebGL()

  useScrollReveal(sectionRef, { y: 22 })

  return (
    <section
      id="links"
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-night py-16 md:py-24"
    >
      {webgl && !reduced && (hovered || focused) && (
        <div
          className="pointer-events-none absolute inset-0 mx-auto w-full max-w-5xl"
          aria-hidden
        >
          <Suspense fallback={null}>
            <LinkHalo />
          </Suspense>
        </div>
      )}
      <div className="home-container relative">
        <div className="text-center">
          <h2
            data-reveal-item
            className="relative z-[1] font-display mt-4 text-3xl font-bold text-paper md:text-5xl"
          >
            {site.home.ctaTitle}
          </h2>
          <p
            data-reveal-item
            className="relative z-[1] mx-auto mt-4 max-w-xl text-mist md:text-lg"
          >
            {site.home.ctaBody}
          </p>
          <div
            data-reveal-item
            className="relative z-[1] mx-auto mt-8 flex w-fit flex-wrap justify-center gap-3"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setHovered(true)
            }}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setFocused(false)
            }}
          >
            <MagneticButton
              to="/links/"
              className="btn-press btn-shimmer inline-flex min-h-12 items-center rounded-lg bg-fluoro px-6 py-3.5 text-base font-bold will-change-transform"
              style={{ color: 'var(--ink)' }}
              onClick={() => trackJoinCta('home_cta_links')}
            >
              浏览友链
            </MagneticButton>
            <Link
              to="/about/"
              className="btn-press inline-flex min-h-12 items-center rounded-lg border border-steel px-6 py-3.5 text-base font-bold text-paper hover:bg-ember/15"
              onClick={() => trackJoinCta('home_cta_about')}
            >
              先了解协会
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
