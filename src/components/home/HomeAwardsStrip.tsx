import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useCountUp } from '../../hooks/useCountUp'
import { ensureGsap, gsap, prefersReducedMotion } from '../../lib/gsap'
import { LazyImage } from '../ui/LazyImage'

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
  const items = site.awards.items.slice(0, 3)
  const nationalCount = site.awards.items.filter(
    (i) => i.level === '国家级',
  ).length
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1, suffix: '+' })

  useGSAP(
    () => {
      ensureGsap()
      const section = sectionRef.current
      if (!section) return

      if (prefersReducedMotion()) {
        gsap.set(section.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(section.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 24,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="awards"
      ref={sectionRef}
      className="bg-night-soft text-paper section-pad"
    >
      <div className="container-narrow">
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
            to="/awards"
            className="btn-press rounded-xl border border-fluoro/40 px-4 py-2 text-sm font-semibold text-fluoro hover:bg-fluoro hover:text-ink"
          >
            全部荣誉
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item, index) => (
            <li
              key={item.title}
              data-reveal-item
              className="hover-lift hover-lift-dark"
            >
              <Link to="/awards" className="block">
                <div className="img-zoom overflow-hidden rounded-xl bg-night">
                  <LazyImage
                    src={item.image}
                    alt=""
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold tracking-wider text-fluoro">
                  <AwardIndex index={index + 1} /> · {item.level}
                </p>
                <p className="mt-2 text-sm font-medium leading-snug text-paper">
                  {item.title}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
