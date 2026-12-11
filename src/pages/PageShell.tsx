import { useGSAP } from '@gsap/react'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'

type PageShellProps = {
  kicker: string
  title: string
  lead?: string
  children: ReactNode
}

/** Subpage chrome with GSAP header reveal; content scoped via data-reveal. */
export function PageShell({ kicker, title, lead, children }: PageShellProps) {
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
        className="border-b border-mist/50 bg-paper-deep/70 pt-28 pb-12"
      >
        <div className="container-narrow px-5 md:px-8">
          <Link
            data-reveal-item
            to="/"
            className="text-sm font-semibold text-forest hover:text-fluoro-deep"
          >
            ← 返回首页
          </Link>
          <p
            data-reveal-item
            className="mt-6 text-sm font-semibold tracking-[0.16em] text-forest"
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
              className="mt-4 max-w-2xl text-base text-steel md:text-lg"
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
