import { useGSAP } from '@gsap/react'
import { useId, useRef, useState, type ReactNode } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '../../lib/gsap'

export type AccordionItem = {
  question: string
  answer: string
}

type AccordionProps = {
  items: readonly AccordionItem[]
  /** Open the first item by default. */
  defaultOpen?: number | null
  className?: string
}

function AccordionPanel({
  open,
  id,
  labelledBy,
  children,
}: {
  open: boolean
  id: string
  labelledBy: string
  children: ReactNode
}) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const firstPaint = useRef(true)

  useGSAP(
    () => {
      ensureGsap()
      const panel = panelRef.current
      const inner = innerRef.current
      if (!panel || !inner) return

      const reduced = prefersReducedMotion()

      if (firstPaint.current) {
        firstPaint.current = false
        gsap.set(panel, { height: open ? 'auto' : 0, overflow: 'hidden' })
        gsap.set(inner, { opacity: open ? 1 : 0, y: open ? 0 : -6 })
        return
      }

      if (reduced) {
        gsap.set(panel, { height: open ? 'auto' : 0, overflow: 'hidden' })
        gsap.set(inner, { opacity: open ? 1 : 0, y: 0 })
        return
      }

      if (open) {
        gsap.set(panel, { height: 'auto', overflow: 'hidden' })
        const full = panel.offsetHeight
        gsap.fromTo(
          panel,
          { height: 0 },
          {
            height: full,
            duration: 0.42,
            ease: 'power3.out',
            onComplete: () => {
              gsap.set(panel, { height: 'auto' })
            },
          },
        )
        gsap.fromTo(
          inner,
          { opacity: 0, y: -8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            delay: 0.06,
            ease: 'power2.out',
          },
        )
      } else {
        gsap.to(inner, {
          opacity: 0,
          y: -4,
          duration: 0.2,
          ease: 'power2.in',
        })
        gsap.to(panel, {
          height: 0,
          duration: 0.32,
          ease: 'power2.inOut',
          delay: 0.04,
        })
      }
    },
    { dependencies: [open] },
  )

  return (
    <div
      ref={panelRef}
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      aria-hidden={!open}
      className="overflow-hidden"
    >
      <div ref={innerRef} className="pb-5">
        {children}
      </div>
    </div>
  )
}

export function Accordion({
  items,
  defaultOpen = 0,
  className = '',
}: AccordionProps) {
  const baseId = useId()
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen)

  return (
    <ul
      className={`divide-y divide-mist/60 border-y border-mist/60 ${className}`}
    >
      {items.map((item, index) => {
        const open = openIndex === index
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`

        return (
          <li key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                className="btn-press flex w-full items-center justify-between gap-4 py-4 text-left md:py-5"
                onClick={() => setOpenIndex(open ? null : index)}
              >
                <span className="font-display text-base font-semibold text-ink md:text-lg">
                  {item.question}
                </span>
                <span
                  aria-hidden
                  className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-mist/70 text-sm text-forest transition-[transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                    open
                      ? 'rotate-45 border-fluoro/40 bg-fluoro-wash'
                      : 'rotate-0 bg-paper'
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <AccordionPanel open={open} id={panelId} labelledBy={buttonId}>
              <p className="max-w-3xl pr-10 text-sm leading-relaxed text-steel md:text-base">
                {item.answer}
              </p>
            </AccordionPanel>
          </li>
        )
      })}
    </ul>
  )
}
