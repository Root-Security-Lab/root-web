import { Seo } from '../components/seo/Seo'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

export function AboutPage() {
  return (
    <>
    <Seo title={pageMeta.about.title} description={pageMeta.about.description} path={pageMeta.about.path} />
    <PageShell kicker="ABOUT" title={site.about.title}>
      <div className="grid gap-10 md:grid-cols-2 md:items-start">
        <div>
          <p className="text-base leading-relaxed text-steel md:text-lg">{site.about.body}</p>
          <p className="mt-6 text-sm">
            <span className="text-steel">指导老师</span>
            <span className="mx-2 text-mist">·</span>
            {site.about.advisor}
          </p>
        </div>
        <figure className="overflow-hidden rounded-xl bg-paper-deep">
          <LazyImage
            src={site.about.image}
            alt="技术讲座现场"
            className="aspect-[4/3] w-full object-cover"
          />
        </figure>
      </div>
    </PageShell>
    </>
  )
}
