import { copy, formatCopy } from '../content/copy'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImageViewerDialog } from '../components/ui/ImageViewerDialog'
import type {
  ImageViewer,
  ImageViewerItem,
} from '../components/ui/imageViewerTypes'
import { Seo } from '../components/seo/Seo'
import { AwardImage } from '../components/ui/AwardImage'
import { pageMeta } from '../config/siteMeta'
import { awardLevelIds } from '../content/awardLevels'
import { site } from '../content/site'
import { trackAwardDetail } from '../lib/analytics'
import { asAwardId } from '../lib/analytics-contract'
import { useCountUp } from '../hooks/useCountUp'
import { useScrollReveal } from '../hooks/useScrollReveal'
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

const years = [
  ...new Set(
    site.awards.items.flatMap((item) => (item.year ? [item.year] : [])),
  ),
].sort((a, b) => b - a)
const LEVEL_FILTERS = ['all', ...awardLevelIds] as const
type LevelFilter = (typeof LEVEL_FILTERS)[number]

function GalleryItem({
  item,
  heading: Heading,
  metadata,
  onOpen,
}: {
  item: ImageViewerItem & { id: string }
  heading: 'h2' | 'h3'
  metadata: React.ReactNode
  onOpen: () => void
}) {
  return (
    <li
      id={item.id}

      className="scroll-mt-24"
      data-reveal-item
    >
      <button
        type="button"
        aria-label={item.title}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-paper-deep"
        onClick={onOpen}
        aria-haspopup="dialog"
      >
        <AwardImage src={item.image} />
        <span
          aria-hidden
          className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-night/80 text-xl text-paper motion-safe:transition-transform group-hover:scale-110"
        >
          ⤢
        </span>
      </button>
      <div className="pt-5">
        <p className="text-xs font-semibold tracking-wider text-forest">
          {metadata}
        </p>
        <Heading className="mt-2 text-base font-medium leading-snug text-ink">
          {item.title}
        </Heading>
      </div>
    </li>
  )
}

export function AwardsPage() {
  const [filter, setFilter] = useState<LevelFilter>('all')
  const viewer = useRef<ImageViewer>(null)
  const items = site.awards.items
  const [year, setYear] = useState('')
  const filteredItems = items.filter(
    (item) =>
      (filter === 'all' || item.levelId === filter) &&
      (!year || String(item.year) === year),
  )
  const researchProjects = site.awards.researchProjects
  const listRef = useRef<HTMLUListElement | null>(null)
  const researchRef = useRef<HTMLElement | null>(null)
  useScrollReveal(listRef, { stagger: 0.05 })
  useScrollReveal(researchRef, { y: 20, stagger: 0.07 })

  const openViewer: ImageViewer['open'] = (list, index) =>
    viewer.current?.open(list, index)

  return (
    <>
      <Seo
        title={pageMeta.awards.title}
        description={pageMeta.awards.description}
        path={pageMeta.awards.path}
      />
      <PageShell
        kicker={copy.awardsPage.kicker}
        title={site.awards.title}
        lead={site.awards.lead}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <h2 className="directory-heading">{copy.awardsPage.competition}</h2>
            <Link
              to="#research-projects"
              className="text-sm font-semibold text-fluoro-deep hover:underline"
            >
              {copy.awardsPage.researchLink}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label={copy.awardsPage.filterYear}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="min-h-10 rounded-lg border border-mist bg-paper px-2 text-sm font-medium"
            >
              <option value="">{copy.awardsPage.allYears}</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {formatCopy(copy.awardFormats.year, { year: y })}
                </option>
              ))}
            </select>
            <div
              role="group"
              aria-label={copy.awardsPage.filterLevel}
              className="flex flex-wrap gap-2"
            >
              {LEVEL_FILTERS.map((level) => {
                const active = filter === level
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(level)}
                    className={`btn-press min-h-10 cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-fluoro-deep bg-night text-paper'
                        : 'border-mist bg-paper text-steel hover:border-fluoro-deep/50 hover:text-ink'
                    }`}
                  >
                    {copy.awardLevels[level]}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <p aria-live="polite" className="mb-5 text-sm text-steel">
          {filteredItems.length
            ? formatCopy(copy.awardFormats.count, {
                count: filteredItems.length,
              })
            : copy.awardsPage.empty}
          {(year || filter !== 'all') && (
            <button
              type="button"
              className="ml-4 cursor-pointer font-semibold text-fluoro-deep"
              onClick={() => {
                setFilter('all')
                setYear('')
              }}
            >
              {copy.awardsPage.clear}
            </button>
          )}
        </p>
        <ul ref={listRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <GalleryItem
              key={item.id}
              item={item}
              heading="h2"
              onOpen={() => {
                const awardId = asAwardId(item.id)
                if (awardId) trackAwardDetail(awardId, 'awards_page')
                openViewer(filteredItems, index)
              }}
              metadata={
                <>
                  <AwardOrdinal index={index + 1} />
                  {item.year &&
                    ' · ' +
                      formatCopy(copy.awardFormats.year, { year: item.year })}
                  {item.level && ' · ' + item.level}
                  {'visual' in item && ' · ' + item.visual}
                </>
              }
            />
          ))}
        </ul>

        <section
          id="research-projects"
          ref={researchRef}
          aria-labelledby="research-projects-heading"
          className="mt-16 border-t border-mist/70 pt-14 md:mt-20 md:pt-16"
        >
          <p
            data-reveal-item
            className="text-sm font-semibold tracking-[0.16em] text-forest"
          >
            {copy.awardsPage.researchKicker}
          </p>
          <h2
            id="research-projects-heading"
            data-reveal-item
            className="font-display mt-3 text-2xl font-bold md:text-3xl"
          >
            {site.awards.researchTitle}
          </h2>
          <p data-reveal-item className="mt-3 max-w-2xl text-steel md:text-lg">
            {site.awards.researchLead}
          </p>

          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {researchProjects.map((project, index) => (
              <GalleryItem
                key={project.id}
                item={project}
                heading="h3"
                onOpen={() => openViewer(researchProjects, index)}
                metadata={
                  <>
                    {project.level} · {project.grade}
                  </>
                }
              />
            ))}
          </ul>
        </section>

        <ImageViewerDialog
          ref={viewer}
          label={site.awards.title}
          previous={copy.awardsPage.previous}
          next={copy.awardsPage.next}
        />
      </PageShell>
    </>
  )
}
