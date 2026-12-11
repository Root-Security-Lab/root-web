import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useCountUp } from '../hooks/useCountUp'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'
import { PageShell } from './PageShell'

function AwardOrdinal({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  useCountUp(ref, {
    to: index,
    duration: 0.85,
    format: (n) => String(Math.round(n)).padStart(2, '0'),
  })
  return (
    <span ref={ref} className="tabular-nums">
      {String(index).padStart(2, '0')}
    </span>
  )
}

export function AwardsPage() {
  const listRef = useRef<HTMLUListElement | null>(null)
  const nationalCount = site.awards.items.filter(
    (i) => i.level === '国家级',
  ).length
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1 })

  useGSAP(
    () => {
      ensureGsap()
      const list = listRef.current
      if (!list) return

      if (prefersReducedMotion()) {
        gsap.set(list.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(list.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 24,
        duration: 0.5,
        stagger: 0.07,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: list,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: listRef },
  )

  return (
    <>
      <Seo
        title={pageMeta.awards.title}
        description={pageMeta.awards.description}
        path={pageMeta.awards.path}
      />
      <PageShell
        kicker="AWARDS"
        title={site.awards.title}
        lead={site.awards.lead}
      >
        <p className="mb-8 text-sm text-steel">
          其中国家级{' '}
          <span
            ref={nationalRef}
            className="font-display text-xl font-bold text-fluoro-deep tabular-nums"
          >
            {nationalCount}
          </span>{' '}
          项
        </p>
        <ul ref={listRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {site.awards.items.map((item, index) => (
            <li key={item.title} data-reveal-item className="hover-lift">
              <figure className="img-zoom overflow-hidden rounded-xl bg-paper-deep">
                <LazyImage
                  src={item.image}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
              <p className="mt-3 text-xs font-semibold tracking-wider text-forest">
                <AwardOrdinal index={index + 1} /> · {item.level}
              </p>
              <h2 className="mt-2 text-base font-medium leading-snug">
                {item.title}
              </h2>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  )
}
