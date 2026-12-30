import { copy } from '../content/copy'
import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { applicationPath } from '../features/friend-links/route'
import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { trackOutboundLink } from '../lib/analytics'
import { asLinkId } from '../lib/analytics-contract'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

export function LinksPage() {
  const listRef = useRef<HTMLUListElement | null>(null)

  useScrollReveal(listRef, { y: 20, duration: 0.45, stagger: 0.06 })

  return (
    <>
      <Seo
        title={pageMeta.links.title}
        description={pageMeta.links.description}
        path={pageMeta.links.path}
      />
      {/* Link destinations are the page's main content; skip the repeated campus photo. */}
      <PageShell
        kicker={copy.linksPage.kicker}
        title={site.links.title}
        lead={site.links.headline}
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <p className="max-w-3xl text-base leading-relaxed text-steel md:text-lg">
            {site.links.body}
          </p>
          {applicationPath && (
            <Link
              to={applicationPath + '/'}
              className="btn-press inline-flex min-h-[46px] items-center gap-3 rounded-lg bg-night px-6 py-3 text-[15px] font-bold text-fluoro hover:bg-grid focus-visible:outline-fluoro-deep"
            >
              {site.links.application.cta}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
        </div>

        <ul ref={listRef} className="mt-10 grid gap-x-12 sm:grid-cols-2">
          {site.links.items.map((item) => (
            <li key={item.href} data-reveal-item>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid h-full grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 border-t border-mist/60 py-6 hover:border-fluoro-deep"
                onClick={() => {
                  const linkId = asLinkId(item.id)
                  if (linkId) trackOutboundLink(linkId, item.href)
                }}
              >
                <span className="row-span-2 flex h-11 w-12 items-center justify-center md:w-14">
                  <LazyImage
                    src={item.icon}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden'
                    }}
                    alt=""
                    className="h-auto max-h-9 w-auto max-w-full"
                  />
                </span>
                <span className="font-display text-lg font-semibold group-hover:text-fluoro-deep">
                  {item.name}{' '}
                  <span aria-hidden className="ml-2 text-sm text-fluoro-deep">
                    ↗
                  </span>
                </span>
                <span className="col-start-2 text-sm leading-6 text-steel">
                  {item.blurb}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  )
}
