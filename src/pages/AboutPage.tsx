import { copy } from '../content/copy'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { Accordion } from '../components/ui/Accordion'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { asset } from '../lib/asset'
import { PageShell } from './PageShell'

export function AboutPage() {
  const contentRef = useRef<HTMLDivElement | null>(null)
  const sectionLinks = [
    { href: '#profile', label: copy.aboutPage.profile },
    { href: '#support-plan', label: site.about.supportPlan.title },
    { href: '#videos', label: site.about.videosTitle },
    { href: '#timeline', label: site.about.timelineTitle },
  ]

  useScrollReveal(contentRef, { y: 22, stagger: 0.1 })

  return (
    <>
      <Seo
        title={pageMeta.about.title}
        description={pageMeta.about.description}
        path={pageMeta.about.path}
      />
      <PageShell
        kicker={copy.aboutPage.kicker}
        title={site.about.title}
        lead={site.about.lead}
        banner={site.about.banner}
      >
        <div ref={contentRef} className="space-y-12 md:space-y-16">
          <nav
            data-about-contents
            aria-label={copy.aboutPage.contents}
            className="-mx-5 overflow-x-auto border-y border-mist/50 px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0"
          >
            <ul className="flex w-max min-w-full gap-6 whitespace-nowrap text-sm font-semibold text-steel md:gap-8">
              {sectionLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    className="inline-flex min-h-14 items-center border-b-2 border-transparent px-1 hover:border-fluoro-deep hover:text-fluoro-deep"
                    to={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section
            id="profile"
            aria-labelledby="intro-title"
            className="scroll-mt-28 grid items-center gap-6 lg:grid-cols-2 lg:gap-16"
          >
            <div data-reveal-item>
              <h2 id="intro-title" className="directory-heading">
                {copy.aboutPage.profile}
              </h2>
              <p className="mt-6 leading-8">{site.about.intro}</p>
              <p className="mt-3 leading-8 text-steel">{site.about.body}</p>
              <Link
                to="/team/"
                className="mt-5 inline-flex items-center gap-3 text-sm text-fluoro-deep hover:underline"
              >
                <LazyImage
                  alt=""
                  width={808}
                  height={1014}
                  src={site.team.advisor.portrait}
                  className="w-10 rounded-sm"
                />
                {site.team.advisor.label}　{site.team.advisor.name}
              </Link>
            </div>
            <figure
              data-reveal-item
              className="img-zoom hover-lift overflow-hidden"
            >
              <LazyImage
                src={site.about.image}
                alt={copy.aboutPage.lectureAlt}
                className="aspect-[3/2] w-full object-cover"
              />
            </figure>
          </section>
          <section
            id="support-plan"
            className="scroll-mt-28 grid items-center gap-6 border-y border-mist/55 py-12 lg:grid-cols-2 lg:gap-16 md:py-16"
            data-reveal-item
            aria-labelledby="about-support-heading"
          >
            <figure className="img-zoom overflow-hidden lg:order-first">
              <LazyImage
                src={site.about.supportPlan.image}
                alt={copy.aboutPage.monitorAlt}
                className="aspect-[3/2] w-full object-cover"
              />
            </figure>
            <div className="order-first lg:order-last">
              <h2 id="about-support-heading" className="directory-heading">
                {site.about.supportPlan.title}
              </h2>
              <h3 className="mt-6 font-semibold text-fluoro-deep">
                {site.about.supportPlan.program}
              </h3>
              <p className="mt-3 leading-8 text-ink">
                {site.about.supportPlan.description}
              </p>
              <p className="mt-3 text-sm leading-6 text-steel">
                {site.about.supportPlan.note}
              </p>
              <nav
                aria-label={copy.aboutPage.practice}
                className="reading-links mt-4 text-sm"
              >
                <Link to="/awards/#research-projects">
                  {copy.aboutPage.projects}
                </Link>
                <Link to="/awards/">{copy.aboutPage.awards}</Link>
                <Link to="/activities/">{copy.aboutPage.activities}</Link>
              </nav>
            </div>
          </section>
          <section
            id="videos"
            className="scroll-mt-28"
            data-reveal-item
            aria-labelledby="about-videos-heading"
          >
            <h2 id="about-videos-heading" className="directory-heading">
              {site.about.videosTitle}
            </h2>
            <ul className="mt-7 grid gap-8 md:grid-cols-2">
              {site.about.videos.map((video) => (
                <li key={video.id}>
                  <div className="aspect-video bg-night">
                    <video
                      aria-label={video.title}
                      onPlay={(event) => {
                        const playing = event.currentTarget
                        playing
                          .closest('section')
                          ?.querySelectorAll('video')
                          .forEach((other) => {
                            if (other !== playing) other.pause()
                          })
                      }}
                      controls
                      playsInline
                      preload="none"
                      poster={asset(video.poster)}
                      className="size-full object-cover"
                    >
                      <source src={asset(video.src)} type="video/mp4" />
                      {copy.aboutPage.videoFallback}
                    </video>
                  </div>
                  <div className="pt-5">
                    <p className="font-display text-xs font-semibold tracking-[0.12em] text-fluoro-deep">
                      {video.tag}
                    </p>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-ink">
                      {video.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-steel">
                      {video.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="timeline"
            className="scroll-mt-28"
            data-reveal-item
            aria-labelledby="about-timeline-heading"
          >
            <h2 id="about-timeline-heading" className="directory-heading">
              {site.about.timelineTitle}
            </h2>
            <ol className="mt-8 space-y-6 border-l border-mist/80 pl-6">
              {site.about.timeline.map((milestone) => (
                <li
                  key={`${milestone.period}-${milestone.title}`}
                  className="relative"
                >
                  <span
                    aria-hidden
                    className="absolute -left-[29px] top-1.5 size-2.5 rounded-full border-2 border-paper bg-fluoro-deep"
                  />
                  <p className="font-display text-xs font-semibold tracking-[0.14em] text-fluoro-deep">
                    {milestone.period}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold text-ink">
                    {milestone.title}
                  </h3>
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-steel md:text-base">
                    {milestone.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <nav
            aria-label={copy.aboutPage.related}
            className="grid gap-x-10 gap-y-4 sm:grid-cols-2"
          >
            {site.about.quickLinks.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="group border-t border-mist/60 py-5 hover:border-fluoro-deep"
              >
                <p className="font-mono text-xs tracking-[0.12em] text-fluoro-deep">
                  {item.kicker}
                </p>
                <h3 className="mt-2 text-lg font-bold text-ink group-hover:text-fluoro-deep">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-steel">
                  {item.description}
                </p>
                <span className="mt-4 inline-block text-sm font-semibold text-fluoro-deep">
                  {item.cta} →
                </span>
              </Link>
            ))}
          </nav>
          <section
            data-reveal-item
            className="scroll-mt-28"
            aria-labelledby="about-faq-heading"
          >
            <h2 id="about-faq-heading" className="directory-heading">
              {site.about.faqTitle}
            </h2>
            <p className="mt-3 text-steel">{site.about.faqLead}</p>
            <Accordion items={site.about.faq} className="mt-8" />
          </section>
        </div>
      </PageShell>
    </>
  )
}
