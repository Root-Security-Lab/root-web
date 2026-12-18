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
    setOpen(false)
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
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const menuItems = [
    { label: homeRail[0].label, href: '/' },
    ...site.nav.filter((item) => item.href !== '/links/'),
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
            aria-label="主导航"
            className="ml-auto hidden items-center gap-1 xl:gap-3 lg:flex"
          >
            {menuItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `btn-press relative rounded-lg px-3 py-3 text-sm transition-colors duration-150 ${
                    isActive
                      ? 'text-fluoro after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-fluoro'
                      : 'text-paper/80 hover:text-paper'
                  }`
                }
              >
                <RollingText>{item.label}</RollingText>
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              to="/links/"
              className="btn-press hidden items-center gap-3 rounded-md border border-grid px-5 py-3 text-sm text-fluoro hover:bg-fluoro/10 lg:flex"
              onClick={() => trackJoinCta('nav_links_desktop')}
            >
              {site.nav.find((item) => item.href === '/links/')?.label}{' '}
              <span aria-hidden>↗</span>
            </Link>
            <button
              type="button"
              className="btn-press inline-flex size-10 items-center justify-center rounded-xl border border-paper/25 text-paper lg:hidden"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? '关闭菜单' : '打开菜单'}</span>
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
          aria-label="站点导航"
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
              <span className="sr-only">关闭菜单</span>
              <span aria-hidden className="text-2xl leading-none">
                ×
              </span>
            </button>
          </div>
          <nav
            aria-label="移动导航"
            className="motion-stagger flex flex-1 flex-col justify-center px-6 pb-16"
            style={{ color: 'var(--paper)' }}
          >
            <ul className="flex flex-col gap-2">
              {menuItems.map((item, index) => {
                const active =
                  pathname.replace(/\/$/, '') === item.href.replace(/\/$/, '')
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className={`btn-press flex items-center gap-4 rounded-xl px-4 py-4 text-xl font-semibold ${
                        active ? 'bg-night-soft' : ''
                      }`}
                      style={{ color: 'var(--paper)' }}
                      onClick={() => setOpen(false)}
                    >
                      <span
                        className="font-display w-8 text-sm font-bold"
                        style={{ color: 'var(--fluoro)' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.label}</span>
                      {active ? (
                        <span
                          className="ml-auto size-2.5 rounded-full"
                          style={{ background: 'var(--fluoro)' }}
                          aria-hidden
                        />
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Link
              to="/links/"
              className="btn-press mt-10 inline-flex justify-center rounded-xl bg-fluoro px-5 py-3.5 text-base font-bold hover:bg-fluoro-deep"
              style={{ color: 'var(--ink)' }}
              onClick={() => {
                trackJoinCta('nav_links_mobile')
                setOpen(false)
              }}
            >
              友情链接
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  )
}
