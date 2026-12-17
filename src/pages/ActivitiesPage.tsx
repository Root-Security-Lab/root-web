import { useRef } from 'react'
import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

const formatDate = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export function ActivitiesPage() {
  const listRef = useRef<HTMLUListElement | null>(null)

  useScrollReveal(listRef, { stagger: 0.1 })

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
              id={item.id}
              key={item.id}
              data-reveal-item
              className="grid scroll-mt-24 gap-6 md:grid-cols-2 md:items-center"
            >
              <figure className="img-zoom hover-lift overflow-hidden rounded-xl bg-paper-deep">
                <LazyImage
                  src={item.image}
                  alt=""
                  className="aspect-[16/10] w-full object-cover"
                />
              </figure>
              <div>
                {item.date && (
                  <p className="mb-2 text-sm text-steel">
                    <time dateTime={item.date}>
                      {formatDate.format(new Date(item.date))}
                    </time>
                    {item.endDate && (
                      <>
                        至{' '}
                        <time dateTime={item.endDate}>
                          {formatDate.format(new Date(item.endDate))}
                        </time>
                      </>
                    )}
                  </p>
                )}
                <h2 className="font-display text-2xl font-semibold">
                  {item.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-steel">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  )
}
