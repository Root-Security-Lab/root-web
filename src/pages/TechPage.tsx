import { IconAgent, IconChip, IconShield } from '../components/icons/BrandIcons'
import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

const icons = [IconChip, IconAgent, IconShield]

export function TechPage() {
  return (
    <>
    <Seo title={pageMeta.tech.title} description={pageMeta.tech.description} path={pageMeta.tech.path} />
    <PageShell kicker="TECH" title={site.tech.title} lead={site.tech.lead}>
      <ul className="grid gap-5 md:grid-cols-3">
        {site.tech.items.map((item, index) => {
          const Icon = icons[index] ?? IconChip
          return (
            <li key={item.title} className="rounded-xl border border-mist bg-paper-deep/50 p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-fluoro-wash text-forest">
                <Icon className="size-5" />
              </span>
              <h2 className="font-display mt-4 text-xl font-semibold">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-steel md:text-base">{item.body}</p>
            </li>
          )
        })}
      </ul>
    </PageShell>
    </>
  )
}
