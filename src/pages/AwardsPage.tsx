import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

export function AwardsPage() {
  return (
    <>
    <Seo title={pageMeta.awards.title} description={pageMeta.awards.description} path={pageMeta.awards.path} />
    <PageShell kicker="AWARDS" title={site.awards.title} lead={site.awards.lead}>
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {site.awards.items.map((item) => (
          <li key={item.title}>
            <figure className="overflow-hidden rounded-xl bg-paper-deep">
              <LazyImage
                src={item.image}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
            <p className="mt-3 text-xs font-semibold tracking-wider text-forest">{item.level}</p>
            <h2 className="mt-2 text-base font-medium leading-snug">{item.title}</h2>
          </li>
        ))}
      </ul>
    </PageShell>
    </>
  )
}
