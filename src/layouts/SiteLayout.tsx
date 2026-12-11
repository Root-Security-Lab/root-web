import { Outlet, useLocation } from 'react-router-dom'
import { SectionRail } from '../components/nav/SectionRail'
import { Footer } from '../components/sections/Footer'
import { Nav } from '../components/sections/Nav'

export function SiteLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-fluoro focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        跳到主要内容
      </a>
      <Nav />
      {isHome ? <SectionRail /> : null}
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
