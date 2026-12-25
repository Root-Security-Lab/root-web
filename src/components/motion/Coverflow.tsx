import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

type CoverflowProps<T> = {
  items: readonly T[]
  label: string
  previousLabel: string
  nextLabel: string
  itemKey: (item: T) => string
  renderItem: (item: T, index: number, current: boolean) => ReactNode
  /** Renders caller-specific item details outside the transformed carousel. */
  renderCaption?: (active: number) => ReactNode
  getStatus: (active: number) => string
  cardClassName?: string
  className?: string
}

export function Coverflow<T>({
  items,
  label,
  previousLabel,
  nextLabel,
  itemKey,
  renderItem,
  getStatus,
  renderCaption,
  cardClassName,
  className,
}: CoverflowProps<T>) {
  const [selected, setSelected] = useState(0)
  const start = useRef<number | null>(null)
  function release(deck: HTMLDivElement) {
    start.current = null
    deck.style.removeProperty('--drag')
    delete deck.dataset.dragging
  }
  const swiped = useRef(false)
  if (!items.length) return null
  const active = selected % items.length
  const move = (step: number) =>
    setSelected((i) => (i + step + items.length) % items.length)
  const half = Math.floor(items.length / 2)
  return (
    <div className={className}>
      <div
        className="coverflow"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            move(e.key === 'ArrowRight' ? 1 : -1)
            e.currentTarget.focus({ preventScroll: true })
          }
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail > 0) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          const card = (e.target as HTMLElement).closest<HTMLElement>(
            '[data-offset]',
          )
          if (card && Number(card.dataset.offset)) {
            e.preventDefault()
            e.stopPropagation()
            move(Number(card.dataset.offset))
          }
        }}
        tabIndex={0}
        role="group"
        aria-label={label}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          swiped.current = false
          start.current = e.clientX
          ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!e.isPrimary || start.current === null || items.length < 2) return
          const dx = e.clientX - start.current
          if (Math.abs(dx) > 6) swiped.current = true
          if (!swiped.current) return
          const deck = e.currentTarget
          const stride =
            deck.querySelector('ul')?.clientWidth || deck.clientWidth
          deck.dataset.dragging = 'true'
          deck.style.setProperty(
            '--drag',
            String(Math.max(-1, Math.min(1, dx / stride))),
          )
        }}
        onPointerCancel={(e) => {
          if (e.isPrimary) release(e.currentTarget)
        }}
        onLostPointerCapture={(e) => {
          if (e.isPrimary) release(e.currentTarget)
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary || start.current === null) return
          const delta = e.clientX - start.current
          release(e.currentTarget)
          if (Math.abs(delta) > 6) swiped.current = true
          if (Math.abs(delta) > 36) move(delta < 0 ? 1 : -1)
        }}
      >
        <ul>
          {items.map((item, index) => {
            const offset =
              ((index - active + items.length + half) % items.length) - half
            return (
              <li
                key={itemKey(item)}
                className={cardClassName}
                style={
                  {
                    '--offset': offset,
                  } as CSSProperties
                }
                aria-hidden={offset !== 0}
                data-offset={offset}
                data-distant={Math.abs(offset) > 1}
              >
                {renderItem(item, index, offset === 0)}
              </li>
            )
          })}
        </ul>
      </div>
      {renderCaption?.(active)}
      {items.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-5">
          <button
            className="coverflow-step"
            type="button"
            aria-label={previousLabel}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <span className="sr-only" role="status">
            {getStatus(active)}
          </span>
          {items.length > 8 && (
            <label className="relative flex min-h-11 items-center gap-2 px-3 text-sm font-semibold tabular-nums focus-within:outline md:hidden">
              {String(active + 1).padStart(2, '0')} / {items.length}{' '}
              <span aria-hidden>⌄</span>
              <select
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                aria-label={label}
                value={active}
                onChange={(event) => setSelected(Number(event.target.value))}
              >
                {items.map((item, index) => (
                  <option key={itemKey(item)} value={index}>
                    {getStatus(index)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div
            className={
              items.length > 8
                ? 'hidden flex-wrap justify-center md:flex'
                : 'flex flex-wrap justify-center'
            }
          >
            {items.map((item, index) => (
              <button
                key={itemKey(item)}
                type="button"
                className="coverflow-picker"
                title={getStatus(index)}
                aria-label={getStatus(index)}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => setSelected(index)}
              >
                <span aria-hidden />
              </button>
            ))}
          </div>
          <button
            className="coverflow-step"
            type="button"
            aria-label={nextLabel}
            onClick={() => move(1)}
          >
            →
          </button>
        </div>
      )}
    </div>
  )
}
