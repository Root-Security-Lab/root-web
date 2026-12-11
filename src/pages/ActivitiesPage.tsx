import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

export function ActivitiesPage() {
  return (
    <>
    <Seo title={pageMeta.activities.title} description={pageMeta.activities.description} path={pageMeta.activities.path} />
    <PageShell kicker="ACTIVITIES" title={site.activities.title} lead={site.activities.lead}>
      <ul className="space-y-12">
        {site.activities.items.map((item) => (
          <li key={item.title} className="grid gap-6 md:grid-cols-2 md:items-center">
            <figure className="overflow-hidden rounded-xl bg-paper-deep">
              <LazyImage
                src={item.image}
                alt=""
                className="aspect-[16/10] w-full object-cover"
              />
            </figure>
            <div>
              <h2 className="font-display text-2xl font-semibold">{item.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-steel">{item.body}</p>
              {'note' in item && item.note ? (
                <p className="mt-3 text-xs text-steel/80">注：{item.note}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </PageShell>
    </>
  )
}
