import { copy } from '../content/copy'
import { Link } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { TechTree } from '../components/tech/TechTree'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'

export function TechPage() {
  return (
    <>
      <Seo
        title={pageMeta.tech.title}
        description={pageMeta.tech.description}
        path={pageMeta.tech.path}
      />
      <section className="tech-page bg-night text-paper">
        <div className="container-narrow relative px-5 md:px-8">
          <Link
            to="/"
            className="tech-back text-sm text-mist hover:text-fluoro"
          >
            {copy.nav.backHome}
          </Link>
          <header className="motion-stagger text-center">
            <p className="tech-kicker font-display text-sm font-semibold tracking-[.22em] text-fluoro">
              {copy.techPage.kicker}
            </p>
            <h1 className="font-display mt-3 text-3xl font-bold md:text-5xl">
              {site.tech.title}
            </h1>
            <p className="mx-auto mt-4 text-balance leading-7 text-mist md:text-lg">
              {site.tech.lead}
            </p>
          </header>
          <TechTree />
        </div>
      </section>
    </>
  )
}
