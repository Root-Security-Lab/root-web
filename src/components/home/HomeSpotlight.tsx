import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { ensureGsap, gsap, prefersReducedMotion } from '../../lib/gsap'
import { LazyImage } from '../ui/LazyImage'

const stories = [
  {
    kicker: '01 · 竞赛',
    title: '以赛促学，把根技术练成硬实力',
    body: '从挑战杯揭榜挂帅到国创赛、ISCC，成员在真实赛场完成技术闭环。',
    image: '/media/award-challenge-cup.jpg',
    to: '/awards',
    cta: '查看荣誉成果',
  },
  {
    kicker: '02 · 产教',
    title: '把产业一线技术请进校园',
    body: '华为鲲鹏适配与 AI 迁移讲座面向全校开放，打通课堂与产业实践。',
    image: '/media/activity-lecture.jpg',
    to: '/activities',
    cta: '查看活动动态',
  },
  {
    kicker: '03 · 方向',
    title: '三条技术线，一条成长路径',
    body: '国产根技术、智能体与 AIGC、AI 安全并行推进，支撑竞赛与工程落地。',
    image: '/media/about-lecture.jpg',
    to: '/tech',
    cta: '查看技术方向',
  },
] as const

export function HomeSpotlight() {
  const introRef = useRef<HTMLDivElement | null>(null)

  useGSAP(
    () => {
      ensureGsap()
      const intro = introRef.current
      if (!intro || prefersReducedMotion()) return

      gsap.from(intro.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: intro,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: introRef },
  )

  return (
    <section id="spotlight">
      <div className="bg-night text-paper">
        <div
          ref={introRef}
          className="container-narrow section-pad pb-10 md:pb-14"
        >
          <p
            data-reveal-item
            className="text-sm font-semibold tracking-[0.18em] text-fluoro"
          >
            SPOTLIGHT
          </p>
          <h2
            data-reveal-item
            className="font-display mt-3 max-w-3xl text-3xl font-bold md:text-5xl"
          >
            {site.home.spotlightTitle}
          </h2>
          <p data-reveal-item className="mt-4 max-w-2xl text-mist md:text-lg">
            {site.home.spotlightLead}
          </p>
        </div>
      </div>
      {stories.map((story, index) => (
        <StoryBlock
          key={story.to}
          story={story}
          reverse={index % 2 === 1}
          tone={index % 2 === 0 ? 'dark' : 'light'}
        />
      ))}
    </section>
  )
}

function StoryBlock({
  story,
  reverse,
  tone,
}: {
  story: (typeof stories)[number]
  reverse: boolean
  tone: 'dark' | 'light'
}) {
  const articleRef = useRef<HTMLElement | null>(null)
  const mediaRef = useRef<HTMLDivElement | null>(null)
  const dark = tone === 'dark'

  useGSAP(
    () => {
      ensureGsap()
      const article = articleRef.current
      const media = mediaRef.current
      if (!article) return

      if (prefersReducedMotion()) {
        gsap.set(article.querySelectorAll('[data-reveal-item]'), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        })
        return
      }

      gsap.from(article.querySelectorAll('[data-reveal-item]'), {
        opacity: 0,
        y: 24,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: article,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })

      if (!media) return
      const img = media.querySelector('[data-parallax-img]')
      if (!img) return

      gsap.fromTo(
        img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: article,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      )
    },
    { scope: articleRef },
  )

  return (
    <article
      ref={articleRef}
      className={`${dark ? 'bg-night text-paper' : 'bg-paper text-ink'} py-16 md:py-20`}
    >
      <div
        className={`container-narrow grid items-center gap-8 px-5 md:grid-cols-2 md:gap-12 md:px-8 ${
          reverse ? 'md:[&>div:first-child]:order-2' : ''
        }`}
      >
        <div>
          <p
            data-reveal-item
            className={`text-sm font-semibold tracking-[0.16em] ${
              dark ? 'text-fluoro' : 'text-fluoro-deep'
            }`}
          >
            {story.kicker}
          </p>
          <h3
            data-reveal-item
            className="font-display mt-3 text-2xl font-bold md:text-4xl"
          >
            {story.title}
          </h3>
          <p
            data-reveal-item
            className={`mt-4 text-base leading-relaxed md:text-lg ${
              dark ? 'text-mist' : 'text-steel'
            }`}
          >
            {story.body}
          </p>
          <Link
            data-reveal-item
            to={story.to}
            className="btn-press btn-shimmer mt-8 inline-flex min-h-11 items-center rounded-xl bg-fluoro px-5 py-3 text-sm font-bold"
            style={{ color: '#111111' }}
          >
            {story.cta}
          </Link>
        </div>
        <div
          ref={mediaRef}
          className={`parallax-media overflow-hidden rounded-2xl ${
            dark ? 'bg-night-soft' : 'bg-paper-deep ring-1 ring-mist/60'
          }`}
        >
          <LazyImage
            src={story.image}
            alt=""
            data-parallax-img
            className="aspect-[16/11] w-full scale-110 object-cover"
          />
        </div>
      </div>
    </article>
  )
}
