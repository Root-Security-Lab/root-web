import { copy } from '../../content/copy'
import { homeRail } from '../../content/homeRail'
import { useSectionSpy } from '../../hooks/useSectionSpy'

function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'auto', block: 'start' })
}

/** Homepage section spy — active fill, label, and click-to-jump. */
export function SectionRail() {
  const { activeId } = useSectionSpy()
  const activeIndex = Math.max(
    0,
    homeRail.findIndex((item) => item.id === activeId),
  )
  const fill = homeRail.length > 1 ? activeIndex / (homeRail.length - 1) : 0

  return (
    <nav
      aria-label={copy.sectionRail.label}
      className="pointer-events-none fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 xl:block"
    >
      <div className="pointer-events-auto relative rounded-full border border-white/10 bg-night/70 px-2.5 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md">
        <div
          className="pointer-events-none absolute top-4 bottom-4 left-1/2 w-px -translate-x-1/2 bg-white/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute top-4 left-1/2 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-fluoro to-ember transition-[height] duration-200 ease-out"
          style={{ height: `calc((100% - 2rem) * ${fill})` }}
          aria-hidden
        />

        <ul className="relative flex flex-col gap-5">
          {homeRail.map((item, index) => {
            const active = item.id === activeId
            const passed = index <= activeIndex

            return (
              <li key={item.id} className="group relative flex justify-center">
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  aria-label={item.label}
                  aria-current={active ? 'true' : undefined}
                  className="btn-press relative flex items-center justify-center"
                >
                  <span
                    className={`pointer-events-none absolute right-7 whitespace-nowrap rounded-md border px-2 py-1 text-xs transition duration-150 ${
                      active
                        ? 'border-fluoro/30 bg-night-soft text-fluoro opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                        : 'border-mist/20 bg-night-soft/95 text-paper opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                    }`}
                  >
                    {item.label}
                  </span>

                  <span
                    className={`block rounded-full transition duration-200 ease-out ${
                      active
                        ? 'size-3 border-2 border-fluoro bg-fluoro '
                        : passed
                          ? 'size-2.5 border-2 border-fluoro/55 bg-fluoro/25'
                          : 'size-2.5 border-2 border-white/35 bg-transparent group-hover:border-ember group-hover:bg-ember/80'
                    }`}
                    aria-hidden
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
