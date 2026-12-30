import { copy, formatCopy } from '../content/copy'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ImageViewerDialog } from '../components/ui/ImageViewerDialog'
import type { ImageViewer } from '../components/ui/imageViewerTypes'
import { Seo } from '../components/seo/Seo'
import { IconOutreach } from '../components/icons/BrandWallIcons'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site, type ActivityLetter } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

const formatDate = new Intl.DateTimeFormat(copy.seo.language, {
  dateStyle: 'long',
  timeZone: 'UTC',
})

function AppointmentLetters({
  letters,
}: {
  letters: readonly ActivityLetter[]
}) {
  const viewer = useRef<ImageViewer>(null)
  const items = letters.map(({ image, name }) => ({
    image,
    title: formatCopy(copy.activityFormats.letterTitle, { name }),
    alt: formatCopy(copy.activityFormats.letterAlt, { name }),
  }))
  return (
    <>
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {letters.map((letter, i) => (
          <button
            type="button"
            key={letter.image}
            aria-label={formatCopy(copy.activityFormats.openLetter, {
              name: letter.name,
            })}
            aria-haspopup="dialog"
            className="group flex cursor-zoom-in flex-col items-center justify-end gap-3"
            onClick={() => viewer.current?.open(items, i)}
          >
            <LazyImage
              src={letter.image}
              alt=""
              className="aspect-[3/4] w-full object-contain motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
            />
            <span className="text-sm font-medium group-hover:text-fluoro-deep">
              {letter.name}
            </span>
          </button>
        ))}
      </div>
      <ImageViewerDialog
        ref={viewer}
        label={copy.activitiesPage.letterGallery}
        previous={copy.activitiesPage.previousLetter}
        next={copy.activitiesPage.nextLetter}
        portrait
      />
    </>
  )
}

export function ActivitiesPage() {
  const listRef = useRef<HTMLUListElement | null>(null)

  useScrollReveal(listRef, { self: true, duration: 0.3, y: 0 })

  return (
    <>
      <Seo
        title={pageMeta.activities.title}
        description={pageMeta.activities.description}
        path={pageMeta.activities.path}
      />
      <PageShell
        kicker={copy.activitiesPage.kicker}
        title={site.activities.title}
        lead={site.activities.lead}
      >
        <ul ref={listRef} className="divide-y divide-mist/50">
          {site.activities.items.map((item) => (
            <li
              id={item.id}
              key={item.id}
              className={`grid scroll-mt-24 items-center gap-5 py-8 first:pt-0 last:pb-0 md:gap-9 ${item.image || 'letters' in item ? 'md:grid-cols-2' : 'md:grid-cols-[14rem_1fr]'}`}
            >
              {item.image ? (
                <figure className="img-zoom hover-lift overflow-hidden bg-paper-deep">
                  <LazyImage
                    src={item.image}
                    alt={item.alt ?? ''}
                    className={
                      'alt' in item
                        ? 'w-full h-auto'
                        : 'aspect-[16/10] w-full object-cover'
                    }
                  />
                </figure>
              ) : item.letters ? (
                <AppointmentLetters letters={item.letters} />
              ) : (
                <div
                  className="flex items-center md:justify-center"
                  aria-hidden
                >
                  <IconOutreach className="size-12 text-fluoro-deep md:size-16" />
                </div>
              )}
              <div>
                {item.logo && (
                  <LazyImage {...item.logo} className="h-auto w-44" />
                )}
                {item.date && (
                  <p className="mb-2 text-sm text-steel">
                    <time dateTime={item.date}>
                      {formatDate.format(new Date(item.date))}
                    </time>
                    {item.endDate && (
                      <>
                        {copy.activitiesPage.dateRangeSeparator}{' '}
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
                {item.link && (
                  <Link
                    to={item.link.href}
                    className="mt-4 inline-block font-semibold text-fluoro-deep hover:underline"
                  >
                    {item.link.label} →
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  )
}
