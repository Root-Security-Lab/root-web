import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'
import { LazyImage } from '../ui/LazyImage'

export function Activities() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section
      id="activities"
      ref={ref}
      className="bg-paper text-ink section-pad"
    >
      <div
        className={`container-narrow ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}
      >
        <p className="text-sm font-semibold tracking-[0.16em] text-forest">
          ACTIVITIES
        </p>
        <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
          {site.activities.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-steel md:text-lg">
          {site.activities.lead}
        </p>
        <ul className="mt-12 space-y-10">
          {site.activities.items.map((item, index) => (
            <li
              key={item.title}
              className={`grid items-center gap-6 md:grid-cols-2 ${
                index % 2 === 1 ? 'md:[&>figure]:order-2' : ''
              }`}
            >
              {item.image && (
                <figure className="media-frame img-zoom hover-lift overflow-hidden rounded-xl bg-paper-deep">
                  <LazyImage
                    src={item.image}
                    alt=""
                    className="aspect-[16/10] w-full object-cover"
                  />
                </figure>
              )}
              <div>
                <h3 className="font-display text-2xl font-semibold">
                  {item.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-steel">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
