import { useRef, useState } from 'react'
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

export function AwardsPage() {
  const [selected, setSelected] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const items = site.awards.items
  const move = (step: number) =>
    setSelected((i) => (i + step + items.length) % items.length)
  const listRef = useRef<HTMLUListElement | null>(null)
  const nationalCount = site.awards.items.filter(
    (i) => i.level === '国家级',
  ).length
  const nationalRef = useRef<HTMLSpanElement | null>(null)
  useCountUp(nationalRef, { to: nationalCount, duration: 1.1 })

  useScrollReveal(listRef, { stagger: 0.07 })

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
        <p className="mb-8 text-sm text-steel">
          其中国家级{' '}
          <span
            ref={nationalRef}
            className="font-display text-xl font-bold text-fluoro-deep tabular-nums"
          >
            {nationalCount}
          </span>{' '}
          项
        </p>
        <ul ref={listRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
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
                  setSelected(index)
                  dialog.current?.showModal()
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
                  <AwardOrdinal index={index + 1} /> · {item.year} 年 ·{' '}
                  {item.level}
                </p>
                <h2 className="mt-2 text-base font-medium leading-snug text-ink">
                  {item.title}
                </h2>
              </div>
            </li>
          ))}
        </ul>
        <dialog
          ref={dialog}
          className="award-viewer fixed inset-0 m-auto max-h-[95dvh] w-[94vw] max-w-5xl p-2 bg-transparent text-paper"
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
          <img
            className="mx-auto h-[65dvh] w-full object-contain"
            src={asset(items[selected].image)}
            alt={items[selected].title}
            loading="lazy"
          />
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="上一个荣誉"
              className="coverflow-step shrink-0"
              onClick={() => move(-1)}
            >
              ←
            </button>
            <p className="text-center text-sm md:text-base" aria-live="polite">
              {items[selected].title}
            </p>
            <button
              type="button"
              aria-label="下一个荣誉"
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
