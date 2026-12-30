import { copy } from '../../content/copy'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'

export function HomeTimeline() {
  return (
    <section id="timeline" className="bg-night py-16 text-paper md:py-24">
      <div className="home-container grid items-start gap-8 md:grid-cols-[1fr_2fr]">
        <div>
          <p className="font-mono text-xs tracking-widest text-fluoro">
            {copy.homeTimeline.kicker}
          </p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            {site.home.storiesTitle}
          </h2>
          <Link
            className="mt-6 inline-flex items-center py-2 text-sm font-semibold text-fluoro"
            to="/activities/"
          >
            {copy.homeTimeline.viewActivities}
          </Link>
        </div>
        <ol className="border-t border-grid">
          {[...site.about.timeline].reverse().map((entry) => (
            <li key={entry.period} className="border-b border-grid">
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[5rem_1fr_auto] items-center gap-2 py-6 hover:text-fluoro md:grid-cols-[8rem_1fr_auto] [&::-webkit-details-marker]:hidden">
                  <time
                    dateTime={entry.period.replace('.', '-')}
                    className="font-mono text-sm text-fluoro"
                  >
                    {entry.period}
                  </time>
                  <h3 className="font-semibold md:text-xl">{entry.title}</h3>
                  <span
                    className="text-xl text-fluoro group-open:rotate-45"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="pb-6 text-sm leading-7 text-mist md:pl-34 md:text-base">
                  {entry.detail}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
