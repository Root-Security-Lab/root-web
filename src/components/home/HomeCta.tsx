import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'

export function HomeCta() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section id="links" ref={ref} className="bg-paper section-pad">
      <div
        className={`container-narrow ${visible ? 'reveal-ready' : 'reveal-pending'}`}
      >
        <div className="cta-panel rounded-3xl px-6 py-12 text-center md:px-12 md:py-16">
          <p className="relative z-[1] text-sm font-semibold tracking-[0.18em] text-fluoro">
            LINKS
          </p>
          <h2 className="relative z-[1] font-display mt-4 text-3xl font-bold text-paper md:text-5xl">
            {site.home.ctaTitle}
          </h2>
          <p className="relative z-[1] mx-auto mt-4 max-w-xl text-mist md:text-lg">
            {site.home.ctaBody}
          </p>
          <div className="relative z-[1] mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/links"
              className="btn-press btn-shimmer inline-flex min-h-12 items-center rounded-xl bg-fluoro px-6 py-3.5 text-base font-bold"
              style={{ color: '#111111' }}
            >
              浏览友链
            </Link>
            <Link
              to="/about"
              className="btn-press inline-flex min-h-12 items-center rounded-xl border-2 border-ember px-6 py-3.5 text-base font-bold text-paper hover:bg-ember/15"
            >
              先了解协会
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
