import { copy } from '../../content/copy'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../../content/site'
import { asset } from '../../lib/asset'
import { FooterMark } from '../home/FooterMark'

export function Footer() {
  const { pathname } = useLocation()
  const brandLink = (
    <Link to="/" className="flex flex-col gap-1">
      <span className="text-sm font-semibold">{site.brand}</span>
      <span className="text-xs text-mist">{site.school}</span>
    </Link>
  )

  return (
    <footer className="border-t border-paper/10 bg-night text-paper">
      <div className="container-narrow flex flex-col gap-6 px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        {pathname === '/' ? (
          <FooterMark>{brandLink}</FooterMark>
        ) : (
          <div className="flex w-fit items-center gap-3">
            <Link to="/" aria-label={site.brand}>
              <img
                src={asset('/brand/logo-circle.svg')}
                alt=""
                width={36}
                height={36}
                className="size-9 rounded-full"
              />
            </Link>
            {brandLink}
          </div>
        )}

        <nav aria-labelledby="footer-navigation-title">
          <h2
            id="footer-navigation-title"
            className="mb-1 text-xs font-semibold text-mist"
          >
            {copy.footer.sitemap}
          </h2>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {[...site.nav, ...site.footerExtraLinks].map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="inline-flex min-h-11 items-center text-sm text-mist transition-colors hover:text-paper"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
