import { useGSAP } from '@gsap/react'
import { useRef, type ReactNode } from 'react'
import { asset } from '../lib/asset'

import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'

type PageShellProps = {
  kicker: string
  title: string
  lead?: string
  banner?: boolean
  children: ReactNode
}

/** Subpage chrome with GSAP header reveal; content scoped via data-reveal. */
export function PageShell({
  kicker,
  title,
  lead,
  banner = true,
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
        className="page-banner relative isolate overflow-hidden bg-night pb-10 pt-28 text-paper md:pb-14 md:pt-36"
      >
        {banner && (
          <img
            src={asset('/media/west-lab-1440.webp')}
            srcSet={
              asset('/media/west-lab-768.webp') +
              ' 768w, ' +
              asset('/media/west-lab-1440.webp') +
              ' 1440w'
            }
            sizes="100vw"
            className="campus-view"
            decoding="async"
            aria-hidden
            alt=""
          />
        )}
        <div className="container-narrow relative px-5 md:px-8">
          <h1
            data-reveal-item
            className="font-display text-4xl font-bold md:text-5xl"
          >
            {title}
          </h1>
          <p
            data-reveal-item
            className="mt-2 font-display text-xs tracking-[.12em] text-ember"
          >
            {kicker}
          </p>
          {lead ? (
            <p
              data-reveal-item
              className="mt-4 max-w-xl text-sm leading-6 text-paper/90 md:text-base"
            >
              {lead}
            </p>
          ) : null}
        </div>
      </header>
      <div
        data-reveal-scope
        className="container-narrow px-5 py-9 md:px-8 md:py-12"
      >
        {children}
      </div>
    </div>
  )
}
