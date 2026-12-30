import { copy } from '../../content/copy'
import {
  IconAgent,
  IconChip,
  IconShield,
} from '../icons/BrandIcons'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'

const TECH_ICONS = [IconChip, IconAgent, IconShield] as const

export function Tech() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section id="tech" ref={ref} className="bg-paper-deep text-ink section-pad pb-8 md:pb-10">
      <div
        className={`container-narrow ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}
      >
        <p className="text-sm font-semibold tracking-[0.16em] text-forest">{copy.techPage.kicker}</p>
        <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
          {site.tech.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-steel md:text-lg">{site.tech.lead}</p>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {site.tech.items.map((item, index) => {
            const Icon = TECH_ICONS[index] ?? IconChip
            return (
              <li
                key={item.title}
                className="hover-lift rounded-xl border border-mist/70 bg-paper p-6"
              >
                <span
                  className="mb-5 inline-flex size-12 items-center justify-center rounded-xl border border-ember/30 bg-fluoro-wash text-forest"
                  aria-hidden
                >
                  <Icon className="size-6" />
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-steel md:text-base">
                  {item.body}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
