import { copy, formatCopy } from '../content/copy'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { Accordion } from '../components/ui/Accordion'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

export function JoinPage() {
  const contentRef = useRef<HTMLDivElement | null>(null)
  const join = site.join
  useScrollReveal(contentRef, { y: 20, duration: 0.45, stagger: 0.07 })
  return (
    <>
      <Seo {...pageMeta.join} />
      <PageShell
        kicker={copy.joinPage.kicker}
        title={join.title}
        lead={join.lead}
      >
        <div ref={contentRef} className="space-y-14 md:space-y-20">
          <section
            data-reveal-item
            className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-20"
            id="process"
            aria-labelledby="join-process-heading"
          >
            <div>
              <h2 id="join-process-heading" className="directory-heading">
                {join.noticeTitle}
              </h2>
              <p className="mt-6 leading-8">{join.processLead}</p>
              <p className="mt-3 leading-8 text-steel">{join.noticeBody}</p>
              <nav
                aria-label={copy.joinPage.about}
                className="reading-links mt-5 text-sm"
              >
                <Link to="/charter/#chapter-2">
                  {copy.joinPage.eligibility}
                </Link>
                <Link to="/about/#videos">{copy.joinPage.videos}</Link>
                <Link to="/team/">{copy.joinPage.team}</Link>
              </nav>
            </div>
            <ol
              aria-label={join.processTitle}
              className="divide-y divide-mist/60 border-y border-mist/60"
            >
              {join.steps.map((s) => (
                <li key={s.step} className="flex gap-5 py-5">
                  <span
                    aria-hidden
                    className="font-display text-xl font-medium text-fluoro-deep"
                  >
                    {s.step}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-steel">
                      {s.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section data-reveal-item aria-labelledby="join-tracks-heading">
            <h2 id="join-tracks-heading" className="directory-heading">
              {join.audienceTitle}
            </h2>
            <p className="mt-4 leading-7 text-steel">{join.audienceLead}</p>
            <ul className="mt-8 grid gap-7 md:grid-cols-3">
              {join.tracks.map((t) => (
                <li key={t.id}>
                  <Link
                    to={t.href}
                    className="group hover-lift block border-t border-ink pt-5 hover:border-fluoro-deep"
                  >
                    <h3 className="flex justify-between text-xl font-bold group-hover:text-fluoro-deep">
                      {t.title}
                      <span aria-hidden>↗</span>
                    </h3>
                    <p className="mt-4 leading-7">
                      {formatCopy(copy.joinFormats.sentence, { text: t.fit })}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-steel">
                      {formatCopy(copy.joinFormats.sentence, {
                        text: t.starter,
                      })}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section
            data-reveal-item
            aria-labelledby="join-rights-heading"
            className="border-t border-mist/60 pt-10"
          >
            <h2 id="join-rights-heading" className="directory-heading">
              {join.rightsTitle}
            </h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 leading-7 text-steel marker:text-fluoro-deep">
              {join.rights.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-7">
              {join.funding}{' '}
              <Link
                className="font-semibold text-fluoro-deep hover:underline"
                to="/about/#support-plan"
              >
                {copy.joinPage.support}
              </Link>
            </p>
          </section>
          <section data-reveal-item aria-labelledby="join-faq-heading">
            <h2 id="join-faq-heading" className="directory-heading">
              {site.about.faqTitle}
            </h2>
            <Accordion className="mt-6" items={site.about.faq} />
          </section>
        </div>
      </PageShell>
    </>
  )
}
