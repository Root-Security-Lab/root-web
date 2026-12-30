import { useGSAP } from '@gsap/react'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { copy } from '../content/copy'
import { asset } from '../lib/asset'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'

type PageShellProps = {
  kicker: string
  title: string
  lead?: string
  banner?: { src: string; smallSrc: string }
  children: ReactNode
}

/** Subpage chrome with GSAP header reveal; content scoped via data-reveal. */
export function PageShell({
  kicker,
  title,
  lead,
  banner,
  children,
}: PageShellProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const headerRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      ensureGsap()
      const header = headerRef.current
      if (!header) return

      if (prefersReducedMotion()) {
        gsap.set(header.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(header.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 18,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
      })
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className="bg-paper text-ink">
      <header
        ref={headerRef}
        data-campus-banner={banner ? '' : undefined}
        className="page-banner relative isolate overflow-hidden border-b border-grid bg-night pt-30 pb-14 text-paper md:pt-36 md:pb-18"
      >
        {banner && (
          <img
            src={asset(banner.src)}
            srcSet={
              asset(banner.smallSrc) + ' 768w, ' + asset(banner.src) + ' 1440w'
            }
            sizes="100vw"
            className="campus-view"
            decoding="async"
            aria-hidden
            alt=""
          />
        )}
        <div className="container-narrow relative px-5 md:px-8">
          <Link
            data-reveal-item
            to="/"
            className="text-sm font-semibold text-mist hover:text-fluoro"
          >
            {copy.nav.backHome}
          </Link>
          <p
            data-reveal-item
            className="mt-6 text-sm font-semibold tracking-[0.16em] text-fluoro"
          >
            {kicker}
          </p>
          <h1
            data-reveal-item
            className="font-display mt-3 text-3xl font-bold md:text-5xl"
          >
            {title}
          </h1>
          {lead ? (
            <p
              data-reveal-item
              className="mt-4 max-w-2xl text-base text-mist md:text-lg"
            >
              {lead}
            </p>
          ) : null}
        </div>
      </header>
      <div
        data-reveal-scope
        className="container-narrow px-5 py-12 md:px-8 md:py-16"
      >
        {children}
      </div>
    </div>
  )
}
