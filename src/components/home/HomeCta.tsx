import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useMagnetic } from '../../hooks/useMagnetic'
import { ensureGsap, gsap, prefersReducedMotion } from '../../lib/gsap'

export function HomeCta() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const primaryRef = useRef<HTMLAnchorElement | null>(null)
  useMagnetic(primaryRef, { strength: 0.3 })

  useGSAP(
    () => {
      ensureGsap()
      const section = sectionRef.current
      if (!section) return

      if (prefersReducedMotion()) {
        gsap.set(section.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(section.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 22,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section id="links" ref={sectionRef} className="bg-paper section-pad">
      <div className="container-narrow">
        <div className="cta-panel rounded-3xl px-6 py-12 text-center md:px-12 md:py-16">
          <p
            data-reveal-item
            className="relative z-[1] text-sm font-semibold tracking-[0.18em] text-fluoro"
          >
            LINKS
          </p>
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
            className="relative z-[1] mt-8 flex flex-wrap justify-center gap-3"
          >
            <Link
              ref={primaryRef}
              to="/links"
              className="btn-press btn-shimmer inline-flex min-h-12 items-center rounded-xl bg-fluoro px-6 py-3.5 text-base font-bold will-change-transform"
              style={{ color: '#111111' }}
            >
              浏览友链
            </Link>
            <Link
              to="/about"
              className="btn-press inline-flex min-h-12 items-center rounded-xl border-2 border-ember px-6 py-3.5 text-base font-bold text-paper hover:bg-ember/15"
            >
              先了解协会
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
