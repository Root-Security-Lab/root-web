import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { asset } from '../../lib/asset'

export function Footer() {
  return (
    <footer className="relative bg-night text-paper">
      <div
        className="h-px w-full bg-gradient-to-r from-ember via-fluoro to-ember/40"
        aria-hidden
      />
      <div className="container-narrow grid gap-12 px-5 py-14 md:grid-cols-[1.2fr_1fr_0.9fr] md:gap-10 md:px-8">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src={asset('/brand/logo-circle.svg')}
              alt=""
              width={44}
              height={44}
              className="rounded-full"
            />
            <span className="font-display text-base font-semibold">{site.brand}</span>
          </Link>
          <p className="flex items-center gap-2 text-sm text-mist">
            <span
              className="inline-block size-1.5 rounded-full bg-fluoro shadow-[0_0_8px_rgba(91,255,197,0.7)]"
              aria-hidden
            />
            {site.slogan}
          </p>
        </div>

        <nav aria-label="页脚站点地图">
          <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-fluoro">
            SITEMAP
          </p>
          <ul className="space-y-1">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="btn-press group flex items-center gap-3 rounded-md py-2 text-sm text-paper transition-colors hover:text-fluoro"
                >
                  <span
                    className="h-4 w-0.5 rounded-full bg-transparent transition-colors group-hover:bg-ember"
                    aria-hidden
                  />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-5 md:items-start">
          <p className="mb-0 text-xs font-semibold tracking-[0.16em] text-fluoro">NEXT</p>
          <Link
            to="/links"
            className="btn-press inline-flex rounded-xl bg-fluoro px-5 py-3 text-sm font-semibold hover:bg-fluoro-deep"
            style={{ color: '#111111' }}
          >
            友情链接
          </Link>
          <p className="text-sm leading-relaxed text-mist">{site.footer.line}</p>
        </div>
      </div>
    </footer>
  )
}
