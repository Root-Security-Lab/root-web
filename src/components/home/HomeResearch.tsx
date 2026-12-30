import { copy } from '../../content/copy'
import { Link } from 'react-router-dom'
import { site } from '../../content/site'
import { LazyImage } from '../ui/LazyImage'

export function HomeResearch() {
  const video = site.about.videos.find(
    (item) => item.id === site.home.featuredVideoId,
  )
  return (
    <section
      className="bg-paper py-16 text-ink md:py-24"
      aria-labelledby="projects"
    >
      <div className="home-container grid items-start gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="font-mono text-xs tracking-widest text-fluoro-deep">
            {copy.homeResearch.kicker}
          </p>
          <h2 id="projects" className="mt-4 text-3xl font-bold md:text-4xl">
            {site.home.projectsTitle}
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-steel">
            {site.home.projectsIntro}
          </p>
          {video && (
            <Link
              to="/about/#videos"
              className="group relative mt-7 block overflow-hidden rounded-xl bg-night"
            >
              <LazyImage
                className="aspect-video w-full object-cover opacity-75 transition duration-500 motion-safe:group-hover:scale-105"
                src={video.poster}
                alt=""
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-linear-to-t from-night to-transparent px-5 pt-12 pb-5 text-sm font-semibold text-paper">
                <span
                  className="grid size-10 place-items-center rounded-full bg-fluoro text-ink"
                  aria-hidden
                >
                  ▶
                </span>
                {video.tag}
              </span>
            </Link>
          )}
        </div>
        <div>
          <ol className="divide-y divide-mist/55 border-y border-mist/55">
            {site.awards.researchProjects.map((project) => (
              <li key={project.id}>
                <Link
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-6 hover:text-fluoro-deep"
                  to={'/awards/#' + project.id}
                >
                  <span className="text-sm font-medium text-fluoro-deep">
                    {project.level} <span className="px-2 text-mist">/</span>{' '}
                    {project.grade}
                  </span>
                  <h3 className="col-start-1 text-lg leading-relaxed font-bold md:text-xl">
                    {project.title}
                  </h3>
                  <span
                    className="col-start-2 row-span-2 row-start-1 text-xl text-steel group-hover:text-fluoro-deep"
                    aria-hidden
                  >
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-6 text-sm font-bold text-fluoro-deep">
            <Link to="/about/#support-plan">{copy.homeResearch.funding}</Link>
            <Link to="/team/">{copy.homeResearch.team}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
