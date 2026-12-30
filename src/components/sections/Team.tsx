import { copy } from '../../content/copy'
import { site } from '../../content/site'
import { useInViewOnce } from '../../hooks/useInViewOnce'

export function Team() {
  const { ref, visible } = useInViewOnce<HTMLElement>()

  return (
    <section id="team" ref={ref} className="bg-night-soft text-paper section-pad">
      <div
        className={`container-narrow ${visible ? 'reveal-ready m-stagger' : 'reveal-pending'}`}
      >
        <p className="text-sm font-semibold tracking-[0.16em] text-fluoro">{copy.teamPage.sectionKicker}</p>
        <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
          {site.team.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-mist md:text-lg">{site.team.lead}</p>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {site.team.members.map((member) => (
            <li
              key={`${member.role}-${member.name}`}
              className="hover-lift hover-lift-dark rounded-xl border border-white/10 bg-night p-5"
            >
              <p className="text-xs tracking-wider text-steel">{member.dept}</p>
              <p className="mt-2 font-display text-xl font-semibold text-paper">
                {member.name}
              </p>
              <p className="mt-1 text-sm text-fluoro">{member.role}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-mist">{site.team.note}</p>
      </div>
    </section>
  )
}
