import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useCardTilt } from '../../hooks/useCardTilt'
import {
  canHoverFinePointer,
  ensureGsap,
  gsap,
  prefersReducedMotion,
} from '../../lib/gsap'
import {
  IconAgent,
  IconChip,
  IconRoot,
  IconShield,
  IconSpark,
  IconTrophy,
} from '../icons/BrandIcons'
import { LazyImage } from '../ui/LazyImage'

const icons = [IconRoot, IconChip, IconTrophy, IconSpark, IconAgent, IconShield]

export function HomePortals() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [featured, ...rest] = site.nav
  const FeaturedIcon = icons[0] ?? IconRoot

  useCardTilt(sectionRef, { maxTilt: 5, selector: '[data-tilt]' })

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
        stagger: 0.07,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })

      if (!canHoverFinePointer()) return

      const blobs = section.querySelectorAll<HTMLElement>(
        '[data-parallax-blob]',
      )
      blobs.forEach((blob, i) => {
        gsap.to(blob, {
          yPercent: i % 2 === 0 ? 12 : -10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="portals"
      ref={sectionRef}
      className="relative overflow-hidden bg-paper text-ink section-pad"
    >
      <div
        data-parallax-blob
        className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-fluoro/15 blur-3xl"
        aria-hidden
      />
      <div
        data-parallax-blob
        className="pointer-events-none absolute -left-16 bottom-0 size-56 rounded-full bg-ember/10 blur-3xl"
        aria-hidden
      />

      <div className="container-narrow relative">
        <p
          data-reveal-item
          className="text-sm font-semibold tracking-[0.16em] text-forest"
        >
          EXPLORE
        </p>
        <h2
          data-reveal-item
          className="font-display mt-3 text-3xl font-bold md:text-4xl"
        >
          {site.home.portalsTitle}
        </h2>
        <p data-reveal-item className="mt-4 max-w-2xl text-steel md:text-lg">
          {site.home.portalsLead}
        </p>

        {featured ? (
          <Link
            data-reveal-item
            data-tilt
            to={featured.href}
            className="card-lift tilt-card group mt-10 grid overflow-hidden rounded-3xl bg-paper ring-1 ring-mist/70 md:grid-cols-2"
          >
            <div className="relative min-h-56 overflow-hidden bg-paper-deep md:min-h-72">
              <LazyImage
                src={featured.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(242,240,233,0.05) 0%, rgba(242,240,233,0.55) 100%)',
                }}
                aria-hidden
              />
            </div>
            <div className="flex flex-col justify-between gap-6 bg-paper p-6 md:p-8">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-fluoro-wash text-forest">
                  <FeaturedIcon className="size-5" />
                </span>
                <span className="font-display mt-5 block text-2xl font-bold text-ink md:text-3xl">
                  {featured.label}
                </span>
                <span className="mt-2 block text-sm text-ink/75 md:text-base">
                  {featured.teaser}
                </span>
                <p className="mt-4 text-sm leading-relaxed text-steel md:text-base">
                  认识协会定位、指导老师与产教融合背景，了解我们为什么做根技术与智能安全。
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-fluoro-deep">
                {featured.cta}
                <span
                  aria-hidden
                  className="transition group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </div>
          </Link>
        ) : null}

        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((item, index) => {
            const Icon = icons[index + 1] ?? IconChip
            const dark = index % 2 === 1
            return (
              <li
                key={item.href}
                data-reveal-item
                data-tilt
                className="card-lift tilt-card rounded-2xl bg-transparent"
              >
                <Link
                  to={item.href}
                  className={`group relative block h-full overflow-hidden rounded-2xl transition-[box-shadow,ring-color] duration-300 ${
                    dark
                      ? 'bg-night text-paper ring-1 ring-white/10 hover:ring-fluoro/40'
                      : 'bg-paper text-ink ring-1 ring-mist/70 hover:ring-forest/35'
                  }`}
                >
                  <div
                    className={`relative h-44 overflow-hidden ${dark ? 'bg-night-soft' : 'bg-paper'}`}
                  >
                    <LazyImage
                      src={item.image}
                      alt=""
                      className="absolute inset-0 h-[calc(100%+2px)] w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                      style={{
                        background: dark
                          ? 'linear-gradient(to top, #0B0B0B 14%, rgba(11,11,11,0.82) 45%, rgba(11,11,11,0) 100%)'
                          : 'linear-gradient(to top, #F2F0E9 12%, rgba(242,240,233,0.85) 42%, rgba(242,240,233,0) 100%)',
                      }}
                      aria-hidden
                    />
                  </div>
                  <div
                    className={`relative z-[1] -mt-8 flex flex-col px-5 pb-5 pt-2 ${
                      dark ? 'bg-night' : 'bg-paper'
                    }`}
                  >
                    <span
                      className={`inline-flex size-10 items-center justify-center rounded-xl ${
                        dark
                          ? 'border border-fluoro/25 bg-night-soft text-fluoro'
                          : 'border border-ember/25 bg-fluoro-wash text-forest'
                      }`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="font-display mt-4 text-xl font-semibold">
                      {item.label}
                    </span>
                    <span
                      className={`mt-2 flex-1 text-sm leading-relaxed ${
                        dark ? 'text-mist' : 'text-ink/75'
                      }`}
                    >
                      {item.teaser}
                    </span>
                    <span
                      className={`mt-4 inline-flex items-center gap-2 text-sm font-semibold ${
                        dark ? 'text-fluoro' : 'text-fluoro-deep'
                      }`}
                    >
                      {item.cta}
                      <span
                        aria-hidden
                        className="transition group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
