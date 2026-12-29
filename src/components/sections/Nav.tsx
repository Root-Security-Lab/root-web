import { copy } from '../../content/copy'
import { RollingText } from '../motion/RollingText'
import { useEffect, useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { homeRail } from '../../content/homeRail'
import { site } from '../../content/site'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import { trackJoinCta } from '../../lib/analytics'
import { asset } from '../../lib/asset'

export function Nav() {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const progress = useScrollProgress()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target)
      target.scrollIntoView({
        block: pathname.replace(/\/$/, '') === '/tech' ? 'center' : 'start',
        behavior: 'instant',
      })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const close = () => setOpen(false)
    const desktop = window.matchMedia('(min-width: 1024px)')
    window.addEventListener('popstate', close)
    desktop.addEventListener('change', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('popstate', close)
      desktop.removeEventListener('change', close)
    }
  }, [])

  const menuItems = [
    { label: homeRail[0].label, href: '/' },
    ...site.nav.filter((item) => item.href !== '/links/'),
    ...site.footerExtraLinks.filter((item) => item.href === '/charter/'),
    ...site.nav.filter((item) => item.href === '/links/'),
    ...site.footerExtraLinks.filter((item) => item.href === '/join/'),
  ]
  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-fluoro transition-[transform] duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 border-b border-paper/10 bg-night/85 backdrop-blur-lg">
        <div className="pointer-events-auto mx-auto flex h-17 w-[90%] max-w-7xl items-center gap-4 md:h-20">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <img
              src={asset('/brand/logo-circle.svg')}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full"
            />
            <span className="font-display truncate text-sm font-bold tracking-wide text-paper md:text-lg">
              {site.brand}
            </span>
          </Link>

          <nav
            aria-label={copy.nav.desktop}
            className="ml-auto hidden items-center gap-0 xl:gap-1 lg:flex"
          >
            {menuItems.map((item) => (
              <NavLink
                onClick={
                  item.href === '/links/'
                    ? () => trackJoinCta('nav_links_desktop')
                    : item.href === '/join/'
                      ? () => trackJoinCta('nav_join_desktop')
                      : undefined
                }
                key={item.href}
                to={item.href}
                className="btn-press relative whitespace-nowrap rounded-lg px-1.5 xl:px-3 py-3 text-sm xl:text-[15px] transition-colors duration-150 text-paper/90 hover:text-paper aria-[current]:text-fluoro aria-[current]:after:absolute aria-[current]:after:inset-x-2 aria-[current]:after:bottom-0 aria-[current]:after:h-0.5 aria-[current]:after:bg-fluoro"
              >
                <RollingText>{item.label}</RollingText>
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto lg:hidden">
            <button
              type="button"
              className="btn-press inline-flex size-10 items-center justify-center  text-paper lg:hidden"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">
                {open ? copy.nav.close : copy.nav.open}
              </span>
              <span aria-hidden className="text-lg leading-none">
                {open ? '×' : '☰'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id={menuId}
          role="dialog"
          aria-modal="true"
          aria-label={copy.nav.dialog}
          className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-night/95 backdrop-blur-md lg:hidden"
        >
          <div className="flex items-center justify-between px-5 pt-5">
            <p className="font-display text-sm font-semibold text-paper">
              {site.brand}
            </p>
            <button
              type="button"
              className="btn-press inline-flex size-11 items-center justify-center rounded-xl border border-paper/30 text-paper"
              onClick={() => setOpen(false)}
            >
              <span className="sr-only">{copy.nav.close}</span>
              <span aria-hidden className="text-2xl leading-none">
                ×
              </span>
            </button>
          </div>
          <nav
            aria-label={copy.nav.mobile}
            className="motion-stagger flex flex-1 flex-col justify-center px-6 pb-16"
            style={{ color: 'var(--paper)' }}
          >
            <ul className="flex flex-col divide-y divide-grid">
              {menuItems.map((item) => {
                const { label } = item
                return (
                  <li key={item.href}>
                    <NavLink
                      to={item.href}
                      className="btn-press flex items-center gap-4 px-2 py-3 text-xl font-semibold aria-[current=page]:bg-night-soft"
                      style={{ color: 'var(--paper)' }}
                      onClick={() => {
                        if (item.href === '/links/')
                          trackJoinCta('nav_links_mobile')
                        if (item.href === '/join/')
                          trackJoinCta('nav_join_mobile')
                        setOpen(false)
                      }}
                    >
                      {({ isActive: active }) => (
                        <>
                          <span>{label}</span>
                          {active ? (
                            <span
                              className="ml-auto size-2.5 rounded-full"
                              style={{ background: 'var(--fluoro)' }}
                              aria-hidden
                            />
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      ) : null}
    </>
  )
}
