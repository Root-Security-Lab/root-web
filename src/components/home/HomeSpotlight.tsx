import { copy } from '../../content/copy'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { certificateThumb } from '../../content/certificateFiles'
import { site } from '../../content/site'
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight'
import { ScrollReveal } from '../motion/ScrollReveal'
import { RevealAccordion } from '../motion/RevealAccordion'
import { LazyImage } from '../ui/LazyImage'

export function HomeSpotlight() {
  const introBandRef = useRef<HTMLDivElement | null>(null)
  usePointerSpotlight(introBandRef)

  return (
    <section id="spotlight">
      <div
        ref={introBandRef}
        className="relative overflow-hidden bg-night text-paper"
      >
        <div className="pointer-spotlight" aria-hidden />
        <ScrollReveal
          y={20}
          className="relative z-[2] home-container pb-10 pt-16 md:pb-14 md:pt-24"
        >
          <p
            data-reveal-item
            className="text-sm font-semibold tracking-[0.18em] text-fluoro"
          >
            {copy.homeSpotlight.kicker}
          </p>
          <h2
            data-reveal-item
            className="font-display mt-3 max-w-3xl text-3xl font-bold md:text-5xl"
          >
            {site.home.spotlightTitle}
          </h2>
          <p data-reveal-item className="mt-4 max-w-2xl text-mist md:text-lg">
            {site.home.spotlightLead}
          </p>
        </ScrollReveal>
      </div>
      <div className="bg-night text-paper">
        <RevealAccordion
          className="home-container grid items-center gap-7 pb-16 md:grid-cols-[.9fr_1.1fr] md:gap-14 md:pb-24"
          panels={site.home.stories.map((story) => ({
            id: story.to,
            heading: (
              <span>
                <span className="block text-xs tracking-widest text-fluoro">
                  {story.kicker}
                </span>
                <span className="mt-2 block text-lg font-semibold lg:text-2xl">
                  {story.title}
                </span>
              </span>
            ),
            detail: (
              <>
                <p className="text-mist leading-7">{story.body}</p>
                <Link
                  to={story.to}
                  className="my-5 inline-flex gap-3 text-fluoro hover:underline"
                >
                  {story.cta}
                  <span aria-hidden>↗</span>
                </Link>
              </>
            ),
            preview: (
              <Link
                className="spotlight-preview relative block size-full"
                to={story.to}
                aria-label={story.cta}
              >
                <LazyImage
                  src={certificateThumb(story.image)}
                  alt=""
                  className={
                    story.to === '/awards/#challenge-cup'
                      ? 'size-full object-contain motion-reduce:transition-none'
                      : 'size-full object-cover'
                  }
                />
                <span aria-hidden className="spotlight-preview-arrow">
                  ↗
                </span>
              </Link>
            ),
          }))}
        />
      </div>
    </section>
  )
}
