import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { trackAwardDetail } from '../../lib/analytics'
import { AWARD_IDS, type AwardId } from '../../lib/analytics-contract'
import { useCountUp } from '../../hooks/useCountUp'
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { Coverflow } from '../motion/Coverflow'
import { AwardImage } from '../ui/AwardImage'

function asAwardId(id: string): AwardId | null {
  return (AWARD_IDS as readonly string[]).includes(id) ? (id as AwardId) : null
}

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
  const items = site.awards.items
  const nationalCount = site.awards.items.filter(
    (i) => i.level === '国家级',
  ).length
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1, suffix: '+' })
  usePointerSpotlight(sectionRef)

  useScrollReveal(sectionRef)

  return (
    <section
      id="awards"
      ref={sectionRef}
      className="relative overflow-hidden bg-night-soft text-paper py-16 md:py-24"
    >
      <div className="pointer-spotlight" aria-hidden />
      <div className="relative z-[2] home-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              data-reveal-item
              className="text-sm font-semibold tracking-[0.16em] text-fluoro"
            >
              AWARDS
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
            <p data-reveal-item className="mt-4 text-sm text-mist/90">
              国家级荣誉{' '}
              <span
                ref={nationalRef}
                className="font-display text-2xl font-bold text-fluoro tabular-nums"
              >
                {nationalCount}+
              </span>
            </p>
          </div>
          <Link
            data-reveal-item
            to="/awards/"
            className="btn-press rounded-xl border border-fluoro/40 px-4 py-2 text-sm font-semibold text-fluoro hover:bg-fluoro hover:text-ink"
          >
            全部荣誉
          </Link>
        </div>
        <Coverflow
          items={items}
          label={site.home.awardsTitle}
          previousLabel="上一个荣誉"
          nextLabel="下一个荣誉"
          className="mt-10"
          cardClassName="overflow-hidden rounded-2xl border border-white/15 bg-night"
          itemKey={(item) => item.title}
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
                  <AwardImage src={item.image} wide />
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
          getStatus={(active) => items[active].title}
        />
      </div>
    </section>
  )
}
