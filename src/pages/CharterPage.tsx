import { copy } from '../content/copy'
import { Link, useLocation } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

export function CharterPage() {
  const {
    title,
    topics,
    governanceNote,
    heading,
    intro,
    practice,
    summaryTitle,
  } = site.charter
  const { hash } = useLocation()
  const chapter = hash.startsWith('#chapter-')
  return (
    <>
      <Seo
        title={pageMeta.charter.title}
        description={pageMeta.charter.description}
        path={pageMeta.charter.path}
      />
      <PageShell kicker={copy.charterPage.kicker} title={title}>
        <article id="contents" className="scroll-mt-28">
          <div className="grid items-start gap-8 md:grid-cols-[1fr_1.65fr] md:gap-16">
            <header>
              <h2 className="font-display text-2xl font-bold md:text-3xl">
                {heading}
              </h2>
              <p className="mt-5 leading-8 text-steel">{intro}</p>
              <div className="reading-links mt-6 text-sm">
                <Link to="/about/#videos">{copy.charterPage.lab}</Link>
                <Link to="/join/">{copy.charterPage.join}</Link>
              </div>
            </header>
            <div className="space-y-8">
              {practice.map((item) => (
                <section key={item.title}>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-pretty leading-8 text-ink/80">
                    {item.body}
                  </p>
                </section>
              ))}
            </div>
          </div>
          <details
            key={hash}
            open={chapter}
            className="group mt-10 border-y border-mist/70 md:mt-14"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between py-6 text-xl font-bold [&::-webkit-details-marker]:hidden">
              {summaryTitle}{' '}
              <span
                className="text-2xl font-normal group-open:rotate-45"
                aria-hidden
              >
                +
              </span>
            </summary>
            <p className="mb-5 text-sm leading-6 text-steel">
              {governanceNote}
            </p>
            {topics.map(({ chapters, title, body, ...topic }) => (
              <section
                id={'chapter-' + chapters[0]}
                key={chapters[0]}
                className="charter-topic relative grid scroll-mt-28 items-baseline gap-3 border-t border-mist/60 py-6 md:grid-cols-[10rem_1fr_7rem] md:gap-8 md:py-8"
              >
                {/* Previously shared chapter links still land on the corresponding summary. */}
                {chapters.slice(1).map((number) => (
                  <span
                    key={number}
                    aria-hidden
                    id={'chapter-' + number}
                    className="absolute top-0 scroll-mt-28"
                  />
                ))}
                <h2 className="font-display text-xl font-bold">{title}</h2>
                <p className="text-pretty leading-8 text-ink/80">{body}</p>
                {topic.link && (
                  <Link
                    to={topic.link.href}
                    className="text-sm font-semibold text-fluoro-deep underline-offset-4 hover:underline md:text-right"
                  >
                    {topic.link.label} <span aria-hidden>→</span>
                  </Link>
                )}
              </section>
            ))}
          </details>
        </article>
      </PageShell>
    </>
  )
}
