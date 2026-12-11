import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { ensureGsap, gsap, prefersReducedMotion } from '../lib/gsap'
import { PageShell } from './PageShell'

export function AboutPage() {
  const contentRef = useRef<HTMLDivElement | null>(null)

  useGSAP(
    () => {
      ensureGsap()
      const content = contentRef.current
      if (!content) return

      if (prefersReducedMotion()) {
        gsap.set(content.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(content.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 22,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: content,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: contentRef },
  )

  return (
    <>
      <Seo
        title={pageMeta.about.title}
        description={pageMeta.about.description}
        path={pageMeta.about.path}
      />
      <PageShell kicker="ABOUT" title={site.about.title}>
        <div
          ref={contentRef}
          className="grid gap-10 md:grid-cols-2 md:items-start"
        >
          <div data-reveal-item>
            <p className="text-base leading-relaxed text-steel md:text-lg">
              {site.about.body}
            </p>
            <p className="mt-6 text-sm">
              <span className="text-steel">指导老师</span>
              <span className="mx-2 text-mist">·</span>
              {site.about.advisor}
            </p>
          </div>
          <figure
            data-reveal-item
            className="img-zoom hover-lift overflow-hidden rounded-xl bg-paper-deep"
          >
            <LazyImage
              src={site.about.image}
              alt="技术讲座现场"
              className="aspect-[4/3] w-full object-cover"
            />
          </figure>
        </div>
      </PageShell>
    </>
  )
}
