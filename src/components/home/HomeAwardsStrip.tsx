import { copy, formatCopy } from '../../content/copy'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { trackAwardDetail } from '../../lib/analytics'
import { asAwardId } from '../../lib/analytics-contract'
import { useCountUp } from '../../hooks/useCountUp'
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { Coverflow } from '../motion/Coverflow'
import { AwardImage } from '../ui/AwardImage'

const items = site.awards.items

export function HomeAwardsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const nationalCount = site.awards.items.filter(
    (i) => i.levelId === 'national',
  ).length
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1 })
  usePointerSpotlight(sectionRef)

  useScrollReveal(sectionRef)

  return (
    <section
      id="awards"
      ref={sectionRef}
      className="awards-gallery relative overflow-hidden bg-paper py-14 text-ink md:py-20"
    >
      <div className="pointer-spotlight" aria-hidden />
      <div className="relative z-[2] home-container">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-mist/60 pb-6">
          <div
            data-reveal-item
            className="flex flex-wrap items-baseline gap-x-3 gap-y-2 sm:gap-x-6"
          >
            <h2 className="font-display text-2xl font-bold sm:text-3xl md:text-4xl">
              {site.home.awardsTitle}
            </h2>
            <p className="text-sm text-steel">
              {copy.awardLevels.national}{' '}
              <span
                ref={nationalRef}
                className="font-display text-xl font-semibold text-fluoro-deep tabular-nums"
              >
                {nationalCount}
              </span>{' '}
              {copy.homeAwardsStrip.countUnit}
            </p>
          </div>
          <Link
            data-reveal-item
            to="/awards/"
            className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-fluoro-deep hover:underline"
          >
            {copy.homeAwardsStrip.allAwards} <span aria-hidden>→</span>
          </Link>
        </div>
        <Coverflow
          items={items}
          label={site.home.awardsTitle}
          previousLabel={copy.homeAwardsStrip.previous}
          nextLabel={copy.homeAwardsStrip.next}
          className="mt-9 md:mt-12"
          itemKey={(item) => item.id}
          renderItem={(item, _index, current) => (
            <Link
              to={'/awards/#' + item.id}
              tabIndex={current ? 0 : -1}
              aria-label={item.title}
              draggable={false}
              className="gallery-print"
              onClick={() => {
                const awardId = asAwardId(item.id)
                if (awardId) trackAwardDetail(awardId, 'home_strip')
              }}
            >
              <AwardImage src={item.image} />
            </Link>
          )}
          renderCaption={(active) => {
            const item = items[active]
            const [name, result] = item.title.split(/\s*·\s*/)
            return (
              <div className="mx-auto mt-7 max-w-2xl text-center">
                <p className="text-sm font-semibold text-fluoro-deep">
                  {item.year &&
                    formatCopy(copy.awardFormats.year, { year: item.year }) +
                      '　'}
                  {result ?? item.level}
                  {'visual' in item && (
                    <span className="ml-3 font-normal text-steel">
                      {item.visual}
                    </span>
                  )}
                </p>
                <h3 className="mt-2 text-balance text-lg leading-relaxed font-bold md:text-2xl">
                  <Link
                    to={'/awards/#' + item.id}
                    className="hover:text-fluoro-deep"
                    onClick={() => {
                      const awardId = asAwardId(item.id)
                      if (awardId) trackAwardDetail(awardId, 'home_strip')
                    }}
                  >
                    {name}
                  </Link>
                </h3>
              </div>
            )
          }}
          getStatus={(active) =>
            [items[active].year, items[active].title]
              .filter(Boolean)
              .join(' · ')
          }
        />
      </div>
    </section>
  )
}
