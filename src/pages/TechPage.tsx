import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { IconAgent, IconChip, IconShield } from '../components/icons/BrandIcons'
import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'
import { PageShell } from './PageShell'

const icons = [IconChip, IconAgent, IconShield]

export function TechPage() {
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
        stagger: 0.08,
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
        title={pageMeta.tech.title}
        description={pageMeta.tech.description}
        path={pageMeta.tech.path}
      />
      <PageShell kicker="TECH" title={site.tech.title} lead={site.tech.lead}>
        <ul ref={listRef} className="grid gap-5 md:grid-cols-3">
          {site.tech.items.map((item, index) => {
            const Icon = icons[index] ?? IconChip
            return (
              <li
                key={item.title}
                data-reveal-item
                className="card-lift hover-lift rounded-xl border border-mist bg-paper-deep/50 p-6"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-fluoro-wash text-forest">
                  <Icon className="size-5" />
                </span>
                <h2 className="font-display mt-4 text-xl font-semibold">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-steel md:text-base">
                  {item.body}
                </p>
              </li>
            )
          })}
        </ul>
      </PageShell>
    </>
  )
}
