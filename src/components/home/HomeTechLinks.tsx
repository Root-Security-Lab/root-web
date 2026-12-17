import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { IconAgent, IconChip, IconShield } from '../icons/BrandIcons'

const icons = { systems: IconChip, agents: IconAgent, security: IconShield }

export function HomeTechLinks() {
  return (
    <nav aria-label={site.tech.title} className="bg-night text-paper">
      <ul className="home-container grid gap-3 pb-12 pt-4 md:grid-cols-3 md:pb-16">
        {site.tech.items.map((item) => {
          const Icon = icons[item.id]
          return (
            <li key={item.id}>
              <Link
                className="home-tech-link relative flex h-full items-start gap-3 overflow-hidden rounded-xl border border-grid bg-night-soft px-4 py-4"
                to={'/tech/#' + item.id}
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-fluoro" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-mist">
                    {item.topics.map(({ label }) => label).join(' · ')}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="home-tech-arrow shrink-0 text-fluoro"
                >
                  ↗
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
