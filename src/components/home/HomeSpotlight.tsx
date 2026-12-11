import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'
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
  return (
    <section id="spotlight">
      <div className="bg-night text-paper">
        <div className="container-narrow section-pad pb-10 md:pb-14">
          <p className="text-sm font-semibold tracking-[0.18em] text-fluoro">SPOTLIGHT</p>
          <h2 className="font-display mt-3 max-w-3xl text-3xl font-bold md:text-5xl">
            {site.home.spotlightTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-mist md:text-lg">{site.home.spotlightLead}</p>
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
  const { ref, visible } = useInViewOnce<HTMLElement>('0px 0px -15% 0px')
  const dark = tone === 'dark'

  return (
    <article
      ref={ref}
      className={`${dark ? 'bg-night text-paper' : 'bg-paper text-ink'} py-16 md:py-20`}
    >
      <div
        className={`container-narrow grid items-center gap-8 px-5 md:grid-cols-2 md:gap-12 md:px-8 ${
          reverse ? 'md:[&>div:first-child]:order-2' : ''
        } ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}
      >
        <div>
          <p
            className={`text-sm font-semibold tracking-[0.16em] ${
              dark ? 'text-fluoro' : 'text-fluoro-deep'
            }`}
          >
            {story.kicker}
          </p>
          <h3 className="font-display mt-3 text-2xl font-bold md:text-4xl">{story.title}</h3>
          <p
            className={`mt-4 text-base leading-relaxed md:text-lg ${
              dark ? 'text-mist' : 'text-steel'
            }`}
          >
            {story.body}
          </p>
          <Link
            to={story.to}
            className="btn-press btn-shimmer mt-8 inline-flex min-h-11 items-center rounded-xl bg-fluoro px-5 py-3 text-sm font-bold"
            style={{ color: '#111111' }}
          >
            {story.cta}
          </Link>
        </div>
        <div
          className={`overflow-hidden rounded-2xl ${
            dark ? 'bg-night-soft' : 'bg-paper-deep ring-1 ring-mist/60'
          }`}
        >
          <LazyImage src={story.image} alt="" className="aspect-[16/11] w-full object-cover" />
        </div>
      </div>
    </article>
  )
}
