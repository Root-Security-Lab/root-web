import { useId, useState, type ReactNode } from 'react'

type Panel = {
  id: string
  heading: ReactNode
  detail: ReactNode
  preview: ReactNode
}
export function RevealAccordion({
  panels,
  className,
}: {
  panels: readonly Panel[]
  className?: string
}) {
  const prefix = useId()
  const [selected, setSelected] = useState(0)
  const active = selected < panels.length ? selected : 0
  if (!panels.length) return null
  return (
    <div className={className}>
      <div>
        {panels.map((panel, index) => (
          <article key={panel.id} className="reveal-row border-t border-grid">
            <h3>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                aria-expanded={index === active}
                aria-disabled={index === active}
                aria-controls={prefix + '-' + index}
                onClick={() => setSelected(index)}
              >
                {panel.heading}
                <svg
                  aria-hidden
                  width="20"
                  height="20"
                  className="shrink-0"
                  stroke="currentColor"
                >
                  <path d="M2 10h16" />
                  <path d="M10 2v16" />
                </svg>
              </button>
            </h3>
            <div
              className="reveal-detail"
              id={prefix + '-' + index}
              inert={index !== active}
            >
              <div className="overflow-hidden">{panel.detail}</div>
            </div>
          </article>
        ))}
      </div>

      <div className="reveal-view relative aspect-[16/11] overflow-hidden rounded-2xl bg-night-soft">
        {panels.map((panel, index) => (
          <div
            key={panel.id}
            className="absolute inset-0"
            data-current={index === active}
            inert={index !== active}
          >
            {panel.preview}
          </div>
        ))}
      </div>
    </div>
  )
}
