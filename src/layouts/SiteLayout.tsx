import { copy } from '../content/copy'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnalyticsPageTracker } from '../components/analytics/AnalyticsPageTracker'
import { Footer } from '../components/sections/Footer'
import { Nav } from '../components/sections/Nav'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'

export function SiteLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      ensureGsap()
      const main = mainRef.current
      if (!main) return

      if (prefersReducedMotion()) {
        gsap.set(main, { opacity: 1, clearProps: 'opacity' })
        return
      }

      gsap.fromTo(
        main,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power1.out' },
      )
    },
    { dependencies: [pathname] },
  )

  return (
    <>
      <AnalyticsPageTracker />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-fluoro focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        {copy.siteLayout.skip}
      </a>
      <Nav />
      <main id="main" ref={mainRef}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
