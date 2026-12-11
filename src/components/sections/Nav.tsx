import { useEffect, useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { site } from '../../content/site'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import { asset } from '../../lib/asset'

export function Nav() {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const progress = useScrollProgress()
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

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

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-fluoro via-paper to-ember transition-[transform] duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
        <div className="pointer-events-auto flex w-full max-w-5xl items-center gap-3 rounded-2xl border border-mist/25 bg-night-soft/85 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md md:px-4">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <img
              src={asset('/brand/logo-circle.svg')}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full"
            />
            <span className="font-display hidden truncate text-sm font-semibold tracking-wide text-paper sm:inline">
              {site.brand}
            </span>
          </Link>

          <nav
            aria-label="主导航"
            className="mx-auto hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex"
          >
            {site.nav.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `btn-press relative rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                    isActive ? 'text-paper' : 'text-paper/80 hover:text-paper'
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="inline-flex items-center gap-1.5">
                    {isActive ? (
                      <>
                        <span className="size-1.5 rounded-full bg-fluoro" aria-hidden />
                        <span
                          className="absolute bottom-1 left-3 right-3 h-0.5 rounded-full bg-fluoro shadow-[0_0_8px_rgba(91,255,197,0.7)]"
                          aria-hidden
                        />
                      </>
                    ) : null}
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              to="/links"
              className="btn-press rounded-xl bg-fluoro px-3 py-2 text-sm font-semibold hover:bg-fluoro-deep"
              style={{ color: '#111111' }}
            >
              友链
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
          className="fixed inset-0 z-[70] flex flex-col bg-night/95 backdrop-blur-md lg:hidden"
        >
          <div className="flex items-center justify-between px-5 pt-5">
            <p className="font-display text-sm font-semibold text-paper">{site.brand}</p>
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
            style={{ color: '#F2F0E9' }}
          >
            <ul className="flex flex-col gap-2">
              {site.nav.map((item, index) => {
                const active = pathname === item.href
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className={`btn-press flex items-center gap-4 rounded-xl px-4 py-4 text-xl font-semibold ${
                        active ? 'bg-night-soft' : ''
                      }`}
                      style={{ color: '#F2F0E9' }}
                      onClick={() => setOpen(false)}
                    >
                      <span
                        className="font-display w-8 text-sm font-bold"
                        style={{ color: '#5BFFC5' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.label}</span>
                      {active ? (
                        <span
                          className="ml-auto size-2.5 rounded-full"
                          style={{ background: '#FA7D09' }}
                          aria-hidden
                        />
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Link
              to="/links"
              className="btn-press mt-10 inline-flex justify-center rounded-xl bg-fluoro px-5 py-3.5 text-base font-bold hover:bg-fluoro-deep"
              style={{ color: '#111111' }}
              onClick={() => setOpen(false)}
            >
              友情链接
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  )
}
