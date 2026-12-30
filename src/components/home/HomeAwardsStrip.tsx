import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { copy, formatCopy } from '../../content/copy'
import { certificateThumb } from '../../content/certificateFiles'
import { site } from '../../content/site'
import { trackAwardDetail } from '../../lib/analytics'
import { asAwardId } from '../../lib/analytics-contract'
import { useCountUp } from '../../hooks/useCountUp'
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { Coverflow } from '../motion/Coverflow'
import { LazyImage } from '../ui/LazyImage'

const awards = site.awards.items
const nationalAwards = awards.filter((item) => item.levelId === 'national')
const featuredAwards = nationalAwards.slice(0, 5)
const nationalCount = nationalAwards.length

function AwardIndex({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  useCountUp(ref, {
    to: index,
    duration: 0.9,
    format: (n) => String(Math.round(n)).padStart(2, '0'),
  })
  return (
    <span ref={ref} className="tabular-nums text-fluoro">
      {String(index).padStart(2, '0')}
    </span>
  )
}

export function HomeAwardsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1 })
  usePointerSpotlight(sectionRef)

  useScrollReveal(sectionRef)

  return (
    <section
      id="awards"
      ref={sectionRef}
      className="relative scroll-mt-20 overflow-hidden bg-night-soft text-paper py-16 md:py-24"
    >
      <div className="pointer-spotlight" aria-hidden />
      <div className="relative z-[2] home-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              data-reveal-item
              className="text-sm font-semibold tracking-[0.16em] text-fluoro"
            >
              {copy.homeAwardsStrip.kicker}
            </p>
            <h2
              data-reveal-item
              className="font-display mt-3 text-3xl font-bold md:text-4xl"
            >
              {site.home.awardsTitle}
            </h2>
            <p data-reveal-item className="mt-3 max-w-xl text-mist">
              {site.home.awardsLead}
            </p>
            <div
              data-reveal-item
              className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-mist/90"
            >
              <p>
                {copy.homeAwardsStrip.nationalAwards}{' '}
                <span
                  ref={nationalRef}
                  className="font-display text-2xl font-bold text-fluoro tabular-nums"
                >
                  {nationalCount}
                </span>{' '}
                {copy.homeAwardsStrip.countUnit}
              </p>
              <p className="border-l border-grid pl-4">
                {formatCopy(site.home.awardsTotal, { count: awards.length })}
              </p>
            </div>
          </div>
          <Link
            data-reveal-item
            to="/awards/"
            className="btn-press rounded-xl border border-fluoro/40 px-4 py-2 text-sm font-semibold text-fluoro hover:bg-fluoro hover:text-ink"
          >
            {copy.homeAwardsStrip.allAwards}
          </Link>
        </div>
        <Coverflow
          items={featuredAwards}
          label={site.home.awardsTitle}
          previousLabel={copy.homeAwardsStrip.previous}
          nextLabel={copy.homeAwardsStrip.next}
          className="mt-10 [&_.coverflow-step]:shrink-0 max-sm:[&_.coverflow-picker]:w-7!"
          cardClassName="overflow-hidden rounded-2xl border border-white/15 bg-night"
          itemKey={(item) => item.id}
          renderItem={(item, index, current) => (
            <Link
              to={'/awards/#' + item.id}
              tabIndex={current ? 0 : -1}
              draggable={false}
              className="block h-full"
              onClick={() => {
                const awardId = asAwardId(item.id)
                if (awardId) trackAwardDetail(awardId, 'home_strip')
              }}
            >
              <div className="px-3 pt-3 md:px-4 md:pt-4">
                <div className="award-media award-media-dark relative overflow-hidden rounded-xl bg-night-soft">
                  <LazyImage
                    src={certificateThumb(item.image)}
                    alt=""
                    draggable={false}
                    className="aspect-[16/10] w-full object-contain"
                  />
                  <div
                    className="award-media-fade award-media-fade-dark"
                    aria-hidden
                  />
                </div>
              </div>
              <div className="relative z-[1] -mt-8 px-4 pb-5 pt-2 md:px-5">
                <p className="text-xs font-semibold tracking-wider text-fluoro">
                  <AwardIndex index={index + 1} /> · {item.level}
                </p>
                <p className="mt-2 text-sm font-medium leading-snug text-paper">
                  {item.title}
                </p>
              </div>
            </Link>
          )}
          getStatus={(active) => featuredAwards[active].title}
        />
      </div>
    </section>
  )
}
