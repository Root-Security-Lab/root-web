import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useCountUp } from '../hooks/useCountUp'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'
import { PageShell } from './PageShell'

function MemberCount() {
  const ref = useRef<HTMLSpanElement | null>(null)
  useCountUp(ref, { to: 19, duration: 1.2, suffix: '' })
  return (
    <span ref={ref} className="font-display text-fluoro-deep tabular-nums">
      19
    </span>
  )
}

export function TeamPage() {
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
        y: 20,
        duration: 0.45,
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
        title={pageMeta.team.title}
        description={pageMeta.team.description}
        path={pageMeta.team.path}
      />
      <PageShell kicker="TEAM" title={site.team.title} lead={site.team.lead}>
        <ul ref={listRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.team.members.map((member) => (
            <li
              key={`${member.role}-${member.name}`}
              data-reveal-item
              className="card-lift hover-lift rounded-xl border border-mist bg-paper p-5"
            >
              <p className="text-xs tracking-wider text-steel">{member.dept}</p>
              <p className="font-display mt-2 text-xl font-semibold">
                {member.name}
              </p>
              <p className="mt-1 text-sm text-forest">{member.role}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-steel">
          在册约 <MemberCount /> 人；2026 届招新进行中。
        </p>
      </PageShell>
    </>
  )
}
