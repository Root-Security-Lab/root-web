import { copy } from '../../content/copy'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'
import { LazyImage } from '../ui/LazyImage'

export function About() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section
      id="about"
      ref={ref}
      className="bg-paper text-ink section-pad pt-8 md:pt-10"
    >
      <div
        className={`container-narrow grid items-center gap-10 md:grid-cols-2 ${
          visible ? 'reveal-ready m-stagger' : 'reveal-pending'
        }`}
      >
        <div className="m-fade-up">
          <p className="text-sm font-semibold tracking-[0.16em] text-forest">
            {copy.aboutPage.kicker}
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
            {site.about.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-steel md:text-lg">
            {site.about.body}
          </p>
          <p className="mt-6 text-sm text-ink">
            <span className="text-steel">{site.team.advisor.label}</span>
            <span className="mx-2 text-mist">·</span>
            {site.team.advisor.name} · {site.team.advisor.role}
          </p>
        </div>
        <figure className="media-frame img-zoom hover-lift overflow-hidden rounded-xl bg-paper-deep">
          <LazyImage
            src={site.about.image}
            alt={copy.about.lectureAlt}
            className="aspect-[4/3] w-full object-cover"
          />
        </figure>
      </div>
    </section>
  )
}
