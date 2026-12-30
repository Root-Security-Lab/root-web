import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { copy } from '../../content/copy'
import { homeRail } from '../../content/homeRail'
import { site } from '../../content/site'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import { trackJoinCta } from '../../lib/analytics'
import { asset } from '../../lib/asset'

const desktopNav = '(min-width: 64rem)'
const linksPath = '/links/'
const joinPath = '/join/'
const menuItems = [
  { label: homeRail[0].label, href: '/' },
  ...site.nav.filter((item) => item.href !== linksPath),
  ...site.footerExtraLinks.filter((item) => item.href === '/charter/'),
  ...site.nav.filter((item) => item.href === linksPath),
  ...site.footerExtraLinks.filter((item) => item.href === joinPath),
]

function trackNavigationCta(href: string, surface: 'desktop' | 'mobile') {
  if (href === linksPath) {
    trackJoinCta(`nav_links_${surface}`)
  } else if (href === joinPath) {
    trackJoinCta(`nav_join_${surface}`)
  }
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const progress = useScrollProgress()
  const { pathname, hash } = useLocation()
  const currentPath = pathname.replace(/\/$/, '').toLowerCase()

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
    if (!open) return

    const desktop = window.matchMedia(desktopNav)
    const close = () => setOpen(false)
    const onOutsidePress = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !event.composedPath().includes(headerRef.current)
      ) {
        setOpen(false)
      }
    }

    desktop.addEventListener('change', close)
    window.addEventListener('popstate', close)
    document.addEventListener('pointerdown', onOutsidePress)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
      document.removeEventListener('pointerdown', onOutsidePress)
    }
  }, [open])

  return (
    <header
      ref={headerRef}
      className="site-header home-container"
      data-menu-open={open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          toggleRef.current?.focus()
          setOpen(false)
        }
      }}
    >
      <Link
        to="/"
        className="site-header__brand"
        onClick={() => setOpen(false)}
      >
        <img
          src={asset('/brand/logo-circle.svg')}
          alt=""
          width={36}
          height={36}
        />
        <span className="site-header__brand-text">
          <span className="site-header__school">{site.school}</span>
          <span className="site-header__name font-display">{site.brand}</span>
        </span>
      </Link>

      <button
        ref={toggleRef}
        type="button"
        className="site-header__toggle"
        aria-label={open ? copy.nav.close : copy.nav.open}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{open ? '关闭' : '菜单'}</span>
        <span className="site-header__menu-icon" aria-hidden />
      </button>

      <nav
        id={menuId}
        aria-label={copy.nav.desktop}
        className="site-header__nav"
      >
        <ul className="site-header__list">
          {menuItems.map((item) => (
            <li
              key={item.href}
              data-utility={item.href === linksPath || undefined}
            >
              <Link
                to={item.href}
                aria-current={
                  item.href.replace(/\/$/, '') === currentPath
                    ? 'page'
                    : undefined
                }
                className="site-header__link"
                onClick={() => {
                  trackNavigationCta(
                    item.href,
                    window.matchMedia(desktopNav).matches
                      ? 'desktop'
                      : 'mobile',
                  )
                  if (open) toggleRef.current?.focus()
                  setOpen(false)
                }}
              >
                {item.label}
                {item.href === linksPath && (
                  <span className="site-header__arrow" aria-hidden />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="site-header__progress" aria-hidden>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </header>
  )
}
