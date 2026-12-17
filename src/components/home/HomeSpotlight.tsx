import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight'
import { ScrollReveal } from '../motion/ScrollReveal'
import { RevealAccordion } from '../motion/RevealAccordion'
import { LazyImage } from '../ui/LazyImage'

const stories = [
  {
    kicker: '01 · 竞赛',
    title: '以赛促学，把根技术练成硬实力',
    body: '从挑战杯揭榜挂帅到国创赛、ISCC，成员在真实赛场完成技术闭环。',
    image: '/media/award-challenge-cup.jpg',
    to: '/awards/',
    cta: '查看荣誉成果',
  },
  {
    kicker: '02 · 产教',
    title: '把产业一线技术请进校园',
    body: '华为鲲鹏适配与 AI 迁移讲座面向全校开放，打通课堂与产业实践。',
    image: '/media/activity-lecture.jpg',
    to: '/activities/#kunpeng-ai-migration',
    cta: '查看活动动态',
  },
  {
    kicker: '03 · 方向',
    title: '三条技术线，一条成长路径',
    body: '国产根技术、智能体与 AIGC、AI 安全并行推进，支撑竞赛与工程落地。',
    image: '/media/about-lecture.jpg',
    to: '/tech/',
    cta: '查看技术方向',
  },
] as const

export function HomeSpotlight() {
  const introBandRef = useRef<HTMLDivElement | null>(null)
  usePointerSpotlight(introBandRef)

  return (
    <section id="spotlight">
      <div
        ref={introBandRef}
        className="relative overflow-hidden bg-night text-paper"
      >
        <div className="pointer-spotlight" aria-hidden />
        <ScrollReveal
          y={20}
          className="relative z-[2] home-container pb-10 pt-16 md:pb-14 md:pt-24"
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
        </ScrollReveal>
      </div>
      <div className="bg-night text-paper">
        <RevealAccordion
          className="home-container grid items-center gap-7 pb-16 md:grid-cols-[.9fr_1.1fr] md:gap-14 md:pb-24"
          panels={stories.map((story) => ({
            id: story.to,
            heading: (
              <span>
                <span className="block text-xs tracking-widest text-fluoro">
                  {story.kicker}
                </span>
                <span className="mt-2 block text-lg font-semibold lg:text-2xl">
                  {story.title}
                </span>
              </span>
            ),
            detail: (
              <>
                <p className="text-mist leading-7">{story.body}</p>
                <Link
                  to={story.to}
                  className="my-5 inline-flex gap-3 text-fluoro hover:underline"
                >
                  {story.cta}
                  <span aria-hidden>↗</span>
                </Link>
              </>
            ),
            preview: (
              <Link
                className="spotlight-preview relative block size-full"
                to={story.to}
                aria-label={story.cta}
              >
                <LazyImage
                  src={story.image}
                  alt=""
                  className="size-full object-cover"
                />
                <span aria-hidden className="spotlight-preview-arrow">
                  ↗
                </span>
              </Link>
            ),
          }))}
        />
      </div>
    </section>
  )
}
