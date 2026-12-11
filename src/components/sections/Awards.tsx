import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'
import { LazyImage } from '../ui/LazyImage'

export function Awards() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section id="awards" ref={ref} className="bg-night text-paper section-pad pt-8 md:pt-10">
      <div
        className={`container-narrow ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}
      >
        <p className="text-sm font-semibold tracking-[0.16em] text-fluoro">AWARDS</p>
        <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
          {site.awards.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-mist md:text-lg">{site.awards.lead}</p>
        <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {site.awards.items.map((item) => (
            <li key={item.title} className="hover-lift hover-lift-dark group">
              <figure className="img-zoom overflow-hidden rounded-xl bg-night-soft">
                <LazyImage
                  src={item.image}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
              <p className="mt-4 text-xs font-semibold tracking-wider text-fluoro">
                {item.level}
              </p>
              <h3 className="mt-2 text-base font-medium leading-snug text-paper">
                {item.title}
              </h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
