import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { Accordion } from '../components/ui/Accordion'
import { LazyImage } from '../components/ui/LazyImage'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { asset } from '../lib/asset'
import { PageShell } from './PageShell'

export function AboutPage() {
  const contentRef = useRef<HTMLDivElement | null>(null)

  useScrollReveal(contentRef, { y: 22, stagger: 0.1 })

  return (
    <>
      <Seo
        title={pageMeta.about.title}
        description={pageMeta.about.description}
        path={pageMeta.about.path}
      />
      <PageShell kicker="ABOUT" title={site.about.title} lead={site.about.lead}>
        <div ref={contentRef} className="space-y-14 md:space-y-16">
          <nav
            aria-label="关于我们目录"
            className="flex flex-wrap gap-x-8 gap-y-2 border-b border-mist/50 pb-5 text-sm font-medium text-steel md:text-base"
          >
            <Link to="#profile">协会简介</Link>
            <Link to="#support-plan">科研与竞赛支持</Link>
            <Link to="#videos">协会影像</Link>
            <Link to="#timeline">发展历程</Link>
            <Link to="/team/">团队成员</Link>
            <Link to="/charter/">协会章程</Link>
          </nav>
          <section
            id="profile"
            aria-labelledby="intro-title"
            className="feature-spread"
          >
            <div data-reveal-item>
              <h2 id="intro-title" className="directory-heading">
                协会简介
              </h2>
              <p className="mt-6 leading-8">{site.about.intro}</p>
              <p className="mt-3 leading-8 text-steel">{site.about.body}</p>
              <Link
                to="/team/"
                className="mt-5 inline-flex items-center gap-3 text-sm text-fluoro-deep hover:underline"
              >
                <LazyImage
                  alt=""
                  width={808}
                  height={1014}
                  src={site.team.advisor.portrait}
                  className="w-10 rounded-sm"
                />
                {site.team.advisor.label}　{site.team.advisor.name}
              </Link>
            </div>
            <figure
              data-reveal-item
              className="img-zoom hover-lift overflow-hidden"
            >
              <LazyImage
                src={site.about.image}
                alt="协会技术讲座现场"
                className="aspect-[3/2] w-full object-cover"
              />
            </figure>
          </section>
          <section
            id="support-plan"
            data-reveal-item
            aria-labelledby="about-support-heading"
            className="feature-spread border-y border-mist/55 py-12 md:py-16"
          >
            <figure className="img-zoom overflow-hidden md:order-first">
              <LazyImage
                src={site.about.supportPlan.image}
                alt="协会宣传片中的实验室数据监测屏"
                className="aspect-[3/2] w-full object-cover"
              />
            </figure>
            <div className="order-first md:order-last">
              <h2 id="about-support-heading" className="directory-heading">
                {site.about.supportPlan.title}
              </h2>
              <h3 className="mt-6 font-semibold text-fluoro-deep">
                {site.about.supportPlan.program}
              </h3>
              <p className="mt-3 leading-8 text-ink">
                {site.about.supportPlan.description}
              </p>
              <p className="mt-3 text-sm leading-6 text-steel">
                {site.about.supportPlan.note}
              </p>
              <nav aria-label="实践成果" className="reading-links mt-4 text-sm">
                <Link to="/awards/#research-projects">大创项目</Link>
                <Link to="/awards/">竞赛成果</Link>
                <Link to="/activities/">活动记录</Link>
              </nav>
            </div>
          </section>
          <section
            id="videos"
            data-reveal-item
            aria-labelledby="about-videos-heading"
          >
            <h2 id="about-videos-heading" className="directory-heading">
              {site.about.videosTitle}
            </h2>
            <ul className="mt-7 grid gap-8 md:grid-cols-2">
              {site.about.videos.map((video) => (
                <li key={video.id}>
                  <div className="aspect-video bg-night">
                    <video
                      aria-label={video.title}
                      onPlay={(event) => {
                        const playing = event.currentTarget
                        playing
                          .closest('section')
                          ?.querySelectorAll('video')
                          .forEach((other) => {
                            if (other !== playing) other.pause()
                          })
                      }}
                      controls
                      playsInline
                      preload="none"
                      poster={asset(video.poster)}
                      className="size-full object-cover"
                    >
                      <source src={asset(video.src)} type="video/mp4" />
                      当前浏览器不支持 HTML5 视频播放。
                    </video>
                  </div>
                  <div className="pt-5">
                    <p className="font-display text-xs font-semibold tracking-[0.12em] text-fluoro-deep">
                      {video.tag}
                    </p>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-ink">
                      {video.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-steel">
                      {video.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="timeline"
            data-reveal-item
            aria-labelledby="about-timeline-heading"
          >
            <h2 id="about-timeline-heading" className="directory-heading">
              {site.about.timelineTitle}
            </h2>
            <ol className="mt-8 space-y-6 border-l border-mist/80 pl-6">
              {site.about.timeline.map((milestone) => (
                <li
                  key={`${milestone.period}-${milestone.title}`}
                  className="relative"
                >
                  <span
                    aria-hidden
                    className="absolute -left-[29px] top-1.5 size-2.5 rounded-full border-2 border-paper bg-fluoro-deep"
                  />
                  <p className="font-display text-xs font-semibold tracking-[0.14em] text-fluoro-deep">
                    {milestone.period}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold text-ink">
                    {milestone.title}
                  </h3>
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-steel md:text-base">
                    {milestone.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <nav aria-label="制度与招新入口" className="reading-links">
            {site.about.quickLinks.map((item) => (
              <Link key={item.href} to={item.href}>
                {item.title}
              </Link>
            ))}
          </nav>
          <section data-reveal-item aria-labelledby="about-faq-heading">
            <h2 id="about-faq-heading" className="directory-heading">
              {site.about.faqTitle}
            </h2>
            <Accordion items={site.about.faq} className="mt-8" />
          </section>
        </div>
      </PageShell>
    </>
  )
}
