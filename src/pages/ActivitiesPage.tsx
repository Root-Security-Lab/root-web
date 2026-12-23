import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ImageViewerDialog,
  type ImageViewer,
} from '../components/ui/ImageViewerDialog'
import { Seo } from '../components/seo/Seo'
import { IconOutreach } from '../components/icons/BrandWallIcons'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

const formatDate = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

type Letter = { name: string; image: string }

function AppointmentLetters({ letters }: { letters: readonly Letter[] }) {
  const viewer = useRef<ImageViewer>(null)
  const items = letters.map(({ image, name }) => ({
    image,
    title: name + ' · 领航团团长',
    alt: name + '的飞桨领航团聘书',
  }))
  return (
    <>
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {letters.map((letter, i) => (
          <button
            type="button"
            key={letter.image}
            aria-label={'查看' + letter.name + '的飞桨领航团聘书'}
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
        label="飞桨领航团聘书"
        previous="上一份聘书"
        next="下一份聘书"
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
        kicker="ACTIVITIES"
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
                    alt={'alt' in item ? item.alt : ''}
                    className={
                      'alt' in item
                        ? 'w-full h-auto'
                        : 'aspect-[16/10] w-full object-cover'
                    }
                  />
                </figure>
              ) : 'letters' in item ? (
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
                {item.id === 'paddle' && (
                  <LazyImage
                    src="/brand/baidu-paddle.png"
                    alt=""
                    width={1175}
                    height={627}
                    className="h-auto w-44"
                  />
                )}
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
                {'link' in item && (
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
