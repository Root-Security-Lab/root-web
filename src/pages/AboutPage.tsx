import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { Accordion } from '../components/ui/Accordion'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

export function AboutPage() {
  const contentRef = useRef<HTMLDivElement | null>(null)

  useScrollReveal(contentRef, { y: 22, stagger: 0.1 })

  return (
    <>
      <Seo
        title={pageMeta.about.title}
        description={pageMeta.about.description}
        path={pageMeta.about.path}
      />
      <PageShell kicker="ABOUT" title={site.about.title}>
        <div ref={contentRef} className="space-y-14 md:space-y-16">
          <div className="grid gap-10 md:grid-cols-2 md:items-start">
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

          <section data-reveal-item aria-labelledby="about-faq-heading">
            <p className="text-sm font-semibold tracking-[0.16em] text-forest">
              FAQ
            </p>
            <h2
              id="about-faq-heading"
              className="font-display mt-3 text-2xl font-bold md:text-3xl"
            >
              {site.about.faqTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-steel md:text-lg">
              {site.about.faqLead}
            </p>
            <Accordion items={site.about.faq} className="mt-8" />
          </section>
        </div>
      </PageShell>
    </>
  )
}
