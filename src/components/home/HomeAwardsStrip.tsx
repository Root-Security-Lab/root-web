import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'
import { LazyImage } from '../ui/LazyImage'

export function HomeAwardsStrip() {
  const { ref, visible } = useInViewOnce<HTMLElement>()
  const items = site.awards.items.slice(0, 3)

  return (
    <section id="awards" ref={ref} className="bg-night-soft text-paper section-pad">
      <div className={`container-narrow ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-fluoro">AWARDS</p>
            <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
              {site.home.awardsTitle}
            </h2>
            <p className="mt-3 max-w-xl text-mist">{site.home.awardsLead}</p>
          </div>
          <Link
            to="/awards"
            className="btn-press rounded-xl border border-fluoro/40 px-4 py-2 text-sm font-semibold text-fluoro hover:bg-fluoro hover:text-ink"
          >
            全部荣誉
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.title} className="hover-lift hover-lift-dark">
              <Link to="/awards" className="block">
                <div className="img-zoom overflow-hidden rounded-xl bg-night">
                  <LazyImage
                    src={item.image}
                    alt=""
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold tracking-wider text-fluoro">
                  {item.level}
                </p>
                <p className="mt-2 text-sm font-medium leading-snug text-paper">{item.title}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
