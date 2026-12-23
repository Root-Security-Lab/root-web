import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { asset } from '../lib/asset'
import { Seo } from '../components/seo/Seo'
import { AwardImage } from '../components/ui/AwardImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { trackAwardDetail } from '../lib/analytics'
import { AWARD_IDS, type AwardId } from '../lib/analytics-contract'
import { useCountUp } from '../hooks/useCountUp'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

function asAwardId(id: string): AwardId | null {
  return (AWARD_IDS as readonly string[]).includes(id) ? (id as AwardId) : null
}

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

type ViewerItem = {
  title: string
  image: string
  visual?: string
}

const years = [
  ...new Set(
    site.awards.items.flatMap((item) => (item.year ? [item.year] : [])),
  ),
].sort((a, b) => b - a)
const LEVEL_FILTERS = ['全部', '国际级', '国家级', '省级'] as const
type LevelFilter = (typeof LEVEL_FILTERS)[number]

export function AwardsPage() {
  const [filter, setFilter] = useState<LevelFilter>('全部')
  const [viewerItems, setViewerItems] = useState<readonly ViewerItem[]>([])
  const [selected, setSelected] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const items = site.awards.items
  const [year, setYear] = useState('')
  const filteredItems = items.filter(
    (item) =>
      (filter === '全部' || item.level === filter) &&
      (!year || String(item.year) === year),
  )
  const researchProjects = site.awards.researchProjects
  const move = (step: number) =>
    setSelected((i) => (i + step + viewerItems.length) % viewerItems.length)
  const listRef = useRef<HTMLUListElement | null>(null)
  const researchRef = useRef<HTMLElement | null>(null)
  useScrollReveal(listRef, { stagger: 0.05 })
  useScrollReveal(researchRef, { y: 20, stagger: 0.07 })

  const openViewer = (list: readonly ViewerItem[], index: number) => {
    setViewerItems(list)
    setSelected(index)
    dialog.current?.showModal()
  }

  return (
    <>
      <Seo
        title={pageMeta.awards.title}
        description={pageMeta.awards.description}
        path={pageMeta.awards.path}
      />
      <PageShell
        kicker="AWARDS"
        title={site.awards.title}
        lead={site.awards.lead}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <h2 className="directory-heading">竞赛荣誉</h2>
            <Link
              to="#research-projects"
              className="text-sm font-semibold text-fluoro-deep hover:underline"
            >
              大创项目 ↓
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="按获奖年份筛选"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="min-h-10 rounded-lg border border-mist bg-paper px-2 text-sm font-medium"
            >
              <option value="">全部年份</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y} 年
                </option>
              ))}
            </select>
            <div
              role="group"
              aria-label="按奖项级别筛选"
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
                    {level}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <p aria-live="polite" className="mb-5 text-sm text-steel">
          {filteredItems.length
            ? '共 ' + filteredItems.length + ' 项竞赛荣誉'
            : '没有符合筛选条件的荣誉。'}
          {(year || filter !== '全部') && (
            <button
              type="button"
              className="ml-4 cursor-pointer font-semibold text-fluoro-deep"
              onClick={() => {
                setFilter('全部')
                setYear('')
              }}
            >
              清除筛选 ×
            </button>
          )}
        </p>
        <ul ref={listRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <li
              id={item.id}
              key={item.id}
              className="scroll-mt-24"
              data-reveal-item
            >
              <button
                type="button"
                aria-label={item.title}
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-paper-deep"
                onClick={() => {
                  const awardId = asAwardId(item.id)
                  if (awardId) trackAwardDetail(awardId, 'awards_page')
                  openViewer(filteredItems, index)
                }}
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
                  <AwardOrdinal index={index + 1} />
                  {item.year && ' · ' + item.year + ' 年'}
                  {item.level && ' · ' + item.level}
                  {'visual' in item && ' · ' + item.visual}
                </p>
                <h2 className="mt-2 text-base font-medium leading-snug text-ink">
                  {item.title}
                </h2>
              </div>
            </li>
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
            RESEARCH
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
              <li
                id={project.id}
                key={project.id}
                className="scroll-mt-24"
                data-reveal-item
              >
                <button
                  type="button"
                  aria-label={project.title}
                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-paper-deep"
                  onClick={() => openViewer(researchProjects, index)}
                >
                  <AwardImage src={project.image} />
                  <span
                    aria-hidden
                    className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-night/80 text-xl text-paper motion-safe:transition-transform group-hover:scale-110"
                  >
                    ⤢
                  </span>
                </button>
                <div className="pt-5">
                  <p className="text-xs font-semibold tracking-wider text-forest">
                    {project.level} · {project.grade}
                  </p>
                  <h3 className="mt-2 text-base font-medium leading-snug text-ink">
                    {project.title}
                  </h3>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <dialog
          ref={dialog}
          className="award-viewer fixed inset-0 m-auto max-h-[95dvh] w-[94vw] max-w-5xl bg-transparent p-2 text-paper"
          aria-label={site.awards.title}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') move(-1)
            if (e.key === 'ArrowRight') move(1)
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close()
          }}
        >
          <button
            type="button"
            aria-label="关闭"
            className="mb-2 ml-auto block size-11 cursor-pointer text-3xl"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          {viewerItems[selected] && (
            <img
              className="mx-auto h-[65dvh] w-full object-contain"
              src={asset(viewerItems[selected].image)}
              alt={viewerItems[selected].title}
              loading="lazy"
            />
          )}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="上一项荣誉"
              className="coverflow-step shrink-0"
              onClick={() => move(-1)}
            >
              ←
            </button>
            <p className="text-center text-sm md:text-base" aria-live="polite">
              {viewerItems[selected]?.title}
              {viewerItems[selected]?.visual &&
                ' · ' + viewerItems[selected].visual}
            </p>
            <button
              type="button"
              aria-label="下一项荣誉"
              className="coverflow-step shrink-0"
              onClick={() => move(1)}
            >
              →
            </button>
          </div>
        </dialog>
      </PageShell>
    </>
  )
}
