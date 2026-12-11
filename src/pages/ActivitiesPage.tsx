import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'
import { PageShell } from './PageShell'

export function ActivitiesPage() {
  const listRef = useRef<HTMLUListElement | null>(null)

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
        stagger: 0.1,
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
        title={pageMeta.activities.title}
        description={pageMeta.activities.description}
        path={pageMeta.activities.path}
      />
      <PageShell
        kicker="ACTIVITIES"
        title={site.activities.title}
        lead={site.activities.lead}
      >
        <ul ref={listRef} className="space-y-12">
          {site.activities.items.map((item) => (
            <li
              key={item.title}
              data-reveal-item
              className="grid gap-6 md:grid-cols-2 md:items-center"
            >
              <figure className="img-zoom hover-lift overflow-hidden rounded-xl bg-paper-deep">
                <LazyImage
                  src={item.image}
                  alt=""
                  className="aspect-[16/10] w-full object-cover"
                />
              </figure>
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {item.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-steel">
                  {item.body}
                </p>
                {'note' in item && item.note ? (
                  <p className="mt-3 text-xs text-steel/80">注：{item.note}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  )
}
